// 적 도감. 만날 때마다 하나, 쓰러뜨리면 여러 개씩 정보가 쌓인다. 판이 바뀌어도 남는다(화면이 meta에 저장).
// 기록 하나 = { seen, kills, info, lastSeen, lastKill }
(function (R) {
  // 알 수 있는 정보를 순서대로. 앞의 것부터 밝혀진다.
  R.foeFacts = function (id) {
    const d = R.ENEMIES[id], out = [], add = (label, text) => out.push({ label, text });
    const what = { weapon: '무기 공격', body: '몸 공격', magic: '마법', guard: '방어', charge: '준비 동작 — 다음 차례에 큰 공격', item: '물건 사용', flee: '달아남' };
    add('모습', d.desc);
    add('체력', String(d.hp));
    const acts = d.actions.map(a => ({ label: a.name, text: `${what[a.type]}${a.dmg ? ` · 피해 ${a.dmg}` : ''}${a.charged ? ' · 준비 동작 뒤에만' : ''}` }));
    const half = Math.ceil(acts.length / 2);
    out.push(...acts.slice(0, half));
    add('속도', String(d.speed));
    add('기력', String(d.en));
    out.push(...acts.slice(half));
    const own = [d.weapon && R.ITEMS[d.weapon].name, d.money && `돈 ${d.money}`, ...Object.keys(d.items || {}).map(k => R.ITEMS[k].name)].filter(Boolean);
    if (own.length) add('가진 것', own.join(', '));
    if (d.remains) add('남기는 것', Object.keys(d.remains).map(k => R.ITEMS[k].name).join(', '));
    if ((d.weak || []).length) add('약점', d.weak.map(x => R.ELEMENTS[x] || x).join(', ')); // [추가 2026-11-27]
    (d.talk || []).forEach(t => add('회유', t.t));
    add('주의', R.DEATHS[d.death].hint);
    return out;
  };
  // 전투 하나를 도감에 적는다. 같은 전투는 한 번만 센다. 바뀌었으면 true
  R.noteFoe = function (book, s) {
    if (!s.battle) return false;
    const b = s.battle, key = s.run + ':' + b.no, C = R.RULES.CODEX;
    const e = book[b.id] || (book[b.id] = { seen: 0, kills: 0, info: 0 });
    let changed = false;
    if (e.lastSeen !== key) { e.lastSeen = key; e.seen++; e.info += C.seen; changed = true; }
    if (b.result && b.result.kind === 'win' && e.lastKill !== key) { e.lastKill = key; e.kills++; e.info += C.kill; changed = true; }
    return changed;
  };
})(globalThis.RPG = globalThis.RPG || {});
