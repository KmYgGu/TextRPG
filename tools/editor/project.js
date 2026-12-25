// 편집기와 저장 서버가 같은 전체 프로젝트를 검사한다.
(function (R) {
  const base = Object.fromEntries(Object.values(R.CHAPTER_PARTS).map(k => [k, { ...R[k] }]));
  globalThis.loadProject = function ({ chapters, encounters, packs }) {
    for (const k in base) R[k] = { ...base[k] };
    Object.assign(R, { CHAPTERS: [], ALIASES: [], ENC_FILES: [], ENCOUNTERS: {}, STORYPACKS: {} });
    const issues = [], ids = new Set();
    const error = msg => issues.push({ scene: null, msg });
    R.addEncounters(encounters);
    for (const [file, c] of Object.entries(chapters)) {
      for (const id of Object.keys(c.scenes)) {
        if (Object.hasOwn(R.SCENES, id)) error(file + ' 중복 장면 ' + id);
      }
      R.addChapter(c);
    }
    for (const p of packs || []) {
      if (!/^[A-Za-z]\w*$/.test(p.id || '') || ids.has(p.id) || p.id in Object.prototype) error('잘못되거나 중복된 팩 이름표 ' + p.id);
      else R.addStoryPack(p);
      ids.add(p.id);
    }
    return issues.concat(R.validate()).map(e => ({ ...e, level: /어디에서도|잠길 수|글이 없음|선택지가 없음|글이 빈/.test(e.msg) ? '경고' : '오류' }));
  };
})(globalThis.RPG);
