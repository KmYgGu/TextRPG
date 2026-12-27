// [추가 2026-11-28] 동행하는 사람들. 규칙은 js/companion.js, 쓰는 법은 늘리는방법.txt '동행'.
//   name     글의 {동행} 자리에 들어갈 이름({가명} 같은 자리표시도 된다)
//   pack     이 이야기 팩 안에서만 함께 있다(없으면 어디서든)
//   with     함께 있는 조건(장면 조건과 같다)
//   ally     전투 지원: { p: 확률, label: 기록 글, intro: 전투 시작 글 }
//   shortcut 인카운트 첫 장면에 붙는 '맡기기' 선택지 — 인카운트 종류(types)로 고른다. 'beast,monster' 처럼 여럿, '*' 는 그 밖
//   rest     잠으로 기력이 오를 때 더: { en: 1, t: 글 }
// 글에는 {동행} · {동행:이}(이/가) · {동행:은}(은/는) · {동행:을}(을/를) · {동행:와}(와/과)를 쓸 수 있다.
RPG.addCompanions({
  // 2장 '목적지가 없는 길'의 모자가 작은 여자(데슈타프). 이름은 판마다 고르는 가명
  destaf: {
    name: '{가명}',
    pack: 'aimlessRoad',
    with: { flag: 'arWithHer', not: 'arAlone' },
    ally: { p: 0.5, label: '탕 — {동행}의 지원', intro: '{동행:이} 내 등 뒤 반걸음에 섰다. 망토 안에서 철컥, 소리가 났다.' },
    shortcut: {
      'beast,monster': { t: '{동행:이} 허공에 한 발 쏘아 쫓아 보낸다', do: { xp: 1 } },
      person: { t: '{동행:이} 나서서 말을 받는다 — 흥정은 그녀 몫', do: { money: 1 } },
      treasure: { t: '{동행:이} 덫부터 살피고, 안전한 것만 챙겨 준다', do: { money: 1 } },
      '*': { t: '{동행:이} 아는 샛길로 비켜 간다', do: { en: 1 } }
    },
    rest: { en: 1, t: '{동행:이} 불을 돋워 주었다' }
  },
  b1Trunks: {
    name: '트랭크스',
    pack: 'superSaiyan1',
    with: { flag: 'b1TrunksCover', not: ['b1TrunksEscorts', 'b1TrunksSeparated'] },
    ally: { p: 0.5, label: '트랭크스가 빈틈을 찔렀다', intro: '트랭크스가 몸을 낮췄다. “제가 옆을 맡을게요.”' }
  }
});
