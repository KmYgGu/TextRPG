// [추가 2026-11-27] '원고로 쓰기': 장면 하나를 원고처럼 글로 쓰고 읽는다.
//   # 제목
//   문단은 빈 줄로 나눈다. {떨림:글} 같은 연출도 그대로 쓴다.
//   [삽화 #2]                         ← 원고로 다룰 수 없는 블록(삽화·조건 붙은 글). 그 자리를 지키고 그대로 남는다
//   > 선택지 글 [30분, 체력-1, 쉬기] → 장면이름
//   > 맞선다 ⟨전투⟩                   ← 전투·확률·거래는 글만 고치고 나머지는 칸 화면에서
// 원고에 안 보이는 것(조건·인카운트·다른 효과)은 같은 글(없으면 같은 순서)의 선택지에서 그대로 옮겨 온다.
(function () {
  const R = globalThis.RPG;
  const STAT = { 체력: 'hp', 기력: 'en', 마력: 'en', 돈: 'money', 경험: 'xp', '먹을 것': 'food', '최대 체력': 'maxHp', '최대 기력': 'maxEn', '최대 마력': 'maxEn' };
  const STAT_NAME = { hp: '체력', en: '기력', money: '돈', xp: '경험', food: '먹을 것', maxHp: '최대 체력', maxEn: '최대 기력' };
  const FLAGS = { 쉬기: 'rest', 정화: 'purify', 털림: 'rob', '무기 잃음': 'disarm' };
  const sign = (n) => (n > 0 ? '+' : '') + n;

  // 원고에 쓸 수 있는 효과만 글로, 나머지는 남긴다
  function doText(d) {
    const out = [], rest = {};
    for (const k in d || {}) {
      const v = d[k];
      if (k === 'time' && typeof v === 'number') out.push(v % 60 === 0 ? v / 60 + '시간' : v + '분');
      else if (STAT_NAME[k] && typeof v === 'number') out.push(STAT_NAME[k] + sign(v));
      else if (Object.values(FLAGS).includes(k) && v === true) out.push(Object.keys(FLAGS).find(x => FLAGS[x] === k));
      else if (k === 'item' && v && typeof v === 'object') for (const id in v) out.push(((R.ITEMS[id] || {}).name || id) + sign(v[id]));
      else if ((k === 'flag' || k === 'know') && (typeof v === 'string' || Array.isArray(v))) [].concat(v).forEach(x => out.push((k === 'flag' ? '기록:' : '앎:') + x));
      else if (k === 'timeTo' && typeof v === 'string') out.push(v + '까지');
      else rest[k] = v;
    }
    return { out, rest };
  }
  function parseDo(list, bad) {
    const d = {};
    const itemId = (name) => (R.ITEMS[name] ? name : Object.keys(R.ITEMS).find(id => R.ITEMS[id].name === name));
    for (const raw of list) {
      const w = raw.trim(); if (!w) continue;
      let m;
      if ((m = /^(\d+)\s*분$/.exec(w))) d.time = (d.time || 0) + Number(m[1]);
      else if ((m = /^(\d+(?:\.\d+)?)\s*시간$/.exec(w))) d.time = (d.time || 0) + Math.round(Number(m[1]) * 60);
      else if ((m = /^(\d{1,2}:\d\d)\s*까지$/.exec(w))) d.timeTo = m[1].padStart(5, '0');
      else if (FLAGS[w]) d[FLAGS[w]] = true;
      else if ((m = /^(기록|앎)\s*:\s*(.+)$/.exec(w))) { const k = m[1] === '기록' ? 'flag' : 'know'; d[k] = d[k] === undefined ? m[2].trim() : [].concat(d[k], m[2].trim()); }
      else if ((m = /^(.+?)\s*([+-]\d+)$/.exec(w)) && STAT[m[1]]) d[STAT[m[1]]] = (d[STAT[m[1]]] || 0) + Number(m[2]);
      else if (m && itemId(m[1])) (d.item = d.item || {})[itemId(m[1])] = Number(m[2]);
      else bad.push(`'${w}' — 무엇인지 모르겠습니다 (예: 30분, 2시간, 체력-1, 돈+2, 쉬기, 호밀빵+1, 기록:만남)`);
    }
    return d;
  }
  const kindOf = (c) => (c.battle ? '전투' : c.chance ? '확률' : c.shop !== undefined ? '거래' : null);

  function toText(sc, o) {
    const lines = ['# ' + (sc.title || '')];
    (sc.text || []).forEach((b, i) => {
      lines.push('');
      if (typeof b === 'string') lines.push(b);
      else lines.push(`[${b.art !== undefined ? '삽화' : b.if ? '조건 붙은 글' : '글 블록'} #${i + 1}${b.t ? ': ' + b.t.slice(0, 18) + (b.t.length > 18 ? '…' : '') : ''}]`);
    });
    if ((sc.choices || []).length) lines.push('');
    (sc.choices || []).forEach(c => {
      const k = kindOf(c);
      if (k) { lines.push(`> ${c.t || ''} ⟨${k}⟩`); return; }
      const { out, rest } = doText(c.do), extra = Object.keys(rest).length + ['need', 'show', 'enc', 'arrival'].filter(x => c[x]).length;
      const to = c.go === '@back' ? '원래 길' : c.go || '';
      const title = c.go && o.scenes[c.go] && o.scenes[c.go].title && o.scenes[c.go].title !== c.go ? ` (${o.scenes[c.go].title})` : '';
      lines.push(`> ${c.t || ''}${out.length ? ' [' + out.join(', ') + ']' : ''} → ${to}${title}${extra ? ' ⟨+조건 등 ' + extra + '⟩' : ''}`);
    });
    return lines.join('\n');
  }

  // 글 → 장면. 틀린 줄이 있으면 { bad: [...] } 만 돌려주고 바꾸지 않는다.
  function parse(text, sc, o) {
    const bad = [], made = [];
    const lines = text.replace(/\r\n/g, '\n').split('\n');
    let title = sc.title || '';
    const blocks = [], choices = [], used = new Set();
    let para = [];
    const flush = () => { if (para.length) { blocks.push(para.join(' ').trim()); para = []; } };
    lines.forEach((line, n) => {
      const t = line.trim(), at = `${n + 1}번째 줄: `;
      if (/^#\s/.test(t) || t === '#') { flush(); title = t.replace(/^#\s*/, ''); return; }
      if (!t) { flush(); return; }
      let m;
      if ((m = /^\[(?:삽화|조건 붙은 글|글 블록) #(\d+)(?::[^\]]*)?\]$/.exec(t))) {
        flush(); const b = (sc.text || [])[Number(m[1]) - 1];
        if (b === undefined || typeof b === 'string') bad.push(at + `${m[1]}번 블록이 없습니다. 이 줄은 지우거나 처음 모양대로 두세요.`); else blocks.push(b);
        return;
      }
      if (t.startsWith('>')) {
        flush();
        const body = t.slice(1).trim();
        const kind = /⟨(전투|확률|거래)⟩\s*$/.exec(body);
        const old = (txt) => { const list = sc.choices || []; let i = list.findIndex((c, j) => !used.has(j) && c.t === txt); if (i < 0 && !used.has(choices.length) && list[choices.length]) i = choices.length; if (i >= 0) used.add(i); return i >= 0 ? list[i] : null; };
        if (kind) {
          const txt = body.replace(/⟨[^⟩]*⟩\s*$/, '').trim(), c = old(txt);
          if (!c || kindOf(c) !== kind[1]) { bad.push(at + `⟨${kind[1]}⟩ 선택지는 칸 화면에서 만듭니다. 원고에서는 글만 고칠 수 있습니다.`); return; }
          choices.push(Object.assign(R.copy(c), { t: txt })); return;
        }
        const arrow = body.lastIndexOf('→');
        let head = arrow < 0 ? body : body.slice(0, arrow), to = arrow < 0 ? '' : body.slice(arrow + 1);
        // 장면 이름에는 빈칸이 없다: 첫 낱말만(뒤의 '(제목)'·⟨…⟩ 은 보기용)
        to = to.replace(/⟨[^⟩]*⟩/g, '').trim();
        to = /^원래 길/.test(to) ? '원래 길' : to.split(/\s+/)[0] || '';
        let fx = [];
        const br = /\[([^\]]*)\]\s*$/.exec(head.trim());
        if (br) { fx = br[1].split(/[,，、]/); head = head.trim().slice(0, br.index); }
        const txt = head.trim();
        if (!txt) { bad.push(at + '선택지 글이 비었습니다.'); return; }
        const sub = []; const d = parseDo(fx, sub); sub.forEach(x => bad.push(at + x));
        if (to === '원래 길') to = '@back';
        if (to && to !== '@back' && to !== '@pause' && !o.scenes[to]) { if (!o.okId(to)) { bad.push(at + `'${to}' — 장면 이름은 글자로 시작하고 빈칸 없이`); return; } made.push(to); }
        if (to === '@back' && !o.enc) { bad.push(at + "'원래 길'은 인카운트 안에서만 씁니다."); return; }
        const c0 = old(txt), c = c0 && !kindOf(c0) ? R.copy(c0) : {};
        const keepDo = c0 && !kindOf(c0) ? doText(c0.do).rest : {};
        c.t = txt; c.go = to; delete c.battle; delete c.chance; delete c.shop;
        const all = Object.assign({}, keepDo, d);
        if (Object.keys(all).length) c.do = all; else delete c.do;
        choices.push(c); return;
      }
      para.push(t);
    });
    flush();
    if (bad.length) return { bad };
    return { scene: { title, text: blocks.length ? blocks : [''], choices }, made };
  }
  // [추가 2026-11-27] 자동 완성: 글자 위치(caret)까지의 줄을 보고 고를 것을 낸다.
  //   [ … , ]  안 → 효과(30분, 체력-1, 쉬기 …)와 아이템 이름. '기록:' 뒤 → 겪은 일, '앎:' 뒤 → 지식
  //   → 뒤      → 장면 이름(제목으로도 찾는다), 인카운트면 '원래 길'
  //   {         → 글 연출 이름
  // 돌려주는 것: { from, to, items: [{ label, insert, hint }] } 또는 null
  function suggest(text, caret, o) {
    const lineStart = text.lastIndexOf('\n', caret - 1) + 1, before = text.slice(lineStart, caret);
    const after = text.slice(caret).match(/^[^\s,\]\n]*/)[0]; // 단어 가운데서 부르면 뒤쪽도 바꾼다
    const pick = (word, list) => {
      const w = word.trim().toLowerCase();
      const hit = list.filter(x => !w || x.label.toLowerCase().includes(w) || (x.hint || '').toLowerCase().includes(w));
      hit.sort((a, b) => (b.label.toLowerCase().startsWith(w) ? 1 : 0) - (a.label.toLowerCase().startsWith(w) ? 1 : 0));
      return hit.slice(0, 12);
    };
    let m;
    if ((m = /\{([^:{}]*)$/.exec(before)) && !/}/.test(m[1])) {
      const items = pick(m[1], Object.keys(R.TEXT_FX).map(k => ({ label: k, insert: k + ':', hint: R.TEXT_FX[k].feel }))
        .concat([['동행', '동행의 이름'], ['동행:이', '이/가'], ['동행:은', '은/는'], ['동행:을', '을/를'], ['동행:와', '와/과']].map(([k, h]) => ({ label: k, insert: k + '}', hint: h })))); // [추가 2026-11-28]
      return items.length ? { from: caret - m[1].length, to: caret + after.length, items } : null;
    }
    if ((m = /→\s*(\S*)$/.exec(before))) {
      const list = (o.enc ? [{ label: '원래 길', insert: '원래 길', hint: '인카운트 전에 가려던 곳' }] : [])
        .concat(Object.keys(o.scenes).map(id => ({ label: id, insert: id, hint: o.scenes[id].title || '' })));
      const items = pick(m[1], list);
      return items.length ? { from: caret - m[1].length, to: caret + after.length, items } : null;
    }
    if (/^\s*>/.test(before) && (m = /\[([^\]]*)$/.exec(before))) {
      const word = m[1].split(/[,，、]/).pop().replace(/^\s+/, '');
      let list;
      if (/^기록\s*:/.test(word)) list = (o.flags || []).map(f => ({ label: '기록:' + f, insert: '기록:' + f, hint: '겪은 일' }));
      else if (/^앎\s*:/.test(word)) list = Object.keys(R.KNOWLEDGE || {}).map(k => ({ label: '앎:' + k, insert: '앎:' + k, hint: R.KNOWLEDGE[k] }));
      else list = [
        ...['10분', '30분', '1시간', '2시간', '6시간'].map(x => ({ label: x, insert: x, hint: '걸리는 시간' })),
        ...['체력', '기력', '돈', '경험', '최대 체력', '최대 기력'].flatMap(k => ['+1', '-1'].map(s => ({ label: k + s, insert: k + s, hint: k === '경험' ? '10이 차면 특성 하나' : '' }))),
        { label: '먹을 것-1', insert: '먹을 것-1', hint: '식량 아무것이나(값싼 것부터)' },
        ...Object.keys(FLAGS).map(k => ({ label: k, insert: k, hint: { rest: '잠·모닥불(동행이 불을 돋움)', purify: '장비 저주를 풂', rob: '돈 대부분·소지품 절반', disarm: '무기를 모두 잃음' }[FLAGS[k]] })),
        { label: '기록:', insert: '기록:', hint: '겪은 일로 남김(뒤에 이름)' }, { label: '앎:', insert: '앎:', hint: '알게 됨(뒤에 지식)' }, { label: '08:00까지', insert: '08:00까지', hint: '그 시각까지 흘려보냄' },
        ...Object.keys(R.ITEMS).map(id => ({ label: R.ITEMS[id].name + '+1', insert: R.ITEMS[id].name + '+1', hint: '아이템 ' + id }))
      ];
      const items = pick(word, list);
      return items.length ? { from: caret - word.length, to: caret + after.length, items } : null;
    }
    return null;
  }
  globalThis.SCRIPT = { toText, parse, suggest };
})();
