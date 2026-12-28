// 랜덤 인카운트. 선택지의 enc: { p: 0.3, types: ['town'] } 가 다음 장면으로 넘어가는 길에 끼어든다.
// 인카운트 안의 장면은 'enc:인카운트/장면' 이라는 이름으로 R.SCENES 에 놓이고, '@back' 은 원래 가려던 곳이다.
(function (R) {
  R.ENCOUNTERS = {}; R.ENC_FILES = [];
  // group: place 어디서 / kind 무엇이. 고른 장소 중 하나와 맞고, 고른 종류가 있으면 그중 하나와도 맞아야 나온다.
  // [수정 2026-11-25] prologue(여정): 새 게임이 마을에 닿기 전 길에서만 나오는 장소. 1장 장면 journey·journey2 가 고른다
  R.ENC_TYPES = {
    space: { name: '우주 항해', group: 'place' },
    riverside: { name: '버들강 시내', group: 'place' },
    prologue: { name: '여정', group: 'place' },
    town: { name: '마을', group: 'place' }, inn: { name: '실내·여관', group: 'place' }, alley: { name: '뒷골목', group: 'place' },
    road: { name: '길', group: 'place' }, field: { name: '들판', group: 'place' }, forest: { name: '숲', group: 'place' },
    mountain: { name: '산', group: 'place' }, cave: { name: '동굴·폐허', group: 'place' }, water: { name: '물가', group: 'place' }, castle: { name: '성', group: 'place' }, camp: { name: '야영지', group: 'place' }, /* [추가 2026-11-28] 야영 중에만(길의 nightVisit) */
    person: { name: '사람', group: 'kind' }, beast: { name: '야생동물', group: 'kind' }, monster: { name: '몬스터', group: 'kind' }, treasure: { name: '보물', group: 'kind' }, wonder: { name: '기이한 일', group: 'kind' }
  };
  R.ENC_PARTS = { enemies: 'ENEMIES', items: 'ITEMS', knowledge: 'KNOWLEDGE', deaths: 'DEATHS', art: 'ART', shops: 'SHOPS' };
  R.encKey = (enc, scene) => `enc:${enc}/${scene}`;
  R.encOf = (key) => { const m = /^enc:([^/]+)\//.exec(key || ''); return m ? m[1] : null; };

  R.addEncounters = function (f) {
    R.ENC_FILES.push(f);
    for (const k in R.ENC_PARTS) Object.assign(R[R.ENC_PARTS[k]], f[k]);
    Object.assign(R.ENCOUNTERS, f.encounters);
    R.placeEncounters(f.encounters);
  };
  // 인카운트 장면들을 R.SCENES 에 놓는다. 안쪽으로 가는 길에는 앞이름을 붙인다.
  R.placeEncounters = function (all) {
    for (const id in all) {
      const E = all[id], link = (x) => (x && Object.prototype.hasOwnProperty.call(E.scenes, x) ? R.encKey(id, x) : x);
      for (const k in E.scenes) {
        const sc = R.copy ? R.copy(E.scenes[k]) : JSON.parse(JSON.stringify(E.scenes[k]));
        (sc.choices || []).forEach(c => {
          if (c.go) c.go = link(c.go);
          ['win', 'lose'].forEach(n => { if (c.chance) c.chance[n] = link(c.chance[n]); });
          ['win', 'fled', 'talked', 'gone'].forEach(n => { if (c.battle) c.battle[n] = link(c.battle[n]); });
        });
        R.SCENES[R.encKey(id, k)] = sc;
      }
    }
  };

  R.encMatches = function (E, types) {
    const want = (g) => (types || []).filter(t => R.ENC_TYPES[t] && R.ENC_TYPES[t].group === g);
    return ['place', 'kind'].every(g => { const w = want(g); return !w.length || w.some(t => (E.types || []).includes(t)); });
  };
  // 지금 나올 수 있는 인카운트
  R.encPool = (s, types) => Object.keys(R.ENCOUNTERS).filter(id => {
    const E = R.ENCOUNTERS[id];
    return (E.repeat || !s.met[id]) && s.lastEnc !== id && R.encMatches(E, types) && R.ok(s, E.if) && R.SCENES[R.encKey(id, E.start)];
  });
  // 길을 떠날 때 부른다. 끼어들면 그 장면 이름을, 아니면 null
  R.rollEncounter = function (s, enc, rnd) {
    if (!enc || s.detour) return null;
    // [수정 2026-11-25] enc.force: 쉬는 횟수(ENC_GAP)를 무시하고 반드시 굴린다(여정처럼 연달아 인카운트가 필요한 길)
    if (s.encWait > 0 && !enc.force) { s.encWait--; return null; }
    if (rnd() >= enc.p) return null;
    let pool = R.encPool(s, enc.types);
    // 이번 선택으로 열린 후속 장면은 다른 사건과 섞되, 한 번 본 뒤에는 우선권을 없앤다.
    if (enc.step && s.adv && !s.adv.cur) {
      const linked = pool.filter(id => {
        const e = R.ENCOUNTERS[id];
        // 전리품을 찾는 상인은 첫 방문 전까지만 우선 추첨한다.
        if (!s.met[id] && e.seeks?.some(item => R.count(s, item) > 0)) return true;
        return e.followUp && e.scenes[e.start].choices.some(c => c.go === e.followUp && R.ok(s, c.show));
      });
      if (linked.length && rnd() < 0.4) pool = linked;
    }
    if (!pool.length) return null;
    // luck: 'good' | 'bad' — 축복받으면 좋은 일이, 저주받으면 나쁜 일이 더 자주
    const wt = (x) => { const E = R.ENCOUNTERS[x], l = E.luck === 'good' ? R.lv(s, 'blessed') - R.lv(s, 'cursed') : E.luck === 'bad' ? R.lv(s, 'cursed') - R.lv(s, 'blessed') : 0; return (E.weight || 1) * (l >= 0 ? 1 + l : 1 / (1 - l)); };
    let r = rnd() * pool.reduce((n, id) => n + wt(id), 0);
    const id = pool.find(x => (r -= wt(x)) < 0) || pool[pool.length - 1];
    s.met[id] = (s.met[id] || 0) + 1;
    s.lastEnc = id;
    s.encWait = R.RULES.ENC_GAP;
    return R.encKey(id, R.ENCOUNTERS[id].start);
  };
  // 장면으로 떠난다(중간에 인카운트가 끼어들 수 있다)
  R.travel = function (s, to, enc, rnd) {
    const key = R.rollEncounter(s, enc, rnd);
    if (!key) return R.enter(s, to);
    s.detour = to;
    R.enter(s, key);
  };
})(globalThis.RPG = globalThis.RPG || {});
