// 상태 · 조건 · 효과 · 장면 이동. 화면(DOM)을 전혀 모른다.
(function (R) {
  const copy = (o) => JSON.parse(JSON.stringify(o));
  R.copy = copy;
  R.clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  // o: 시험용 { traits: { strength: 2 }, weapon: 'staff' } — 없으면 무작위
  // [추가 2026-11-27] 지금의 최대치: 처음 최대치(RULES.MAX) + 늘어난 것(s.maxUp). 돈은 늘지 않는다
  R.maxOf = (s, k) => R.RULES.MAX[k] + (k === 'money' ? 0 : ((s && s.maxUp) || {})[k] || 0);
  R.newGame = function (o, rnd) {
    o = o || {}; rnd = rnd || Math.random;
    const S = R.RULES.START, W = R.RULES.START_WEAPONS;
    const s = {
      v: R.RULES.SAVE_VERSION, mode: 'scene', scene: null,
      hp: S.hp, en: S.en, money: S.money, speed: S.speed,
      run: Math.random().toString(36).slice(2, 10), origins: {}, traits: {}, traitXp: {}, traitUsed: {}, memSeq: 0, recorded: {}, forgot: {},
      bag: [], ground: [], equip: {}, slotBonus: {}, maxUp: {} /* [추가 2026-11-27] 늘어난 최대 체력·기력 */, shops: {}, shop: null, met: {}, lastEnc: null, encWait: 0, detour: null, uid: 0, seq: 0, skills: [],
      flags: {}, know: {}, trust: {}, time: R.clock(o.startTime || R.START_TIME), // [수정 2026-11-26] o.startTime·o.start: 떠돌이(인카운트만) 모드가 1장 밖에서 시작
      log: [], notes: [], battle: null, death: null, end: null, checkpoint: null,
      xp: 0, lvPending: 0, lvOffer: null, // [수정 2026-11-26] 레벨업: 경험 / 아직 고르지 않은 성장 수 / 지금 고를 특성 셋
      alias: R.pickAlias(), decks: {} // [수정 2026-11-26] 이 판의 가명(1장·2장이 같은 이름을 쓴다) / 나눠 둔 카드 묶음(R.DECKS)
    };
    if (o.traits) Object.assign(s.traits, o.traits); else R.drawTraits(S.traits, rnd).forEach(id => { s.traits[id] = 1; });
    // 특성을 얻게 된 이야기 하나씩
    for (const id in s.traits) s.origins[id] = Math.floor(rnd() * ((R.ORIGINS || {})[id] || [0]).length);
    R.refreshTraits(s);
    const w = o.weapon === undefined ? W[Math.floor(rnd() * W.length)] : o.weapon;
    if (w) R.give(s, w, 1);
    if (o.with) Object.assign(s, R.copy(o.with)); // [수정 2026-11-26] 떠돌이 모드 표시(s.wander) — 첫 장면의 체크포인트에도 들어가게 먼저 둔다
    if (o.prepareTest) o.prepareTest(s);
    if (o.startAdventure) o.startAdventure(s, rnd);
    else R.enter(s, o.start || R.START_SCENE);
    return s;
  };

  R.energyName = (s) => (R.isCaster(s) ? '마력' : '기력');
  // [수정 2026-11-26] 가명: 판을 시작할 때 R.ALIASES 에서 하나 고른다(무작위 수열을 건드리지 않게 Math.random). 글의 {가명} 자리에 들어간다
  R.pickAlias = () => (R.ALIASES && R.ALIASES.length ? R.ALIASES[Math.floor(Math.random() * R.ALIASES.length)] : null);
  R.say = (s, t) => (typeof t === 'string' && t.includes('{가명}') ? t.split('{가명}').join(s.alias || (s.alias = R.pickAlias()) || '그 여자') : t);
  // [수정 2026-11-26] 카드 묶음 나누기: R.DECKS[id] = { cards: [장면…], n } 에서 n장을 무작위 순서로 뽑아 s.decks[id] 에 둔다. route 의 { deck } 이 한 장씩 꺼낸다
  R.deal = function (s, id, rnd) {
    const D = R.DECKS[id], c = D.cards.slice(); rnd = rnd || Math.random;
    for (let i = c.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [c[i], c[j]] = [c[j], c[i]]; }
    (s.decks = s.decks || {})[id] = c.slice(0, Math.min(D.n || c.length, c.length));
  };
  // [수정 2026-11-26] 장면의 route: [{ if, go } | { if, deck }] — 들어서는 순간 조건이 맞는 첫 길로 간다(글 없는 갈림 장면). deck 은 남은 카드가 있을 때만
  R.routeOf = function (s, sc) {
    for (const r of sc.route) {
      if (!R.ok(s, r.if)) continue;
      if (r.deck) { const d = (s.decks || {})[r.deck]; if (d && d.length) return d.shift(); continue; }
      return r.go;
    }
    return null;
  };

  // ── 조건: 만족하면 null, 아니면 막힌 이유(글) ──
  R.combatTier = function (s) {
    const weapon = R.equipped(s, 'weapon');
    const damage = R.ITEMS[weapon?.id]?.dmg || 1;
    const training = Math.max(R.lv(s, 'strength'), R.lv(s, 'shoot'), R.lv(s, 'focus'));
    const score = (s.adv?.levels || 0) + training + R.lv(s, 'agility')
      + (s.maxUp?.hp || 0) + (s.maxUp?.en || 0) + Math.max(0, damage - 1);
    if (score >= R.RULES.COMBAT_TIER.strong) return 'strong';
    return score >= R.RULES.COMBAT_TIER.normal ? 'normal' : 'weak';
  };
  const CHECK = {
    combatTier: (s, v) => R.combatTier(s) !== v && '전투 역량이 맞지 않음',
    hp: (s, v) => s.hp < v && `체력 ${v} 필요`,
    en: (s, v) => s.en < v && `${R.energyName(s)} ${v} 필요`,
    money: (s, v) => s.money < v && `돈 ${v} 필요`,
    item: (s, v) => {
      for (const id in v) if (R.count(s, id) < v[id]) return `${R.ITEMS[id].name}${v[id] > 1 ? ' ' + v[id] + '개' : ''} 필요`;
    },
    weapon: (s, v) => s.bag.some(x => R.ITEMS[x.id].equip === 'weapon') !== v && (v ? '무기 필요' : '무기가 없어야 함'),
    cursed: (s, v) => R.hasCurse(s) !== v && '해당 없음', // 벗을 수 없는 장비를 걸쳤는가
    trait: (s, v) => { for (const id in v) if (R.lv(s, id) < v[id]) return `${R.TRAITS[id].name}${v[id] > 1 ? ' ' + v[id] : ''} 필요`; },
    skill: (s, v) => !R.skillsOf(s).includes(v) && `${R.SKILLS[v].name} 필요`,
    flag: (s, v) => [].concat(v).some(f => !s.flags[f]) && '아직 할 수 없음',
    not: (s, v) => [].concat(v).some(f => s.flags[f] || s.know[f]) && '이미 지난 일',
    know: (s, v) => [].concat(v).some(f => !s.know[f]) && '아는 것이 없음',
    period: (s, v) => ![].concat(v).includes(R.period(s).name) && [].concat(v).join('·') + '에만 가능',
    between: (s, v) => !R.between(s, v[0], v[1]) && '지금은 때가 아님',
    timeLeftAtMost: (s, v) => (s.adv?.seriesDeadline == null || s.adv.seriesDeadline - s.time > v) && '아직 때가 아님',
    trust: (s, v) => Object.keys(v).some(w => (s.trust[w] || 0) < v[w]) && '신뢰 부족',
    // [수정 2026-11-26] food: 식량(tag 'food') 아무것이나 v개 이상 — 빵만이 아니라 먹을 것이면 다 되게(작가 요청)
    food: (s, v) => R.foodCount(s) < v && `먹을 것${v > 1 ? ' ' + v + '개' : ''} 필요`,
    // [추가 2026-11-28] 동행(js/companion.js): with: 'destaf' | ['a','b'] | '*'(누구든) / alone: true 혼자, false 누군가와
    with: (s, v) => { const ids = R.companionsOf ? R.companionsOf(s) : [], w = [].concat(v); return !(w.includes('*') ? ids.length : w.some(x => ids.includes(x))) && '함께 있어야 함'; },
    alone: (s, v) => ((R.companionsOf ? R.companionsOf(s) : []).length === 0) !== v && (v ? '혼자여야 함' : '함께 있어야 함'),
  };
  R.CONDITIONS = Object.keys(CHECK);
  // [수정 2026-11-26] 식량 고르기: 가방의 식량(tag 'food')을 값싼 것부터(같으면 아이템 표 순서) 쓴다. 호밀빵·슬라임 조각이 과자보다 먼저 나간다
  R.foodIds = (s) => { const order = Object.keys(R.ITEMS); return R.carriedIds(s) /* [수정 2026-11-28] 주머니 것도 */.filter(id => R.ITEMS[id] && R.ITEMS[id].tag === 'food').sort((a, b) => ((R.ITEMS[a].price || 0) - (R.ITEMS[b].price || 0)) || (order.indexOf(a) - order.indexOf(b))); };
  R.foodCount = (s) => R.foodIds(s).reduce((n, id) => n + R.count(s, id), 0);
  R.pickFood = (s, n) => { const out = {}; for (const id of R.foodIds(s)) { if (n <= 0) break; const k = Math.min(n, R.count(s, id)); if (k) { out[id] = k; n -= k; } } return out; };
  R.blockReason = function (s, c) {
    for (const k in c || {}) {
      const why = CHECK[k](s, c[k]);
      if (why) return why;
    }
    return null;
  };
  R.ok = (s, c) => R.blockReason(s, c) === null;

  // 효과에 든 소모는 자동으로 조건이 된다. (체력은 걸 수 있으므로 제외)
  R.costNeed = function (e) {
    const n = {};
    if (!e) return n;
    if (e.money < 0) n.money = -e.money;
    if (e.en < 0) n.en = -e.en;
    for (const id in e.item || {}) if (e.item[id] < 0) (n.item = n.item || {})[id] = -e.item[id];
    if (e.food < 0) n.food = -e.food; // [수정 2026-11-26] 효과 food: -n 은 조건 food: n 이 된다
    return n;
  };

  // ── 효과 ──
  // [추가 2026-11-28] 효과 loot: [{ w: 비중, …효과 }, …] — 그중 하나를 비중대로 골라 준다(같은 인카운트라도 보상이 달라진다)
  R.lootPick = (opts, rnd) => { const L = [].concat(opts || []); let r = (rnd || Math.random)() * L.reduce((n, o) => n + (o.w || 1), 0); const o = L.find(x => (r -= (x.w || 1)) < 0) || L[L.length - 1]; if (!o) return null; const e = Object.assign({}, o); delete e.w; return e; };
  R.apply = function (s, e) {
    if (!e) return;
    if (e.loot) { const rest = Object.assign({}, e); delete rest.loot; R.apply(s, rest); R.apply(s, R.lootPick(e.loot)); return; }
    // k: good 얻은 것 / bad 잃은 것 / '' 그 밖
    const note = (t, k, sfx) => s.notes.push(sfx ? { t, k: k || '', sfx } : { t, k: k || '' }), // [수정 2026-11-27] sfx: 효과음(js/sound.js)
      sign = (n) => (n > 0 ? 'good' : 'bad'), sg = (n) => (n > 0 ? '+' : '') + n;
    const stat = (k, label) => {
      if (!e[k]) return;
      const was = s[k];
      s[k] = R.clamp(was + e[k], 0, R.maxOf(s, k));
      if (s[k] !== was) note(`${label} ${sg(s[k] - was)}`, sign(s[k] - was), s[k] < was ? 'penalty' : k === 'money' ? 'coin_gain' : 'heal');
      else if (e[k] > 0) note(`${label} 이미 가득`);
    };
    const gain = (id, n, dur, extra) => { if (R.give(s, id, n, dur, undefined, R.ITEMS[id].equip ? extra || R.rollGear(id, Math.random) : undefined)) note('칸이 부족해 바닥에 두었다', 'bad', 'item_lost'); };
    // [추가 2026-11-27] maxHp·maxEn: 최대치가 늘고(줄고) 지금 값도 그만큼
    for (const [k, mk, label] of [['hp', 'maxHp', '최대 체력'], ['en', 'maxEn', '최대 ' + R.energyName(s)]]) if (e[mk]) {
      const up = s.maxUp || (s.maxUp = {}), was = R.maxOf(s, k);
      up[k] = Math.max(1 - R.RULES.MAX[k], (up[k] || 0) + e[mk]);
      const d = R.maxOf(s, k) - was; s[k] = R.clamp(s[k] + d, 0, R.maxOf(s, k));
      if (d) note(`${label} ${sg(d)}`, sign(d), d > 0 ? 'levelup' : 'penalty');
    }
    stat('hp', '체력'); stat('en', R.energyName(s)); stat('money', '돈');
    // [수정 2026-11-26] 효과 rob: 털림(마을 어귀 도랑) — 돈은 1/4(내림)만 남고, 장착하지 않은 소지품은 무작위로 절반(내림)을 잃는다. 장착한 무기·옷과 팔 수 없는 물건은 남는다. 도랑 글('짐 꾸러미 절반', '서두른 자')과 맞춘다
    if (e.rob) {
      const keep = Math.floor(s.money / 4);
      if (s.money > keep) { note(`돈 ${keep - s.money}`, 'bad', 'penalty'); s.money = keep; }
      const units = []; s.bag.filter(x => !R.isEquipped(s, x) && !x.noSell).forEach(x => { for (let i = 0; i < x.n; i++) units.push(x); });
      for (let i = units.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [units[i], units[j]] = [units[j], units[i]]; }
      const lost = {};
      for (const x of units.slice(0, Math.floor(units.length / 2))) { x.n -= 1; lost[x.id] = (lost[x.id] || 0) + 1; if (!x.n) R.remove(s, x); }
      for (const id in lost) note(`${R.ITEMS[id].name} -${lost[id]}`, 'bad', 'item_lost');
    }
    // [수정 2026-11-26] 효과 food: -n — 식량 n개를 R.pickFood 로 골라 아이템 변화에 더한다(무엇을 썼는지 '호밀빵 -1'처럼 알림에 나온다)
    const items = Object.assign({}, e.item);
    if (e.food < 0) for (const [id, k] of Object.entries(R.pickFood(s, -e.food))) items[id] = (items[id] || 0) - k;
    for (const id in items) {
      if (!items[id]) continue;
      if (items[id] > 0 && R.ITEMS[id].equip) { for (let i = 0; i < items[id]; i++) { const ex = R.rollGear(id, Math.random); note(`${R.itemName(Object.assign({ id }, ex))} 획득`, 'good', 'item_get'); gain(id, 1, undefined, ex); } continue; }
      note(`${R.ITEMS[id].name} ${sg(items[id])}`, sign(items[id]), items[id] > 0 ? 'item_get' : 'item_lost');
      if (items[id] > 0) gain(id, items[id]); else R.take(s, id, -items[id]);
    }
    if (e.weapon) {
      const w = typeof e.weapon === 'string' ? { id: e.weapon } : e.weapon;
      const extra = w.affix || w.curse ? { affix: w.affix, curse: w.curse } : R.rollGear(w.id, Math.random);
      note(`${R.itemName(Object.assign({ id: w.id }, extra))} 획득`, 'good', 'item_get');
      gain(w.id, 1, w.dur, extra);
    }
    if (e.purify) { const n = R.purify(s); note(n ? '들러붙어 있던 것이 떨어져 나갔다' : '아무 일도 일어나지 않았다', n ? 'good' : '', n ? 'purify' : null); }
    if (e.repair) R.gearOn(s).forEach(x => {
      const max = R.ITEMS[x.id].dur; if (!max || x.dur >= max) return;
      if (!R.repairAllowed(x)) note(`${R.itemName(x)}: 이 장비를 손볼 기술이 없다`);
      else if (R.repair(x, e.repair)) note(`${R.itemName(x)} 손질`, 'good', 'repair');
    });
    if (e.disarm) {
      s.bag.filter(x => R.ITEMS[x.id].equip === 'weapon' && !R.isStuck(s, x)).forEach(x => R.remove(s, x));
      note('무기를 모두 내놓았다', 'bad', 'item_lost');
    }
    if (e.bag) { const was = R.bagCap(s); s.slotBonus.bag = (s.slotBonus.bag || 0) + e.bag; const d = R.bagCap(s) - was; note(d ? `가방 칸 ${d > 0 ? '+' : ''}${d}` : '가방은 더 늘지 않는다', d > 0 ? 'good' : ''); } // [추가 2026-11-28] 가죽 상인의 손질 등
    for (const k in e.slots || {}) if (!s.slotBonus[k]) { s.slotBonus[k] = e.slots[k]; note(`소지품 칸 +${e.slots[k]}`, 'good'); }
    // [수정 2026-11-28] 효과 skill(기술 배우기)은 없앴다 — 기술은 장착한 무기가 준다
    for (const f of [].concat(e.flag || [])) s.flags[f] = true;
    for (const f of [].concat(e.know || [])) if (!s.know[f]) {
      const lost = R.learn(s, f, Math.random);
      if (lost) note(`잊어버림 — ${R.KNOWLEDGE[lost]}`, 'bad');
      note(`알게 됨 — ${R.KNOWLEDGE[f]}`, 'good'); }
    for (const w in e.trust || {}) s.trust[w] = (s.trust[w] || 0) + e.trust[w] + (e.trust[w] > 0 && R.mod(s, 'trust') ? 1 : 0);
    for (const id in e.trait || {}) for (const x of R.gainTrait(s, id, e.trait[id])) {
      if (x.n > 0 && R.lv(s, x.id) === x.n && s.scene && R.SCENES[s.scene]) s.origins[x.id] = R.SCENES[s.scene].title; // 처음 생긴 곳
      note(`${R.TRAITS[x.id].name} ${sg(x.n)}`, (x.n > 0) === !['wanted', 'cursed'].includes(x.id) ? 'good' : 'bad', x.id === 'cursed' && x.n > 0 ? 'curse' : null);
    }
    if (e.xp > 0) R.gainXp(s, e.xp, Math.random); // [수정 2026-11-26] xp: 경험을 준다(10이 차면 특성 고르기). 큰 이득 인카운트용
    // shop: 상인의 형편을 바꾼다(플레이어에게는 보이지 않음) 예) { herbShop: { money: 2, stock: { herb: -1 } } }
    for (const id in e.shop || {}) R.shopChange(s, id, e.shop[id]);
    for (const id of [].concat(e.deal || [])) if (R.DECKS[id]) R.deal(s, id); // [수정 2026-11-26] deal: 카드 묶음을 새로 섞어 나눈다
    // time: 걸리는 시간(분) / timeTo: 그 시각까지 흘려보냄
    const before = R.period(s).name;
    if (e.time) s.time += e.time;
    if (e.timeTo) R.passTo(s, e.timeTo);
    if (R.period(s).name !== before) note(`${R.period(s).name}이 되었다`, '', 'time_pass');
  };

  // ── 장면 ──
  // 본문 블록: 글 문자열 또는 { t | art | …, if }. 종류는 view-text.js의 R.BLOCKS
  R.sceneText = (s, sc) => sc.text.filter(p => typeof p === 'string' || R.ok(s, p.if)).map(p => {
    if (typeof p === 'string') return R.say(s, p); // [수정 2026-11-26] {가명}
    const b = Object.assign({}, p);
    delete b.if;
    if (b.t) b.t = R.say(s, b.t);
    return b;
  });
  // [수정 2026-11-26] 그 순간의 상태 줄(체력·기력·돈·경험·시각). 기록에 붙여 두면 화면이 글을 보여 주는 그때 상태 줄도 맞춘다(작가 요청 t-10)
  R.statusAt = (s) => [s.hp, s.en, 0, 0, s.money, s.xp || 0, s.time];
  R.record = function (s, e) { e.no = ++s.seq; s.log.push(e); if (s.log.length > 60) s.log.shift(); };
  R.die = function (s, id) {
    s.battle = null; s.mode = 'dead'; s.death = id; s.hp = 0; };

  R.enter = function (s, id) {
    if (id === '@back') { id = s.detour || R.START_SCENE; s.detour = null; } // 인카운트를 마치고 원래 가려던 곳으로
    if (id === '@pause') return R.pausePack ? R.pausePack(s) : R.enter(s, R.START_SCENE); // [수정 2026-11-26] 이야기 팩을 마치지 않고 길로(js/wander.js)
    const sc = R.SCENES[id];
    if (sc.route) return R.enter(s, R.routeOf(s, sc)); // [수정 2026-11-26] 글 없는 갈림 장면
    // timed: 정해진 때가 지나면 이 장면 대신 다른 장면으로 간다.
    const late = (sc.timed || []).find(x => s.time >= R.clock(x.after, (x.day || 1) + (s.dayOff || 0))); // [수정 2026-11-26] 이야기 팩 안의 '그날'은 팩에 들어간 날부터 센다(s.dayOff)
    if (late) return R.enter(s, late.go);
    s.mode = 'scene'; s.scene = id;
    // 길 선택 화면 대신 만남의 첫 장면에서 효과 적용 전에 저장한다.
    const encounter = R.encOf(id);
    const packStart = s.adv?.cur && s.checkpoint?.adv?.cur !== s.adv.cur;
    if (sc.checkpoint || packStart || (encounter && s.adv && !s.adv.cur && s.detour === 'wander:road' && id === R.encKey(encounter, R.ENCOUNTERS[encounter].start) && s.checkpoint?.scene !== id)) {
      const snap = copy(Object.assign({}, s, { checkpoint: null, log: [], notes: [] }));
      s.checkpoint = snap;
    }
    R.apply(s, sc.on);
    const text = R.sceneText(s, sc);
    if (s.arrival && (!R.encOf(id) || s.arrival.enc === R.encOf(id))) {
      if (s.arrival.replace) text.splice(0, text.length, R.say(s, s.arrival.text));
      else text.unshift(R.say(s, s.arrival.text));
      delete s.arrival;
    }
    R.record(s, { enc: R.encOf(id) || undefined, title: sc.title, text, notes: s.notes, at: R.statusAt(s) }); // [수정 2026-11-26] at: 장면에 들어온 효과(on)까지 반영한 상태
    s.notes = [];
    if (sc.death) return R.die(s, sc.death);
    if (s.hp <= 0) return R.die(s, sc.hpDeath || 'wounds');
    if (sc.end) { s.mode = 'end'; s.end = sc.end; }
  };

  // 사는 물건은 들어갈 칸이 있어야 한다. (이야기로 얻는 것은 바닥에 놓인다)
  const noRoom = (s, e) => (e && e.money < 0 && Object.keys(e.item || {}).some(id => e.item[id] > 0 && !R.hasRoom(s, id, e.item[id])) ? '소지품 칸 부족' : null);

  // 편집 중이라 갈 곳이 아직 없는 선택지
  const unwritten = (c) => ((c.shop ? !R.SHOPS[c.shop] : R.outcomes(c).some(id => id !== '@back' && id !== '@pause' && !R.SCENES[id]) /* [수정 2026-11-26] @pause */ || (c.battle && !R.ENEMIES[c.battle.enemy])) ? '아직 쓰지 않은 이야기' : null);

  R.choices = function (s) {
    return (R.SCENES[s.scene].choices || []).map((c, i) => ({ c, i }))
      .filter(({ c }) => R.ok(s, c.show))
      .map(({ c, i }) => {
        // 지금은 못 하지만 이 장에서 맞출 수 있는 조건이면 잠긴 채 보이고, 도저히 맞출 수 없으면 숨긴다.
        const lack = R.blockReason(s, c.need) || R.blockReason(s, R.costNeed(c.do));
        // [수정 2026-11-26] lock 글이 있는 선택지는 못 맞춰도 숨기지 않고, 잠긴 이유로 그 글을 보인다(예: 그녀를 팔아넘기기 — 증거나 거짓말이 필요)
        return { c, i, blocked: unwritten(c) || (lack && (c.lock || lack)) || (c.shop && R.shopClosed(s, c.shop)) || R.bagUpgradeBlock(s, c.do) || noRoom(s, c.do), hide: !!lack && !c.lock && !(R.canGet(s, c.need) && R.canGet(s, R.costNeed(c.do))) };
      }).filter(x => !x.hide);
  };

  // 별도 결과가 있는 사건과 단순한 관계 변화만 판정한다. 비용·보상을 적용하기 전이다.
  function twistChoice(sc, c, rnd, inEncounter) {
    if (!c.go || c.chance || c.battle || c.shop || c.ally) return null;
    const trust = c.do?.trust;
    const trial = sc.trialTwist && trust?.deshTest;
    const story = trial ? sc.trialTwist : c.twist;
    const relation = !story && trust && Object.keys(c.do).length === 1;
    if (!story && !relation) return null;
    const values = trust ? Object.values(trust) : [];
    if (relation && !values.every(n => n > 0) && !values.every(n => n < 0)) return null;
    const bad = trial ? trial < 0 : story ? !!story.lucky : values[0] < 0;
    const p = R.RULES.TWIST_PERCENT, roll = rnd() * 100;
    const lucky = bad && roll < p.lucky;
    const threshold = bad ? p.lucky + p.badQuiet : p.goodQuiet;
    if (roll >= threshold) return null;
    if (relation) {
      // 대화 자체는 유지하고 상대가 받아들이는 방식만 달라진다.
      const effect = lucky ? { trust: Object.fromEntries(Object.keys(trust).map(k => [k, 1])) } : null;
      return { effect, go: c.go };
    }
    return {
      text: lucky ? story.lucky : story.quiet,
      effect: lucky ? (trial ? { trust: { deshTest: 1 } } : story.reward) : null,
      // 시험과 이야기 장면은 지정한 다음 장면을 사용한다. 기존 야외 인카운트만 길로 돌아간다.
      replace: !!trial, go: (lucky ? story.luckyGo : story.quietGo) || (trial || !inEncounter ? c.go : '@back')
    };
  }

  R.choose = function (s, i, rnd) {
    rnd = rnd || Math.random;
    const x = s.mode === 'scene' && R.choices(s).find(x => x.i === i);
    if (!x || x.blocked) return false;
    const c = x.c;
    s.ground = [];
    const rec = { pick: R.say(s, c.t), notes: [] }; // [수정 2026-11-26] {가명}
    R.record(s, rec);
    const sc = R.SCENES[s.scene];
    const twist = twistChoice(sc, c, rnd, !!R.encOf(s.scene));
    if (twist) {
      if (twist.effect) R.apply(s, twist.effect);
      rec.at = R.statusAt(s);
      if (twist.replace) {
        s.arrival = { text: twist.text, replace: true };
        rec.notes = s.notes;
      } else if (twist.text) {
        R.record(s, { title: sc.title, text: [R.say(s, twist.text)], notes: s.notes, at: rec.at });
      } else rec.notes = s.notes;
      s.notes = [];
      if (s.hp <= 0) R.die(s, c.hpDeath || 'wounds');
      else R.travel(s, twist.go, twist.text ? undefined : c.enc, rnd);
      return true;
    }
    R.apply(s, c.do);
    for (const id in (c.need || {}).trait || {}) R.useTrait(s, id, s.scene + '#' + i);
    if (c.chance && c.chance.trait) R.useTrait(s, c.chance.trait, s.scene + '#' + i);
    // [수정 2026-11-26] 선택의 결과(돈·아이템·체력·시간·특성 단계…)는 고른 선택지 바로 아래에 붙인다. 예전에는 s.notes 에 남아 다음 장면 기록에 붙었다(작가 요청 t-10)
    rec.notes = s.notes; rec.at = R.statusAt(s); s.notes = [];
    if (s.hp <= 0) R.die(s, c.hpDeath || 'wounds');
    else if (c.shop) R.openShop(s, c.shop);
    else if (c.battle) R.startBattle(s, c.battle, rnd);
    else {
      const win = c.chance && rnd() < R.chanceOf(s, c.chance);
      const to = c.chance ? (win ? c.chance.win : c.chance.lose) : c.go;
      const intro = c.chance ? (win ? c.chance.winText : c.chance.loseText) : c.arrival;
      if (intro) s.arrival = {text:intro, enc:R.encOf(to)};
      R.travel(s, to, c.enc, rnd);
    }
    return true;
  };

  // 물건을 쓴 효과. 요리 실력이 있으면 식량이 더 든든하다.
  R.useOf = function (s, id) {
    const d = R.ITEMS[id], u = Object.assign({}, d.use);
    if (d.tag === 'food' && u.hp > 0) u.hp += R.mod(s, 'foodHeal');
    return u;
  };
  R.useItem = function (s, id) {
    const it = R.ITEMS[id];
    if (!it.use || R.bagUpgradeBlock(s, it.use) || !R.count(s, id) || !['scene', 'result'].includes(s.mode)) return false; // [수정 2026-11-28] 전투 결과 창에서도
    R.apply(s, Object.assign({}, R.useOf(s, id), { item: { [id]: -1 } }));
    R.record(s, { pick: it.name + ' 사용', notes: s.notes, at: R.statusAt(s) }); // [수정 2026-11-26] at
    s.notes = [];
    if (s.hp <= 0) R.die(s, 'wounds');
    return true;
  };

  // [수정 2026-11-26] 저장 옮기기 없앰(작가: 시험 중이라 예전 저장은 초기화해도 된다) — 버전이 다르면 버린다(이어하기 없이 새로 시작)
  R.migrate = function (sv) {
    return sv && typeof sv === 'object' && sv.v === R.RULES.SAVE_VERSION ? sv : null;
  };
  R.retry = function (s) { const n = copy(s.checkpoint); R.enter(n, n.scene); return n; };
})(globalThis.RPG = globalThis.RPG || {});
