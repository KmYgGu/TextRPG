// 이야기 편집기 서버. 이 컴퓨터 안에서만 열린다. (node tools/editor/server.js)
// 읽고 쓰는 것: data/chapter*.js(?file= 로 고른다, 기본 chapter1.js), data/encounters.js, data/backup/, art/ 의 그림
const http = require('http'), fs = require('fs'), path = require('path'), vm = require('vm'), crypto = require('crypto');
const { spawn } = require('child_process');
const { keepComments } = require('./comments.js'); // 저장해도 설명글(// …)을 지우지 않는다
const ROOT = path.resolve(__dirname, '../..');
const FILE = path.join(ROOT, 'data', process.env.CHAPTER || 'chapter1.js');
// [수정 2026-11-26] 장 파일 고르기: ?file=chapter2.js (data 폴더의 chapter숫자.js 만)
const CH_RE = /^chapter\d+\.js$/;
const chapters = () => fs.readdirSync(path.join(ROOT, 'data')).filter(n => CH_RE.test(n)).sort((a, b) => parseInt(a.slice(7)) - parseInt(b.slice(7)));
const fileOf = (name) => (name ? (CH_RE.test(name) && fs.existsSync(path.join(ROOT, 'data', name)) ? path.join(ROOT, 'data', name) : null) : FILE);
const PACKF = path.join(ROOT, 'data', process.env.STORYPACKS || 'storypacks.js'); // [추가 2026-11-27] 이야기 팩
const ENCF = path.join(ROOT, 'data', process.env.ENCOUNTERS || 'encounters.js');
const BACKUP = path.join(ROOT, 'data', 'backup'), ART = path.join(ROOT, 'art');
const KEEP = 30;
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
function loadPacks() {
  if (!fs.existsSync(PACKF)) return { packs: null, packsVersion: '' };
  const text = fs.readFileSync(PACKF, 'utf8'), got = [];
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
  const name = `${path.basename(FILE, '.js')}_${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}_${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}.js`;
  fs.copyFileSync(FILE, path.join(BACKUP, name));
  const mine = fs.readdirSync(BACKUP).filter(n => n.startsWith(path.basename(FILE, '.js') + '_')).sort();
  mine.slice(0, -KEEP).forEach(n => fs.unlinkSync(path.join(BACKUP, n)));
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
  if (p === '/api/chapter' && req.method === 'POST') {
    const q = JSON.parse((await body(req, 20e6)).toString('utf8'));
    if (!q.chapter || typeof q.chapter.scenes !== 'object') return send(400, { error: '이야기 내용이 없습니다' });
    const jobs = [[CF, q.version, toFile(q.chapter)]];
    if (q.encounters) jobs.push([ENCF, q.encVersion, toEncFile(q.encounters)]);
    if (Array.isArray(q.packs) && fs.existsSync(PACKF)) jobs.push([PACKF, q.packsVersion, toPackFile(q.packs)]);
    if (!q.force && jobs.some(([file, v]) => hash(fs.readFileSync(file, 'utf8')) !== v)) return send(409, { error: '파일이 밖에서 바뀌었습니다' });
    for (const job of jobs) job[2] = keepComments(fs.readFileSync(job[0], 'utf8'), job[2]).text;
    for (const [, , text] of jobs) vm.runInNewContext(text, { RPG: { addChapter() {}, addEncounters() {}, addStoryPack() {} } }, { timeout: 1000 }); // 읽을 수 있는 파일인지 먼저 확인
    for (const [file, , text] of jobs) {
      if (fs.readFileSync(file, 'utf8') === text) continue;
      backup(file);
      fs.writeFileSync(file + '.tmp', text, 'utf8');
      fs.renameSync(file + '.tmp', file);
    }
    const now = load(CF);
    return send(200, { version: now.version, encVersion: now.encVersion, packsVersion: now.packsVersion });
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
