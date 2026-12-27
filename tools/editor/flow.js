// 이야기 흐름 노드 보기. 왼쪽에서 오른쪽으로 이야기가 흐른다.
(function () {
  const R = globalThis.RPG, SVG = 'http://www.w3.org/2000/svg', W = 230, GX = 120, GY = 26;
  const view = { x: 30, y: 30, k: 0.8, fitted: false };
  let picked = null;
  const keys = (o) => Object.keys(o || {}), list = (v) => (v === undefined ? [] : [].concat(v));

  // 장면에서 나가는 길 [{ to, label, kind }]
  function outs(sc) {
    const o = [];
    (sc.timed || []).forEach(x => o.push({ to: x.go, label: `${x.day > 1 ? x.day + '일째 ' : ''}${x.after} 이후`, kind: 'timed' }));
    // [수정 2026-11-26] 갈림 장면(route): 조건이 맞는 첫 길 / 카드 묶음(deck)은 그 묶음의 장면 모두
    (sc.route || []).forEach(r => { if (r.deck) ((R.DECKS[r.deck] || {}).cards || []).forEach(id => o.push({ to: id, label: `카드 ${r.deck}`, kind: 'cond' })); else o.push({ to: r.go, label: r.if ? '조건이 맞으면' : '그 밖에', kind: r.if ? 'cond' : '' }); });
    (sc.choices || []).forEach(c => {
      const t = c.t || '(빈 선택지)', cond = c.show || c.need ? 'cond' : '';
      if (c.battle) [['win', '이김'], ['fled', '도망'], ['talked', '회유'], ['gone', '상대가 달아남']].forEach(([k, n]) => o.push({ to: c.battle[k], label: `${t} → ${n}`, kind: 'battle' }));
      else if (c.chance) { o.push({ to: c.chance.win, label: `${t} → 성공 ${Math.round(c.chance.p * 100)}%`, kind: 'chance' }, { to: c.chance.lose, label: `${t} → 실패`, kind: 'chance' }); }
      else if (c.shop === undefined) {
        o.push({ to: c.go, label: t, kind: cond });
        if (c.twist?.quietGo) o.push({ to: c.twist.quietGo, label: t + ' → 무효', kind: 'chance' });
        if (c.twist?.luckyGo) o.push({ to: c.twist.luckyGo, label: t + ' → 뜻밖의 행운', kind: 'chance' });
      }
    });
    return o;
  }
  // 장면에 얽힌 것들 [{ tab, id, text, sign }]
  function things(sc) {
    const m = new Map(), name = (tab, id) => { const T = { items: R.ITEMS, knowledge: R.KNOWLEDGE, deaths: R.DEATHS, ends: R.ENDS, shops: R.SHOPS, enemies: R.ENEMIES }[tab], x = T[id]; return x === undefined ? id + ' (없음)' : typeof x === 'string' ? (x.length > 16 ? x.slice(0, 15) + '…' : x) : x.name || id; };
    const add = (tab, id, sign) => { if (!id) return; const k = tab + id + sign; if (!m.has(k)) m.set(k, { tab, id, sign, text: name(tab, id) }); };
    const eff = (e) => { if (!e) return; for (const i in e.item || {}) add('items', i, e.item[i] > 0 ? '+' : '−'); if (e.weapon) add('items', e.weapon.id || e.weapon, '+'); list(e.know).forEach(i => add('knowledge', i, '+')); keys(e.shop).forEach(i => add('shops', i, '')); };
    const cond = (c) => { if (!c) return; keys(c.item).forEach(i => add('items', i, '?')); list(c.know).forEach(i => add('knowledge', i, '?')); list(c.not).forEach(i => { if (R.KNOWLEDGE[i]) add('knowledge', i, '?'); }); };
    eff(sc.on);
    (sc.text || []).forEach(b => b && cond(b.if));
    (sc.choices || []).forEach(c => { eff(c.do); eff(c.twist?.reward); cond(c.show); cond(c.need); if (c.shop) add('shops', c.shop, ''); if (c.battle) add('enemies', c.battle.enemy, ''); if (c.hpDeath) add('deaths', c.hpDeath, ''); });
    if (sc.hpDeath) add('deaths', sc.hpDeath, '');
    if (sc.death) add('deaths', sc.death, '');
    if (sc.end) add('ends', sc.end, '');
    return [...m.values()];
  }

  function layout(C) {
    const S = C.scenes, depth = {}, order = [];
    const bfs = (id, d) => { const q = [[id, d]]; while (q.length) { const [x, n] = q.shift(); if (!S[x] || depth[x] !== undefined) continue; depth[x] = n; order.push(x); outs(S[x]).forEach(e => q.push([e.to, n + 1])); } };
    bfs(C.start, 0);
    const lost = keys(S).filter(x => depth[x] === undefined);
    const far = Math.max(0, ...Object.values(depth));
    lost.forEach(x => { depth[x] = far + 1; order.push(x); });
    const cols = [];
    order.forEach(x => (cols[depth[x]] = cols[depth[x]] || []).push(x));
    const ins = {};
    order.forEach(x => outs(S[x]).forEach(e => { (ins[e.to] = ins[e.to] || []).push(x); }));
    const pos = {}, mark = () => cols.forEach(c => c.forEach((x, i) => { pos[x] = i - c.length / 2; }));
    mark();
    const avg = (a) => (a.length ? a.reduce((n, x) => n + pos[x], 0) / a.length : null);
    for (let n = 0; n < 4; n++) {
      cols.forEach((c, d) => { const v = {}; c.forEach(x => { const a = avg((n % 2 ? outs(S[x]).map(e => e.to).filter(y => depth[y] > d) : (ins[x] || []).filter(y => depth[y] < d))); v[x] = a === null ? pos[x] : a; }); c.sort((a, b) => v[a] - v[b]); mark(); });
    }
    // 너무 긴 세로줄은 여러 줄로 나눈다
    const wide = [];
    cols.forEach(c => { const n = Math.ceil(c.length / 8), m = Math.ceil(c.length / n); for (let i = 0; i < c.length; i += m) wide.push(c.slice(i, i + m)); });
    return { cols: wide, lost: new Set(lost) };
  }

  globalThis.FLOW = {
    reset() { view.fitted = false; picked = null; },
    render(box, C, api, find) {
      const h = api.h;
      const wrap = h('div', { class: 'flow' }), plane = h('div', { class: 'plane' }), svg = document.createElementNS(SVG, 'svg');
      svg.classList.add('wires'); plane.append(svg); wrap.append(plane);
      const count = h('span', { class: 'hint' });
      const search = h('input', { placeholder: '장면 찾기', oninput: () => { const v = search.value.trim(); const id = v && keys(C.scenes).find(x => (x + ' ' + C.scenes[x].title).includes(v)); if (id) { choose(id); center(id); } } });
      box.replaceChildren(h('div', { class: 'flowbar' }, api.which, search, h('button', { onclick: () => zoom(1.2) }, '＋'), h('button', { onclick: () => zoom(1 / 1.2) }, '－'), h('button', { onclick: fit }, '전체 보기'), h('button', { onclick: () => center(C.start) }, '시작으로'), count,
        h('span', { class: 'legend' }, ...[['', '선택'], ['cond', '조건 있음'], ['battle', '전투'], ['chance', '확률'], ['timed', '시간이 되면'], ['back', '되돌아감']].map(([k, t]) => h('span', { class: 'lg ' + k }, t)))), wrap);

      const { cols, lost } = layout(C), nodes = {}, rect = {};
      const jump = { items: '🎒', knowledge: '💡', deaths: '💀', ends: '🏁', shops: '🏪', enemies: '⚔' };
      const encs = (sc) => (sc.choices || []).filter(c => c.enc).map(c => `${Math.round(c.enc.p * 100)}%`);
      const mk = (id, sc) => {
        const errs = api.errs().filter(e => e.scene === id);
        const n = h('div', { class: 'node' + (id === C.start ? ' first' : '') + (sc.end ? ' end' : '') + (sc.checkpoint ? ' cp' : '') + (errs.length ? ' err' : '') });
        n.append(h('button', { class: 'ttl', title: '장면 열기', onclick: () => api.go(id) }, sc.title || id, h('small', {}, id), errs.length ? ' ⚠' : ''));
        const plain = (sc.text || []).map(b => (typeof b === 'string' ? b : b.t || '')).find(Boolean) || '';
        n.append(h('p', { class: 'snip' }, R.plainText(plain).slice(0, 44) + (plain.length > 44 ? '…' : '')));
        const th = things(sc);
        if (th.length) n.append(h('div', { class: 'chips' }, th.map(x => h('button', { class: 'chip ' + x.tab + (x.sign === '?' ? ' need' : ''), title: (x.sign === '?' ? '조건: ' : x.sign === '+' ? '얻음: ' : x.sign === '−' ? '잃음: ' : '') + x.text, onclick: (e) => { e.stopPropagation(); api.entry(x.tab, x.id); } }, `${jump[x.tab]}${x.sign}${x.text}`))));
        const en = encs(sc);
        if (en.length) n.append(h('div', { class: 'chips' }, h('button', { class: 'chip enc', title: '이 장면에서 나가는 길에 랜덤 인카운트가 있다', onclick: (e) => { e.stopPropagation(); api.enc(); } }, '🎲 ' + en.join(' · '))));
        n.onclick = (e) => { if (!e.target.closest('button')) choose(picked === id ? null : id); };
        n.dataset.id = id;
        return n;
      };
      cols.forEach((c, d) => c.forEach(id => { const n = mk(id, C.scenes[id]); if (lost.has(id)) n.classList.add('lost'); n.style.left = d * (W + GX) + 'px'; n.style.width = W + 'px'; plane.append(n); nodes[id] = n; }));
      // 아직 없는 장면
      const ghosts = {};
      keys(C.scenes).forEach(id => outs(C.scenes[id]).forEach(e => { if (e.to && !C.scenes[e.to]) ghosts[e.to] = id; }));
      keys(ghosts).forEach(id => { const n = ['@back','@pause'].includes(id) ? h('div', { class: 'node end' }, h('span', { class: 'ttl' }, id === '@pause' ? '이야기 잠시 멈춤' : '원래 가려던 곳으로')) : h('div', { class: 'node ghost' }, h('button', { class: 'ttl', onclick: () => api.make(id) }, `${id}`, h('small', {}, '아직 없음 — 눌러서 만들기'))); n.style.left = cols.length * (W + GX) + 'px'; n.style.width = W + 'px'; plane.append(n); nodes[id] = n; });
      if (keys(ghosts).length) cols.push(keys(ghosts));

      let maxY = 0;
      const hs = cols.map(c => c.reduce((n, id) => n + nodes[id].offsetHeight + GY, -GY)), tall = Math.max(...hs);
      cols.forEach((c, d) => { let y = (tall - hs[d]) / 2; c.forEach(id => { const n = nodes[id]; n.style.top = y + 'px'; rect[id] = { x: d * (W + GX), y, w: W, h: n.offsetHeight }; y += n.offsetHeight + GY; maxY = Math.max(maxY, y); }); });
      const full = { w: cols.length * (W + GX), h: maxY };
      svg.setAttribute('width', full.w + 400); svg.setAttribute('height', full.h + 400);
      svg.innerHTML = '<defs><marker id="arr" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L8 4L0 8z" fill="context-stroke"/></marker></defs>';

      // 선: 같은 두 장면 사이는 하나로 묶는다
      const wires = new Map();
      keys(C.scenes).forEach(id => outs(C.scenes[id]).forEach(e => { if (!rect[e.to]) return; const k = id + '>' + e.to, w = wires.get(k) || { a: id, b: e.to, labels: [], kind: e.kind }; w.labels.push(e.label); if (w.kind !== e.kind) w.kind = w.kind || e.kind; wires.set(k, w); }));
      for (const w of wires.values()) {
        const A = rect[w.a], B = rect[w.b], back = B.x <= A.x;
        const p = document.createElementNS(SVG, 'path');
        const sx = A.x + A.w, sy = A.y + Math.min(A.h / 2, 40), tx = back ? B.x + B.w / 2 : B.x, ty = back ? B.y + B.h : B.y + Math.min(B.h / 2, 24);
        const dip = Math.max(sy, ty) + 60;
        p.setAttribute('d', back ? `M${sx} ${sy} C${sx + 70} ${dip} ${tx + 40} ${dip} ${tx} ${ty + 2}` : `M${sx} ${sy} C${sx + GX * 0.55} ${sy} ${tx - GX * 0.55} ${ty} ${tx - 2} ${ty}`);
        p.setAttribute('class', 'wire ' + (w.kind || '') + (back ? ' back' : ''));
        p.setAttribute('marker-end', 'url(#arr)');
        const tt = document.createElementNS(SVG, 'title'); tt.textContent = `${C.scenes[w.a].title} → ${(C.scenes[w.b] || { title: w.b }).title}\n` + w.labels.join('\n'); p.append(tt);
        svg.append(p); w.el = p;
      }
      count.textContent = `장면 ${keys(C.scenes).length} · 이어진 길 ${wires.size}${lost.size ? ` · 갈 수 없는 장면 ${lost.size}` : ''}`;

      const pop = h('div', { class: 'paths', hidden: true }); wrap.append(pop);
      function choose(id) {
        picked = id;
        plane.classList.toggle('picking', !!id);
        for (const k in nodes) nodes[k].classList.remove('on', 'near');
        for (const w of wires.values()) { const hit = id && (w.a === id || w.b === id); w.el.classList.toggle('on', !!hit); if (hit) { nodes[w.a].classList.add('near'); nodes[w.b].classList.add('near'); svg.append(w.el); } }
        pop.hidden = !id;
        if (!id || !nodes[id]) return;
        nodes[id].classList.add('on');
        const row = (w, other) => h('button', { onclick: () => { choose(other); center(other); } }, (C.scenes[other] || { title: other }).title, h('small', {}, w.labels.join(' / ')));
        const all = [...wires.values()];
        pop.replaceChildren(h('b', {}, (C.scenes[id] || { title: id }).title), C.scenes[id] ? h('button', { class: 'main', onclick: () => api.go(id) }, '장면 열기') : '',
          h('p', { class: 'hint' }, '여기로 오는 길'), ...all.filter(w => w.b === id).map(w => row(w, w.a)), h('p', { class: 'hint' }, '여기서 가는 길'), ...all.filter(w => w.a === id).map(w => row(w, w.b)));
      }
      const apply = () => { plane.style.transform = `translate(${view.x}px,${view.y}px) scale(${view.k})`; };
      function zoom(m, cx, cy) { const b = wrap.getBoundingClientRect(); cx = cx === undefined ? b.width / 2 : cx; cy = cy === undefined ? b.height / 2 : cy; const k = Math.max(0.15, Math.min(2, view.k * m)); view.x = cx - (cx - view.x) * k / view.k; view.y = cy - (cy - view.y) * k / view.k; view.k = k; apply(); }
      function fit() { const b = wrap.getBoundingClientRect(); view.k = Math.max(0.15, Math.min(1, (b.width - 40) / full.w, (b.height - 40) / full.h)); view.x = (b.width - full.w * view.k) / 2; view.y = (b.height - full.h * view.k) / 2; apply(); }
      function center(id) { const r = rect[id]; if (!r) return; const b = wrap.getBoundingClientRect(); if (view.k < 0.6) view.k = 0.8; view.x = b.width / 2 - (r.x + r.w / 2) * view.k; view.y = b.height / 2 - (r.y + r.h / 2) * view.k; apply(); }
      wrap.addEventListener('wheel', (e) => { if (e.target.closest('.paths')) return; e.preventDefault(); const b = wrap.getBoundingClientRect(); zoom(e.deltaY < 0 ? 1.12 : 1 / 1.12, e.clientX - b.left, e.clientY - b.top); }, { passive: false });
      flowTools(C,api,nodes,wires,choose,()=>picked,center);
      let drag = null;
      wrap.addEventListener('pointerdown', (e) => { if (e.target.closest('button, .paths')) return; drag = { x: e.clientX - view.x, y: e.clientY - view.y, sx: e.clientX, sy: e.clientY, id: e.pointerId }; });
      wrap.addEventListener('pointermove', (e) => { if (!drag || drag.id !== e.pointerId) return; if (!drag.far && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < 4) return; if (!drag.far) { drag.far = true; wrap.setPointerCapture(e.pointerId); wrap.classList.add('drag'); } view.x = e.clientX - drag.x; view.y = e.clientY - drag.y; apply(); });
      const up = () => { drag = null; wrap.classList.remove('drag'); };
      wrap.addEventListener('pointerup', up); wrap.addEventListener('pointercancel', up);
      if (!view.fitted) { view.fitted = true; center(C.start); } else apply();
      if (find && nodes[find]) { choose(find); center(find); } else choose(picked && nodes[picked] ? picked : null);
    }
  };
})();
