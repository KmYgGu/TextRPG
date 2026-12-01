// 편집기로 저장해도 파일 안의 설명글(// …)이 사라지지 않게 한다.
// 예전 파일에서 설명글과 그 바로 아래(또는 같은 줄 앞)의 코드 한 줄을 짝지어 두고,
// 새로 쓴 파일에서 똑같은 코드 줄을 찾아 그 위(또는 그 줄 끝)에 다시 붙인다.
// 짝이 되는 줄이 바뀌어 자리를 못 찾은 설명글은 파일 맨 위에 모아 둔다(지우지 않는다).
const LOST = '// [편집기] 고친 줄이 달라져 원래 자리를 찾지 못한 설명글:';

// 줄 끝의 설명글: 따옴표 밖에 있는 // 만 (주소 'http://' 는 건드리지 않는다)
function split(line) {
  let q = null;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (q) { if (c === '\\') i++; else if (c === q) q = null; continue; }
    if (c === "'" || c === '"' || c === '`') q = c;
    else if (c === '/' && line[i + 1] === '/') return [line.slice(0, i).replace(/\s+$/, ''), line.slice(i)];
  }
  return [line, null];
}

function keepComments(oldText, newText) {
  const oldLines = oldText.replace(/\r\n/g, '\n').split('\n'), lines = newText.replace(/\r\n/g, '\n').split('\n');
  const header = new Set(lines.filter(l => /^\s*\/\//.test(l)).map(l => l.trim()));
  const groups = [], tails = [];
  let pend = [], inLost = false;
  const lostOld = []; // 예전에 자리를 못 찾아 맨 위에 모아 둔 것도 다시 자리를 찾아본다
  for (const line of oldLines) {
    const tr = line.trim();
    if (tr === LOST) { inLost = true; continue; }
    if (inLost && tr.startsWith('//   ')) { lostOld.push(tr.slice(5)); continue; }
    inLost = false;
    if (tr.startsWith('//')) { if (!header.has(tr) && !/편집기 실행.bat/.test(tr)) pend.push(tr); continue; } // 맨 윗줄 안내는 새로 쓴다
    const [code, tail] = split(line);
    // 설명글 바로 아래가 '{' 뿐이면 그다음 줄을 짝으로 삼는다(여는 줄은 어디에나 있어 짝이 되지 못한다)
    if (pend.length && /^[[{]$/.test(code.trim())) { pend.open = true; continue; }
    if (pend.length && tr) { groups.push({ anchor: code.trim(), text: pend, open: pend.open }); pend = []; }
    if (tail) tails.push({ anchor: code.trim(), text: tail });
  }
  const index = new Map();
  lines.forEach((l, i) => { const k = split(l)[0].trim(); if (!index.has(k)) index.set(k, []); index.get(k).push(i); });
  const used = new Set(), before = new Map(), after = new Map(), lost = [];
  let at = -1;
  // 같은 줄이 없으면(줄 모양만 바뀐 경우) 같은 이름표로 시작하는 줄을 찾는다
  const keyOf = (s) => { const m = /^['"]?([\p{L}\p{N}_$]+)['"]?\s*:/u.exec(s); return m ? m[1] : null; };
  const place = (anchor) => {
    let list = index.get(anchor) || [];
    // { t: '…', … } 처럼 한 줄이던 것이 여러 줄로 풀렸으면 첫 칸(t: '…')으로 찾고, 그 객체가 열리는 줄에 붙인다
    const pair = /^(['"]?[\p{L}\p{N}_$]+['"]?\s*:\s*(?:'(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"|[^,{}[\]]+))/u.exec(anchor.replace(/^\{\s*/, ''));
    if (!list.length && pair && anchor.startsWith('{')) list = lines.map((l, i) => i).filter(i => lines[i].trim().replace(/^\{\s*/, '').startsWith(pair[1])).map(i => (lines[i - 1] && lines[i - 1].trim() === '{' ? i - 1 : i));
    // 그래도 없으면 줄 안의 첫 글('…')로 찾고, 위로 몇 줄 안에 같은 이름표(choices: 등)가 열리면 그 줄에 붙인다
    const quoted = /'((?:[^'\\]|\\.){2,})'/.exec(anchor);
    if (!list.length && quoted) list = lines.map((l, i) => i).filter(i => lines[i].includes(`'${quoted[1]}'`)).map(i => {
      for (let j = i; j >= Math.max(0, i - 4); j--) if (keyOf(lines[j].trim()) && keyOf(lines[j].trim()) === keyOf(anchor)) return j;
      return lines[i - 1] && /^[[{]$/.test(lines[i - 1].trim()) ? i - 1 : i;
    });
    if (!list.length && !quoted && keyOf(anchor)) list = lines.map((l, i) => i).filter(i => keyOf(lines[i].trim()) === keyOf(anchor));
    return list.find(i => i > at && !used.has(i)) ?? list.find(i => !used.has(i));
  };
  for (const g of groups) {
    const i = place(g.anchor);
    if (i === undefined) { lost.push(...g.text); continue; }
    const j = g.open && lines[i - 1] && /^[[{]$/.test(lines[i - 1].trim()) ? i - 1 : i;
    used.add(i); at = i;
    before.set(j, (before.get(j) || []).concat(g.text));
  }
  const tailUsed = new Set();
  for (const t of tails) {
    const list = index.get(t.anchor) || [], i = list.find(j => !tailUsed.has(j) && !split(lines[j])[1]);
    if (i === undefined) { lost.push(t.text); continue; }
    tailUsed.add(i); after.set(i, t.text);
  }
  // 맨 위에 모아 둔 것: 같은 설명글이 이미 자리를 찾았으면 빼고 그대로 남긴다
  const placed = new Set([...before.values()].flat().concat([...after.values()]));
  lost.push(...lostOld.filter(x => !placed.has(x)));
  const out = [];
  lines.forEach((l, i) => {
    const pad = l.match(/^\s*/)[0];
    (before.get(i) || []).forEach(c => out.push(pad + c));
    out.push(after.has(i) ? l + ' ' + after.get(i) : l);
  });
  if (lost.length) {
    const head = out.findIndex(l => !/^\s*\/\//.test(l));
    out.splice(head < 0 ? 0 : head, 0, LOST, ...lost.map(c => '//   ' + c));
  }
  return { text: out.join('\n'), lost: lost.length, kept: groups.length + tails.length - lost.length };
}

module.exports = { keepComments, split };
