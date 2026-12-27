// 데이터 검사. tools/check.js 와 편집기가 함께 쓴다. 돌려주는 것: [{ scene, msg }]
(function (R) {
  R.EFFECTS = ['hp', 'en', 'money', 'maxHp', 'maxEn', /* [추가 2026-11-27] 최대치 */ 'loot', /* [추가 2026-11-28] 무작위 보상 */ 'bag', /* [추가 2026-11-28] 가방 칸 */ 'item', 'weapon', 'disarm', 'slots', 'flag', 'know', 'trust', 'time', 'timeTo', 'shop', 'trait', 'purify', 'repair', 'rest', 'food', 'xp', 'rob', 'deal']; // [수정 2026-11-26] deal: 카드 묶음 나누기 // [수정 2026-11-26] rob: 털림(도랑) // [수정 2026-11-26] xp: 경험 얻음 // [수정 2026-11-26] food: 식량 아무것이나 소모(음수만)
  R.validate = function () {
    const out = [], M = R.RULES.MAX, list = (v) => [].concat(v === undefined ? [] : v);
    let at = null;
    const E = (msg) => out.push({ scene: at, msg });
    const has = (table, id, what) => { if (!Object.prototype.hasOwnProperty.call(table, id)) E(`없는 ${what}: ${id || '(비어 있음)'}`); };
    const both = (o) => { for (const i in o.item || {}) has(R.ITEMS, i, '아이템'); list(o.know).forEach(i => has(R.KNOWLEDGE, i, '지식')); if (o.skill) has(R.SKILLS, o.skill, '기술'); };
    const cond = (c) => {
      if (!c) return;
      for (const k in c) if (!R.CONDITIONS.includes(k)) E(`모르는 조건: ${k}`);
      if (c.with && R.COMPANIONS) [].concat(c.with).forEach(x => { if (x !== '*' && !R.COMPANIONS[x]) E(`모르는 동행: ${x}`); }); // [추가 2026-11-28]
      both(c);
      for (const i in c.trait || {}) has(R.TRAITS, i, '특성');
      list(c.period).forEach(i => { if (!R.PERIODS.some(p => p.name === i)) E(`없는 시간대: ${i}`); });
    };
    const eff = (e) => {
      if (!e) return;
      for (const k in e) if (!R.EFFECTS.includes(k)) E(`모르는 효과: ${k}`);
      both(e);
      if (e.weapon) { const w = typeof e.weapon === 'string' ? { id: e.weapon } : e.weapon; has(R.ITEMS, w.id, '장비'); if (w.affix) has(R.AFFIXES, w.affix, '추가 효과'); if (w.curse) has(R.CURSES, w.curse, '저주'); }
      for (const i in e.trait || {}) has(R.TRAITS, i, '특성');
      if (e.loot) { if (!Array.isArray(e.loot) || !e.loot.length) E('loot 은 [{ w, …효과 }, …] 모양'); else e.loot.forEach(o => { const x = Object.assign({}, o); delete x.w; eff(x); }); } // [추가 2026-11-28]
      for (const i in e.shop || {}) has(R.SHOPS, i, '상인');
      if (e.money < -R.RULES.MAX_PRICE) E(`가격이 ${R.RULES.MAX_PRICE}을 넘음`);
      list(e.deal).forEach(i => has(R.DECKS, i, '카드 묶음')); // [수정 2026-11-26]
    };
    const links = {};
    const types = (v) => list(v).forEach(x => has(R.ENC_TYPES, x, '인카운트 타입'));
    for (const id in R.SCENES) {
      at = id;
      const inEnc = !!R.encOf(id), sc = R.SCENES[id], to = links[id] = [];
      eff(sc.on);
      // [수정 2026-11-26] 갈림 장면(route): 글·선택지 없이 조건이 맞는 첫 길로 간다. 마지막 길은 조건이 없어야 막히지 않는다
      if (sc.route) {
        sc.route.forEach(r => { cond(r.if); if (r.deck) { has(R.DECKS, r.deck, '카드 묶음'); if (R.DECKS[r.deck]) to.push(...R.DECKS[r.deck].cards); } else to.push(r.go); });
        const last = sc.route[sc.route.length - 1];
        if (!last || last.deck || (last.if && Object.keys(last.if).length)) E('갈림 장면의 마지막 길에는 조건이 없어야 함');
        to.forEach(t => { if (t !== '@pause') has(R.SCENES, t, '장면'); });
        continue;
      }
      (sc.text || []).forEach(p => { if (p.if) cond(p.if); if (p.fx && R.TEXT_FX && !R.TEXT_FX[p.fx]) E(`없는 글 연출: ${p.fx}`); if (p.art !== undefined) has(R.ART, p.art, '그림'); });
      if (!(sc.text || []).length) E('글이 없음');
      if (sc.hpDeath) has(R.DEATHS, sc.hpDeath, '죽음');
      if (sc.death) has(R.DEATHS, sc.death, '죽음');
      if (sc.end) has(R.ENDS, sc.end, '끝');
      if (!sc.death && !sc.end && !(sc.choices || []).length) E('선택지가 없음 (막다른 장면)');
      (sc.timed || []).forEach(x => to.push(x.go));
      const locked = (c) => Object.keys(c.need || {}).length || Object.keys(R.costNeed(c.do)).length;
      if ((sc.choices || []).length && sc.choices.every(locked)) E('모든 선택지가 잠길 수 있음 (조건·비용 없는 선택지를 하나 두세요)');
      (sc.choices || []).forEach((c) => {
        if (!c.t) E('글이 빈 선택지');
        cond(c.show); cond(c.need); eff(c.do);
        if (c.battle?.levelScaled !== undefined && typeof c.battle.levelScaled !== 'boolean') E('전투 레벨 보정은 참 또는 거짓');
        if (c.twist) {
          eff(c.twist.reward);
          for (const k of ['quietGo', 'luckyGo']) if (c.twist[k]) to.push(c.twist[k]);
        }
        if (c.hpDeath) has(R.DEATHS, c.hpDeath, '죽음');
        if (c.chance && (!Number.isFinite(c.chance.p) || c.chance.p < 0 || c.chance.p > 1)) E('선택지 확률이 0~100% 밖');
        if (c.chance && c.chance.trait) has(R.TRAITS, c.chance.trait, '특성');
        if (c.enc) { types(c.enc.types); if (!(c.enc.p >= 0 && c.enc.p <= 1)) E('인카운트 확률이 0~100% 밖'); if (!Object.values(R.ENCOUNTERS).some(x => R.encMatches(x, c.enc.types))) E('조건에 맞는 인카운트가 없음'); }
        if (c.battle) { has(R.ENEMIES, c.battle.enemy, '적'); ['win', 'fled', 'talked', 'gone'].forEach(k => to.push(c.battle[k])); }
        else if (c.shop !== undefined) has(R.SHOPS, c.shop, '상인');
        else if (c.chance) to.push(c.chance.win, c.chance.lose);
        else to.push(c.go);
      });
      to.forEach(t => { if (t === '@back') { if (!inEnc) E('@back 은 인카운트 안에서만'); } else if (t !== '@pause') has(R.SCENES, t, '장면'); }); // [수정 2026-11-26] @pause: 이야기 팩을 마치지 않고 길로
    }
    at = null;
    has(R.SCENES, R.START_SCENE, '시작 장면');
    for (const [id, p] of Object.entries(R.STORYPACKS || {})) {
      const chapter = R.CHAPTERS[p.chapter];
      if (!Number.isInteger(p.chapter) || !chapter) E('팩 ' + id + '의 장 번호가 잘못됨');
      else has(chapter.scenes, p.entry, '시작 장면(팩 ' + id + ')');
      if (p.cover) has(R.ART, p.cover, '팩 표지(' + id + ')');
      if (p.revision !== undefined && (!Number.isInteger(p.revision) || p.revision < 1)) E('팩 ' + id + '의 원고 버전 오류');
      if (p.opening !== undefined && (!Number.isFinite(p.opening) || p.opening < 0 || p.opening > 1)) E('팩 ' + id + '의 시작 확률 범위 오류');
      if (p.series !== undefined && (typeof p.series !== 'string' || !p.series.trim())) E('팩 ' + id + '의 연작 이름 오류');
      if (p.returnTo) has(R.WANDER.scenes, p.returnTo, '돌아갈 길(팩 ' + id + ')');
      for (const k of ['unlock', 'after']) if (p[k]) {
        has(R.STORYPACKS, p[k], '선행 팩(' + id + ')');
        const chain = new Set([id]);
        for (let n = p[k]; n && Object.hasOwn(R.STORYPACKS, n); n = R.STORYPACKS[n][k]) {
          if (chain.has(n)) { E('팩 ' + id + '의 순환 조건 ' + k); break; }
          chain.add(n);
        }
      }
      for (const [prev, ends] of Object.entries(p.follows || {})) {
        has(R.STORYPACKS, prev, '연결 팩(' + id + ')');
        const source = R.CHAPTERS[R.STORYPACKS[prev]?.chapter];
        if (!Array.isArray(ends)) E('팩 ' + id + '의 연결 결말은 배열이어야 함');
        else if (source) ends.forEach(e => has(source.ends || {}, e, '연결 결말(' + prev + ')'));
      }
      for (const k of ['encounters', 'exclude']) for (const e of p[k] || []) has(R.ENCOUNTERS, e, '인카운트(팩 ' + id + ')');
      for (const v of Object.values(p.chance || {})) if (!Number.isFinite(v) || v < 0 || v > 1) E('팩 ' + id + '의 확률 범위 오류');
    }
    for (const [i, c] of (R.CHAPTERS || []).entries()) has(c.scenes, c.start, (i + 1) + '장 시작 장면');
    const seen = new Set(), stack = [R.START_SCENE, ...(R.WANDER ? ['wander:homecoming', 'wander:' + R.WANDER.start, 'wander:' + R.WANDER.after] : []), /* [수정 2026-11-26] 모험의 길(시작·팩을 마친 뒤)도 뿌리 */ ...Object.keys(R.ENCOUNTERS).map(id => R.encKey(id, R.ENCOUNTERS[id].start)), ...Object.values(R.STORYPACKS || {}).map(P => P.entry) /* [수정 2026-11-26] 이야기 팩의 첫 장면도 뿌리 */];
    // 새 모험에서는 쓰지 않지만 기존 저장에서 이어갈 수 있는 장면도 검사한다.
    for (const id in R.SCENES) if (R.SCENES[id].legacyEntry) stack.push(id);
    while (stack.length) { const id = stack.pop(); if (seen.has(id) || !links[id]) continue; seen.add(id); stack.push(...links[id]); }
    for (const id in R.SCENES) if (!seen.has(id)) { at = id; E('어디에서도 올 수 없는 장면'); }
    for (const id in R.DECKS) { at = null; const D = R.DECKS[id]; (D.cards || []).forEach(c => has(R.SCENES, c, `장면(카드 묶음 ${id})`)); if (!(D.n > 0) || D.n > (D.cards || []).length) E(`카드 묶음 ${id}: 나눌 장 수가 맞지 않음`); } // [수정 2026-11-26]
    at = null;
    for (const id in R.ENCOUNTERS) {
      const X = R.ENCOUNTERS[id], first = R.encKey(id, X.start);
      at = first;
      if (!R.SCENES[first]) { at = null; E(`인카운트 ${id}: 시작 장면이 없음`); continue; }
      types(X.types); cond(X.if);
      // [추가 2026-11-27] 피할 수 없는 습격: 첫 장면은 전투 선택지만
      if (X.ambush && (R.SCENES[first].choices || []).some(c => !c.battle)) E('피할 수 없는 습격인데 첫 장면에 전투 아닌 선택지가 있음');
      if (!(X.types || []).some(x => R.ENC_TYPES[x] && R.ENC_TYPES[x].group === 'place')) E('인카운트에 장소 타입이 없음');
      const ok = new Set(), q = [first]; let out2 = false; // 빠져나갈 길이 있는가
      while (q.length) { const k = q.pop(); if (k === '@back') { out2 = true; continue; } if (ok.has(k) || !links[k]) continue; ok.add(k); if (R.SCENES[k].end || R.SCENES[k].death) out2 = true; q.push(...links[k]); }
      if (!out2) E('원래 가려던 곳(@back)으로 돌아갈 길이 없음');
    }
    at = null;
    for (const [id, d] of Object.entries(R.ITEMS)) {
      if (d.price > R.RULES.MAX_PRICE) E(`아이템 ${id}: 가격 초과`);
      has(R.ART, d.art || id, `그림(아이템 ${id})`);
      if (d.repairMinSkill !== undefined && (!d.dur || !['weapon', 'armor'].includes(d.equip) || !Number.isInteger(d.repairMinSkill) || d.repairMinSkill < 1 || d.repairMinSkill > 5)) E(`아이템 ${id}: 최소 수리 솜씨는 내구도가 있는 장비에 1~5로 지정`);
    }
    for (const id in R.AFFIXES) for (const k in R.AFFIXES[id].traits || {}) has(R.TRAITS, k, '특성');
    for (const id in R.ENEMIES) R.ENEMIES[id].actions.forEach(a => { if (a.elem) has(R.ELEMENTS, a.elem, '속성'); });
    for (const id in R.ENEMIES) (R.ENEMIES[id].weak || []).forEach(x => has(R.ELEMENTS, x, '약점 속성')); // [추가 2026-11-27]
    for (const id in R.SHOPS) {
      const S = R.SHOPS[id];
      has(R.SHOP_KINDS, S.kind, '상인 종류');
      for (const i in S.stock || {}) { has(R.ITEMS, i, '아이템'); if (R.ITEMS[i] && !R.ITEMS[i].price) E(`상인 ${id}: 값이 없는 물건 ${i}`); }
      (S.events || []).forEach(e => cond(e.if));
    }
    R.RULES.START_WEAPONS.forEach(i => has(R.ITEMS, i, '시작 무기'));
    for (const id in R.ITEMS) (R.ITEMS[id].skills || []).forEach(k => has(R.SKILLS, k, '기술'));
    for (const id in R.ENEMIES) {
      const d = R.ENEMIES[id];
      if (d.money > M.money) E(`적 ${id}: 돈 초과`); // [수정 2026-11-27] 체력·기력은 등급을 보고 정한다(상한 없음)
      if (d.grade !== undefined && !(Number.isInteger(d.grade) && d.grade >= 1 && d.grade <= 20)) E(`적 ${id}: 등급은 1~20`);
      has(R.ART, d.art, `그림(적 ${id})`); has(R.DEATHS, d.death, '죽음');
      d.actions.forEach(a => { if (!R.ENEMY_ACTION_TYPES.includes(a.type)) E(`적 ${id}: 모르는 행동 ${a.type}`); });
      (d.talk || []).forEach(t => { cond(t.show); eff(t.do); });
    }
    const keys = new Set();
    return out.filter(x => { const k = x.scene + '|' + x.msg; return !keys.has(k) && keys.add(k); });
  };
})(globalThis.RPG = globalThis.RPG || {});
