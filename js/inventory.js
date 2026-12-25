// 소지품: 칸 · 겹치기 · 장착 · 내구도 · 바닥. 화면(DOM)을 전혀 모른다.
// 칸 하나 = { uid, id, n, dur?, noSell?, affix?, curse?, items? }   affix·curse: 장비의 추가 효과와 저주 (js/gear.js)
//   items: [추가 2026-11-28] 주머니(아이템 holds: { tag: 'food', n: 3 })에 든 것 { id: 개수 } — 칸을 차지하지 않는다
//   noSell: 되팔 수 없는 것(같은 물건이라도 따로 쌓인다)
(function (R) {
  const def = (id) => R.ITEMS[id];
  const stackOf = (id) => (def(id).dur ? 1 : def(id).stack || R.RULES.BAG.stack);

  // ── 최대 칸 ──
  // 칸을 늘리는 방법은 여기에 함수를 더하면 된다. (s) => 늘어나는 칸 수
  R.SLOT_SOURCES = [
    (s) => Object.values(s.slotBonus).reduce((a, b) => a + b, 0),            // 이야기 효과 { slots: { 이름: 2 } } — 같은 이름은 한 번만
    (s) => s.bag.reduce((a, x) => a + (def(x.id).slots || 0), 0),            // 가지고만 있어도 되는 물건 (ITEMS.slots)
    (s) => s.bag.reduce((a, x) => a + (R.isEquipped(s, x) ? def(x.id).equipSlots || 0 : 0), 0) // 장착해야 하는 물건 (ITEMS.equipSlots)
  ];
  R.bagCap = (s) => Math.min(R.RULES.BAG.max, R.SLOT_SOURCES.reduce((n, f) => n + f(s), R.RULES.BAG.base));

  // 덧주머니는 모험 중 직접 묶는 소모품. 최대 칸에서는 거래·사용 비용을 받지 않는다.
  R.bagUpgradeBlock = (s, effect) => {
    if (!effect) return null;
    const upgrade = effect.bag > 0 || (effect.item && Object.keys(effect.item).some(id =>
      effect.item[id] > 0 && R.ITEMS[id]?.use?.bag > 0));
    return upgrade && R.bagCap(s) >= R.RULES.BAG.max ? '가방 최대 칸 도달' : null;
  };

  const find = (s, uid) => s.bag.find(x => x.uid === uid);
  // ── 주머니 ── 어떤 물건만 담는 그릇. 담긴 것은 칸을 차지하지 않고, 쓰거나 내줄 때는 가방 것처럼 센다
  R.pouches = (s) => s.bag.filter(x => def(x.id).holds);
  R.pouchFill = (x) => Object.values(x.items || {}).reduce((a, b) => a + b, 0);
  R.pouchRoom = (x) => def(x.id).holds.n - R.pouchFill(x);
  R.pouchTakes = (x, id) => { const H = def(x.id).holds, d = def(id); return !!d && !d.dur && !d.equip && (!H.tag || d.tag === H.tag); };
  // 가방에 든 것과 주머니에 든 것의 종류(쓸 수 있는 물건 목록에)
  R.carriedIds = (s) => [...new Set(s.bag.map(x => x.id).concat(...R.pouches(s).map(x => Object.keys(x.items || {}).filter(k => x.items[k] > 0))))];

  // ── 조회 ──
  R.count = (s, id) => s.bag.reduce((n, x) => n + (x.id === id ? x.n : 0) + ((x.items && x.items[id]) || 0), 0);
  R.equipped = (s, slot) => s.bag.find(x => x.uid === s.equip[slot]) || null;
  R.isEquipped = (s, x) => !!def(x.id).equip && s.equip[def(x.id).equip] === x.uid;
  R.hasRoom = function (s, id, n, noSell) {
    const free = s.bag.reduce((a, x) => a + (x.id === id && !x.noSell === !noSell ? stackOf(id) - x.n : 0), 0) + Math.max(0, R.bagCap(s) - s.bag.length) * stackOf(id)
      + (noSell ? 0 : R.pouches(s).filter(p => R.pouchTakes(p, id)).reduce((a, p) => a + R.pouchRoom(p), 0)); // [추가 2026-11-28] 자리가 없으면 맞는 주머니에
    return free >= n;
  };

  // ── 넣기 · 빼기 ──
  // 자리가 없으면 바닥에 둔다. 바닥에 둔 수를 돌려준다.
  R.give = function (s, id, n, dur, noSell, extra) { // extra: { affix, curse } — 주면 저절로 장착하지 않는다
    const max = stackOf(id);
    const make = (k) => Object.assign({ uid: ++s.uid, id, n: k }, def(id).dur ? { dur: dur || def(id).dur } : {}, noSell ? { noSell: true } : {}, extra || {});
    for (const x of s.bag) if (x.id === id && !x.noSell === !noSell && n > 0) { const k = Math.min(n, max - x.n); if (k > 0) { x.n += k; n -= k; } }
    let dropped = 0;
    while (n > 0) {
      const x = make(Math.min(n, max));
      n -= x.n;
      // [추가 2026-11-28] 칸이 모자라면 맞는 주머니에 먼저
      for (const p of R.pouches(s)) { if (s.bag.length < R.bagCap(s) || noSell || !R.pouchTakes(p, id)) break; const k = Math.min(x.n, R.pouchRoom(p)); if (k > 0) { (p.items = p.items || {})[id] = (p.items[id] || 0) + k; x.n -= k; } }
      if (!x.n) continue;
      if (s.bag.length < R.bagCap(s)) {
        s.bag.push(x);
        const slot = def(id).equip;
        if (slot && !extra && s.mode !== 'battle' && !R.equipped(s, slot)) s.equip[slot] = x.uid;
      } else { s.ground.push(x); dropped += x.n; }
    }
    return dropped;
  };
  R.remove = function (s, x) {
    for (const k in s.equip) if (s.equip[k] === x.uid) delete s.equip[k];
    s.bag.splice(s.bag.indexOf(x), 1);
    R.refreshTraits(s);
  };
  R.take = function (s, id, n) {
    for (const x of s.bag.filter(x => x.id === id).sort((a, b) => a.n - b.n)) {
      const k = Math.min(n, x.n);
      x.n -= k; n -= k;
      if (!x.n) R.remove(s, x);
    }
    for (const p of R.pouches(s)) { if (n <= 0) break; const k = Math.min(n, (p.items && p.items[id]) || 0); if (k) { p.items[id] -= k; n -= k; if (!p.items[id]) delete p.items[id]; } } // [추가 2026-11-28] 주머니에서도
  };
  // [추가 2026-11-28] 주머니에 넣기(가방의 한 칸에서, 들어가는 만큼) / 꺼내기(그 물건 전부, 가방에 자리가 있는 만큼)
  R.putIn = function (s, uid, pouchUid) {
    const x = find(s, uid), p = find(s, pouchUid);
    if (!x || !p || x === p || !def(p.id).holds || !R.pouchTakes(p, x.id) || x.noSell) return false;
    const k = Math.min(x.n, R.pouchRoom(p)); if (k <= 0) return false;
    (p.items = p.items || {})[x.id] = (p.items[x.id] || 0) + k; x.n -= k; if (!x.n) R.remove(s, x);
    return true;
  };
  R.takeOut = function (s, pouchUid, id) {
    const p = find(s, pouchUid), have = p && p.items && p.items[id];
    if (!have) return false;
    const keep = p.items; p.items = {}; // 자리를 셀 때 이 주머니는 빼고
    let k = have; while (k > 0 && !R.hasRoom(s, id, k)) k--;
    p.items = keep; if (!k) return false;
    p.items[id] -= k; if (!p.items[id]) delete p.items[id];
    const saved = p.items; p.items = Object.assign({}, saved, { [id]: def(p.id).holds.n }); // give 가 이 주머니로 되돌려 넣지 않게 잠깐 가득 찬 것으로
    R.give(s, id, k); p.items = saved;
    return true;
  };
  // 내구도 1 소모. 부서지면 true
  R.wear = function (s, x) {
    x.dur -= (x.curse && R.CURSES[x.curse].wear) || 1;
    if (x.dur > 0) return false;
    R.remove(s, x);
    return true;
  };

  // ── 플레이어 조작 ── 장착은 전투 중에도 차례를 쓰지 않는다.
  R.toggleEquip = function (s, uid) {
    const x = find(s, uid), slot = x && def(x.id).equip;
    if (!slot) return false;
    const before = s.equip[slot], now = find(s, before);
    if (now && R.isStuck(s, now)) return false; // 저주: 벗을 수 없다
    if (before === uid) delete s.equip[slot]; else s.equip[slot] = uid;
    // 칸을 늘려 주던 장비를 벗어 넘치게 되면 되돌린다.
    if (s.bag.length > R.bagCap(s)) { if (before) s.equip[slot] = before; else delete s.equip[slot]; return false; }
    R.refreshTraits(s);
    if (R.isStuck(s, x)) { // 걸친 뒤에야 안다
      if (s.mode === 'battle') R.battleNote(s, R.itemHint(s, x), 'hurt'); else R.record(s, { pick: R.itemName(x), notes: [{ t: R.itemHint(s, x), k: 'bad' }] });
    }
    return true;
  };
  R.drop = function (s, uid) {
    const x = find(s, uid);
    if (!x || !['scene', 'result'].includes(s.mode) || R.isStuck(s, x) || R.pouchFill(x)) return false; // [수정 2026-11-28] 전투 결과 창에서도 // [수정 2026-11-28] 든 것이 있는 주머니는 비워야
    const equip = Object.assign({}, s.equip), i = s.bag.indexOf(x);
    R.remove(s, x);
    if (s.bag.length > R.bagCap(s)) { s.bag.splice(i, 0, x); s.equip = equip; return false; }
    s.ground.push(x);
    return true;
  };
  R.pickUp = function (s, uid) {
    const x = s.ground.find(x => x.uid === uid);
    if (!x || !['scene', 'result'].includes(s.mode) || !R.hasRoom(s, x.id, x.n, x.noSell)) return false; // [수정 2026-11-28] 전투 결과 창에서도
    s.ground.splice(s.ground.indexOf(x), 1);
    R.give(s, x.id, x.n, x.dur, x.noSell, x.affix || x.curse ? { affix: x.affix, curse: x.curse } : undefined);
    return true;
  };
})(globalThis.RPG = globalThis.RPG || {});
