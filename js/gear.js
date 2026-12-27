// 장비: 방어구 · 추가 효과 · 저주 · 수리. 화면을 모른다.
// fx 로 쓸 수 있는 것
//   resist { 속성: n } 그 속성의 공격을 n 더 막음 / dodge 회피 확률 / thorns 막았을 때 상대 체력 -1 확률
//   keep 내구도를 쓰지 않을 확률 / drain 전투를 시작할 때 기력 -n / speed 이동속도
//   그 밖에 특성의 mods 이름(flee, talk, luck, hitBonus …)도 그대로 더해진다.
(function (R) {
  // 공격 속성. 적의 행동에 elem 을 쓰거나, 없으면 무기의 elem → 종류에 따른 기본값
  R.ELEMENTS = { slash: '베기', pierce: '찌르기', blunt: '타격', fire: '불', ice: '냉기', magic: '마력', holy: '신성', wind: '바람', thunder: '번개', dark: '어둠' }; // [수정 2026-11-28] 신성·바람·번개·어둠: 지금은 약점으로만(부가 효과 없음)
  R.elemOf = (d, a, weapon) => a.elem || (a.type === 'weapon' ? (weapon && R.ITEMS[weapon.id].elem) || 'slash' : a.type === 'magic' ? 'magic' : d.bodyElem || 'blunt');

  const isGear = (id) => ['weapon', 'armor'].includes(R.ITEMS[id].equip);
  R.gearOn = (s) => s.bag.filter(x => R.isEquipped(s, x));
  const fxOf = (x) => [R.ITEMS[x.id].fx, x.affix && R.AFFIXES[x.affix].fx, x.curse && R.CURSES[x.curse].fx].filter(Boolean);
  R.gearMod = (s, key) => R.gearOn(s).reduce((n, x) => n + fxOf(x).reduce((m, f) => m + (typeof f[key] === 'number' ? f[key] : 0), 0), 0);
  R.gearTrait = (s, id) => R.gearOn(s).reduce((n, x) => n + (x.affix && (R.AFFIXES[x.affix].traits || {})[id] || 0), 0);
  R.gearTraits = (s) => [...new Set(R.gearOn(s).flatMap(x => (x.affix ? Object.keys(R.AFFIXES[x.affix].traits || {}) : [])))];
  R.itemName = (x) => (x.affix ? R.AFFIXES[x.affix].name + ' ' : '') + R.ITEMS[x.id].name;
  R.itemHint = (s, x) => [x.affix && R.AFFIXES[x.affix].hint, R.isStuck(s, x) && `벗겨지지 않는다. ${R.CURSES[x.curse].feel}`].filter(Boolean).join(' ');
  R.isStuck = (s, x) => !!x.curse && R.isEquipped(s, x);
  R.hasCurse = (s) => R.gearOn(s).some(x => x.curse);

  // 이야기·전리품으로 얻은 장비에 추가 효과와 저주가 붙는다(둘 다 붙을 수도 있다).
  R.rollGear = function (id, rnd) {
    if (!isGear(id)) return {};
    const out = {}, G = R.RULES.GEAR, pick = (o) => o[Math.floor(rnd() * o.length)];
    if (rnd() < G.affix) out.affix = pick(Object.keys(R.AFFIXES).filter(k => R.AFFIXES[k].on.includes(R.ITEMS[id].equip)));
    if (rnd() < G.curse) out.curse = pick(Object.keys(R.CURSES));
    return out;
  };
  // 장착한 장비의 저주를 모두 푼다. 푼 수
  R.purify = function (s) {
    const c = R.gearOn(s).filter(x => x.curse);
    c.forEach(x => { delete x.curse; });
    R.refreshTraits(s);
    return c.length;
  };
  // 수리: 내구도 n 회복(최대까지). 회복한 수
  R.repairAllowed = (x, skill = 0) => skill >= (R.ITEMS[x.id].repairMinSkill || 0);
  R.repair = function (x, n, skill = 0) {
    if (!R.repairAllowed(x, skill)) return 0;
    const max = R.ITEMS[x.id].dur, was = x.dur;
    x.dur = Math.min(max, x.dur + n);
    return x.dur - was;
  };

  // 공격을 받을 때. 남은 피해를 돌려주고, 일어난 일을 say(글, 종류)로 알린다.
  R.takeBlow = function (s, dmg, elem, rnd, say) {
    const dodge = R.gearMod(s, 'dodge');
    if (dmg > 0 && dodge > 0 && rnd() < dodge) { say('옷자락만 스쳤다. 몸은 이미 그 자리에 없었다.', 'me', 'miss'); return { dmg: 0, dodged: true }; }
    let thorns = false, armored = false;
    for (const x of R.gearOn(s)) {
      const d = R.ITEMS[x.id];
      if (!d.armor || dmg <= 0) continue;
      const extra = fxOf(x).reduce((n, f) => n + ((f.resist || {})[elem] || 0), 0);
      dmg = Math.max(0, dmg - d.armor - extra); armored = true;
      const th = fxOf(x).reduce((n, f) => n + (f.thorns || 0), 0), keep = fxOf(x).reduce((n, f) => n + (f.keep || 0), 0);
      if (th > 0 && rnd() < th) thorns = true;
      if (keep > 0 && rnd() < keep) { say(`${R.itemName(x)}, 흠집 하나 나지 않았다.`, 'sys', 'armor_absorb'); continue; }
      const name = R.itemName(x), cursed = x.curse;
      if (R.wear(s, x)) say(`${name}, 제 몫을 다하고 찢겨 나갔다.${cursed ? ' 들러붙어 있던 것도 함께 떨어져 나간다.' : ''}`, 'hurt', 'weapon_break');
      else say(`${name}, 대신 받아 냈다.`, 'sys', 'armor_absorb');
    }
    return { dmg, thorns, armored };
  };
})(globalThis.RPG = globalThis.RPG || {});
