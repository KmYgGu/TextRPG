// 동행. [수정 2026-11-28] 작가: "데슈타프 말고도 다른 사람과 동행하는 경우가 생길 수 있다 — 확장성 좋게".
// 누가 언제 함께 있는지, 무엇을 해 주는지는 data/companions.js(R.COMPANIONS)에 적는다. 여기는 그것을 굴리는 규칙만.
//   - 함께 있음: 동행의 pack(그 이야기 팩 안에서만) + with(조건)가 맞을 때. 여럿일 수 있다(R.companionsOf).
//   - 글: {동행} 은 첫 동행의 이름, {동행:이}·{동행:은}·{동행:을}·{동행:와} 는 받침에 맞는 조사까지(R.say).
//   - 조건: { with: 'destaf' } 그 사람과 함께 / { with: '*' } 누구든 함께 / { alone: true } 혼자 (js/state.js CHECK)
//     → 장면·인카운트의 문단에 if 로 붙이면 '함께일 때만 나오는 문단', 선택지에 show 로 붙이면 '함께일 때만 보이는 선택지'.
//   - 전투(ally): 내 차례 뒤 확률로 상대 체력 -1 (js/battle.js R.battleAlly)
//   - 맡기기(shortcut): 인카운트 첫 장면에 '동행에게 맡기는' 선택지가 하나 더(장면 데이터에는 없다 — 번호 900). 습격(ambush)과 allyChoice: false 인 인카운트에는 없다
//   - 쉬기(rest): 잠·모닥불(효과 rest)로 기력이 오를 때 더
// 데슈타프의 정체·성과의 관계는 여기 글에서도 드러내지 않는다(세계관소개.md).
(function (R) {
  R.COMPANIONS = {};
  R.addCompanions = (o) => Object.assign(R.COMPANIONS, o);
  R.companionsOf = (s) => (s ? Object.keys(R.COMPANIONS).filter(id => { const C = R.COMPANIONS[id]; return (!C.pack || (s.adv && s.adv.cur === C.pack)) && R.ok(s, C.with); }) : []);
  R.companion = (s) => R.companionsOf(s)[0] || null;
  R.withHer = (s) => R.companionsOf(s).includes('destaf'); // 예전 이름(2장 글·검사가 쓴다)

  // ── 글: {동행} · {동행:이} ── 받침 있는 이름이면 이/은/을/과, 없으면 가/는/를/와
  const PAIR = { 이: ['이', '가'], 가: ['이', '가'], 은: ['은', '는'], 는: ['은', '는'], 을: ['을', '를'], 를: ['을', '를'], 과: ['과', '와'], 와: ['과', '와'] };
  const hasEnd = (w) => { const c = (w || '').charCodeAt(w.length - 1); return c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28 !== 0; };
  R.companionName = (s, id) => { const C = R.COMPANIONS[id]; return C ? R.say(s, C.name) : '동행'; };
  const say0 = R.say;
  R.say = function (s, t) {
    t = say0(s, t);
    if (typeof t !== 'string' || !t.includes('{동행')) return t;
    const name = R.companionName(s, R.companion(s));
    return t.replace(/\{동행(?::(이|가|은|는|을|를|과|와))?\}/g, (_, j) => name + (j ? PAIR[j][hasEnd(name) ? 0 : 1] : ''));
  };

  // ── 전투 ──
  R.battleAlly = function (s) {
    const id = R.companionsOf(s).find(k => R.COMPANIONS[k].ally); if (!id) return null;
    const A = R.COMPANIONS[id].ally;
    return { p: A.p, label: R.say(s, A.label), intro: R.say(s, A.intro) };
  };

  // ── 인카운트 첫 장면의 '맡기기' ──
  R.ALLY_CHOICE = 900;
  R.allyChoice = function (s) {
    const cid = R.companionsOf(s).find(k => R.COMPANIONS[k].shortcut);
    if (!cid || s.mode !== 'scene') return null;
    const id = R.encOf(s.scene), E = id && R.ENCOUNTERS[id];
    if (!E || s.scene !== R.encKey(id, E.start) || E.ambush || E.allyChoice === false) return null; // 피할 수 없는 습격·여관 같은 곳에는 없다
    const ty = E.types || [], S = R.COMPANIONS[cid].shortcut;
    const key = Object.keys(S).find(k => k !== '*' && k.split(',').some(x => ty.includes(x))) || '*';
    return S[key] ? Object.assign({ go: '@back', ally: true }, S[key], { t: R.say(s, S[key].t) }) : null;
  };
  const choices = R.choices;
  R.choices = function (s) {
    const out = choices(s), c = R.allyChoice(s);
    if (c) out.push({ c, i: R.ALLY_CHOICE, blocked: null, hide: false });
    return out;
  };

  // ── 쉬기 ── 잠·모닥불(효과 rest)로 기력이 오를 때 더(강장제 같은 것은 아니다)
  const apply = R.apply;
  R.apply = function (s, e) {
    apply(s, e);
    if (!e || !e.rest || !(e.en > 0) || s.mode === 'battle') return;
    for (const id of R.companionsOf(s)) {
      const r = R.COMPANIONS[id].rest; if (!r || s.en >= R.maxOf(s, 'en')) continue;
      const n = Math.min(r.en || 1, R.maxOf(s, 'en') - s.en); s.en += n;
      s.notes.push({ t: `${R.say(s, r.t)} · ${R.energyName(s)} +${n}`, k: 'good', sfx: 'heal' });
    }
  };
})(globalThis.RPG = globalThis.RPG || {});
