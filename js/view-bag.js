// 인벤토리 칸. 선택지 칸 자리에 대신 나타난다.
(function (R) {
  const el = R.el, esc = R.esc;
  let picked = null; // 고른 물건의 uid
  let fresh = new Set(); // [추가 2026-11-28] 이번에 새로 들어온 물건(화면이 넘겨준다)

  function tile(s, x, where) {
    const d = R.ITEMS[x.id], on = where === 'bag' && R.isEquipped(s, x);
    const b = el('button', 'slot' + (picked === x.uid ? ' on' : '') + (fresh.has(x.uid) ? ' fresh' : '')); // [수정 2026-11-28] fresh: 새로 들어온 물건
    b.append(R.artNode(d.art || x.id, 'icon'));
    if (on) b.append(el('span', 'eq' + (R.isStuck(s, x) ? ' stuck' : ''), 'E'));
    if (d.dur) {
      const g = el('span', 'dur');
      for (let i = d.dur; i > 0; i--) g.append(el('i', i <= x.dur ? 'fill' : ''));
      b.append(g);
    }
    if (x.n > 1) b.append(el('span', 'num', '×' + x.n));
    if (d.holds) { b.dataset.pouch = x.uid; b.append(el('span', 'num', `${R.pouchFill(x)}/${d.holds.n}`)); } // [추가 2026-11-28] 주머니: 든 수/담는 수
    b.setAttribute('aria-label', [R.itemName(x), x.n > 1 && x.n + '개', on && '장착 중', d.dur && `내구도 ${x.dur}/${d.dur}`].filter(Boolean).join(', '));
    b.setAttribute('aria-pressed', picked === x.uid);
    return b;
  }

  // run(fn): 상태를 바꾸는 일을 하고 다시 그린다 / act(id): 전투 행동
  R.renderBag = function (box, s, { run, act, redraw, fresh: f }) {
    fresh = new Set(f || []);
    box.innerHTML = '';
    const cap = R.bagCap(s), battle = s.mode === 'battle', scene = s.mode === 'scene' || s.mode === 'result'; // [수정 2026-11-28] 전투 결과 창에서도 줍고 버리고 쓴다
    const grid = (list, where, empty) => {
      const g = el('div', 'slots');
      list.forEach(x => { const t = tile(s, x, where); t.onclick = () => { if (t._dragged) return; picked = picked === x.uid ? null : x.uid; redraw(); }; if (where === 'bag') dragToPouch(s, t, x, run); g.append(t); });
      for (let i = 0; i < empty; i++) g.append(el('span', 'slot empty'));
      return g;
    };
    box.append(grid(s.bag, 'bag', Math.max(0, cap - s.bag.length)));
    if (s.ground.length) box.append(el('div', 'group', '바닥 — 다음 선택을 하면 두고 떠난다'), grid(s.ground, 'ground', 0));

    const inBag = s.bag.find(x => x.uid === picked), onGround = s.ground.find(x => x.uid === picked), x = inBag || onGround;
    const info = el('div', 'iteminfo');
    if (!x) info.innerHTML = '<p class="sys">물건을 누르면 자세히 볼 수 있다.</p>';
    else {
      const d = R.ITEMS[x.id];
      const facts = [d.dmg && `피해 ${d.dmg}`, d.dur && `내구도 ${x.dur}/${d.dur}`, d.effect].filter(Boolean).join(' · ');
      info.innerHTML = `<p><b>${esc(R.itemName(x))}</b> <span class="sys">${esc(facts)}</span></p><p class="sys">${esc([d.desc, R.itemHint(s, x)].filter(Boolean).join(' '))}</p>`;
      const row = el('div', 'row');
      const add = (label, fn, off) => { const b = el('button', '', esc(label)); b.disabled = !!off; b.onclick = fn; row.append(b); };
      if (onGround) add(R.hasRoom(s, x.id, x.n, x.noSell) ? '줍기' : '칸 부족', () => run(() => { R.pickUp(s, x.uid); R.play('item_get'); }), !scene || !R.hasRoom(s, x.id, x.n, x.noSell));
      else {
        const on = R.isEquipped(s, x);
        if (d.equip) { const now = R.equipped(s, d.equip), stuck = now && R.isStuck(s, now); add(on ? '해제' : '장착', () => run(() => { R.toggleEquip(s, x.uid); R.play('equip'); }), stuck); }
        if (battle && R.battleItem(x.id)) add('사용 (차례 사용)', () => act('item:' + x.id));
        if (scene && d.use) {
          const why = R.bagUpgradeBlock(s, d.use);
          add(why || '사용', () => run(() => R.useItem(s, x.id)), why);
        }
        if (scene) add(R.pouchFill(x) ? '비워야 내려놓는다' : '내려놓기', () => run(() => { R.drop(s, x.uid); R.play('item_lost'); }), R.isStuck(s, x) || R.pouchFill(x));
        // [추가 2026-11-28] 주머니에 넣기(끌어다 놓아도 된다) / 주머니 안의 것 꺼내기·쓰기
        R.pouches(s).filter(p => p !== x && R.pouchTakes(p, x.id) && R.pouchRoom(p) > 0).forEach(p => add(`${R.ITEMS[p.id].name}에 넣기`, () => run(() => R.putIn(s, x.uid, p.uid))));
        if (d.holds) {
          const inside = el('div', 'pouchlist'), ids = Object.keys(x.items || {}).filter(k => x.items[k] > 0);
          if (!ids.length) inside.append(el('p', 'sys', '비어 있다. 먹을 것을 이 주머니로 끌어다 놓으면 담긴다.'));
          ids.forEach(k => { const r = el('div', 'row'); r.append(R.artNode(R.ITEMS[k].art || k, 'icon'), el('span', '', `${esc(R.ITEMS[k].name)} ×${x.items[k]}`));
            const b1 = el('button', '', '꺼내기'); b1.onclick = () => run(() => R.takeOut(s, x.uid, k)); b1.disabled = !R.hasRoom(s, k, 1) && !s.bag.some(y => y.id === k); r.append(b1);
            if (scene && R.ITEMS[k].use) { const why = R.bagUpgradeBlock(s, R.ITEMS[k].use); const b2 = el('button', '', why || '사용'); b2.disabled = !!why; b2.onclick = () => run(() => R.useItem(s, k)); r.append(b2); }
            if (battle && R.battleItem(k)) { const b3 = el('button', '', '사용 (차례 사용)'); b3.onclick = () => act('item:' + k); r.append(b3); }
            inside.append(r); });
          info.append(inside);
        }
      }
      info.append(row);
    }
    box.append(info);
  };
  R.resetBagView = () => { picked = null; };
  // [추가 2026-11-28] 먹을 것을 주머니로 끌어다 놓기(마우스·손가락). 조금만 움직이면 그냥 누른 것으로
  function dragToPouch(s, t, x, run) {
    if (!R.pouches(s).some(p => p !== x && R.pouchTakes(p, x.id))) return;
    t.style.touchAction = 'none';
    t.addEventListener('pointerdown', (e) => {
      if (e.button) return;
      const x0 = e.clientX, y0 = e.clientY; let ghost = null; t._dragged = false;
      const targets = () => [...document.querySelectorAll('.slot[data-pouch]')].filter(b => +b.dataset.pouch !== x.uid);
      const move = (m) => {
        if (!ghost && Math.hypot(m.clientX - x0, m.clientY - y0) < 8) return;
        if (!ghost) { ghost = t.cloneNode(true); ghost.className = 'slot dragghost'; document.body.append(ghost); targets().forEach(b => b.classList.add('droptarget')); t._dragged = true; }
        ghost.style.left = m.clientX + 'px'; ghost.style.top = m.clientY + 'px';
      };
      const up = (u) => {
        removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up);
        if (!ghost) return;
        ghost.remove(); targets().forEach(b => b.classList.remove('droptarget'));
        const on = document.elementFromPoint(u.clientX, u.clientY), p = on && on.closest('.slot[data-pouch]');
        if (p && +p.dataset.pouch !== x.uid) run(() => { R.putIn(s, x.uid, +p.dataset.pouch); R.play('item_get'); });
        setTimeout(() => { t._dragged = false; }, 0);
      };
      addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);
    });
  }
})(globalThis.RPG = globalThis.RPG || {});
