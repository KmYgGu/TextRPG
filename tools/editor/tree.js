// [추가 2026-11-27] 장면 옆의 세로 흐름도: 오는 장면 → 지금 장면 → 선택지마다 가는 장면 → 그다음 장면들.
// 누르면 그 장면으로, 갈 곳이 비었거나 없는 장면이면 [＋ 이어 쓰기].
(function () {
  const R = globalThis.RPG;
  // 장면에서 나가는 길: [{ label, kind, to, sub }]
  function exits(sc) {
    const out = [];
    (sc.route || []).forEach(r => out.push({ label: r.if ? '조건이 맞으면' : '그 밖에', kind: 'route', to: r.deck ? null : r.go, sub: r.deck ? `카드 묶음 ${r.deck}` : '' }));
    (sc.choices || []).forEach((c, i) => {
      const base = { label: c.t || '(빈 선택지)', i, c };
      if (c.battle) [['win', '이기면'], ['fled', '도망치면'], ['talked', '회유하면'], ['gone', '달아나면']].forEach(([k, l]) => { if (c.battle[k]) out.push(Object.assign({}, base, { kind: 'battle', to: c.battle[k], sub: '⚔ ' + l })); });
      else if (c.chance) [['win', '성공'], ['lose', '실패']].forEach(([k, l]) => out.push(Object.assign({}, base, { kind: 'chance', to: c.chance[k], sub: `🎲 ${l}${k === 'win' ? ' ' + Math.round(c.chance.p * 100) + '%' : ''}` })));
      else if (c.shop !== undefined) out.push(Object.assign({}, base, { kind: 'shop', to: null, sub: '거래' }));
      else out.push(Object.assign({}, base, { kind: 'go', to: c.go || '', sub: c.enc ? `가는 길 인카운트 ${Math.round(c.enc.p * 100)}%` : '' }));
    });
    (sc.timed || []).forEach(x => out.push({ label: `${x.day ? x.day + '일째 ' : ''}${x.after} 지나면`, kind: 'timed', to: x.go, sub: '' }));
    return out;
  }
  const targets = (sc) => exits(sc).map(e => e.to).filter(Boolean);

  function render(el, o) {
    const { h, D, cur } = o, sc = D.scenes[cur];
    if (!sc) { el.replaceChildren(); return; }
    const name = (id) => (id === '@back' ? '↩ 원래 가려던 곳' : id === '@pause' ? '⏸ 이야기를 멈추고 길로' : (D.scenes[id] && D.scenes[id].title) || id);
    const node = (id, cls) => {
      if (id === '@back' || id === '@pause') return h('span', { class: 'tnode back ' + (cls || '') }, name(id));
      if (!D.scenes[id]) return h('button', { type: 'button', class: 'tnode miss ' + (cls || ''), title: '이 이름의 장면을 만들고 엽니다', onclick: () => o.make(id) }, '＋ ' + id);
      const bad = o.bad(id), end = D.scenes[id].death !== undefined ? ' ☠' : D.scenes[id].end !== undefined ? ' ■' : '';
      return h('button', { type: 'button', class: 'tnode ' + (cls || '') + (bad ? ' err' : ''), title: id, onclick: () => o.go(id) }, name(id) + end + (bad ? ' ⚠' : ''));
    };
    const from = Object.keys(D.scenes).filter(k => targets(D.scenes[k]).includes(cur));
    const rows = exits(sc).map(e => {
      const after = e.to && D.scenes[e.to] ? [...new Set(targets(D.scenes[e.to]))].filter(x => x !== cur) : [];
      return h('li', { class: 'tbranch ' + e.kind },
        h('div', { class: 'tchoice' }, e.label, e.sub ? h('small', {}, e.sub) : null),
        e.to === null ? null : e.to === '' ? h('button', { type: 'button', class: 'tnode miss', onclick: () => o.write(e.c) }, '＋ 이어 쓰기') : node(e.to),
        after.length ? h('div', { class: 'tafter' }, after.slice(0, 5).map(x => node(x, 'small')), after.length > 5 ? h('span', { class: 'hint' }, `외 ${after.length - 5}`) : null) : null);
    });
    el.replaceChildren(
      h('div', { class: 'thead' }, '흐름'),
      from.length ? h('div', { class: 'tfrom' }, from.map(k => node(k, 'small'))) : h('div', { class: 'hint' }, cur === D.start ? '▶ 시작' : '오는 장면 없음'),
      h('div', { class: 'tdown' }, '↓'),
      h('div', { class: 'tnode now' + (o.bad(cur) ? ' err' : '') }, (sc.title || cur) + (sc.death !== undefined ? ' ☠' : sc.end !== undefined ? ' ■' : '')),
      rows.length ? h('ul', { class: 'ttree' }, rows) : h('p', { class: 'hint' }, sc.death !== undefined ? '여기서 죽는다' : sc.end !== undefined ? '장이 끝난다' : '선택지가 없습니다'),
      sc.death === undefined && sc.end === undefined && !sc.route ? h('button', { type: 'button', class: 'tnode miss', onclick: () => o.write(null) }, '＋ 선택지와 다음 장면') : null);
  }
  globalThis.TREE = { render, exits };
})();
