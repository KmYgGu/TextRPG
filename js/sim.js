// [추가 2026-11-26] 전투 모의실험과 편집기의 '전투 시험'이 함께 쓰는 것. 화면(DOM)을 모른다.
// 작가 요청: 편집기에서 체력·기력·장비·소지품·적을 정해 진짜 전투 엔진(js/battle.js)으로 싸워 본다.
// 저장 데이터나 데이터 파일을 건드리지 않는다(상태를 새로 만들어 쓴다).
(function (R) {
  const startBattle = R.startBattle, act = R.act; // 불러올 때의 진짜 엔진(검사기가 나중에 감싸도 전투가 이야기로 넘어가지 않게)
  R.BATTLE_TEST_KEY = 'textrpg.editor.battletest';     // 편집기 → 게임 화면으로 넘기는 설정(편집기 전용 키, 게임 저장과 다르다)
  R.BATTLE_PRESET_KEY = 'textrpg.editor.battlepresets'; // 편집기에서 이름 붙여 둔 설정들

  // 생각하는 손: tools/check.js 의 모의실험(맨몸·생각 / 준비·생각)이 쓰던 것을 여기로 옮겼다. 위험하면 치료, 준비 동작에는 방어, 가장 센 공격
  R.simSmart = function (s) {
    const b = s.battle, A = R.playerActions(s).filter(a => !a.blocked), has = p => A.find(a => a.id.startsWith(p));
    if (s.hp <= 2 && (has('item:candy') || has('item:herb'))) return (has('item:candy') || has('item:herb')).id;
    const nextIsEnemy = R.turnOrder(s, 2)[1] === 'e';
    if (b.charged && has('item:sand')) return 'item:sand';
    if (b.charged && nextIsEnemy && b.hp > 2) return 'guard';
    if (s.en < 1 && R.skillsOf(s).length && has('item:tonic')) return 'item:tonic';
    if (b.guard) {
      if (has('item:firepot')) return 'item:firepot';
      // 무기가 부러져 상대가 방어만 할 수 있으면 기다려도 방어가 풀리지 않는다.
      if (!has('skill:')) {
        if (R.enemyActions(s).some(x => x.can && x.a.type !== 'guard')) return 'guard';
        return (has('talk:') || has('flee')).id;
      }
    }
    const at = A.filter(a => a.group === 'attack').sort((x, y) => parseInt(y.info.slice(3)) - parseInt(x.info.slice(3)));
    return (at[0] && !(at[0].info.includes('죽는다')) ? at[0] : has('flee') || has('guard')).id;
  };

  // 설정 cfg = { enemy, hp, en, maxHp, maxEn, money, traits: { id: 단계 }, gear: [{ id, dur, affix, curse, equip }], items: { id: 개수 } }
  // 최대 체력·기력은 규칙(RULES.MAX) 값이라, 바꿔 쓰는 동안만 바꾸고 되돌린다.
  R.withTestMax = function (cfg, fn) {
    const M = R.RULES.MAX, keep = { hp: M.hp, en: M.en };
    if (cfg.maxHp > 0) M.hp = cfg.maxHp; if (cfg.maxEn > 0) M.en = cfg.maxEn;
    try { return fn(); } finally { M.hp = keep.hp; M.en = keep.en; }
  };
  R.battleTestState = function (cfg) {
    const M = R.RULES.MAX, tr = {};
    for (const id in cfg.traits || {}) if (R.TRAITS[id] && cfg.traits[id] > 0) tr[id] = R.clamp(cfg.traits[id], 1, R.TRAIT_MAX);
    const s = R.newGame({ traits: tr, weapon: null });
    s.log = []; s.notes = []; s.slotBonus.test = R.RULES.BAG.max; // 시험에서는 칸이 모자라지 않게
    for (const g of cfg.gear || []) {
      const d = R.ITEMS[g.id]; if (!d) continue;
      const extra = {}; if (g.affix && R.AFFIXES[g.affix]) extra.affix = g.affix; if (g.curse && R.CURSES[g.curse]) extra.curse = g.curse;
      R.give(s, g.id, 1, d.dur ? R.clamp(g.dur || d.dur, 1, 99) : undefined, false, extra);
      const x = s.bag[s.bag.length - 1];
      if (g.equip !== false && d.equip && !s.equip[d.equip]) s.equip[d.equip] = x.uid;
    }
    for (const id in cfg.items || {}) if (R.ITEMS[id] && cfg.items[id] > 0) R.give(s, id, cfg.items[id]);
    R.refreshTraits(s);
    s.hp = R.clamp(cfg.hp ?? s.hp, 1, M.hp); s.en = R.clamp(cfg.en ?? s.en, 0, M.en); s.money = R.clamp(cfg.money ?? s.money, 0, M.money);
    return s;
  };
  R.BATTLE_TEST_ENDS = { win: '@test', fled: '@test', talked: '@test', gone: '@test' }; // 시험 전투는 끝나도 이야기로 가지 않는다
  R.startBattleTest = function (cfg, rnd) {
    const s = R.battleTestState(cfg);
    startBattle(s, Object.assign({ enemy: cfg.enemy }, R.BATTLE_TEST_ENDS), rnd || Math.random);
    return s;
  };
  // 자동 모의실험: 같은 설정으로 n번, 생각하는 손으로 싸운다. 결과 비율과 평균 남은 체력
  R.simBattle = function (cfg, n, ai) {
    return R.withTestMax(cfg, () => {
      const out = { n, win: 0, lose: 0, fled: 0, talked: 0, gone: 0, hpLeft: 0, moves: 0, consumed: 0, actions: {}, deaths: {}, incomplete: 0 };
      for (let i = 0; i < n; i++) {
        const s = R.startBattleTest(cfg, Math.random); let k = 0;
        while (s.mode === 'battle' && k++ < 200) {
          const id = (ai || R.simSmart)(s);
          if (!act(s,id,Math.random)) break;
          out.moves++;
          if (id.startsWith('item:')) out.consumed++;
          out.actions[id] = (out.actions[id] || 0) + 1;
        }
        if (s.mode === 'battle') { out.incomplete++; continue; }
        if (s.battle?.result?.kind === 'lose') {
          const attack = s.battle.result.death === 'exhaust' ? '탈진' : s.battle.log.findLast(l => l.k === 'enemy')?.t || '기타';
          out.deaths[attack] = (out.deaths[attack] || 0) + 1;
        }
        const kind = s.battle && s.battle.result ? s.battle.result.kind : 'gone';
        out[kind] = (out[kind] || 0) + 1; if (kind === 'win') out.hpLeft += s.hp;
      }
      out.hpLeft = out.win ? out.hpLeft / out.win : 0;
      return out;
    });
  };
})(globalThis.RPG = globalThis.RPG || {});
