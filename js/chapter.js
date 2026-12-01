// 장(章) 등록. 장 파일은 RPG.addChapter({...}) 하나로 되어 있고, 편집기가 읽고 쓴다.
(function (R) {
  R.SCENES = {}; R.ENDS = {}; R.CHAPTERS = []; R.DECKS = {}; R.ALIASES = [];
  // 장에서 더한 것은 공용 목록에 합쳐진다.
  // [수정 2026-11-26] decks: 장면 카드 묶음(무작위로 몇 장을 섞어 나눈다 — 2장 데슈타프의 시험 20개 중 5개 등). 장면의 route 와 효과 deal 이 쓴다
  R.CHAPTER_PARTS = { scenes: 'SCENES', ends: 'ENDS', knowledge: 'KNOWLEDGE', deaths: 'DEATHS', items: 'ITEMS', art: 'ART', shops: 'SHOPS', decks: 'DECKS' };
  R.addChapter = function (c) {
    R.CHAPTERS.push(c);
    for (const k in R.CHAPTER_PARTS) Object.assign(R[R.CHAPTER_PARTS[k]], c[k]);
    if (R.CHAPTERS.length === 1) { R.START_SCENE = c.start; R.START_TIME = c.startTime; }
    if (c.aliases) R.ALIASES = R.ALIASES.concat(c.aliases); // [수정 2026-11-26] 가명 목록: 판마다 하나를 골라 글의 {가명} 자리에 넣는다(받침 없는 이름만 — 조사 '는·가·를·와'를 붙여 쓴다)
  };
})(globalThis.RPG = globalThis.RPG || {});
