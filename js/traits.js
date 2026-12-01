// 특성(1~5단계)과 기억. 화면을 모른다.
// mods: 한 단계마다 더해지는 수치. 뜻은 아래 R.mod 를 쓰는 곳 참고.
//   speed 이동속도(단계별 표) / flee 도망 확률 / hitBonus 무기·맨손 피해 +1 확률 / shotBonus 투척·원거리 피해 +1 확률
//   keepDur 내구도를 쓰지 않을 확률 / freeMagic 마법에 마력을 쓰지 않을 확률 / talk 회유 확률 / daunt 상대가 첫 차례를 망설일 확률
//   luck 모든 운에 더해지는 확률 / memory 기억 칸 / foodHeal 식량 체력 회복 / trust 신뢰를 얻을 때 더 얻음 / sense 위험한 선택지를 알아챔 / steal 훔칠 확률
(function (R) {
  R.TRAITS = {
    beauty: { name: '아름다움', desc: '외모를 통한 이점을 확보합니다.', mods: { talk: 0.04 } },
    strength: { name: '근력', desc: '힘을 사용하는 활동을 잘합니다.', mods: { hitBonus: 0.15 } },
    agility: { name: '민첩성', desc: '몸을 신속하게 움직이는 것을 잘합니다.', mods: { flee: 0.05, speed: [0, 1, 1, 2, 2, 3] } },
    memory: { name: '기억력', desc: '남들보다 더 많은 기억력을 가집니다.', mods: { memory: 2 } },
    focus: { name: '집중력', desc: '환경에 상관없이 자신만의 일에 집중합니다.', mods: { freeMagic: 0.15 } },
    sense: { name: '직감', desc: '위험한 상황이나, 이상한 것을 알아챕니다.', mods: { sense: 1 } },
    social: { name: '사교성', desc: '처음 본 사람도 친하게 지낼 수 있습니다.', mods: { trust: 1, talk: 0.05 } },
    charisma: { name: '카리스마', desc: '상대의 기를 죽일 수 있습니다.', mods: { daunt: 0.15 } },
    eloquence: { name: '웅변', desc: '대화로 상대방을 설득하거나 협상을 할 수 있습니다.', mods: { talk: 0.1 } },
    lie: { name: '거짓말', desc: '상대방이 눈치를 못 챌 정도로 자연스러운 거짓말을 합니다.', mods: { talk: 0.05 } },
    lead: { name: '통솔력', desc: '많은 사람을 이끌 수 있습니다.', mods: {} },
    cook: { name: '요리 실력', desc: '식재료 상관 없이 음식을 맛있게 할 수 있습니다.', mods: { foodHeal: [0, 1, 1, 2, 2, 3] } },
    shoot: { name: '사격술', desc: '투사체라면 뭐든 잘 맞춥니다.', mods: { shotBonus: 0.25 } },
    steal: { name: '소매치기', desc: '상대방의 물건을 들키지 않고 잘 훔칠 수 있습니다.', mods: { steal: 0.12 } },
    craft: { name: '손재주', desc: '무언가를 만드는 일에 뛰어납니다.', mods: { keepDur: 0.15 } },
    wanted: { name: '수배중', desc: '수치가 높을 수록 악명이 높아집니다.', grow: false, mods: {} },
    fame: { name: '명성', desc: '수치가 높을 수록 평판이 좋아집니다.', grow: false, mods: { talk: 0.04 } },
    night: { name: '야간 시야', desc: '어두운 환경도 잘 보입니다.', mods: {} },
    blessed: { name: '축복받음', desc: '좋은 일이 자주 일어납니다.', grow: false, mods: { luck: 0.05 } },
    cursed: { name: '저주받음', desc: '안 좋은 일이 자주 일어납니다.', grow: false, mods: { luck: -0.05 } }
  };
  // 시작할 때 함께 나오지 않는 짝
  R.TRAIT_PAIRS = [['blessed', 'cursed'], ['fame', 'wanted']];
  R.TRAIT_MAX = 5;

  R.baseLv = (s, id) => s.traits[id] || 0;                                              // 내 것
  R.lv = (s, id) => Math.min(R.TRAIT_MAX, R.baseLv(s, id) + R.gearTrait(s, id));        // 장비가 더해 준 것까지
  R.mod = function (s, key) {
    let n = 0;
    for (const id of new Set([...Object.keys(s.traits), ...R.gearTraits(s)])) { const m = R.TRAITS[id] && R.TRAITS[id].mods[key], l = R.lv(s, id); if (m) n += Array.isArray(m) ? m[l] : m * l; }
    return n + R.gearMod(s, key);
  };
  // 확률 p에 운과 특성을 더한다
  R.odds = (s, p, extra) => R.clamp(p + (extra || 0) + R.mod(s, 'luck'), p <= 0 ? 0 : 0.02, p >= 1 ? 1 : 0.98);
  R.chanceOf = (s, ch) => R.odds(s, ch.p, ch.trait ? R.lv(s, ch.trait) * R.RULES.TRAIT_CHANCE : 0);
  R.proc = (s, key, rnd) => { const p = R.mod(s, key); return p > 0 && rnd() < p; };

  R.drawTraits = function (n, rnd) {
    const pool = Object.keys(R.TRAITS), got = [];
    while (got.length < n) {
      const id = pool.splice(Math.floor(rnd() * pool.length), 1)[0];
      if (!R.TRAIT_PAIRS.some(p => p.includes(id) && got.some(g => p.includes(g)))) got.push(id);
    }
    return got;
  };
  // [수정 2026-11-26] 레벨업(작가 요청). 경험이 RULES.XP.max 에 닿으면 이로운 특성 셋 중 하나를 고른다. 이미 있으면 한 단계 오른다.
  // 고를 수 있는 것: 쓰면서 자라는 특성(grow !== false). 명성·수배중·축복·저주는 이야기로만 얻으므로 뺀다. 이미 5단계인 것도 뺀다.
  R.levelPool = (s) => Object.keys(R.TRAITS).filter(id => R.TRAITS[id].grow !== false && R.baseLv(s, id) < R.TRAIT_MAX);
  R.drawLevel = function (s, rnd) {
    const pool = R.levelPool(s), out = [];
    while (out.length < R.RULES.XP.offer && pool.length) out.push(pool.splice(Math.floor(rnd() * pool.length), 1)[0]);
    return out;
  };
  R.gainXp = function (s, n, rnd) {
    const X = R.RULES.XP;
    s.xp = (s.xp || 0) + n; s.lvPending = s.lvPending || 0;
    s.notes.push({ t: `경험 +${n}`, k: 'good' });
    while (s.xp >= X.max) { s.xp -= X.max; s.lvPending++; s.notes.push({ t: '더 강해질 수 있다 — 특성 하나를 고른다', k: 'good', sfx: 'levelup' }); }
    if (s.lvPending && !(s.lvOffer && s.lvOffer.length)) s.lvOffer = R.drawLevel(s, rnd || Math.random);
    if (s.lvOffer && !s.lvOffer.length) { s.lvOffer = null; s.lvPending = 0; } // 더 오를 특성이 없다
  };
  R.pickLevel = function (s, id, rnd) {
    if (!s.lvOffer || !s.lvOffer.includes(id)) return false;
    const had = R.baseLv(s, id);
    R.gainTrait(s, id, 1);
    if (!had) s.origins[id] = '싸움을 거듭하며 몸에 익혔다';
    s.lvPending = Math.max(0, (s.lvPending || 1) - 1);
    s.lvOffer = s.lvPending ? R.drawLevel(s, rnd || Math.random) : null;
    if (s.lvOffer && !s.lvOffer.length) { s.lvOffer = null; s.lvPending = 0; }
    return true;
  };
  // 한 단계의 효과를 글로(레벨업 단추·특성 설명에 쓴다)
  const pc = (x) => Math.round(x * 100) + '%';
  const MOD_TEXT = {
    talk: (v) => `회유 +${pc(v)}`, hitBonus: (v) => `무기·맨손 피해 +1 확률 ${pc(v)}`, shotBonus: (v) => `원거리 피해 +1 확률 ${pc(v)}`,
    flee: (v) => `도망 +${pc(v)}`, speed: (v) => (v ? `이동속도 +${v}` : ''), memory: (v) => `기억 칸 +${v}`, freeMagic: (v) => `마력 안 쓸 확률 ${pc(v)}`,
    sense: () => '위험한 선택지를 알아챔', trust: () => '신뢰를 더 얻음', daunt: (v) => `상대가 망설일 확률 ${pc(v)}`, foodHeal: (v) => (v ? `식량 회복 +${v}` : ''),
    steal: (v) => `훔치기 +${pc(v)}`, keepDur: (v) => `내구도 안 닳을 확률 ${pc(v)}`, luck: (v) => `운 ${v > 0 ? '+' : ''}${pc(v)}`
  };
  R.traitEffect = function (id, l) {
    const m = R.TRAITS[id].mods, out = [];
    for (const k in m) { const v = Array.isArray(m[k]) ? m[k][l] : m[k] * l; const t = MOD_TEXT[k] && MOD_TEXT[k](v); if (t) out.push(t); }
    out.push(`특성 선택지 성공 +${pc(l * R.RULES.TRAIT_CHANCE)}`);
    return out.join(' · ');
  };
  R.refreshTraits = (s) => { s.speed = Math.max(1, R.RULES.START.speed + R.mod(s, 'speed')); };
  R.changeTrait = function (s, id, n) {
    const was = R.baseLv(s, id), now = R.clamp(was + n, 0, R.TRAIT_MAX);
    if (now) s.traits[id] = now; else delete s.traits[id];
    R.refreshTraits(s);
    return now - was;
  };
  // 짝이 있는 특성의 단계 변화. 실제로 바뀐 것들 [{ id, n }] 을 돌려준다.
  //  명성이 오르면 그만큼 수배중이 줄어든다 / 축복과 저주는 먼저 서로를 지우고, 남은 만큼만 생긴다
  R.gainTrait = function (s, id, n) {
    const out = [], go = (k, m) => { const d = m ? R.changeTrait(s, k, m) : 0; if (d) out.push({ id: k, n: d }); return d; };
    const other = { blessed: 'cursed', cursed: 'blessed' }[id];
    if (n > 0 && other) n += go(other, -Math.min(n, R.baseLv(s, other)));
    go(id, n);
    if (id === 'fame' && n > 0) go('wanted', -Math.min(n, R.baseLv(s, 'wanted')));
    return out;
  };
  // 특성을 쓴 선택을 할 때마다(같은 선택은 한 번만) 쌓여 단계가 오른다. 다음 단계까지 = 지금 단계 × TRAIT_XP
  R.useTrait = function (s, id, key) {
    const l = R.baseLv(s, id);
    if (!l || l >= R.TRAIT_MAX || R.TRAITS[id].grow === false || s.traitUsed[id + '|' + key]) return;
    s.traitUsed[id + '|' + key] = true;
    s.traitXp[id] = (s.traitXp[id] || 0) + 1;
    if (s.traitXp[id] < l * R.RULES.TRAIT_XP) return;
    s.traitXp[id] = 0;
    R.changeTrait(s, id, 1);
    s.notes.push({ t: `${R.TRAITS[id].name} ${l + 1}단계`, k: 'good' });
  };
  // 위험을 느끼는 선택지인가
  R.senses = function (s, c) {
    if (!R.mod(s, 'sense')) return false;
    if (c.do && c.do.hp < 0) return true;
    return R.outcomes(c).some(id => R.SCENES[id] && R.SCENES[id].on && R.SCENES[id].on.hp < 0);
  };

  // ── 쓸 수 있는 기술 ── [수정 2026-11-28] 장착한 무기가 주는 것뿐(배우는 기술은 없다).
  // 무기의 skills 에 근접 기술(type weapon)이 없으면 속성에 맞는 센 공격 하나가 저절로 붙는다. 마법(type magic)도 그 무기를 들고 있어야 쓴다.
  R.ART_BY = { slash: 'power', pierce: 'thrust', blunt: 'smash', ranged: 'aim' };
  R.skillsOf = function (s) {
    const w = R.equipped(s, 'weapon'); if (!w) return [];
    const W = R.ITEMS[w.id], out = (W.skills || []).slice();
    if (!out.some(k => R.SKILLS[k].type === 'weapon')) out.unshift(R.ART_BY[W.ranged ? 'ranged' : W.elem || 'slash'] || 'power');
    return out;
  };
  // 마력이라 부르는 때: 마법 무기를 지니고 있으면(장착하지 않아도 이름은 바뀐다)
  R.isCaster = (s) => s.bag.some(x => (R.ITEMS[x.id].skills || []).some(k => R.SKILLS[k] && R.SKILLS[k].type === 'magic'));

  // ── 기억 ── s.know = { 지식: 기억한 순서 }. 기록한 것(s.recorded)은 칸을 쓰지 않고 잊지 않는다.
  // 시험 중인 규칙. js/rules.js 의 MEMORY.on 을 false 로 하면 예전처럼 잊지 않는다.
  R.memCap = (s) => R.RULES.MEMORY.base + R.mod(s, 'memory');
  R.memList = (s) => Object.keys(s.know).filter(k => !s.recorded[k]).sort((a, b) => s.know[a] - s.know[b]);
  // 새로 기억한다. 돌려주는 것: 잊은 지식(없으면 null)
  R.learn = function (s, id, rnd) {
    const M = R.RULES.MEMORY;
    s.know[id] = ++s.memSeq;
    delete s.forgot[id];
    const old = R.memList(s).filter(k => k !== id);
    if (!M.on || old.length + 1 <= R.memCap(s)) return null;
    // 오래될수록 잊기 쉽다: 가장 오래된 것의 무게가 가장 크다
    const w = old.map((_, i) => old.length - i);
    let r = rnd() * w.reduce((a, b) => a + b, 0), i = 0;
    while (i < old.length - 1 && (r -= w[i]) >= 0) i++;
    delete s.know[old[i]];
    s.forgot[old[i]] = true;
    return old[i];
  };
  // 기록하는 방법 [{ key, name, block }]
  R.recordWays = function (s) {
    const out = [];
    s.bag.forEach(x => { if (R.ITEMS[x.id].record) out.push({ key: 'item:' + x.id, name: `${R.ITEMS[x.id].name}에 적기` }); });
    // [수정 2026-11-28] recordEn 이 있는 물건(푸른 실 바늘)은 닳지 않고 기력(마력)을 쓴다
    s.bag.forEach(x => { const d = R.ITEMS[x.id]; if (d.record && d.recordEn) { const i = out.findIndex(o => o.key === 'item:' + x.id); if (i >= 0) out[i] = { key: 'item:' + x.id, name: `${d.name}로 새기기 (${R.energyName(s)} -${d.recordEn})`, block: s.en < d.recordEn ? `${R.energyName(s)} 부족` : null }; } });
    return out.filter((x, i) => out.findIndex(y => y.key === x.key) === i);
  };
  R.recordFact = function (s, id, key) {
    const w = R.recordWays(s).find(w => w.key === key);
    if (!w || w.block || !s.know[id] || s.recorded[id]) return false;
    const [kind, k] = key.split(':');
    if (R.ITEMS[k].recordEn) s.en -= R.ITEMS[k].recordEn; else R.take(s, k, 1);
    s.recorded[id] = true;
    return true;
  };
})(globalThis.RPG = globalThis.RPG || {});
