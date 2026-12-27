// "지금부터 이 장에서 구할 수 있는가" — 잠긴 선택지를 보일지 숨길지 정한다.
// 지금 장면에서 갈 수 있는 장면을 모두 따라가며 얻을 수 있는 것을 모은다(좋은 쪽으로 어림한다).
(function (R) {
  const list = (v) => (v === undefined ? [] : [].concat(v));

  // extra: 이미 겪은 것으로 칠 일(같은 곳에서 또 얻을 수 있는지 볼 때) / starts: 출발 장면
  function explore(s, starts, extra) {
    const F = { flag: new Set(), know: new Set(), skill: new Set(), trust: new Set(), trait: {}, weapon: false, hp: false, en: false, money: false, time: false, gains: [], visited: new Set(), entered: new Set(), used: new Set(), deadline: Infinity };
    const gone = (f) => s.flags[f] || s.know[f] || (extra && extra.has(f));
    const gainKeys = new Set();
    const addItem = (id, n, src) => {
      const k = id + '|' + src.key;
      if (gainKeys.has(k)) return;
      gainKeys.add(k);
      F.gains.push({ id, n, src });
      const d = R.ITEMS[id];
      if (d && d.equip === 'weapon') F.weapon = true;
      if (d) (d.skills || []).forEach(k => F.skill.add(k));
      if (d && d.use && d.use.hp > 0) F.hp = true;
      if (d && d.use && d.use.en > 0) F.en = true;
    };
    const effect = (e, src) => {
      if (!e) return;
      for (const id in e.item || {}) if (e.item[id] > 0) addItem(id, e.item[id], Object.assign({ always: e.money < 0 }, src));
      if (e.weapon) addItem(e.weapon.id || e.weapon, 1, src);
      ['hp', 'en', 'money'].forEach(k => { if (e[k] > 0) F[k] = true; });
      list(e.flag).forEach(f => F.flag.add(f));
      list(e.know).forEach(f => F.know.add(f));
      if (e.skill) F.skill.add(e.skill);
      for (const id in e.trait || {}) if (e.trait[id] > 0) F.trait[id] = (F.trait[id] || 0) + e.trait[id];
      for (const w in e.trust || {}) if (e.trust[w] > 0) F.trust.add(w);
      if (e.time || e.timeTo) F.time = true;
      [].concat(e.loot || []).forEach(o => effect(o, src)); // [추가 2026-11-28] 무작위 보상: 나올 수 있는 것은 모두 얻을 수 있는 것으로 친다
    };
    const maybe = (c) => {
      for (const k in c || {}) {
        const v = c[k];
        if (k === 'not') { if (list(v).some(gone)) return false; }
        else if (R.blockReason(s, { [k]: v }) === null) continue;
        else if (k === 'item') { for (const id in v) if (R.count(s, id) < v[id] && !F.gains.some(g => g.id === id)) return false; }
        else if (k === 'flag') { if (list(v).some(f => !s.flags[f] && !F.flag.has(f) && !(extra && extra.has(f)))) return false; }
        else if (k === 'know') { if (list(v).some(f => !s.know[f] && !F.know.has(f))) return false; }
        else if (k === 'trust') { if (Object.keys(v).some(w => (s.trust[w] || 0) < v[w] && !F.trust.has(w))) return false; }
        else if (k === 'skill') { if (!F.skill.has(v)) return false; }
        else if (k === 'trait') { // 이미 가진 특성은 쓰다 보면 한 단계쯤 오를 수 있다
          for (const id in v) { const l = R.lv(s, id), up = l && R.TRAITS[id].grow !== false ? 1 : 0; if (l + up + (F.trait[id] || 0) < v[id]) return false; }
        }
        else if (k === 'weapon') { if (v && !F.weapon) return false; }
        else if (k === 'food') { if (!F.gains.some(g => R.ITEMS[g.id] && R.ITEMS[g.id].tag === 'food')) return false; } // [수정 2026-11-26] 식량 조건: 이 장에서 식량을 얻을 길이 있으면 잠긴 채 보인다
        else if (k === 'hp' || k === 'en' || k === 'money') { if (!F[k] || (k === 'money' && v > R.RULES.MAX.money)) return false; } // [수정 2026-11-27] 체력·기력은 최대치가 늘 수 있다
        else if (k === 'period' || k === 'between') { if (!F.time) return false; }
        else return false; // 바꿀 수 없는 것
      }
      return true;
    };
    F.maybe = maybe;
    const visit = (id, edge) => {
      if (id === '@back') id = s.detour;
      const sc = R.SCENES[id];
      if (!sc) return;
      const late = (sc.timed || []).find(x => s.time >= R.clock(x.after, x.day));
      if (late) return visit(late.go, edge);
      (sc.timed || []).forEach(x => { F.deadline = Math.min(F.deadline, R.clock(x.after, x.day)); visit(x.go, true); });
      if (edge && !F.entered.has(id)) { F.entered.add(id); effect(sc.on, { key: 'on:' + id, scene: id, sure: list((sc.on || {}).flag), into: true }); }
      F.visited.add(id);
      // [수정 2026-11-26] 갈림 장면(route): 갈 수 있는 곳을 모두 따라간다(카드 묶음은 모든 카드)
      if (sc.route && !F.routed) F.routed = new Set();
      if (sc.route && !F.routed.has(id)) { F.routed.add(id); sc.route.forEach(r => { if (r.go) visit(r.go, true); if (r.deck && R.DECKS[r.deck]) R.DECKS[r.deck].cards.forEach(x => visit(x, true)); }); }
    };
    if (starts.inside) F.visited.add(starts.inside); else starts.forEach(id => visit(id, true));
    if (s.battle && !extra) R.lootOf(s.battle.id).forEach(([id, n]) => addItem(id, n, { key: 'battle', always: false, scene: null }));
    s.bag.forEach(x => { const u = R.ITEMS[x.id].use; if (u && u.hp > 0) F.hp = true; if (u && u.en > 0) F.en = true; });

    // 더 얻을 것이 없을 때까지 되풀이한다. (한 번에 하나 이상 늘어야 계속한다)
    for (let size = -1; ;) {
      for (const id of [...F.visited]) {
        (R.SCENES[id].choices || []).forEach((c, i) => {
          if (!maybe(c.show) || !maybe(c.need) || !maybe(R.costNeed(c.do))) return;
          const key = id + '#' + i, first = !F.used.has(key);
          F.used.add(key);
          if (first) {
            effect(c.do, { key, scene: id, choice: i, sure: list((c.do || {}).flag).concat(list((R.SCENES[id].on || {}).flag)) });
            if (c.battle && R.ENEMIES[c.battle.enemy]) {
              const d = R.ENEMIES[c.battle.enemy];
              R.lootOf(c.battle.enemy).forEach(([it, n]) => addItem(it, n, { key: 'loot:' + key, scene: id, choice: i, sure: list((R.SCENES[id].on || {}).flag).concat(list((c.do || {}).flag)) }));
              if (d.money) F.money = true;
              if (d.teaches) F.skill.add(d.teaches);
            }
            if (c.shop && R.SHOPS[c.shop]) R.shopGoods(s, c.shop).forEach(([it, n]) => addItem(it, n, { key: 'shop:' + c.shop, always: true }));
          }
          if (c.shop && R.SHOPS[c.shop]) {
            const can = (it) => R.sellPrice(c.shop, { id: it }) > 0;
            if (s.bag.some(x => !x.noSell && can(x.id)) || F.gains.some(g => !g.src.key.startsWith('shop:') && can(g.id))) F.money = true;
          }
          R.outcomes(c).forEach(to => visit(to, true));
        });
      }
      const now = F.visited.size + F.entered.size + F.used.size + F.gains.length + F.flag.size + F.know.size + F.skill.size + F.trust.size + Object.keys(F.trait).length + F.weapon + F.hp + F.en + F.money + F.time;
      if (now === size) break;
      size = now;
    }
    return F;
  }

  function comeFrom(scene) {
    const k = [];
    for (const id in R.SCENES) (R.SCENES[id].choices || []).forEach((c, i) => { if (R.outcomes(c).includes(scene)) k.push(id + '#' + i); });
    return k.join();
  }

  // 같은 곳에서 여러 번 얻을 수 있는가
  function repeats(s, src) {
    if (src.always) return true;
    if (!src.scene) return false;
    const sure = new Set(src.sure);
    if (src.into) { // 장면에 들어와 얻는 것: 그 장면으로 오는 선택지들이 모두 남기는 기록도 친다
      const ins = [];
      for (const id in R.SCENES) (R.SCENES[id].choices || []).forEach(c => { if (R.outcomes(c).includes(src.scene)) ins.push(new Set(list((c.do || {}).flag).concat(list((R.SCENES[id].on || {}).flag)))); });
      if (ins.length) [...ins[0]].filter(f => ins.every(x => x.has(f))).forEach(f => sure.add(f));
    }
    const G = explore(s, { inside: src.scene }, sure);
    if (src.into) return G.entered.has(src.scene);
    return G.used.has(src.scene + '#' + src.choice);
  }

  R.outcomes = (c) => (c.shop ? [] : c.battle ? ['win', 'fled', 'talked', 'gone'].map(k => c.battle[k]) : c.chance ? [c.chance.win, c.chance.lose] : [c.go, ...[c.twist?.quietGo, c.twist?.luckyGo].filter(Boolean)]);
  R.lootOf = function (enemy) {
    const d = R.ENEMIES[enemy], o = Object.entries(Object.assign({}, d.items));
    for (const id in d.remains || {}) o.push([id, d.remains[id]]);
    if (d.weapon) o.push([d.weapon, 1]);
    return o;
  };

  // 지금은 안 되는 조건 c를, 이 장에서 앞으로 맞출 수 있는가
  R.canGet = function (s, c) {
    const miss = {};
    for (const k in c || {}) if (R.blockReason(s, { [k]: c[k] })) miss[k] = c[k];
    if (!Object.keys(miss).length) return true;
    const F = explore(s, s.battle ? ['win', 'fled', 'talked', 'gone'].map(k => s.battle[k]) : { inside: s.scene });
    if (!F.maybe(miss)) return false;
    for (const id in miss.item || {}) {
      let n = R.count(s, id);
      const best = {}; // 한 선택의 여러 결말(이김/회유…)은 그중 하나만 겪는다
      for (const g of F.gains) if (g.id === id) {
        const k = g.src.into ? comeFrom(g.src.scene) || g.src.key : g.src.key;
        best[k] = Math.max(best[k] || 0, repeats(s, g.src) ? Infinity : g.n);
      }
      for (const k in best) n += best[k];
      if (n < miss.item[id]) return false;
    }
    if (miss.period || miss.between) { // 이 장면들이 닫히기 전에 그 때가 오는가
      const t = { time: s.time };
      for (let m = 0; m < 24 * 60; m += 5) { t.time = s.time + m; if (t.time >= F.deadline) return false; if (miss.period ? list(miss.period).includes(R.period(t).name) : R.between(t, miss.between[0], miss.between[1])) break; }
    }
    return true;
  };
})(globalThis.RPG = globalThis.RPG || {});
