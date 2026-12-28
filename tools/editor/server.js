// 이야기 편집기 서버. 이 컴퓨터 안에서만 열린다. (node tools/editor/server.js)
// 읽고 쓰는 것: data/A*.js, data/B*.js(?file= 로 고른다, 기본 A1.js), data/encounters.js, data/backup/, art/ 의 그림
const http = require('http'), fs = require('fs'), path = require('path'), vm = require('vm'), crypto = require('crypto');
const { spawn } = require('child_process');
const { keepComments } = require('./comments.js'); // 저장해도 설명글(// …)을 지우지 않는다
const ROOT = path.resolve(__dirname, '../..');
const oldNames = ['A1','A2','A3','B1','B2'];
const currentFile = name => name?.replace(/^chapter([1-5])\.js$/, (_, i) => oldNames[i-1]+'.js');
const FILE = path.join(ROOT, 'data', currentFile(process.env.CHAPTER) || 'A1.js');
// [수정 2026-11-26] 장 파일 고르기: ?file=A2.js (data 폴더의 연작 문자와 장 번호로 된 파일 만)
const CH_RE = /^[A-Z]\d+\.js$/;
const chapters = () => fs.readdirSync(path.join(ROOT, 'data')).filter(n => CH_RE.test(n)).sort((a, b) => a.localeCompare(b, 'en', {numeric:true}));
const fileOf = (raw) => {
  const name = currentFile(raw);
  return name ? (CH_RE.test(name) && fs.existsSync(path.join(ROOT, 'data', name)) ? path.join(ROOT, 'data', name) : null) : FILE;
};
const PACKF = path.join(ROOT, 'data', process.env.STORYPACKS || 'storypacks.js'); // [추가 2026-11-27] 이야기 팩
const ENCF = path.join(ROOT, 'data', process.env.ENCOUNTERS || 'encounters.js');
const BACKUP = path.join(ROOT, 'data', 'backup'), ART = path.join(ROOT, 'art');
const KEEP = 30;
const verify = require('./verify');
const { isDeepStrictEqual: equal } = require('node:util');
let PORT = Number(process.env.PORT) || 8140;

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.txt': 'text/plain', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif', '.mp3': 'audio/mpeg' }; // [수정 2026-11-27] 효과음
const IMAGES = ['.png', '.jpg', '.jpeg', '.webp', '.gif'];
const hash = (t) => crypto.createHash('sha1').update(t).digest('hex');

function readFile(file, fn) {
  const text = fs.readFileSync(file, 'utf8');
  let got = null;
  vm.runInNewContext(text, { RPG: { [fn]: (c) => { got = c; } } }, { timeout: 1000 });
  return { data: JSON.parse(JSON.stringify(got)), version: hash(text) };
}
function loadPacks(file = PACKF) {
  if (!fs.existsSync(PACKF)) return { packs: null, packsVersion: '' };
  const text = fs.readFileSync(file, 'utf8'), got = [];
  vm.runInNewContext(text, { RPG: { addStoryPack: (p) => got.push(p) } }, { timeout: 1000 });
  return { packs: JSON.parse(JSON.stringify(got)), packsVersion: hash(text) };
}
const toPackFile = (list) => list.map(p => 'RPG.addStoryPack(' + write(p, '') + ');').join('\n\n') + '\n';
function load(file) {
  const c = readFile(file || FILE, 'addChapter'), e = readFile(ENCF, 'addEncounters');
  return Object.assign({ chapter: c.data, version: c.version, encounters: e.data, encVersion: e.version }, loadPacks());
}

// 사람이 읽고 고칠 수 있는 모양의 자바스크립트로 쓴다.
function write(v, pad) {
  if (typeof v === 'string') return "'" + v.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\r?\n/g, '\\n') + "'";
  if (v === null || typeof v !== 'object') return JSON.stringify(v);
  const key = (k) => (/^[A-Za-z_$][\w$]*$/.test(k) ? k : write(k));
  const keys = Object.keys(v).filter(k => v[k] !== undefined);
  const one = Array.isArray(v) ? '[' + v.map(x => write(x, '')).join(', ') + ']' : keys.length ? '{ ' + keys.map(k => key(k) + ': ' + write(v[k], '')).join(', ') + ' }' : '{}';
  if (pad.length >= 6 ? one.length < 150 && !one.includes('\n') : one.length < 40) return one;
  const inner = pad + '  ';
  return Array.isArray(v)
    ? '[\n' + v.map(x => inner + write(x, inner)).join(',\n') + '\n' + pad + ']'
    : '{\n' + keys.map(k => inner + key(k) + ': ' + write(v[k], inner)).join(',\n') + '\n' + pad + '}';
}
const toEncFile = (c) => "// 랜덤 인카운트. '편집기 실행.bat' 의 [인카운트] 탭에서 더하고 고칠 수 있다.\nRPG.addEncounters(" + write(c, '') + ');\n';
const toFile = (c) => "// '편집기 실행.bat' 으로 고칠 수 있다. 직접 고칠 때는 늘리는방법.txt 참고. (설명글 // 은 편집기로 저장해도 남는다)\nRPG.addChapter(" + write(c, '') + ');\n';

