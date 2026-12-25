// '원문으로 고치기': 폼에 칸이 없는 것(갈림 장면, 카드 묶음, 적의 행동, 새로 생긴 칸 …)까지 글로 바로 고친다.
// 장 파일과 같은 모양({ t: '…', go: '…' })으로 보여 주고, 적용하면 그 내용으로 바꾼다.
(function () {
  // 사람이 읽기 좋은 모양 — tools/editor/server.js 의 write 와 같다
  function write(v, pad) {
    if (typeof v === 'string') return "'" + v.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\r?\n/g, '\\n') + "'";
    if (v === null || typeof v !== 'object') return JSON.stringify(v);
    const key = (k) => (/^[A-Za-z_$][\w$]*$/.test(k) ? k : write(k));
    const keys = Object.keys(v).filter(k => v[k] !== undefined);
    const one = Array.isArray(v) ? '[' + v.map(x => write(x, '')).join(', ') + ']' : keys.length ? '{ ' + keys.map(k => key(k) + ': ' + write(v[k], '')).join(', ') + ' }' : '{}';
    if (one.length < 90 && !one.includes('\n')) return one;
    const inner = pad + '  ';
    return Array.isArray(v)
      ? '[\n' + v.map(x => inner + write(x, inner)).join(',\n') + '\n' + pad + ']'
      : '{\n' + keys.map(k => inner + key(k) + ': ' + write(v[k], inner)).join(',\n') + '\n' + pad + '}';
  }
  // 글 → 값. 이 컴퓨터의 내 파일만 다루는 편집기라 자바스크립트 글 그대로 읽는다(작은따옴표, 끝 쉼표, // 설명 허용).
  function parse(text) {
    const v = new Function('"use strict"; return (\n' + text + '\n);')();
    return JSON.parse(JSON.stringify(v === undefined ? null : v));
  }
  // 같은 객체를 그대로 두고 속을 바꾼다(다른 곳에서 가리키던 것이 끊기지 않게). keep 의 칸은 남긴다.
  function replace(obj, v, keep) {
    for (const k of Object.keys(obj)) if (!(keep || []).includes(k)) delete obj[k];
    Object.assign(obj, v);
    return obj;
  }
  // 원문 칸. get(): 지금 값 / set(v): 바꾸기 / want: 'object' | 'array' | 'string' | 'any'
  function box(h, { title, hint, get, set, want, done, draftId }) {
    const ta = h('textarea', { class: 'raw', spellcheck: false, value: write(get(), '') });
    const err = h('p', { class: 'warn' });
    const id = RAW.key(draftId || title);
    const staged = RAW.get(id);
    const base = ta.value;
    if (staged) {
      ta.value = staged.text;
      if (staged.base !== base) err.textContent = '원본 값이 바뀌었습니다. 적용 전에 원문을 확인하세요.';
    }
    ta.oninput = () => RAW.stage(id,ta.value === base ? null : {raw:true, text:ta.value, base:staged?.base ?? base});
    const reset = () => {ta.value=write(get(),'');RAW.stage(id,null);err.textContent='';};
    const ok = (v) => (want === 'array' ? Array.isArray(v) : want === 'string' ? typeof v === 'string' : want === 'any' ? v !== null : v && typeof v === 'object' && !Array.isArray(v));
    const apply = () => {
      let v;
      try { v = parse(ta.value); } catch (e) { err.textContent = '읽을 수 없습니다: ' + e.message + ' (따옴표·쉼표·괄호를 확인하세요)'; return; }
      if (!ok(v)) { err.textContent = { array: '[ … ] 모양이어야 합니다.', string: "'글' 모양이어야 합니다.", object: '{ … } 모양이어야 합니다.' }[want || 'object'] || '비어 있습니다.'; return; }
      err.textContent = '';
      if (RAW.get(id) && RAW.get(id).base !== write(get(),'') && !confirm('원래 값이 바뀌었습니다. 이 원문으로 바꿀까요?')) return;
      RAW.stage(id,null);
      set(v);
      if (done) done();
    };
    ta.addEventListener('keydown', (e) => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); apply(); } if (e.key === 'Tab') { e.preventDefault(); ta.setRangeText('  ', ta.selectionStart, ta.selectionEnd, 'end'); ta.oninput(); } });
    return h('div', { class: 'sub rawbox' }, h('b', {}, title || '원문'), h('p', { class: 'hint' }, hint || '글로 바로 고칩니다. [적용](Ctrl+Enter)을 눌러야 바뀝니다. 저장은 위의 [저장].'), ta, err,
      h('div', { class: 'row' }, h('button', { type: 'button', class: 'main', onclick: apply }, '적용'), h('button', { type: 'button', onclick: reset }, '되돌리기'), done ? h('button', { type: 'button', onclick: done }, '닫기') : null));
  }
  globalThis.RAW = { write, parse, replace, box };
})();
