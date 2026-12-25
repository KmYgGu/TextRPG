// [추가 2026-11-26] 편집기의 '전투 시험' 탭. 작가 요청: 체력·기력·장비 상태·싸울 적을 정해 전투를 시험한다.
// 데이터 파일과 게임 저장은 건드리지 않는다. 설정은 편집기 전용 localStorage 키(R.BATTLE_TEST_KEY)에만 둔다.
// 실제 전투는 게임 화면(index.html?battletest=1)에서 진짜 엔진·진짜 단추로 한다. 자동 모의실험은 여기서 같은 엔진을 돌린다.
(function () {
  const R = globalThis.RPG;
  const read = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* 저장 공간이 없으면 이번 창에서만 */ } };
  const blankGear = () => ({ id: '', dur: 0, affix: '', curse: '' });
  const comparisons = [];
  let cfg = null, simN = 300, simOut = null, presetName = '';

  function fresh() {
    const M = R.RULES.MAX;
    return { enemy: Object.keys(R.ENEMIES)[0], hp: M.hp, en: M.en, maxHp: M.hp, maxEn: M.en, money: 0, traits: {}, weapon: blankGear(), armor: blankGear(), items: { herb: 1, bread: 1 } };
  }
  function load() {
    if (cfg) return;
    const c = read(R.BATTLE_TEST_KEY);
    cfg = Object.assign(fresh(), c && c.form ? c.form : {});
  }
  // 폼 설정 → 엔진 설정(R.battleTestState 가 읽는 모양)
  function toRun() {
    const gear = ['weapon', 'armor'].map(k => cfg[k]).filter(g => g.id && R.ITEMS[g.id]).map(g => ({ id: g.id, dur: Number(g.dur) || R.ITEMS[g.id].dur, affix: g.affix || undefined, curse: g.curse || undefined, equip: true }));
    return { enemy: cfg.enemy, hp: +cfg.hp, en: +cfg.en, maxHp: +cfg.maxHp, maxEn: +cfg.maxEn, money: +cfg.money, traits: Object.assign({}, cfg.traits), gear, items: Object.assign({}, cfg.items), form: cfg };
  }
  function problems() {
    const out = [];
    if (!R.ENEMIES[cfg.enemy]) out.push('적을 고르세요.');
    if (!(cfg.maxHp >= 1)) out.push('최대 체력은 1 이상이어야 합니다.');
    if (+cfg.hp > +cfg.maxHp) out.push('체력이 최대 체력보다 큽니다(최대로 맞춰집니다).');
    if (+cfg.en > +cfg.maxEn) out.push('기력이 최대 기력보다 큽니다(최대로 맞춰집니다).');
    return out;
  }

  function draw(form, { h, btn }) {
    load();
    const redraw = () => draw(form, { h, btn });
    const num = (obj, k, min, max, label) => h('label', { class: 'bt-num' }, label, h('input', { type: 'number', min, max, step: 1, value: obj[k], oninput: (e) => { obj[k] = e.target.value === '' ? '' : Number(e.target.value); } }));
    const sel = (value, opts, on, cls) => h('select', { class: cls || 'bt-sel', onchange: (e) => on(e.target.value) }, opts.map(([v, t]) => h('option', { value: v, selected: v === value }, t)));
    const card = (title, ...kids) => h('div', { class: 'card bt-card' }, h('h3', {}, title), ...kids);
    const ITEMS = R.ITEMS;

    // 적
    const enemyOpts = Object.keys(R.ENEMIES).map(k => { const e = R.ENEMIES[k]; return [k, `${e.name} — 체력 ${e.hp}${e.xp ? ' · 경험 ' + e.xp : ''} (${k})`]; });
    const enemy = card('싸울 적', sel(cfg.enemy, enemyOpts, (v) => { cfg.enemy = v; redraw(); }, 'bt-sel wide'),
      R.ENEMIES[cfg.enemy] && h('p', { class: 'hint' }, R.ENEMIES[cfg.enemy].desc || ''));

    // 체력·기력
    const body = card('몸 상태',
      h('div', { class: 'row bt-row' }, num(cfg, 'hp', 1, 99, '체력'), num(cfg, 'maxHp', 1, 99, '최대 체력')),
      h('div', { class: 'row bt-row' }, num(cfg, 'en', 0, 99, '기력'), num(cfg, 'maxEn', 0, 99, '최대 기력'), num(cfg, 'money', 0, 99, '돈')),
      h('p', { class: 'hint' }, `게임 기본 최대값은 체력 ${R.RULES.MAX.hp} · 기력 ${R.RULES.MAX.en}. 마법 지팡이를 들면 기력이 '마력'으로 불린다(같은 수치). 출신·직업은 전투에 영향이 없어 고르지 않는다 — 전투에 영향을 주는 것은 특성과 장비다.`));

    // 특성
    const lvOpts = [['0', '없음'], ...Array.from({ length: R.TRAIT_MAX }, (_, i) => [String(i + 1), 'Lv' + (i + 1)])];
    const traits = card('특성 (단계)', h('div', { class: 'bt-grid' }, Object.keys(R.TRAITS).map(id => {
      const lv = cfg.traits[id] || 0;
      return h('label', { class: 'bt-trait' + (lv ? ' on' : ''), title: R.TRAITS[id].desc + (lv && R.traitEffect ? ' — ' + R.traitEffect(id, lv) : '') }, R.TRAITS[id].name,
        sel(String(lv), lvOpts, (v) => { if (+v) cfg.traits[id] = +v; else delete cfg.traits[id]; redraw(); }));
    })), btn('특성 모두 지우기', () => { cfg.traits = {}; redraw(); }, 'bt-btn'));

    // 장비
    const gearRow = (slot, label) => {
      const g = cfg[slot], d = ITEMS[g.id];
      const opts = [['', '(없음)'], ...Object.keys(ITEMS).filter(k => ITEMS[k].equip === slot).map(k => [k, `${ITEMS[k].name}${ITEMS[k].dmg ? ' · 피해 ' + ITEMS[k].dmg : ''}${ITEMS[k].dur ? ' · 내구 ' + ITEMS[k].dur : ''}`])];
      const affOpts = [['', '추가 효과 없음'], ...Object.keys(R.AFFIXES).filter(k => R.AFFIXES[k].on.includes(slot)).map(k => [k, R.AFFIXES[k].name + ' — ' + (R.AFFIXES[k].traits ? Object.keys(R.AFFIXES[k].traits).map(t => (R.TRAITS[t] || { name: t }).name + ' +' + R.AFFIXES[k].traits[t]).join(', ') : '닳는 것을 버팀')])];
      const curOpts = [['', '저주 없음'], ...Object.keys(R.CURSES).map(k => [k, '저주: ' + R.CURSES[k].name])];
      return card(label, sel(g.id, opts, (v) => { cfg[slot] = Object.assign(blankGear(), { id: v, dur: v && ITEMS[v].dur || 0 }); redraw(); }, 'bt-sel wide'),
        d && h('div', { class: 'row bt-row' },
          d.dur ? h('label', { class: 'bt-num' }, `내구도 (최대 ${d.dur})`, h('input', { type: 'number', min: 1, max: 99, step: 1, value: g.dur || d.dur, oninput: (e) => { g.dur = Number(e.target.value) || d.dur; } })) : null,
          sel(g.affix, affOpts, (v) => { g.affix = v; }), sel(g.curse, curOpts, (v) => { g.curse = v; })),
        d && h('p', { class: 'hint' }, d.desc || ''));
    };

    // 소지품
    const usable = Object.keys(ITEMS).filter(k => !ITEMS[k].equip && (ITEMS[k].use || ITEMS[k].throw || ITEMS[k].tag === 'food'));
    const shown = [...new Set([...usable, ...Object.keys(cfg.items).filter(k => ITEMS[k])])];
    const others = Object.keys(ITEMS).filter(k => !ITEMS[k].equip && !shown.includes(k));
    const items = card('소지품 (개수)', h('div', { class: 'bt-grid' }, shown.map(id => h('label', { class: 'bt-item' + (cfg.items[id] ? ' on' : ''), title: (ITEMS[id].effect || '') + ' ' + (ITEMS[id].desc || '') },
      h('span', {}, ITEMS[id].name, h('small', {}, ITEMS[id].effect || (ITEMS[id].tag === 'food' ? '식량' : ''))),
      h('input', { type: 'number', min: 0, max: 30, step: 1, value: cfg.items[id] || 0, oninput: (e) => { const n = Number(e.target.value) || 0; if (n > 0) cfg.items[id] = n; else delete cfg.items[id]; } })))),
      h('div', { class: 'row bt-row' }, others.length ? sel('', [['', '＋ 다른 물건 더하기…'], ...others.map(k => [k, ITEMS[k].name + ' (' + k + ')'])], (v) => { if (v) { cfg.items[v] = 1; redraw(); } }) : null,
        btn('소지품 모두 비우기', () => { cfg.items = {}; redraw(); }, 'bt-btn')));

    // 프리셋
    const presets = read(R.BATTLE_PRESET_KEY) || {};
    const pre = card('저장해 둔 설정 (이 브라우저에만)',
      h('div', { class: 'row bt-row' },
        h('input', { class: 'bt-sel', placeholder: '설정 이름', value: presetName, oninput: (e) => { presetName = e.target.value; } }),
        btn('지금 설정 저장', () => { const n = presetName.trim() || R.ENEMIES[cfg.enemy].name + ' 시험'; presets[n] = JSON.parse(JSON.stringify(cfg)); write(R.BATTLE_PRESET_KEY, presets); presetName = n; redraw(); }, 'bt-btn')),
      Object.keys(presets).length ? h('div', { class: 'row bt-row' }, Object.keys(presets).map(n => h('span', { class: 'bt-preset' },
        btn(n, () => { cfg = Object.assign(fresh(), JSON.parse(JSON.stringify(presets[n]))); presetName = n; simOut = null; redraw(); }, 'bt-btn'),
        btn('✕', () => { if (!confirm(`'${n}' 설정을 지울까요?`)) return; delete presets[n]; write(R.BATTLE_PRESET_KEY, presets); redraw(); }, 'bt-btn bt-x')))) : h('p', { class: 'hint' }, '아직 저장한 설정이 없습니다.'),
      btn('처음 값으로 되돌리기', () => { cfg = fresh(); simOut = null; redraw(); }, 'bt-btn'));

    // 시작·자동
    const start = () => {
      const p = problems().filter(x => !x.includes('맞춰집니다')); if (p.length) return alert(p.join('\n'));
      write(R.BATTLE_TEST_KEY, toRun());
      const w = window.open('/?battletest=1&t=' + Date.now(), 'textrpg-battle');
      if (!w) alert('새 창이 막혔습니다. 브라우저에서 팝업을 허용해 주세요.');
    };
    const sim = () => {
      const p = problems().filter(x => !x.includes('맞춰집니다')); if (p.length) return alert(p.join('\n'));
      const n = Math.max(1, Math.min(5000, Number(simN) || 300));
      try { simOut = Object.assign(R.simBattle(toRun(), n), { enemy: cfg.enemy }); } catch (e) { simOut = { err: e.message }; }
      if (!simOut.err) {
        const label = ['weapon','armor'].map(k=>R.ITEMS[cfg[k].id]?.name||'없음').join(' / ');
        comparisons.unshift({label, enemy:cfg.enemy, n, win:simOut.win, hp:simOut.hpLeft});
        if (comparisons.length > 12) comparisons.pop();
      }
      redraw();
    };
    const pct = (k) => Math.round(100 * (simOut[k] || 0) / simOut.n) + '%';
    const rank = obj => Object.entries(obj).sort((a,b)=>b[1]-a[1]).map(([k,n])=>k+' × '+n).join(' · ') || '없음';
    const run = card('시험하기',
      h('div', { class: 'row bt-row' }, btn('⚔ 전투 시작 (새 창)', start, 'main bt-big')),
      h('p', { class: 'hint' }, '게임 화면이 새 창으로 열리고, 게임과 똑같은 단추·전투 기록으로 직접 싸운다. 끝나면 결과(승리·패배·도망, 얻은 것, 경험, 남은 체력)와 [같은 설정으로 다시]·[설정 바꾸기] 단추가 나온다. 게임 저장은 건드리지 않는다.'),
      h('div', { class: 'row bt-row' }, h('label', { class: 'bt-num' }, '자동 횟수', h('input', { type: 'number', min: 1, max: 5000, step: 50, value: simN, oninput: (e) => { simN = e.target.value; } })), btn('🎲 자동으로 여러 번', sim, 'bt-btn bt-big')),
      simOut && (simOut.err ? h('p', { class: 'bad' }, '모의실험 오류: ' + simOut.err)
        : h('p', { class: 'bt-out' }, `${(R.ENEMIES[simOut.enemy] || {}).name} 상대로 ${simOut.n}번 — 승리 ${pct('win')} · 패배(죽음) ${pct('lose')} · 도망 ${pct('fled')}${simOut.talked ? ' · 회유 ' + pct('talked') : ''}${simOut.gone ? ' · 상대가 달아남 ' + pct('gone') : ''} · 이겼을 때 남은 체력 평균 ${simOut.hpLeft.toFixed(1)}`)),
      simOut && !simOut.err ? h('div', {class:'bt-out'},
        h('p',{},'한 전투당 내 행동 '+(simOut.moves/simOut.n).toFixed(1)+'회 · 소모품 '+(simOut.consumed/simOut.n).toFixed(2)+'개 · 미완 '+simOut.incomplete+'회'),
        h('p',{},'행동 빈도 · '+rank(simOut.actions)),h('p',{},'사망 직전 공격 · '+rank(simOut.deaths))) : null,
      comparisons.length ? h('details',{},h('summary',{},'최근 시험 비교 · 무기 / 방어구'),
        h('p',{class:'hint'},'같은 적의 최근 결과입니다. 장비 외 특성과 소지품 등도 결과에 영향을 줍니다.'),
        ...comparisons.filter(x=>x.enemy===cfg.enemy).map(x=>h('p',{},x.label+' · '+x.n+'회 · 승률 '+(100*x.win/x.n).toFixed(1)+'% · 승리 시 체력 '+x.hp.toFixed(1)))) : null,
      h('p', { class: 'hint' }, '자동은 tools/check.js 모의실험의 "생각하는 손"(위험하면 치료, 준비 동작엔 방어, 가장 센 공격)으로 싸운다. 편집기에서 아직 저장하지 않은 적 수정도 자동에는 반영되지만, 새 창 전투는 저장된 파일 기준이다.'),
      ...problems().map(x => h('p', { class: 'bad' }, x)));

    form.replaceChildren(h('div', { class: 'bt' }, h('h2', {}, '전투 시험'), run, enemy, body, gearRow('weapon', '무기'), gearRow('armor', '방어구'), items, traits, pre));
  }
  globalThis.BATTLETEST = { draw };
})();