function backup(FILE) {
  fs.mkdirSync(BACKUP, { recursive: true });
  const d = new Date(), p = (n) => String(n).padStart(2, '0');
  const name = `${path.basename(FILE, '.js')}_${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}_${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}_${process.hrtime.bigint()}.js`;
  fs.copyFileSync(FILE, path.join(BACKUP, name));
  const mine = fs.readdirSync(BACKUP).filter(n => n.startsWith(path.basename(FILE, '.js') + '_')).sort();
  mine.slice(0, -KEEP).forEach(n => fs.unlinkSync(path.join(BACKUP, n)));
}

function project() {
  const { encounters, encVersion, packs, packsVersion } = load();
  const all = {}, versions = {};
  for (const name of chapters()) {
    const r = readFile(fileOf(name), 'addChapter');
    all[name] = r.data; versions[name] = r.version;
  }
  return { chapters: all, versions, encounters, encVersion, packs, packsVersion, first: path.basename(FILE) };
}
function unchanged(data, old) {
  const copy = {...data};
  for (const k of Object.keys(copy)) if (!(k in old) && copy[k]?.constructor === Object && !Object.keys(copy[k]).length) delete copy[k];
  return equal(copy, old);
}
function commit(jobs) {
  const staged = [];
  try {
    for (const [file, data, serialize, fn] of jobs) {
      const old = fs.readFileSync(file, 'utf8');
      const text = keepComments(old, serialize(data)).text;
      const read = [];
      vm.runInNewContext(text, { RPG: { [fn]: o => read.push(o) } }, {timeout:1000});
      if (!equal(JSON.parse(JSON.stringify(fn === 'addStoryPack' ? read : read[0])), data)) throw Error('저장 검증 실패 ' + path.basename(file));
      const tmp = file + '.' + process.pid + '.tmp';
      staged.push({ file, tmp, old });
      fs.writeFileSync(tmp, text, 'utf8');
      backup(file);
    }
    for (const job of staged) {
      if (fs.readFileSync(job.file, 'utf8') !== job.old) throw Error('저장 중 원본이 변경되었습니다.');
      fs.renameSync(job.tmp, job.file);
      job.saved = true;
    }
  } catch (e) {
    for (const job of staged) if (job.saved) fs.writeFileSync(job.file, job.old);
    throw e;
  } finally {
    for (const job of staged) if (fs.existsSync(job.tmp)) fs.unlinkSync(job.tmp);
  }
}

function body(req, limit) {
  return new Promise((ok, no) => {
    const parts = []; let n = 0;
    req.on('data', (d) => { n += d.length; if (n > limit) { no(new Error('너무 큽니다')); req.destroy(); } else parts.push(d); });
    req.on('end', () => ok(Buffer.concat(parts)));
    req.on('error', no);
  });
}

