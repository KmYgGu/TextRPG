// 턴제 전투. 전투 상태는 전부 s.battle(순수 데이터)에 있어 도중 저장이 된다.
(function (R) {
  const step = (sp) => R.RULES.TURN_BASE / Math.max(1, sp);
  // at: 이 글이 나올 때의 수치 / n: 몇 번째 차례의 글인지 / q: 그 차례가 끝난 뒤의 차례 줄
  const say = (s, t, k, sfx, ev) => s.battle.log.push({ t, k: k || '', sfx: sfx || undefined, ev: ev || undefined, // [수정 2026-11-27] sfx: 이 글이 나올 때의 효과음(js/sound.js) / [추가 2026-11-28] ev: 화면 움직임('break' 큰 공격 끊김)
    at: [s.hp, s.en, s.battle.hp, s.battle.en, s.money], n: s.battle.pN + s.battle.eN, q: R.turnQueue(s) });
  const enemyOf = (s) => R.ENEMIES[s.battle.id];
  R.battleMax = (s, k) => s.battle[k === 'hp' ? 'maxHp' : 'maxEn'] ?? enemyOf(s)[k];

  R.startBattle = function (s, b, rnd) {
    const d = R.ENEMIES[b.enemy], lev = Math.max(0, s.adv?.levels || 0), scale = R.RULES.STORY_SCALE;
    const extraHp = b.levelScaled ? Math.min(scale.hpMax, Math.floor(lev / scale.hpEvery)) : 0;
    const extraEn = b.levelScaled ? Math.min(scale.enMax, Math.floor(lev / scale.enEvery)) : 0;
    s.mode = 'battle';
    s.battle = {
      id: b.enemy, win: b.win, fled: b.fled, talked: b.talked, gone: b.gone,
      hp: d.hp + extraHp, en: d.en + extraEn, money: d.money || 0,
      ...(b.levelScaled ? { maxHp: d.hp + extraHp, maxEn: d.en + extraEn } : {}),
      weapon: d.weapon ? { id: d.weapon, dur: d.dur } : null,
      items: Object.assign({}, d.items), guard: false, charged: false, tried: {},
      no: ++s.seq, pN: 0, eN: 0, pGuard: false, pT: step(s.speed), eT: step(d.speed), log: []
    };
    say(s, d.intro, '', 'battle_start');
    say(s, s.speed >= d.speed ? '내가 먼저 움직인다.' : `${d.name} 쪽이 더 빠르다.`, 'sys');
    const drain = Math.min(s.en, R.gearMod(s, 'drain'));
    if (drain > 0) { s.en -= drain; say(s, '걸친 것이 먼저 목을 축인다. 기운이 빠져나간다.', 'hurt', 'penalty'); }
    if (R.proc(s, 'daunt', rnd)) { s.battle.eT += step(d.speed); say(s, '눈이 마주치자 상대가 저도 모르게 한 걸음 물러선다.', 'me'); }
    // [수정 2026-11-26] 동행(js/companion.js R.battleAlly): 함께 싸우는 사람이 있으면 내 차례 뒤에 확률로 1 피해(지원)
    const ally = R.battleAlly && R.battleAlly(s);
    if (ally) { s.battle.ally = ally; say(s, ally.intro, 'me'); }
    runEnemy(s, rnd);
  };

  R.battleNote = (s, t, k) => say(s, t, k); // 전투 중 장비를 걸쳤을 때의 글

  // 앞으로 n번의 차례 ('p' | 'e'). 속도 차이가 크면 한쪽이 연달아 움직인다.
  R.turnOrder = function (s, n) {
    const es = enemyOf(s).speed, out = [];
    let p = s.battle.pT, e = s.battle.eT;
    while (out.length < n) {
      const me = Math.abs(p - e) < 1e-6 ? s.speed >= es : p < e;
      out.push(me ? 'p' : 'e');
      if (me) p += step(s.speed); else e += step(es);
    }
    return out;
  };

  // 차례 줄에 놓을 말들. 한 바퀴에 속도만큼의 말을 두므로, 차례를 마친 말은 줄의 맨 뒤로 간다.
  // 이름표는 'p0','e1'처럼 말마다 고정이다. 순서를 장담할 수 없는 먼 차례는 넣지 않는다.
  R.turnQueue = function (s) {
    const b = s.battle, es = enemyOf(s).speed, gcd = (a, c) => (c ? gcd(c, a % c) : a), g = gcd(s.speed, es);
    let kp = s.speed / g, ke = es / g;
    const m = Math.max(1, Math.ceil(4 / (kp + ke))), cut = Math.min(1, R.RULES.TURN_TOKENS / (kp + ke));
    kp = Math.max(1, Math.floor(kp * m * cut)); ke = Math.max(1, Math.floor(ke * m * cut));
    const row = (c, k, n, T, sp) => Array.from({ length: k }, (_, i) => ({ c, key: c + ((n + i) % k), at: T + i * step(sp) }));
    const end = Math.min(b.pT + kp * step(s.speed), b.eT + ke * step(es)) + 1e-6;
    const first = s.speed >= es ? 'p' : 'e';
    return row('p', kp, b.pN, b.pT, s.speed).concat(row('e', ke, b.eN, b.eT, es)).filter(x => x.at < end)
      .sort((x, y) => (Math.abs(x.at - y.at) < 1e-6 ? (x.c === first ? -1 : 1) : x.at - y.at)).map(x => x.key);
  };

  // ── 상대 ──────────────────────────────────
  // type별: 비용 표시, 막힌 이유(없으면 사용 가능)
  const ENEMY_TYPE = {
    weapon: { cost: () => '내구도 1', why: (b) => !b.weapon && '무기가 없음' },
    body: { cost: (b) => (b.en > 0 ? '기력 1' : '체력 1'), why: (b) => b.en <= 0 && b.hp <= 1 && '지쳤음' },
    magic: { cost: (b, a) => `마력 ${a.en}`, why: (b, a) => b.en < a.en && '마력 부족' },
    guard: { cost: () => '', why: () => false },
    charge: {
      cost: () => '다음 차례에 큰 공격',
      why: (b, a, d) => (b.charged || !d.actions.some(x => x.charged && !ENEMY_TYPE[x.type].why(b, x, d))) && '지금은 불가'
    },
    item: {
      cost: (b, a) => `${R.ITEMS[a.item].name} ${b.items[a.item] || 0}개`,
      why: (b, a, d) => (!b.items[a.item] ? '다 씀' : b.hp >= (b.maxHp ?? d.hp) && '다치지 않았음')
    },
    flee: { cost: () => '', why: (b, a) => !(b.hp <= a.hpBelow || (!b.weapon && b.en <= 0)) && '아직 버팀' }
  };
  R.ENEMY_ACTION_TYPES = Object.keys(ENEMY_TYPE);

  R.enemyActions = function (s) {
    const b = s.battle, d = enemyOf(s);
    return d.actions.map(a => {
      const T = ENEMY_TYPE[a.type];
      const why = T.why(b, a, d) || (a.charged && !b.charged ? '준비 동작 필요' : '');
      return { a, cost: T.cost(b, a), why, can: !why };
    });
  };

  function runEnemy(s, rnd) {
    while (s.mode === 'battle' && R.turnOrder(s, 1)[0] === 'e') {
      const b = s.battle, d = enemyOf(s);
      b.guard = false;
      const list = R.enemyActions(s).filter(x => x.can);
      let pick = list.find(x => x.a.charged);
      if (!pick && list.length) {
        let r = rnd() * list.reduce((n, x) => n + x.a.w, 0);
        pick = list.find(x => (r -= x.a.w) < 0) || list[list.length - 1];
      }
      b.eT += step(d.speed); b.eN++;
      if (pick) enemyDo(s, pick.a); else say(s, '상대가 어깨를 들썩이며 숨을 고른다. 눈만은 나를 놓지 않는다.');
    }
  }

  function enemyDo(s, a) {
    const b = s.battle, d = enemyOf(s);
    say(s, Array.isArray(a.say) ? a.say[Math.floor(Math.random() * a.say.length)] : a.say, 'enemy'); // 여러 개면 그때그때 다르게
    if (a.type === 'guard') { b.guard = true; return; }
    if (a.type === 'charge') { b.charged = true; return; }
    if (a.type === 'flee') { over(s, 'gone', { go: b.gone }); return; }
    if (a.type === 'item') {
      if (!--b.items[a.item]) delete b.items[a.item];
      b.hp = Math.min(R.battleMax(s, 'hp'), b.hp + R.ITEMS[a.item].use.hp);
      say(s, `상대 체력 +${R.ITEMS[a.item].use.hp}`, 'hurt');
      return;
    }
    if (a.type === 'magic') b.en -= a.en;
    if (a.type === 'body') { if (b.en > 0) b.en--; else b.hp--; }
    if (a.charged) b.charged = false;
    const blow = R.takeBlow(s, Math.max(0, a.dmg - (b.pGuard ? R.RULES.GUARD : 0)), R.elemOf(d, a, b.weapon), Math.random, (t, k, x) => say(s, t, k, x)), dmg = blow.dmg;
    s.hp = Math.max(0, s.hp - dmg);
    if (!blow.dodged && (dmg || !blow.armored)) say(s, dmg ? `체력 -${dmg}${b.pGuard ? ' (방어함)' : ''}` : '팔이 저릿했지만, 막아냈다.', dmg ? 'hurt' : 'sys', dmg ? 'hurt' : 'guard');
    if (blow.thorns) { b.hp = Math.max(0, b.hp - 1); say(s, '가시가 되찌른다 — 상대 체력 -1', 'me'); }
    if (a.type === 'weapon' && --b.weapon.dur <= 0) {
      say(s, `상대의 무기(${R.ITEMS[b.weapon.id].name})가 쩍, 하고 부러졌다.`, 'sys', 'weapon_break');
      b.weapon = null;
    }
    if (s.hp <= 0) over(s, 'lose', { death: d.death });
    else if (b.hp <= 0) win(s);
  }

  // ── 나 ────────────────────────────────────
  R.fleeChance = function (s) {
    const f = R.RULES.FLEE;
    return R.clamp(f.base + f.perSpeed * (s.speed - enemyOf(s).speed) + R.mod(s, 'flee') + R.mod(s, 'luck'), f.min, f.max);
  };

  R.talkChance = (s, t) => R.odds(s, t.p, R.mod(s, 'talk') + (t.trait ? R.lv(s, t.trait) * R.RULES.TRAIT_CHANCE : 0));

  R.battleItem = id => (R.ITEMS[id].use && !R.ITEMS[id].use.bag) || R.ITEMS[id].throw;
  R.playerActions = function (s) {
    const b = s.battle, d = enemyOf(s), E = R.energyName(s), F = R.RULES.FIST, out = [];
    const add = (group, id, name, info, blocked) => out.push({ group, id, name, info, blocked: blocked || null });
    const w = R.equipped(s, 'weapon');
    if (w) add('attack', 'weapon', R.itemName(w), `피해 ${R.ITEMS[w.id].dmg} · 내구도 ${w.dur}→${w.dur - 1}`);
    for (const id of R.skillsOf(s)) {
      const k = R.SKILLS[id];
      if (k.type !== 'weapon' && k.type !== 'magic') continue;
      const blocked = s.en < k.en ? `${E} 부족` : k.type === 'weapon' && !w ? '무기 필요' : null;
      const dmg = k.type === 'weapon' ? (w ? R.ITEMS[w.id].dmg + k.bonus : `무기+${k.bonus}`) : k.dmg;
      const wear = k.type === 'weapon' ? ' · 내구도 -1' : '';
      add('attack', 'skill:' + id, k.name, `피해 ${dmg} · ${E} -${k.en}${wear}${k.delay ? ' · 상대 차례 늦춤' : ''}`, blocked);
    }
    const desperate = !w && !R.skillsOf(s).some(id => R.SKILLS[id].type === 'magic' && s.en >= R.SKILLS[id].en);
    if (desperate || R.RULES.ALWAYS_FIST) {
      const tired = s.en < F.en;
      add('attack', 'fist', '맨손', `피해 ${F.dmg} · ${tired ? `체력 -${F.hpIfNoEnergy}` : `${E} -${F.en}`}${tired && s.hp <= F.hpIfNoEnergy ? ' (내가 죽는다)' : ''}`);
    }
    add('guard', 'guard', '방어', `다음 내 차례까지 받는 피해 -${R.RULES.GUARD}`);
    (d.talk || []).forEach((t, i) => {
      if (b.tried[i] || !R.ok(s, t.show)) return;
      const need = R.costNeed(t.do), lack = R.blockReason(s, t.need) || R.blockReason(s, need);
      if (lack && !(R.canGet(s, t.need) && R.canGet(s, need))) return; // 이 장에서 맞출 수 없는 것은 숨긴다
      // [수정 2026-11-26] 회유에 드는 식량(food)도 보여 준다. 가진 것이 있으면 실제로 나갈 것의 이름으로
      const fd = t.do && t.do.food < 0 ? Object.keys(R.pickFood(s, -t.do.food)) : [];
      const cost = t.do && t.do.money ? ` · 돈 ${t.do.money}` : t.do && t.do.item ? ' · ' + Object.keys(t.do.item).map(k => `${R.ITEMS[k].name} ${t.do.item[k]}`).join(', ') : t.do && t.do.food < 0 ? ` · ${fd.length ? fd.map(k => R.ITEMS[k].name).join(', ') : '먹을 것'} ${t.do.food}` : '';
      add('talk', 'talk:' + i, t.t, `성공 ${Math.round(R.talkChance(s, t) * 100)}%${cost}`, lack);
    });
    for (const id of R.carriedIds(s)) if (R.battleItem(id)) add('item', 'item:' + id, `${R.ITEMS[id].name} ×${R.count(s, id)}`, R.ITEMS[id].effect); // [수정 2026-11-28] 주머니에 든 것도 꺼내 쓴다
    add('flee', 'flee', '도망', `성공 ${Math.round(R.fleeChance(s) * 100)}%`);
    return out;
  };

  // elem: 이 공격의 속성(R.ELEMENTS). 상대가 준비 동작 중일 때 강한 공격(RULES.BREAK_DMG 이상)이나 약점(weak)이 들어가면 큰 공격이 취소된다
  function hit(s, dmg, label, sfx, elem) {
    const b = s.battle, d = enemyOf(s), real = Math.max(0, dmg - (b.guard ? d.guard || R.RULES.GUARD : 0));
    b.hp = Math.max(0, b.hp - real);
    say(s, `${label} — ${real ? `상대 체력 -${real}${b.guard ? ' (상대가 방어함)' : ''}` : '상대가 막아냈다'}`, 'me', real ? sfx : 'guard');
    const weak = !!elem && (d.weak || []).includes(elem);
    if (b.charged && real > 0 && b.hp > 0 && (weak || dmg >= R.RULES.BREAK_DMG)) { // [추가 2026-11-27] 큰 공격 끊기
      b.charged = false;
      say(s, d.broken || (weak ? '약한 곳에 닿았다. 상대의 자세가 무너지며 모으던 힘이 흩어진다.' : '힘에 밀려 상대의 자세가 무너졌다. 모으던 힘이 흩어진다.'), 'good', 'armor_absorb', 'break');
    }
  }
  function swing(s, bonus, label, rnd) {
    const w = R.equipped(s, 'weapon'), W = R.ITEMS[w.id];
    const extra = R.proc(s, W.ranged ? 'shotBonus' : 'hitBonus', rnd) ? 1 : 0;
    if (extra) say(s, W.ranged ? '급소가 보였다.' : '온몸의 힘이 실렸다.', 'sys');
    hit(s, W.dmg + bonus + extra, label || R.itemName(w), 'hit_weapon', W.elem || 'slash');
    wearWeapon(s, rnd);
  }
  // 무기 내구도 -1 (덕목·특성이 지켜 주면 그대로). 부러지면 알린다
  function wearWeapon(s, rnd) {
    const w = R.equipped(s, 'weapon'); if (!w) return;
    const keep = ((w.affix && R.AFFIXES[w.affix].fx) || {}).keep || 0;
    if (R.proc(s, 'keepDur', rnd) || (keep && rnd() < keep)) return;
    const wname = R.itemName(w);
    if (R.wear(s, w)) say(s, `내 무기(${wname})가 손안에서 부러졌다.`, 'hurt', 'weapon_break');
  }

  const PLAYER = {
    weapon(s, _, rnd) { swing(s, 0, null, rnd); },
    skill(s, id, rnd) {
      const k = R.SKILLS[id];
      if (k.type === 'magic' && R.proc(s, 'freeMagic', rnd)) say(s, '흐트러짐 없이 마력을 아꼈다.', 'sys'); else s.en -= k.en;
      if (k.type === 'weapon') return void swing(s, k.bonus, k.name, rnd);
      hit(s, k.dmg, k.name, 'magic_cast', k.elem || 'magic');
      delay(s, k.delay);
    },
    fist(s, _, rnd) {
      const F = R.RULES.FIST;
      if (s.en >= F.en) s.en -= F.en;
      else if ((s.hp -= F.hpIfNoEnergy) <= 0) { s.hp = 0; say(s, '마지막 힘을 주먹에 실었다. 무릎이 먼저 꺾였다.', 'hurt', 'hurt'); over(s, 'lose', { death: 'exhaust' }); return; }
      hit(s, F.dmg + (R.proc(s, 'hitBonus', rnd) ? 1 : 0), '맨손', 'hit_fist', 'blunt');
    },
    guard(s) { s.battle.pGuard = true; say(s, '무릎을 굽히고 숨을 죽인다. 다음 움직임만 본다.', 'me', 'guard'); },
    talk(s, i, rnd) {
      const b = s.battle, t = enemyOf(s).talk[+i];
      b.tried[i] = true;
      const fed = t.do && t.do.food < 0 ? R.pickFood(s, -t.do.food) : {}; // [수정 2026-11-26] 건넬 식량을 apply 전에 고른다(apply 와 같은 규칙)
      R.apply(s, t.do);
      // 건넨 물건·돈은 상대 것이 된다. 회유에 실패해도 이기면 되찾는다.
      if (t.do && t.do.money < 0) b.money -= t.do.money;
      for (const id in (t.do && t.do.item) || {}) b.items[id] = (b.items[id] || 0) - t.do.item[id];
      for (const id in fed) b.items[id] = (b.items[id] || 0) + fed[id]; // [수정 2026-11-26] 건넨 식량도 상대 것이 된다
      s.notes = [];
      say(s, t.t, 'me', 'persuade');
      for (const id in (t.need || {}).trait || {}) R.useTrait(s, id, 'talk:' + b.id + i);
      s.notes = [];
      const yes = rnd() < R.talkChance(s, t);
      say(s, yes ? t.yes : t.no, 'enemy');
      if (yes) over(s, 'talked', { go: b.talked });
    },
    item(s, id, rnd) {
      const it = R.ITEMS[id];
      say(s, `${it.name} 사용`, 'me');
      R.apply(s, Object.assign({}, R.useOf(s, id), { item: { [id]: -1 } }));
      s.notes.filter(n => n.k === 'good').forEach(n => say(s, n.t, 'good', n.sfx));
      s.notes = [];
      if (it.throw) { if (it.throw.dmg) hit(s, it.throw.dmg + (R.proc(s, 'shotBonus', rnd) ? 1 : 0), it.name, undefined, it.throw.elem || 'blunt'); delay(s, it.throw.delay); }
    },
    flee(s, _, rnd) {
      if (rnd() < R.fleeChance(s)) { say(s, '등 뒤의 소리가 멀어진다. 빠져나왔다.', 'me', 'flee'); over(s, 'fled', { go: s.battle.fled }); }
      else say(s, '몸을 돌렸지만 길이 막혔다. 빠져나가지 못했다.', 'hurt');
    }
  };
  function delay(s, n) {
    if (!n) return;
    s.battle.eT += step(enemyOf(s).speed) * n;
    say(s, '상대의 차례가 늦어졌다.', 'sys');
  }

  R.act = function (s, id, rnd) {
    rnd = rnd || Math.random;
    const a = s.mode === 'battle' && R.playerActions(s).find(x => x.id === id);
    if (!a || a.blocked) return false;
    const [kind, arg] = id.split(':');
    s.battle.shown = s.battle.log.length; // 여기까지는 이미 읽은 글
    s.battle.pGuard = false;
    s.battle.pT += step(s.speed); s.battle.pN++;
    const L = R.RULES.LOW_HP; // [추가 2026-11-27] 체력이 바닥일 때 — 몸이 먼저 말한다
    if (s.hp > 0 && s.hp <= L.at) say(s, L.lines[Math.floor(rnd() * L.lines.length)], 'hurt', 'heartbeat');
    PLAYER[kind](s, arg, rnd);
    if (s.mode !== 'battle') return true;
    if (s.battle.ally && s.battle.hp > 0 && rnd() < s.battle.ally.p) hit(s, 1, s.battle.ally.label); // [수정 2026-11-26] 동행의 지원
    if (s.battle.hp <= 0) win(s); else runEnemy(s, rnd);
    return true;
  };

  // 이기면 상대가 '남긴 것'을 전부 가진다. 싸우며 써버린 것은 남지 않는다.
  function win(s) {
    const b = s.battle, d = enemyOf(s);
    say(s, d.fall || '상대가 쓰러졌다. 더는 움직이지 않는다.', 'sys', 'enemy_down');
    s.notes = [];
    R.apply(s, { money: b.money, item: b.items, weapon: b.weapon || undefined });
    R.apply(s, { item: d.remains });
    R.gainXp(s, d.xp || R.RULES.XP.perWin); // [수정 2026-11-26] 이긴 전투만 경험(도망·회유·상대가 달아남은 아님)
    s.notes.forEach(n => say(s, n.t, n.k === 'good' ? 'good' : 'bad', n.sfx));
    s.notes = [];
    over(s, 'win', { go: b.win });
  }
  // 결과: 전투 창을 유지한 채 멈춘다. R.leaveBattle 로 이야기로 돌아간다.
  R.BATTLE_RESULTS = { win: '승리', lose: '패배', fled: '도망', talked: '회유', gone: '상대가 달아남' };
  function over(s, kind, o) {
    s.battle.result = Object.assign({ kind }, o);
    s.mode = 'result';
  }
  R.leaveBattle = function (s) {
    if (s.mode !== 'result') return false;
    const b = s.battle, res = b.result;
    R.record(s, { battle: b.log.map(l => ({ t: l.t, k: l.k })), shown: b.log.length }); // 모두 읽은 글
    s.battle = null;
    if (res.kind === 'lose') R.die(s, res.death); else R.enter(s, res.go);
    return true;
  };
})(globalThis.RPG = globalThis.RPG || {});
