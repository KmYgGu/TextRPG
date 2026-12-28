// [수정 2026-11-26] 모험(길) + 이야기 팩. 작가 요청(t17): "스토리는 일종의 확장팩. 아무 스토리도 넣지 않으면 랜덤 인카운트만,
// 스토리를 넣으면 일정 확률(난이도에 따라 초입 또는 성장한 뒤)로 그 스토리 라인을 타게 되는 것."
// - 모든 판은 '모험'이다. s.adv = { packs: { 팩id: 'wait'|'in'|'done' }, cur: 지금 들어가 있는 팩, tries, steps, encs, xp, levels, loops }
// - 길(data/wander.js 의 'wander:…' 장면)을 걷는 한 걸음(enc.step)마다, 켠 팩 중 아직 들어가지 않은 팩이 들어갈 확률을 굴린다.
// - 팩의 결말(end)에 닿으면 결말 글을 보인 뒤 길로 돌아온다(R.leavePack). 죽음은 그대로 죽음.
// - 팩 정의는 data/storypacks.js (R.addStoryPack). 이 파일은 화면을 모른다.
(function (R) {
  R.WANDER = null; R.STORYPACKS = {};
  const PRE = 'wander:';
  R.isWanderScene = (id) => typeof id === 'string' && id.startsWith(PRE);
  // 길 장면을 R.SCENES 에 'wander:이름' 으로 놓는다(안쪽으로 가는 길에도 앞이름을 붙인다)
  R.addWander = function (w) {
    R.WANDER = w;
    const link = (x) => (x && Object.prototype.hasOwnProperty.call(w.scenes, x) ? PRE + x : x);
    for (const k in w.scenes) {
      const sc = JSON.parse(JSON.stringify(w.scenes[k]));
      (sc.choices || []).forEach(c => {
        if (c.go) c.go = link(c.go);
        if (c.chance) ['win', 'lose'].forEach(n => { c.chance[n] = link(c.chance[n]); });
        if (c.battle) ['win', 'fled', 'talked', 'gone'].forEach(n => { c.battle[n] = link(c.battle[n]); });
      });
      R.SCENES[PRE + k] = sc;
    }
  };

  // ── 이야기 팩 ──
  // 난이도별 기본 문턱(팩에 gate 가 없을 때): early 처음부터 / mid 조금 자란 뒤 / late 많이 자란 뒤
  R.PACK_DIFFICULTY = {
    early: { name: '초반', gate: {} },
    mid: { name: '중반', gate: { encs: 15, levels: 1 } },
    late: { name: '후반', gate: { encs: 35, levels: 3 } }
  };
  R.addStoryPack = (p) => { R.STORYPACKS[p.id] = p; };
  R.packScenes = (id) => { const P = R.STORYPACKS[id], C = P && R.CHAPTERS[P.chapter]; return C ? Object.keys(C.scenes) : []; };
  const blankAdv = (packs, cur) => ({ packs, cur: cur || null, tries: {}, steps: 0, encs: 0, xp: 0, levels: 0, loops: 0 });
  // 이야기 팩을 이미 탄 채로 시작(R.newGame 의 기본 — 1장 시험·편집기 '여기서 시험'·예전 저장이 이 모양)
  R.storyAdv = () => { const id = Object.keys(R.STORYPACKS)[0]; return id ? blankAdv({ [id]: 'in' }, id) : blankAdv({}); };
  R.packAdv = (id) => blankAdv({ [id]: 'in' }, id); // [수정 2026-11-26] 그 팩에 들어간 채(편집기 '여기서 시험'·시험용)
  R.packOf = (scene) => Object.keys(R.STORYPACKS).find(id => R.packScenes(id).includes(scene)) || null;
  // [수정 2026-11-26] 잠금(unlock): 팩 P.unlock 의 결말을 한 번이라도 본 적이 있어야(도감 기록 meta.ends 또는 meta.cleared) 새 모험에서 켤 수 있다
  R.packUnlocked = function (id, meta) {
    const P = R.STORYPACKS[id], U = P && P.unlock && R.STORYPACKS[P.unlock]; if (!P || !P.unlock) return true; if (!U || !meta) return false;
    if ((meta.cleared || {})[P.unlock]) return true;
    const C = R.CHAPTERS[U.chapter]; return !!C && Object.keys(C.ends || {}).some(e => (meta.ends || {})[e]);
  };
  // [추가 2026-12-13] 이어지는 해금(작가 요청 T-11): 팩을 끝내 새 팩이 처음 열리면, 그 팩을 이번 모험의 켜진 팩에 더한다.
  //   처음 시작하는 사람은 잠긴 팩을 켤 수조차 없었으므로, 1장을 끝내면 새 모험을 다시 고르지 않아도 2장으로 갈 수 있게.
  //   이미 열려 있던 팩은 건드리지 않는다 — 일부러 끄고 시작한 것은 그대로.
  //   before: 이번 결말을 기록하기 전의 meta. 더한 팩 id 목록을 돌려준다(엔딩 화면 안내용).
  R.adoptUnlocked = function (s, before, meta) {
    const a = s && s.adv; if (!a || !a.packs) return [];
    const added = Object.keys(R.STORYPACKS).filter(id =>
      (!a.series || a.series.includes(seriesId(R.STORYPACKS[id]))) && !(id in a.packs) && !R.packUnlocked(id, before) && R.packUnlocked(id, meta));
    added.forEach(id => { a.packs[id] = 'wait'; });
    if (added.length) a.opened = (a.opened || []).concat(added.filter(id => !(a.opened || []).includes(id)));
    return added;
  };
  // [수정 2026-11-26] 예전 저장 옮기기(R.advFromOld) 없앰 — 버전이 다른 저장은 버린다
  const ng = R.newGame;
  R.newGame = function (o, rnd) { o = o || {}; return ng(Object.assign({}, o, { with: Object.assign({ adv: o.adv || R.storyAdv() }, o.with) }), rnd); };
  // 화면에서는 연작 하나가 카드 한 장이다. 판 안에서는 장별 해금과 결말을 보존한다.
  const seriesId = p => p.series || p.id;
  R.storyCards = function (meta) {
    const cards = new Map();
    for (const p of Object.values(R.STORYPACKS)) {
      const id = seriesId(p);
      if (!cards.has(id)) cards.set(id, { id, ids: [], available: [], name: p.name, desc: p.desc, cover: 'dawnRoad' });
      const card = cards.get(id);
      card.ids.push(p.id);
      if (p.seriesName) card.name = p.seriesName;
      if (p.seriesDesc) card.desc = p.seriesDesc;
      if (p.cover) card.cover = p.cover;
      if (R.packUnlocked(p.id, meta)) card.available.push(p.id);
    }
    return [...cards.values()];
  };
  R.newSeriesAdventure = function (series, meta, rnd) {
    const chosen = R.storyCards(meta).filter(c => series.includes(c.id) && c.available.length);
    return R.newAdventure({ packs: chosen.flatMap(c => c.available), series: chosen.map(c => c.id) }, rnd);
  };
  // 첫 장면을 정한 뒤 한 번만 진입한다. 길의 기록과 체크포인트를 미리 만들지 않는다.
  R.newAdventure = function (o, rnd) {
    o = o || {}; const W = R.WANDER, packs = {};
    (o.packs || []).filter(id => R.STORYPACKS[id]).forEach(id => { packs[id] = 'wait'; });
    const adv = blankAdv(packs);
    if (o.series) adv.series = [...o.series];
    return R.newGame(Object.assign({}, o, {
      startTime: W.startTime, adv,
      startAdventure(s, random) {
        const first = R.rollPack(s, random, true);
        if (first) R.enterPack(s, first);
        else R.enter(s, PRE + W.start);
      }
    }), rnd);
  };
  R.packGate = (P) => P.gate || (R.PACK_DIFFICULTY[P.difficulty] || R.PACK_DIFFICULTY.early).gate;
  R.packOpen = function (s, id) {
    const P = R.STORYPACKS[id], g = R.packGate(P), a = s.adv;
    if (P.after && a.packs[P.after] && a.packs[P.after] !== 'done') return false; // [수정 2026-11-26] after: 같은 판에 그 팩을 켰다면 그 팩을 마친 뒤에만
    return !((g.day && R.dayOf(s) < g.day) || (g.encs && a.encs < g.encs) || (g.levels && a.levels < g.levels) || (g.xp && a.xp < g.xp));
  };
  const pickPack = (ids, rnd) => ids.length > 1 ? ids[Math.floor(rnd() * ids.length)] : ids[0] || null;
  // 시작 추첨은 길에서의 누적 횟수에 포함하지 않는다. 등록 순서에 따른 선점도 없다.
  R.rollPack = function (s, rnd = Math.random, opening = false) {
    const a = s.adv, hits = [];
    if (!a || a.cur) return null;
    for (const id of Object.keys(a.packs)) {
      const P = R.STORYPACKS[id];
      if (!P || a.packs[id] !== 'wait' || !R.packOpen(s, id)) continue;
      const c = P.chance || {}, n = a.tries[id] || 0;
      const p = opening ? (P.opening ?? 0)
        : Math.min(c.max ?? 1, (c.base ?? 0.2) + (c.ramp ?? 0.1) * n);
      if (!opening) a.tries[id] = n + 1;
      if (p > 0 && rnd() < p) hits.push(id);
    }
    return pickPack(hits, rnd);
  };
  // 같은 연작의 직결 결말은 다른 팩이 follows에 같은 결말을 써도 가로챌 수 없다.
  R.packLinks = function (id, end) {
    const series = R.STORYPACKS[id]?.series;
    const links = Object.keys(R.STORYPACKS).filter(k => R.STORYPACKS[k].follows?.[id]?.includes(end));
    const direct = links.filter(k => series && R.STORYPACKS[k].series === series);
    return direct.length ? direct : links;
  };
  R.nextPacks = function (s) {
    const a = s.adv;
    if (!a?.cur || !s.end) return [];
    return R.packLinks(a.cur, s.end).filter(k => {
      const prev = R.STORYPACKS[k].after;
      return a.packs[k] === 'wait' && (!prev || prev === a.cur || !a.packs[prev] || a.packs[prev] === 'done');
    });
  };
  // 하룻밤 연작에서는 기억과 경과 시간만 별도로 보관한다.
  const memoryFields = ['know', 'forgot', 'recorded', 'memSeq'];
  function switchMemory(s, key) {
    const a = s.adv, banks = a.memories ||= {};
    banks[a.memoryKey || 'home'] = Object.fromEntries(memoryFields.map(k => [k, s[k]]));
    Object.assign(s, banks[key] || { know: {}, forgot: {}, recorded: {}, memSeq: 0 });
    delete banks[key];
    a.memoryKey = key;
  }
  function returnMorning(s) {
    const a = s.adv;
    switchMemory(s, 'home');
    s.time = a.outsideTime;
    delete a.outsideTime;
    delete a.seriesDeadline;
    if (s.time % 1440 >= 360) s.time += 1440 - s.time % 1440;
    R.passTo(s, '06:00');
    s.sleptAt = s.time;
    s.hp = R.maxOf(s, 'hp'); s.en = R.maxOf(s, 'en');
    s.dayOff = 0; s.detour = null; s.battle = null; s.death = null; s.end = null;
    s.mode = 'scene'; a.cur = null;
    R.enter(s, PRE + 'homecoming');
  }
  const die = R.die;
  R.die = function (s, id) {
    const a = s.adv, pack = R.STORYPACKS[a?.cur];
    if (!pack?.overnight || a.outsideTime == null) return die(s, id);
    for (const key of Object.keys(a.packs)) {
      if (R.STORYPACKS[key]?.series === pack.series && a.packs[key] !== 'done') a.packs[key] = 'lost';
    }
    s.notes.push({ t: '눈앞이 캄캄해졌다.', k: 'bad' });
    returnMorning(s);
  };
  R.enterPack = function (s, id) {
    const P = R.STORYPACKS[id];
    if (P.overnight && s.adv.outsideTime == null) {
      s.adv.outsideTime = s.time;
      if (Number.isFinite(P.deadlineMinutes)) s.adv.seriesDeadline = s.time + P.deadlineMinutes;
      switchMemory(s, 'series:' + seriesId(P));
    }
    s.adv.packs[id] = 'in'; s.adv.cur = id; s.detour = null;
    if (P.revision) s.adv.packRevision = P.revision; else delete s.adv.packRevision;
    if (P.entryTimeTo) R.passTo(s, P.entryTimeTo);
    s.dayOff = R.dayOf(s) - 1; // 팩 안의 '그날 몇 시'(timed)는 들어간 날을 1일째로 센다
    s.notes.push({ t: `이야기가 시작된다 — ${P.name}`, k: 'good' });
    R.enter(s, P.entry);
  };
  // 팩의 결말을 본 뒤 길로 돌아온다(모험은 이어진다)
  R.leavePack = function (s, rnd = Math.random) {
    const id = s.adv && s.adv.cur; if (!id || s.mode !== 'end') return false;
    const P = R.STORYPACKS[id], endId = s.end;
    const next = pickPack(R.nextPacks(s), rnd);
    s.adv.packs[id] = 'done'; s.adv.cur = null; s.mode = 'scene'; s.end = null; s.detour = null; s.dayOff = 0;
    if (endId) s.flags[`end_${id}_${endId}`] = true; // [수정 2026-11-26] 어느 결말로 마쳤는지(다음 팩이 읽는다. 예: end_village_castle)
    s.notes.push({ t: `이야기를 마쳤다 — ${P.name}`, k: 'good' });
    // [수정 2026-11-26] follows: 이 결말에서 바로 이어지는 팩이 켜져 있으면 길을 거치지 않고 곧장 들어간다(1장 '성으로 가는 길' → 2장)
    if (P.overnight && s.adv.outsideTime != null &&
        !(next && R.STORYPACKS[next].overnight && R.STORYPACKS[next].series === P.series)) {
      // 연작에서 이탈하면 같은 밤의 남은 장이 길에서 다시 열리지 않는다.
      for (const k of Object.keys(s.adv.packs)) {
        if (s.adv.packs[k] === 'wait' && seriesId(R.STORYPACKS[k]) === seriesId(P)) s.adv.packs[k] = 'lost';
      }
      returnMorning(s);
      return true;
    }
    if (next) { R.enterPack(s, next); return true; }
    if (!P.returnTo || P.returnTo === R.WANDER.after) nextEvent(s, rnd, 60);
    else R.enter(s, PRE + P.returnTo);
    return true;
  };
  // [수정 2026-11-26] 팩을 마치지 않고 길로 돌아간다(장면의 go: '@pause'). 팩은 다시 '기다리는 중' — 나중에 또 확률로 시작된다(겪은 일은 그대로 남는다)
  R.pausePack = function (s) {
    const id = s.adv && s.adv.cur; if (!id) return R.enter(s, R.START_SCENE);
    const P = R.STORYPACKS[id];
    s.adv.packs[id] = 'wait'; s.adv.tries[id] = 0; s.adv.cur = null; s.detour = null; s.dayOff = 0;
    s.notes.push({ t: `이야기가 길 저편으로 멀어졌다 — ${P.name}`, k: '' });
    return nextEvent(s, Math.random, 60, false);
  };
  // 버전 전체를 올리지 않고 원고가 교체된 연작의 진행만 새 진입점으로 옮긴다.

  const migrate = R.migrate;
  // B1에 착륙 이후 장면까지 들어 있던 저장과 체크포인트를 장면 그대로 이어 준다.
  function splitVoyage(s) {
    const a = s?.adv;
    if (!a?.packs?.earthSpring || !R.STORYPACKS.earthKingdom) return;
    if (a.packs.earthSpring === 'wait' || a.cur === 'earthSpring') a.packs.earthKingdom ??= 'wait';
    if (a.cur === 'earthSpring' && a.packRevision === 4) {
      if (s.detour === 'earthLand') s.detour = 'earthTouch';
      if (R.CHAPTERS[R.STORYPACKS.earthKingdom.chapter].scenes[s.scene]) {
        a.packs.earthSpring = 'done';
        a.packs.earthKingdom = 'in';
        a.cur = 'earthKingdom';
        delete a.packRevision;
      }
    }
    if (s.checkpoint) splitVoyage(s.checkpoint);
  }
  // Remove retired story packs from older saves without resetting the remaining adventure.
  const retired = new Set(['lastPlatform', 'superSaiyan1']);
  const retiredSeries = new Set(['nightTransit', 'superSaiyan']);
  const retiredItems = new Set(['ntSeal','ntMeal','b1Ration','b1Bean','b1Pass','b1Core','b1Cuff']);
  const removedPack = id => retired.has(id) && !R.STORYPACKS[id];
  const removedSeries = id => retiredSeries.has(id) && !Object.values(R.STORYPACKS).some(p => seriesId(p) === id);
  const removedItem = id => retiredItems.has(id) && !R.ITEMS[id];
  function cleanRetired(s) {
    if (!s) return;
    const a = s.adv;
    const oldBagLength = s.bag?.length;
    for (const field of ['bag','ground']) if (s[field]) {
      s[field] = s[field].filter(x => !removedItem(x.id));
      for (const x of s[field]) for (const id of Object.keys(x.items || {})) if (removedItem(id)) delete x.items[id];
    }
    for (const slot of Object.keys(s.equip || {})) if (!s.bag.some(x => x.uid === s.equip[slot])) delete s.equip[slot];
    if (s.bag?.length !== oldBagLength) R.refreshTraits(s);
    if (a) {
      for (const id of retired) if (removedPack(id)) {
        delete a.packs[id];
        delete a.tries[id];
      }
      if (a.series) a.series = a.series.filter(id => !removedSeries(id));
      if (a.opened) a.opened = a.opened.filter(id => !removedPack(id));
      for (const id of retiredSeries) if (removedSeries(id)) delete a.memories?.['series:' + id];
    }
    if (s.checkpoint) {
      if (removedPack(s.checkpoint.adv?.cur)) s.checkpoint = null;
      else cleanRetired(s.checkpoint);
    }
  }
  R.migrate = function (sv) {
    const s = migrate(sv), a = s?.adv;
    if (!s) return s;
    const active = removedPack(a?.cur);
    cleanRetired(s);
    splitVoyage(s);
    if (active) {
      s.checkpoint = null; s.log = []; s.notes = []; s.shop = null;
      if (a.outsideTime == null) a.outsideTime = s.time;
      delete a.packRevision;
      returnMorning(s);
      for (const id of retiredSeries) if (removedSeries(id)) {
        delete a.memories?.['series:' + id];
        delete s.checkpoint?.adv?.memories?.['series:' + id];
      }
      return s;
    }
    const P = R.STORYPACKS[a?.cur];
    if (!P?.revision || a.packRevision === P.revision) return s;
    const scenes = R.CHAPTERS[P.chapter].scenes;
    const ending = s.mode === 'end' && Object.keys(scenes).find(k => scenes[k].end === s.end);
    a.packRevision = P.revision;
    if (ending) { s.scene = ending; return s; } // 본 결말과 보상을 유지한다. 보상 효과를 다시 실행하지 않는다.
    if (P.overnight) {
      // 같은 모험과 장비를 유지하되 이전 원고의 임시 기억, 장면 상태, 카운트다운은 리셋한다.
      if (a.outsideTime != null) s.time = a.outsideTime;
      else { a.outsideTime = s.time; switchMemory(s, 'series:' + seriesId(P)); }
      if (Number.isFinite(P.deadlineMinutes)) a.seriesDeadline = s.time + P.deadlineMinutes;
      else delete a.seriesDeadline;
      Object.assign(s, { know: {}, forgot: {}, recorded: {}, memSeq: 0 });
    }
    if (P.legacyFlagPrefix) for (const field of ['flags', 'trust']) {
      for (const key of Object.keys(s[field] || {})) if (key.startsWith(P.legacyFlagPrefix)) delete s[field][key];
    }
    Object.assign(s, { mode: 'scene', death: null, end: null, battle: null, shop: null, detour: null, arrival: null, checkpoint: null, notes: [] });
    s.notes.push({ t: '새로 쓰인 이 이야기의 첫 장면부터 이어갑니다.', k: 'sys' });
    R.enterPack(s, P.id);
    return s;
  };
  // 이야기 팩을 먼저 확인하고 모든 지형에서 한 사건을 뽑는다.
  const travel = R.travel;
  const road = PRE + 'road', fork = PRE + 'fork';
  function nextEvent(s, rnd, minutes, allowPack = true) {
    s.detour = null;
    s.walk = null;
    if (minutes) R.apply(s, { time: minutes });
    if (s.hp <= 0) return R.die(s, 'wounds');
    s.adv.steps++;
    const pack = allowPack && R.rollPack(s, rnd);
    if (pack) return R.enterPack(s, pack);
    const key = R.rollEncounter(s, { p: 1, force: true, step: true, types: R.WANDER.places }, rnd);
    if (!key) return enter(s, road);
    s.detour = road;
    return R.enter(s, key);
  }
  function resume(s, id, rnd) {
    const dest = id === '@back' ? s.detour || road : id;
    if (![road, fork, PRE + R.WANDER.after].includes(dest)) return false;
    s.detour = null;
    s.walk = null;
    nextEvent(s, rnd, 60);
    return true;
  }
  // 결과를 확인하는 마지막 선택에 야영을 붙여 별도의 이동 화면을 띄우지 않는다.
  const choices = R.choices;
  R.choices = function (s) {
    const out = choices(s);
    if (!s.adv || s.adv.cur || !R.encOf(s.scene) || ![road, fork].includes(s.detour) ||
        R.period(s).name !== '저녁') return out;
    const exits = out.filter(x => !x.blocked && x.c.go === '@back');
    if (exits.length === 1) {
      const c = exits[0].c;
      const t = c.do || c.need ? c.t + ' → 야영한다' : '길에서 비켜나 야영한다';
      out.push({ i: 901, c: { ...c, t, go: PRE + 'camp' }, blocked: null, hide: false });
    }
    return out;
  };
  R.travel = function (s, to, enc, rnd = Math.random) {
    if (s.adv && !s.adv.cur) {
      if (enc && enc.step) return nextEvent(s, rnd, 0);
      if (!enc && resume(s, to, rnd)) return;
    }
    return travel(s, to, enc, rnd);
  };
  // 인카운트: 팩 전용 인카운트는 그 팩 안에 있을 때만. 팩 안에서는 그 팩의 exclude 를 뺀다.
  R.encAllowed = function (s, id) {
    const current = R.STORYPACKS[s.adv.cur];
    if (current?.overnight && !current.encounters?.includes(id)) return false;
    for (const k in R.STORYPACKS) {
      const P = R.STORYPACKS[k];
      if ((P.encounters || []).includes(id) && s.adv.cur !== k) return false;
      if (s.adv.cur === k && (P.exclude || []).includes(id)) return false;
    }
    return true;
  };
  const pool = R.encPool;
  R.encPool = (s, types) => { const p = pool(s, types); return s.adv ? p.filter(id => R.encAllowed(s, id)) : p; };
  // 길에서 다 만나서 나올 것이 없으면 '한 바퀴' — 만남 기록을 비운다. once(한 판에 한 번) 인카운트는 기록을 남겨 다시 나오지 않게
  const roll = R.rollEncounter;
  R.rollEncounter = function (s, enc, rnd) {
    if (!s.adv || !enc) return roll(s, enc, rnd);
    if (!s.adv.cur && enc.force && !s.detour && !R.encPool(s, enc.types).length && Object.keys(s.met).length) {
      const keep = {}; for (const id in s.met) if (R.ENCOUNTERS[id] && R.ENCOUNTERS[id].once) keep[id] = s.met[id];
      s.met = keep; s.lastEnc = null; s.adv.loops++;
    }
    const key = roll(s, enc, rnd);
    if (key) s.adv.encs++;
    return key;
  };
  // [추가 2026-11-28] 길 위(이야기 팩 밖)에서만: 잠(rest)을 자면 그때를 적어 두고 이어 걷기를 멈춘다. 잠 없이 새벽을 넘기면 밤샘 — 기력 -1(없으면 체력 -1)
  const applyBase = R.apply;
  R.apply = function (s, e) {
    const t0 = s.time;
    applyBase(s, e);
    if (!e || !s.adv || !(s.scene || '').length) return;
    if (s.adv.cur && !(R.STORYPACKS[s.adv.cur] || {}).nights) return; // [수정 2026-11-28] 팩 안에서는 nights: true 인 팩만(2장)
    if (e.rest) { s.sleptAt = s.time; s.walk = null; return; }
    if (s.time <= t0) return;
    const N = R.RULES.NO_SLEEP, DAY = 24 * 60, [hh, mm] = N.at.split(':').map(Number), dawn = hh * 60 + mm;
    for (let d = Math.floor((t0 - dawn) / DAY) + 1; d * DAY + dawn <= s.time; d++) {
      const at = d * DAY + dawn;
      if (s.sleptAt !== undefined && s.sleptAt > at - N.window) continue;
      s.notes.push({ t: '밤을 새웠다', k: 'bad' });
      applyBase(s, s.en > 0 ? { en: -1 } : { hp: -1 });
    }
  };
  const gx = R.gainXp, pick = R.pickLevel;
  R.gainXp = function (s, n, rnd) { if (s.adv) s.adv.xp += n; return gx(s, n, rnd); };
  R.pickLevel = function (s, id, rnd) { const ok = pick(s, id, rnd); if (ok && s.adv) s.adv.levels++; return ok; };
  // 돌아갈 곳(detour)을 잃은 채 '@back' 을 만나면: 길 위라면 길로, 팩 안이라면 원래대로(1장 첫 장면)
  const enter = R.enter;
  R.enter = (s, id) => {
    if (id === PRE + 'camp') s.detour = null;
    if (s.adv && !s.adv.cur && resume(s, id, Math.random)) return;
    const r = enter(s, id);
    if (s.adv && s.adv.cur && s.mode === 'end') s.adv.packs[s.adv.cur] = 'done'; // 결말에 닿으면 마친 것으로(길로 돌아가는 건 R.leavePack)
    return r;
  };
  // 판 요약: 날짜 · 넘긴 만남 · 경험 · 성장 · 돈 · 팩 상태
  const STATE = { lost: '중단', wait: '기다리는 중', in: '진행 중', done: '마침' };
  R.runSummary = function (s) {
    const a = s.adv || blankAdv({});
    const done = Math.max(0, (a.encs || 0) - (s.mode === 'dead' && R.encOf(s.scene) ? 1 : 0));
    const packs = Object.keys(a.packs).map(id => `${(R.STORYPACKS[id] || { name: id }).name}: ${STATE[a.packs[id]]}`);
    return [`${R.dayOf(s)}일째 · 넘긴 만남 ${done} · 얻은 경험 ${a.xp} · 성장 ${a.levels}번 · 돈 ${s.money}`, packs.length ? packs.join(' · ') : '이야기 팩 없음'].join(' · ');
  };
})(globalThis.RPG = globalThis.RPG || {});
