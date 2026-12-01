// 거래 화면. 선택지 칸 자리에 나타난다.
(function (R) {
  const el = R.el, esc = R.esc;
  let tab = 'buy', picked = null, said = '';
  R.resetShopView = () => { tab = 'buy'; picked = null; said = ''; };
  // done(): 거래 뒤 다시 그리기 / leave(): 나가기
  R.renderShop = function (box, s, { done, leave, redraw }) {
    const S = R.SHOPS[s.shop];
    box.innerHTML = '';
    const head = el('div', 'shophead');
    const add = (label, on, fn) => { const b = el('button', on ? 'on' : '', esc(label)); b.onclick = fn; head.append(b); return b; };
    const TABS = { buy: '사기', sell: '팔기', repair: '수리' };
    if (tab === 'repair' && !R.canRepair(s)) tab = 'buy';
    ['buy', 'sell'].concat(R.canRepair(s) ? 'repair' : []).forEach(k => add(TABS[k], tab === k, () => { tab = k; picked = null; said = ''; redraw(); }).setAttribute('aria-pressed', tab === k));
    add('나가기', false, () => leave(false)).classList.add('leave');
    box.append(head);
    const rows = tab === 'buy'
      ? R.shopGoods(s, s.shop).map(([id, n]) => ({ key: id, id, n: n === Infinity ? 0 : n, price: R.priceOf(id), block: R.buyBlock(s, id), go: () => R.buy(s, id) }))
      : tab === 'repair' ? s.bag.filter(x => R.ITEMS[x.id].dur && ['weapon', 'armor'].includes(R.ITEMS[x.id].equip)).map(x => ({ key: x.uid, id: x.id, n: 1, x, price: R.RULES.REPAIR.price, block: R.repairBlock(s, x), go: () => R.repairAt(s, x.uid) }))
      : s.bag.map(x => ({ key: x.uid, id: x.id, n: x.n, x, price: R.sellPrice(s.shop, x), block: R.sellBlock(s, x), go: () => R.sell(s, x.uid) }));
    const grid = el('div', 'slots');
    rows.forEach(r => {
      const d = R.ITEMS[r.id], t = el('button', 'slot' + (picked === r.key ? ' on' : '') + (r.block ? ' no' : ''));
      t.append(R.artNode(d.art || r.id, 'icon'));
      if (r.x && R.isEquipped(s, r.x)) t.append(el('span', 'eq' + (R.isStuck(s, r.x) ? ' stuck' : ''), 'E'));
      if (r.x && d.dur) { const g = el('span', 'dur'); for (let i = d.dur; i > 0; i--) g.append(el('i', i <= r.x.dur ? 'fill' : '')); t.append(g); }
      if (r.n > 1) t.append(el('span', 'num', '×' + r.n));
      t.setAttribute('aria-label', `${r.x ? R.itemName(r.x) : d.name}${r.n > 1 ? ' ' + r.n + '개' : ''}, ${r.price ? '돈 ' + r.price : '값 없음'}${r.block ? ', ' + r.block : ''}`);
      t.onclick = () => { picked = r.key; said = ''; redraw(); };
      grid.append(t);
    });
    box.append(rows.length ? grid : el('p', 'sys', tab === 'buy' ? '팔 물건이 없다고 한다.' : tab === 'repair' ? '맡길 것이 없다.' : '팔 수 있는 물건이 없다.'));
    const r = rows.find(r => r.key === picked), info = el('div', 'iteminfo');
    if (!r) info.innerHTML = `<p class="${said ? (tab === 'sell' ? 'good' : 'sys') : 'sys'}">${esc(said || S.hello || (tab === 'buy' ? '무엇을 살까.' : tab === 'repair' ? '무엇을 맡길까.' : '무엇을 팔까.'))}</p>`;
    else {
      const d = R.ITEMS[r.id], facts = [d.dmg && `피해 ${d.dmg}`, d.dur && `내구도 ${r.x ? r.x.dur : d.dur}/${d.dur}`, d.effect].filter(Boolean).join(' · ');
      info.innerHTML = `<p><b>${esc(r.x ? R.itemName(r.x) : d.name)}</b> <span class="sys">${esc(facts)}</span></p><p class="sys">${esc([d.desc, r.x && R.itemHint(s, r.x)].filter(Boolean).join(' '))}</p>`;
      const row = el('div', 'row'), b = el('button', '', esc(r.block || (tab === 'buy' ? `산다 (돈 -${r.price})` : tab === 'repair' ? `맡긴다 (돈 -${r.price})` : `판다 (돈 +${r.price})`)));
      b.disabled = !!r.block;
      b.onclick = () => { if (r.go()) { R.play(tab === 'repair' ? 'repair' : 'trade'); said = tab === 'repair' ? (r.x.dur >= d.dur ? '새것처럼 돌아왔다.' : '조금 나아졌다.') : `${d.name}, ${tab === 'buy' ? '샀다' : '팔았다'}.`; if (tab === 'sell' && !s.bag.some(x => x.uid === r.key)) picked = null; done(); } };
      row.append(b);
      if (tab === 'buy' && R.mod(s, 'steal')) {
        const why = R.stealBlock(s, r.id), k = el('button', '', esc(why || `훔친다 (성공 ${Math.round(R.stealChance(s) * 100)}%)`));
        k.disabled = !!why;
        k.onclick = () => { const ok = R.steal(s, r.id, Math.random); said = ok ? `${d.name}, 몰래 챙겼다.` : '들켰다.'; if (ok === false) { done(); return leave(true); } done(); };
        row.append(k);
      }
      if (said) row.append(el('span', 'sys', esc(said)));
      info.append(row);
    }
    box.append(info);
  };
})(globalThis.RPG = globalThis.RPG || {});