async function handle(req, res) {
  const send = (code, data, type) => { res.writeHead(code, { 'Content-Type': (type || 'application/json') + '; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(Buffer.isBuffer(data) || type ? data : JSON.stringify(data)); };
  // 다른 사이트가 몰래 부르지 못하게
  if (![`127.0.0.1:${PORT}`, `localhost:${PORT}`].includes(req.headers.host)) return send(403, { error: '허용되지 않은 주소' });
  const url = new URL(req.url, 'http://x'), p = decodeURIComponent(url.pathname);
  if (req.method === 'POST' && req.headers['x-editor'] !== '1') return send(403, { error: '편집기에서만 쓸 수 있습니다' });

  if (p === '/api/chapters' && req.method === 'GET') return send(200, { files: chapters(), first: path.basename(FILE) }); // [수정 2026-11-26]
  const CF = fileOf(url.searchParams.get('file'));
  if (p.startsWith('/api/chapter') && !CF) return send(400, { error: '그런 장 파일이 없습니다' });
  if (p === '/api/chapter' && req.method === 'GET') return send(200, load(CF));
  if (p === '/api/project' && req.method === 'GET') return send(200, project());
  if (p === '/api/history' && req.method === 'GET') {
    const name = url.searchParams.get('file');
    if (![...chapters(), path.basename(ENCF), path.basename(PACKF)].includes(name)) return send(400, {error:'파일 이름 오류'});
    const names = fs.existsSync(BACKUP) ? fs.readdirSync(BACKUP).filter(n =>
      currentFile(n.split('_')[0]+'.js') === name && /^\w+_\d{8}_\d{6}(_\d+)?\.js$/.test(n)
    ).sort((a,b) => b.slice(b.indexOf('_')).localeCompare(a.slice(a.indexOf('_')))) : [];
    const id = url.searchParams.get('id');
    if (!id) return send(200, names);
    if (!names.includes(id)) return send(404, {error:'기록이 없습니다'});
    const file = path.join(BACKUP, id);
    return send(200, {data: name === path.basename(PACKF) ? loadPacks(file).packs : readFile(file, CH_RE.test(name) ? 'addChapter' : 'addEncounters').data});
  }
  if ((p === '/api/project' || p === '/api/chapter') && req.method === 'POST') {
    const q = JSON.parse((await body(req, 20e6)).toString('utf8'));
    const now = project(), jobs = [], next = {...now, chapters:{...now.chapters}};
    const single = p === '/api/chapter', name = path.basename(CF);
    const edits = single ? {[name]: q.chapter} : q.chapters;
    const conflict = () => send(409, {error:'원본이 바뀌었습니다. 현재 작업을 보관하고 변경 내용을 비교하세요.'});
    if (!edits || (!single && !equal(Object.keys(edits).sort(), Object.keys(now.chapters).sort()))) return conflict();
    for (const [n,c] of Object.entries(edits)) {
      if (!Object.hasOwn(now.chapters,n) || now.versions[n] !== (single ? q.version : q.versions?.[n])) return conflict();
      if (!unchanged(c,now.chapters[n])) jobs.push([fileOf(n),c,toFile,'addChapter']);
      next.chapters[n] = c;
    }
    if (q.encounters) {
      if (q.encVersion !== now.encVersion) return conflict();
      if (!unchanged(q.encounters, now.encounters)) jobs.push([ENCF,q.encounters,toEncFile,'addEncounters']);
      next.encounters = q.encounters;
    }
    if (Array.isArray(q.packs)) {
      if (q.packsVersion !== now.packsVersion) return conflict();
      if (!equal(q.packs, now.packs)) jobs.push([PACKF,q.packs,toPackFile,'addStoryPack']);
      next.packs = q.packs;
    }
    try {
      const problems = verify(next).filter(e => e.level === '오류');
      if (problems.length) return send(422,{error:problems.slice(0,5).map(e => [e.scene,e.msg].filter(Boolean).join(' ')).join('\n')});
    } catch (e) { return send(422,{error:'구조 오류 ' + e.message}); }
    commit(jobs);
    const { versions, encVersion, packsVersion } = project();
    return send(200, {versions,version:versions[name],encVersion,packsVersion});
  }
  if (p === '/api/art' && req.method === 'POST') {
    const ext = path.extname(url.searchParams.get('name') || '').toLowerCase();
    if (!IMAGES.includes(ext)) return send(400, { error: 'png, jpg, webp, gif 만 넣을 수 있습니다' });
    const base = path.basename(url.searchParams.get('name'), path.extname(url.searchParams.get('name'))).replace(/[^\p{L}\p{N}_-]/gu, '_').slice(0, 40) || 'image';
    const data = await body(req, 15e6);
    fs.mkdirSync(ART, { recursive: true });
    let name = base + ext, n = 2;
    while (fs.existsSync(path.join(ART, name))) name = `${base}_${n++}${ext}`;
    fs.writeFileSync(path.join(ART, name), data);
    return send(200, { src: 'art/' + name });
  }
  if (req.method !== 'GET') return send(405, { error: '안 됩니다' });

  const rel = p === '/' ? 'index.html' : p === '/editor' || p === '/editor/' ? 'tools/editor/index.html' : p.slice(1);
  const file = path.resolve(ROOT, rel);
  if (!file.startsWith(ROOT + path.sep) || rel.split(/[\\/]/).some(x => x.startsWith('.')) || !TYPES[path.extname(file)] || !fs.existsSync(file)) return send(404, '없습니다', 'text/plain');
  send(200, fs.readFileSync(file), TYPES[path.extname(file)]);
}

const server = http.createServer((req, res) => handle(req, res).catch((e) => { try { res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' }); res.end(JSON.stringify({ error: e.message })); } catch { /* 이미 끊김 */ } }));
server.on('error', (e) => { if (e.code === 'EADDRINUSE' && PORT < 8150) server.listen(++PORT, '127.0.0.1'); else throw e; });
server.on('listening', () => {
  const at = `http://127.0.0.1:${PORT}/editor`;
  console.log('이야기 편집기: ' + at + '\n끝내려면 이 창을 닫으세요.');
  if (process.argv.includes('--open')) spawn('cmd', ['/c', 'start', '', at], { stdio: 'ignore' });
});
if (require.main === module) server.listen(PORT, '127.0.0.1');
module.exports = { toFile, toEncFile, toPackFile, load, loadPacks, keepComments };
