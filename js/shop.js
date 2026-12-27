// 상인. 값 = ITEMS.price (구입가, 0이면 값어치 없음)
(function (R) {
  R.SHOPS = {};
  // 상인 종류. full: 제값에 사 주는 물건 (item, 값) => 예/아니오 / bonus: 값에 더 얹어 주는 돈
  // 어디에도 해당하지 않으면 구입가 - 1 에 산다.
  const weapon = (d) => d.equip === 'weapon' || d.tag === 'weapon', armor = (d) => d.equip === 'armor' || d.tag === 'armor', food = (d) => d.tag === 'food';
  const soft = (d) => armor(d) && ['cloth', 'leather'].includes(d.material); // [추가 2026-11-28] 방어구 재질 material: cloth 천 · leather 가죽 · metal 쇠
  // sells: [추가 2026-11-28] 상인 자료에 random: n 이 있으면 이 물건들 중에서 n 가지를 판마다 무작위로 들여놓는다(R.rollStock)
  R.SHOP_KINDS = {
    peddler: { name: '잡상인', full: (d, p) => p === 1, sells: (d, p) => p <= 2 && !d.equip },
    village: { name: '마을 상인', full: (d, p) => p === 1, sells: (d, p) => p === 1 },
    weapon: { name: '무기 상인', full: weapon, sells: weapon },
    food: { name: '식량 상인', full: food, sells: food },
    smith: { name: '대장장이', full: (d) => weapon(d) || armor(d), sells: (d) => weapon(d) || armor(d) }, // 무기·방어구를 제값에. repair: 솜씨(1~5)
    magic: { name: '마법 상인', full: (d) => d.tag === 'magic', sells: (d) => d.tag === 'magic' }, // [추가 2026-11-27] 마법 물건(tag magic)을 제값에
    leather: { name: '가죽 상인', full: (d) => soft(d) || !!d.holds, sells: (d) => soft(d) || !!d.holds }, // [추가 2026-11-28] 천·가죽 방어구와 주머니
    luxury: { name: '고급 상인', full: (d, p) => p === 2, bonus: (d, p) => (p === 3 ? R.RULES.SHOP.luxuryBonus : 0), noResale: (d, p) => p === 3, sells: (d, p) => p >= 2 }
  };
  R.priceOf = (id) => R.ITEMS[id].price || 0;
  R.sellPrice = function (shop, x) {
    const K = R.SHOP_KINDS[R.SHOPS[shop].kind], d = R.ITEMS[x.id], p = R.priceOf(x.id);
    if (!p || x.noSell) return 0;
    const bonus = K.bonus ? K.bonus(d, p) : 0;
    return bonus ? p + bonus : K.full(d, p) ? p : p - 1;
  };

  // [추가 2026-11-28] 무작위로 들여놓을 수 있는 물건: 그 상인 종류가 다루고(sells), 값이 있고, 팔 수 있으며, shop: false 가 아닌 것
  R.shopPool = (id) => { const S = R.SHOPS[id], K = R.SHOP_KINDS[S.kind]; return Object.keys(R.ITEMS).filter(k => { const d = R.ITEMS[k]; return d.price > 0 && !d.noSell && d.shop !== false && K.sells && K.sells(d, d.price); }); };
  // 판마다 한 번: 고정 물건(stock) + 무작위 n 가지(장비는 1개, 그 밖은 1~2개)
  R.rollStock = function (id, rnd) {
    rnd = rnd || Math.random;
    const S = R.SHOPS[id], out = R.copy(S.stock || {}), pool = R.shopPool(id).filter(k => !(k in out));
    for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
    pool.slice(0, S.random || 0).forEach(k => { out[k] = R.ITEMS[k].equip ? 1 : 1 + (rnd() < 0.4 ? 1 : 0); });
    return out;
  };
  // ── 상인의 형편 ── 플레이어에게는 보이지 않는다.
  R.shopState = function (s, id) {
    const S = R.SHOPS[id];
    const st = s.shops[id] || (s.shops[id] = { money: S.money || 0, stock: S.random ? R.rollStock(id) : R.copy(S.stock || {}), done: {} });
    (S.events || []).forEach((e, i) => { // 상황에 따라 한 번씩 늘거나 준다
      if (st.done[i] || !R.ok(s, e.if) || (e.after && s.time < R.clock(e.after, e.day))) return;
      st.done[i] = true;
      R.shopChange(s, id, e);
    });
    return st;
  };
  R.shopChange = function (s, id, e) {
    const st = s.shops[id] || R.shopState(s, id);
    if (e.money) st.money = Math.max(0, st.money + e.money);
    for (const k in e.stock || {}) if (st.stock[k] !== null) st.stock[k] = Math.max(0, (st.stock[k] || 0) + e.stock[k]);
  };
  // 지금 파는 물건 [id, 남은 수]. stock 값이 null 이면 끝없이 판다.
  R.shopGoods = function (s, id) {
    // 아직 들르지 않은 무작위 상인: 들여놓을 수 있는 것을 모두 보인다(도달 검사용 어림)
    const st = s.shops[id] || { stock: R.SHOPS[id].random ? Object.assign(Object.fromEntries(R.shopPool(id).map(k => [k, 1])), R.SHOPS[id].stock) : R.SHOPS[id].stock || {} };
    return Object.keys(st.stock).filter(k => R.ITEMS[k] && st.stock[k] !== 0).map(k => [k, st.stock[k] === null ? Infinity : st.stock[k]]);
  };

  // ── 거래 ──
  R.openShop = function (s, id) { s.mode = 'shop'; s.shop = id; R.shopState(s, id); };
  R.closeShop = function (s) { if (s.mode === 'shop') { s.mode = 'scene'; s.shop = null; } };
  R.buyBlock = function (s, id) {
    const block = R.bagUpgradeBlock(s, R.ITEMS[id].use);
    if (block) return block;
    const p = R.priceOf(id);
    if (s.money < p) return '돈 부족';
    if (!R.hasRoom(s, id, 1, R.willNoSell(s, id))) return '칸 부족';
    return null;
  };
  R.willNoSell = (s, id) => { const K = R.SHOP_KINDS[R.SHOPS[s.shop].kind]; return !!(K.noResale && K.noResale(R.ITEMS[id], R.priceOf(id))); };
  R.buy = function (s, id) {
    if (s.mode !== 'shop' || !R.shopGoods(s, s.shop).some(g => g[0] === id) || R.buyBlock(s, id)) return false;
    const st = R.shopState(s, s.shop), p = R.priceOf(id);
    s.money -= p; st.money += p;
    if (st.stock[id] !== null) st.stock[id]--;
    R.give(s, id, 1, undefined, R.willNoSell(s, id));
    return true;
  };
  // 수리: 값은 어디서나 같고, 솜씨에 따라 회복하는 내구도가 다르다(플레이어에게는 알려 주지 않는다).
  R.canRepair = (s) => !!R.SHOPS[s.shop].repair;
  R.repairBlock = function (s, x) {
    const max = R.ITEMS[x.id].dur;
    if (!max || !['weapon', 'armor'].includes(R.ITEMS[x.id].equip)) return '고칠 것이 아님';
    if (x.dur >= max) return '멀쩡하다';
    if (!R.repairAllowed(x, R.SHOPS[s.shop]?.repair || 0)) return '이 장비를 손볼 기술이 없다';
    return s.money < R.RULES.REPAIR.price ? '돈 부족' : null;
  };
  R.repairAt = function (s, uid) {
    const x = s.mode === 'shop' && R.canRepair(s) && s.bag.find(x => x.uid === uid);
    if (!x || R.repairBlock(s, x)) return 0;
    const p = R.RULES.REPAIR.price;
    s.money -= p; R.shopState(s, s.shop).money += p;
    const skill = R.clamp(R.SHOPS[s.shop].repair, 0, 5);
    return R.repair(x, R.RULES.REPAIR.bySkill[skill], skill);
  };
  // 훔치기: 한 상인에게 한 번. 들키면 거래가 끊기고 수배가 오른다.
  R.stealChance = (s) => R.odds(s, R.RULES.SHOP.stealBase, R.mod(s, 'steal'));
  R.stealBlock = function (s, id) {
    if (!R.mod(s, 'steal')) return '소매치기 필요';
    if (R.shopState(s, s.shop).stolen) return '눈을 떼지 않는다';
    return R.hasRoom(s, id, 1) ? null : '칸 부족';
  };
  R.steal = function (s, id, rnd) {
    if (s.mode !== 'shop' || !R.shopGoods(s, s.shop).some(g => g[0] === id) || R.stealBlock(s, id)) return null;
    const st = R.shopState(s, s.shop);
    st.stolen = true;
    R.useTrait(s, 'steal', 'shop:' + s.shop);
    const ok = rnd() < R.stealChance(s);
    if (ok) { if (st.stock[id] !== null) st.stock[id]--; R.give(s, id, 1); } else { st.closed = true; R.changeTrait(s, 'wanted', 1); }
    s.notes = [];
    return ok;
  };
  R.shopClosed = (s, id) => (s.shops[id] && s.shops[id].closed ? '문전박대' : R.lv(s, 'wanted') >= R.RULES.SHOP.refuseWanted && R.SHOPS[id].kind !== 'peddler' ? '수배범과는 거래하지 않는다' : null);
  R.sellBlock = function (s, x) {
    const p = R.sellPrice(s.shop, x);
    if (x.noSell) return '되팔 수 없음';
    if (R.isStuck(s, x)) return '벗겨지지 않는다';
    if (R.pouchFill(x)) return '안을 비워야'; // [추가 2026-11-28] 주머니
    if (p <= 0) return '값이 안 됨';
    if (R.shopState(s, s.shop).money < p) return '사 줄 형편이 아님';
    if (s.money + p > R.RULES.MAX.money) return '돈주머니가 가득';
    if (s.bag.length - (x.n === 1 ? 1 : 0) > R.bagCap(s) - (x.n === 1 ? (R.ITEMS[x.id].slots || 0) + (R.isEquipped(s, x) ? R.ITEMS[x.id].equipSlots || 0 : 0) : 0)) return '칸이 넘침';
    return null;
  };
  R.sell = function (s, uid) {
    const x = s.mode === 'shop' && s.bag.find(x => x.uid === uid);
    if (!x || R.sellBlock(s, x)) return false;
    const p = R.sellPrice(s.shop, x);
    s.money += p; R.shopState(s, s.shop).money -= p;
    if (--x.n <= 0) R.remove(s, x);
    return true;
  };
})(globalThis.RPG = globalThis.RPG || {});
