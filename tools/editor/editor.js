// 이야기 편집기 화면. 장(章) 하나를 읽어 폼으로 고치고 저장한다.
(function () {
  const R = globalThis.RPG, $ = (id) => document.getElementById(id);
  const BASE = {}; // 공용 데이터(장에서 더하기 전)
  for (const k in R.CHAPTER_PARTS) BASE[k] = R[R.CHAPTER_PARTS[k]];
  const BASE_E = {}; for (const k in R.ENC_PARTS) BASE_E[k] = R[R.ENC_PARTS[k]];
  let chFile = new URLSearchParams(location.search).get('file') || ''; // [수정 2026-11-26] 고친 장 파일(비면 서버 기본 A1.js)
  let C = null, cur = null, tab = 'scenes', dirty = false, errs = [], find = '', flowAt = null, X = null, encVersion = '', encId = null, D = null, flowDoc = '';
  const last = {}; // 문서마다 마지막으로 본 장면
  const rawOpen = new Set(); // [추가 2026-11-27] 원문 칸이 열려 있는 곳
  let P = null, packsVersion = '', chapterFiles = []; // [추가 2026-11-27] 이야기 팩(data/storypacks.js)
  // [추가 2026-11-27] 폴더·거르기·원고·더 보기·되돌리기
  const store = { get: (k, d) => { try { const v = JSON.parse(localStorage.getItem('ed.' + k)); return v === null ? d : v; } catch { return d; } }, set: (k, v) => { try { localStorage.setItem('ed.' + k, JSON.stringify(v)); } catch { /* 저장 불가 */ } } };
  const folded = new Set(store.get('folded', [])); let filter = 'all'; const recent = [];
  // [수정 2026-11-28] 장면 고치는 방식: 'write' 글쓰기(기본 — 글만 쓰고 나머지는 눌러서 붙인다) · 'form' 칸으로 고치기 · 'script' 원고(글자로)
  let editMode = store.get('mode', store.get('script', false) ? 'script' : 'write'); const drafts = {}; const more = new Set();
  let focusPara = null; // 글쓰기: 다시 그린 뒤 글자 칸을 이어서 쓸 자리 [문단 번호, 글자 위치]

  const rawBtn = (key, label) => btn(rawOpen.has(key) ? '원문 닫기' : (label || '원문으로 고치기'), () => { if (rawOpen.has(key)) rawOpen.delete(key); else rawOpen.add(key); draw(); }, 'mini rawtoggle');
  const rawBox = (key, o) => (rawOpen.has(key) ? RAW.box(h, Object.assign({ draftId:key, done: () => { rawOpen.delete(key); draw(); } }, o, { set: (v) => { o.set(v); touch(true); } })) : null);
  const curKey = () => (tab === 'enc' ? R.encKey(encId, cur) : cur);

  // ── 작은 도구 ──
  function h(tag, p, ...kids) {
    const e = document.createElement(tag);
    for (const k in p || {}) { if (k.startsWith('on')) e[k] = p[k]; else if (k === 'class') e.className = p[k]; else if (k in e && k !== 'list') e[k] = p[k]; else e.setAttribute(k, p[k]); }
    e.append(...kids.flat().filter(x => x !== null && x !== undefined && x !== false));
    return e;
  }
  const btn = (t, fn, cls) => h('button', { type: 'button', onclick: fn, class: cls || 'mini' }, t);
  const okId = (id) => /^\p{L}[\p{L}\p{N}_]{0,29}$/u.test(id) && !['constructor', 'prototype', '__proto__', 'toString', 'valueOf'].includes(id);
  const keys = (o) => Object.keys(o || {});
  const nameOf = (o) => o && (o.name || o.title) || '';
  function freeId(table, base) { let n = 1, id = base; while (id in table) id = base + (++n); return id; }
  function move(list, i, d) { const j = i + d; if (j < 0 || j >= list.length) return; [list[i], list[j]] = [list[j], list[i]]; touch(true); }

  // ── 상태 ──
  function sync() {
    try { errs = loadProject(project()); }
    catch (e) { errs = [{ level:'오류', scene:null, msg:'검사 실패 · '+e.message }]; }
  }
  let timer = 0;
  function touch(redraw) {
    dirty = true;
    if ((tab === 'scenes' || tab === 'enc') && cur) { const k = curKey(); const j = recent.indexOf(k); if (j >= 0) recent.splice(j, 1); recent.unshift(k); recent.length = Math.min(recent.length, 30); }
    session.change(); draftChanged();
    if (redraw) { clearTimeout(timer); session.remember(); sync(); draw(); return; }
    showState();
    clearTimeout(timer);
    timer = setTimeout(() => { sync(); drawSide(); drawPeek(); drawTree(); drawLists(); drawWarn(); showState(); }, 300);
  }
  let chapters = {}, versions, session, saved, saving = false, recoveryTimer, storageError = '';
  function normalizeProject() {
    for (const c of Object.values(chapters)) for (const k in R.CHAPTER_PARTS) c[k] ||= {};
    for (const k in R.ENC_PARTS) X[k] ||= {};
    X.encounters ||= {};
  }
  const project = () => ({ chapters, encounters:X, packs:P });
  const payload = () => ({ ...project(), versions, encVersion, packsVersion });
  const pending = () => dirty || keys(drafts).length;
  const recoveryKey = 'ed.recovery.' + crypto.randomUUID();
  function backup() {
    clearTimeout(recoveryTimer); recoveryTimer = 0;
    try {
      if (!pending()) localStorage.removeItem(recoveryKey);
      else localStorage.setItem(recoveryKey, JSON.stringify({ time: Date.now(), file: chFile, data: payload(), drafts }));
      storageError = '';
    } catch { storageError = ' · 임시 저장 실패'; showState(); }
  }
  function draftChanged() {
    if (!recoveryTimer) recoveryTimer = setTimeout(backup, 1200);
    showState();
  }
  function selectChapter(file, id) {
    session.remember();
    chFile = file; C = chapters[file]; $('chapter').value = file;
    history.replaceState(null, '', '?file=' + encodeURIComponent(file));
    tab = 'scenes'; flowDoc = ''; flowAt = null; FLOW.reset(); cur = id || C.start;
    find = ''; filter = 'all'; rawOpen.clear(); D = C;
    sync(); draw();
  }
  function refresh() {
    normalizeProject(); C = chapters[chFile];
    if (!X.encounters[encId]) encId = keys(X.encounters)[0] || null;
    D = tab === 'enc' && encId ? X.encounters[encId] : C;
    if (!D.scenes[cur]) cur = D.start;
    sync(); draw();
  }
  function travelTo(delta) {
    if (!session || saving || !applyDrafts() || !session.move(delta)) return;
    dirty = JSON.stringify(project()) !== saved; refresh(); backup();
  }
  function showState(msg, bad) {
    const count = keys(drafts).length;
    $('state').textContent = msg || (saving ? '저장 중' : pending() ? '저장하지 않음' : '저장됨') +
      (count ? ' · 미적용 원고 ' + count : '') + (errs.length ? ' · 확인 ' + errs.length : ' · 문제 없음') + storageError;
    $('state').className = bad || storageError || errs.some(e => e.level === '오류') ? 'bad' : '';
  }
  RAW.key = k => 'raw/'+(tab === 'enc' || k.startsWith('p:') ? 'common' : chFile)+'/'+k;
  RAW.get = k => drafts[k];
  RAW.stage = (k,v) => { if (v) drafts[k]=v; else delete drafts[k]; draftChanged(); };
  function applyDrafts() {
    const raw = keys(drafts).filter(k => drafts[k].raw);
    if (raw.length) {
      alert('먼저 원문 칸에서 적용하세요. 미적용 글은 작업 도구의 임시 원고에 있습니다.\n'+raw.join('\n'));
      return false;
    }
    const jobs = [];
    for (const [key, draft] of Object.entries(drafts)) {
      const doc = draft.enc ? X.encounters[draft.enc] : chapters[draft.file];
      const sc = doc?.scenes[draft.id];
      const r = sc && SCRIPT.parse(draft.text, sc, {scenes:doc.scenes, okId, enc:!!draft.enc});
      if (!sc || r.bad || draft.base !== JSON.stringify(sc)) {
        if (sc) {
          editMode = 'script';
          if (draft.enc) goEnc(draft.enc,draft.id); else selectChapter(draft.file,draft.id);
        }
        alert(key + '\n' + (r?.bad?.join('\n') || '원래 장면이 바뀌었습니다. 원고를 확인하고 직접 적용하거나 작업 도구에서 복사하세요.'));
        return false;
      }
      jobs.push(() => {
        sc.title = r.scene.title; sc.text = r.scene.text;
        if (sc.death === undefined && sc.end === undefined) sc.choices = r.scene.choices;
        for (const id of r.made) doc.scenes[id] ||= {title:id,text:[''],choices:draft.enc ? [{t:'가던 길을 간다',go:'@back'}] : []};
        delete drafts[key];
      });
    }
    if (jobs.length) { jobs.forEach(f => f()); touch(true); }
    return true;
  }
  async function open() {
    const r = await (await fetch('/api/project')).json();
    if (r.error) throw Error(r.error);
    ({ chapters, versions, encounters:X, encVersion, packs:P, packsVersion } = r);
    chapterFiles = keys(chapters);
    chFile = chFile.replace(/^chapter([1-5])\.js$/, (_, i) => ['A1','A2','A3','B1','B2'][i-1]+'.js');
    if (!chapterFiles.includes(chFile)) chFile = chapterFiles.includes(r.first) ? r.first : chapterFiles[0];
    normalizeProject(); saved = JSON.stringify(project());
    const sel = h('select', {id:'chapter', title:'고칠 장', onchange: e => selectChapter(e.target.value)},
      chapterFiles.map(n => h('option',{value:n}, n+' · '+chapters[n].title)));
    $('state').before(sel);
    session = editSession(project, (undo,redo) => { $('undo').disabled = !undo; $('redo').disabled = !redo; });
    $('undo').disabled = $('redo').disabled = true;
    const active = new Set();
    if (navigator.locks?.query) {
      for (const lock of (await navigator.locks.query()).held) active.add(lock.name);
      navigator.locks.request(recoveryKey, () => new Promise(resolve => addEventListener('pagehide',resolve,{once:true})));
    }
    function recover(key, record) {
      if (saving) return;
      if (pending() && !confirm('현재 작업을 임시 기록으로 바꿀까요?')) return;
      const data = record.data;
      if (JSON.stringify(data.versions) !== JSON.stringify(versions) || data.encVersion !== encVersion || data.packsVersion !== packsVersion) {
        alert('원본이 변경되었습니다. 작업 도구에서 기록을 내려받아 비교하세요.'); return;
      }
      session.remember();
      ({chapters,encounters:X,packs:P} = structuredClone(data)); normalizeProject();
      for (const k of keys(drafts)) delete drafts[k];
      Object.assign(drafts,record.drafts);
      dirty = true; session.change(); selectChapter(record.file); backup();
      const first = Object.values(drafts).find(d => !d.raw);
      if (first) {
        editMode='script';
        if(first.enc)goEnc(first.enc,first.id);else selectChapter(first.file,first.id);
      }
      if (!storageError && key !== recoveryKey && !active.has(key)) localStorage.removeItem(key);
    }
    encId = keys(X.encounters)[0] || null;
    selectChapter(chFile);
    const api = { h, btn, project, recover, drafts, recoveryKey, applyDrafts,
      get file(){return chFile;}, get errors(){sync();return errs;},
      checkpoint: () => session.remember(),
      changed(){dirty = true; session.change(); refresh(); draftChanged();},
      jump(file,id,enc){if (enc) goEnc(enc,id); else if (chapters[file]) selectChapter(file,id);},
      get at(){return curKey();}, save, pending };
    installWorkbench(api); installTesting(api);
    try {
      const key = Object.keys(localStorage).filter(k => k.startsWith('ed.recovery.') && !active.has(k)).sort((a,b) => JSON.parse(localStorage[b]).time - JSON.parse(localStorage[a]).time)[0];
      if (key && confirm('저장하지 않은 임시 기록이 있습니다. 복구할까요? 취소해도 작업 도구에 남습니다.')) recover(key, JSON.parse(localStorage[key]));
    } catch { storageError = ' · 임시 기록 확인 실패'; showState(); }
  }
  async function save() {
    if (!session || saving) return false;
    document.activeElement?.blur();
    try {
      if (!applyDrafts()) return false;
      sync(); session.remember();
      const bad = errs.filter(e => e.level === '오류');
      if (bad.length) { alert('저장 전 수정이 필요합니다.\n' + bad.slice(0,8).map(e => (e.scene || '')+' '+e.msg).join('\n')); return false; }
      backup();
      const snapshot = JSON.stringify(project());
      saving = true; showState();
      const res = await fetch('/api/project', {method:'POST',headers:{'Content-Type':'application/json','X-Editor':'1'},body:JSON.stringify(payload())});
      const r = await res.json();
      if (!res.ok) throw Error(r.error);
      ({versions,encVersion,packsVersion} = r);
      saved = snapshot; dirty = JSON.stringify(project()) !== saved;
      saving = false; backup(); sync(); drawSide(); showState();
      return !pending();
    } catch (e) { saving = false; showState('저장 실패 · ' + e.message, true); return false; }
  }
  // ── 조건 · 효과 ── { know: ['a','b'], item: { x: 2 } } 를 한 줄에 하나씩 편집한다
  const pick = (table, label) => ({ opts: () => keys(R[table]).map(id => [id, (label || nameOf)(R[table][id]) + ` (${id})`]) });
  const idText = (listId, ph) => ({ listId, ph });
  const COND = {
    combatTier: { t: '전투 역량', kind: 'one', of: { opts: () => [['weak', '약함'], ['normal', '보통'], ['strong', '강함']] } },
    hp: { t: '체력 이상', kind: 'num', d: 3 }, en: { t: '기력(마력) 이상', kind: 'num', d: 1 }, money: { t: '돈 이상', kind: 'num', d: 1 },
    item: { t: '아이템 개수 이상', kind: 'map', of: pick('ITEMS') }, weapon: { t: '무기를 가짐', kind: 'bool' },
    cursed: { t: '벗을 수 없는 장비를 걸침', kind: 'bool' },
    trait: { t: '특성 단계 이상', kind: 'map', of: pick('TRAITS') }, skill: { t: '이 기술을 쓸 수 있음(장착한 무기)', kind: 'one', of: pick('SKILLS') },
    know: { t: '알고 있음', kind: 'list', of: pick('KNOWLEDGE', x => x) }, flag: { t: '겪은 일', kind: 'list', of: idText('dl-flags', '예: metShop') },
    not: { t: '겪지 않음 / 모름', kind: 'list', of: idText('dl-not', '예: metShop') }, trust: { t: '신뢰 이상', kind: 'map', of: idText('dl-trust', '예: destaf') },
    period: { t: '시간대', kind: 'list', of: { opts: () => R.PERIODS.map(p => [p.name, p.name]) } }, between: { t: '시각 사이', kind: 'between' },
    food: { t: '먹을 것(식량 아무것이나) 개수 이상', kind: 'num', d: 1 }, // [수정 2026-11-26] 식량 조건
    with: { t: '함께 있는 동행', kind: 'list', of: { opts: () => [['*', '누구든'], ...keys(R.COMPANIONS || {}).map(k => [k, k])] } }, alone: { t: '혼자일 때만', kind: 'bool' } // [추가 2026-11-28] 동행(data/companions.js)
  };
  const EFF = {
    time: { t: '걸리는 시간(분)', kind: 'num', d: 30 }, hp: { t: '체력 변화', kind: 'num', d: 1 }, maxHp: { t: '최대 체력 변화', kind: 'num', d: 1 }, maxEn: { t: '최대 기력(마력) 변화', kind: 'num', d: 1 }, en: { t: '기력(마력) 변화', kind: 'num', d: 1 }, money: { t: '돈 변화', kind: 'num', d: 1 },
    item: { t: '아이템 변화', kind: 'map', of: pick('ITEMS') }, weapon: { t: '장비를 얻음', kind: 'one', of: { opts: () => keys(R.ITEMS).filter(i => R.ITEMS[i].equip).map(i => [i, R.ITEMS[i].name]) } },
    purify: { t: '장비의 저주를 풂', kind: 'bool' }, rest: { t: '쉬기(동행이 불을 돋워 줌)', kind: 'bool' }, repair: { t: '장착한 장비 손질(내구도)', kind: 'num', d: 1 },
    disarm: { t: '무기를 모두 잃음', kind: 'bool' }, know: { t: '알게 됨', kind: 'list', of: pick('KNOWLEDGE', x => x) }, flag: { t: '겪은 일로 기록', kind: 'list', of: idText('dl-flags', '예: metShop') },
    trust: { t: '신뢰 변화', kind: 'map', of: idText('dl-trust', '예: destaf') }, // [수정 2026-11-28] '기술을 배움' 효과 없앰
    trait: { t: '특성 단계 변화', kind: 'map', of: pick('TRAITS') },
    shop: { t: '상인의 돈 변화(숨김)', kind: 'shop', of: { opts: () => keys(R.SHOPS).map(i => [i, R.SHOPS[i].name]) } },
    bag: { t: '가방 칸 늘림(겹친다)', kind: 'num', d: 1 }, // [추가 2026-11-28]
    slots: { t: '소지품 칸 늘림', kind: 'map', of: idText('', '이름, 예: sewn') }, timeTo: { t: '그 시각까지 흘려보냄', kind: 'time' },
    food: { t: '먹을 것(식량 아무것이나) 변화 — 음수로, 값싼 것부터 나간다', kind: 'num', d: -1 }, // [수정 2026-11-26] 식량 소모
    xp: { t: '경험 얻음(10이 차면 특성 하나 고르기)', kind: 'num', d: 3 }, // [수정 2026-11-26] 큰 이득 인카운트용
    rob: { t: '털림 — 돈 대부분과 장착 안 한 소지품 절반을 잃음(장착한 것은 남음)', kind: 'bool' }, // [수정 2026-11-26] 마을 어귀 도랑
    deal: { t: '카드 묶음 섞어 나누기', kind: 'one', of: { opts: () => keys(R.DECKS).map(i => [i, i]) } }, // [수정 2026-11-26] 2장 시험·소문 묶음
    loot: { t: '무작위 보상(하나를 골라 준다) — [원문]에서 [{ w: 비중, item: {…} }, …]', kind: 'raw' } // [추가 2026-11-28]
  };
  function flat(o, S) {
    const out = [];
    for (const k in o || {}) {
      const s = S[k], v = o[k];
      if (s && s.kind === 'list') [].concat(v).forEach(x => out.push({ k, id: x }));
      else if (s && s.kind === 'map') for (const id in v) out.push({ k, id, n: v[id] });
      else if (s && s.kind === 'shop') for (const id in v) out.push({ k, id, n: v[id].money || 0, rest: v[id] });
      else out.push({ k, v });
    }
    return out;
  }
  function fold(rows, S) {
    const o = {};
    for (const r of rows) {
      const s = S[r.k];
      if (s && s.kind === 'list') { if (r.id) o[r.k] = o[r.k] === undefined ? r.id : [].concat(o[r.k], r.id); }
      else if (s && s.kind === 'map') { if (r.id) (o[r.k] = o[r.k] || {})[r.id] = r.n; }
      else if (s && s.kind === 'shop') { if (r.id) (o[r.k] = o[r.k] || {})[r.id] = Object.assign({}, r.rest, { money: r.n }); }
      else o[r.k] = r.v;
    }
    return o;
  }
  // 편집 중인 줄은 객체에 붙여 기억해 둔다(아직 비어 있는 줄이 사라지지 않게).
  const conditionDrafts = new WeakMap();
  function rules(owner, prop, S, title) {
    const id = owner[prop] || null;
    const mem = conditionDrafts.get(owner) || {}; conditionDrafts.set(owner, mem);
    if (!mem[prop] || mem[prop].from !== JSON.stringify(id)) mem[prop] = { from: JSON.stringify(id), rows: flat(id, S) };
    const rows = mem[prop].rows;
    const put = (redraw) => {
      const o = fold(rows, S);
      if (keys(o).length) owner[prop] = o; else delete owner[prop];
      mem[prop].from = JSON.stringify(owner[prop] || null);
      touch(redraw);
    };
    const pickId = (r, of) => {
      if (of.opts) {
        const list = of.opts();
        if (r.id && !list.some(x => x[0] === r.id)) list.unshift([r.id, r.id + ' (없음)']);
        return h('select', { class: 'grow', onchange: (e) => { r.id = e.target.value; put(); } }, [h('option', { value: '' }, '고르기…'), ...list.map(x => h('option', { value: x[0], selected: x[0] === r.id }, x[1]))]);
      }
      return h('input', { class: 'grow', list: of.listId, placeholder: of.ph, value: r.id || '', oninput: (e) => { r.id = e.target.value.trim(); put(); } });
    };
    const num = (get, set) => h('input', { type: 'number', value: get(), oninput: (e) => { set(Number(e.target.value) || 0); put(); } });
    const line = (r, i) => {
      const s = S[r.k];
      let v;
      if (!s) v = h('span', { class: 'hint' }, r.k + ': ' + JSON.stringify(r.v));
      else if (s.kind === 'raw') { const ta = h('textarea', { class: 'raw', spellcheck: false, value: RAW.write(r.v, '') }); ta.onchange = () => { try { r.v = RAW.parse(ta.value); ta.classList.remove('bad'); put(); } catch { ta.classList.add('bad'); } }; v = ta; } // [추가 2026-11-28] 글로 고치는 칸(무작위 보상 loot)
      else if (s.kind === 'num') v = num(() => r.v, (x) => { r.v = x; });
      else if (s.kind === 'bool') v = h('span');
      else if (s.kind === 'list') v = pickId(r, s.of);
      else if (s.kind === 'map' || s.kind === 'shop') v = [pickId(r, s.of), num(() => r.n, (x) => { r.n = x; })];
      else if (s.kind === 'one') { const w = { get id() { return typeof r.v === 'string' ? r.v : r.v && r.v.id; }, set id(x) { r.v = x; } }; v = pickId(w, s.of); }
      else if (s.kind === 'time') v = h('input', { type: 'time', value: r.v, oninput: (e) => { r.v = e.target.value; put(); } });
      else if (s.kind === 'between') v = [0, 1].map(n => h('input', { type: 'time', value: r.v[n], oninput: (e) => { r.v[n] = e.target.value; put(); } }));
      return h('div', { class: 'row' }, h('label', {}, s ? s.t : '기타'), v, btn('✕', () => { rows.splice(i, 1); put(true); }, 'mini del'));
    };
    const add = h('select', { onchange: (e) => {
      const k = e.target.value, s = S[k]; if (!k) return;
      rows.push(s.kind === 'num' ? { k, v: s.d } : s.kind === 'bool' ? { k, v: true } : s.kind === 'list' ? { k, id: '' } : s.kind === 'map' || s.kind === 'shop' ? { k, id: '', n: 1 } : s.kind === 'time' ? { k, v: '08:00' } : s.kind === 'between' ? { k, v: ['18:00', '04:00'] } : s.kind === 'raw' ? { k, v: [{ w: 2, money: 1 }, { w: 1, item: { herb: 1 } }] } : { k, v: '' });
      put(true);
    } }, [h('option', { value: '' }, '＋ 더하기'), ...keys(S).filter(k => ['list', 'map', 'shop'].includes(S[k].kind) || !rows.some(r => r.k === k)).map(k => h('option', { value: k }, S[k].t))]);
    return h('div', { class: 'sub' }, h('b', {}, title), rows.map(line), h('div', { class: 'row' }, add));
  }

  // ── 장면 고르기 칸 ──
  function sceneInput(o, k, label) {
    const note = h('span'), inp = h('input', { class: 'grow', list: 'dl-scenes', value: o[k] || '', placeholder: '장면 이름', oninput: () => { o[k] = inp.value.trim(); show(); touch(); } });
    const show = () => {
      const id = o[k], back = tab === 'enc' && id === '@back', ok = back || (id && D.scenes[id]);
      inp.classList.toggle('bad', !ok);
      note.replaceChildren(back ? h('span', { class: 'hint' }, '원래 가려던 곳으로') : ok ? btn(`${D.scenes[id].title} 열기`, () => go(id)) : id && okId(id) ? btn(`'${id}' 장면 만들기`, () => { D.scenes[id] = blank(id); go(id); touch(true); }) : id ? h('span', { class: 'hint' }, '글자로 시작하고 빈칸 없이') : btn('＋ 이어 쓰기 (새 장면)', () => { const nid = freeId(D === C ? R.SCENES : D.scenes, '새장면'); D.scenes[nid] = blank(nid); o[k] = nid; go(nid); touch(true); }));
    };
    show();
    return h('div', { class: 'row' }, h('label', {}, label), inp, note);
  }
  const blank = (id) => ({ title: id, text: [''], choices: tab === 'enc' ? [{ t: '가던 길을 간다', go: '@back' }] : [] });
  // 다른 탭의 그 항목으로
  function entry(tb, id) {
    setTab(tb); draw();
    const c = [...document.querySelectorAll('#form [data-id]')].find(x => x.dataset.id === id);
    if (c) { c.scrollIntoView({ block: 'center' }); c.classList.add('hit'); }
  }
  function setTab(k) {
    last[tab === 'enc' ? 'enc:' + encId : 'scenes'] = cur;
    tab = k; pickDoc();
  }
  function pickDoc() {
    D = tab === 'enc' && encId && X.encounters[encId] ? X.encounters[encId] : C;
    const was = last[tab === 'enc' ? 'enc:' + encId : 'scenes'];
    cur = D.scenes[was] ? was : D.start;
  }
  function goEnc(id, sc) { setTab('enc'); last['enc:' + encId] = cur; encId = id; pickDoc(); if (sc && D.scenes[sc]) cur = sc; draw(); $('form').scrollTop = 0; }
  function go(id) {
    const file = chapterFiles.find(n => Object.hasOwn(chapters[n].scenes,id));
    if (file && file !== chFile && !(tab === 'enc' && D.scenes[id])) return selectChapter(file,id);
    const m = /^enc:([^/]+)\/(.+)$/.exec(id);
    if (m) return goEnc(m[1], m[2]);
    if (!(tab === 'enc' && D !== C && D.scenes[id])) setTab('scenes');
    cur = id; draw(); $('form').scrollTop = 0;
  }

  function rename(old, id) {
    if (id === old) return;
    if (keys(drafts).length) return alert('먼저 원고를 적용하세요.');
    if (!okId(id) || D.scenes[id] || (D === C && R.SCENES[id])) { alert('쓸 수 없는 이름입니다. 글자로 시작하고, 빈칸과 기호 없이, 겹치지 않게 정해 주세요.'); return; }
    const re = {}; for (const k in D.scenes) re[k === old ? id : k] = D.scenes[k];
    D.scenes = re;
    const fix = (o, k) => { if (o && o[k] === old) o[k] = id; };
    for (const k in D.scenes) {
      (D.scenes[k].timed || []).forEach(x => fix(x, 'go'));
      (D.scenes[k].choices || []).forEach(c => { fix(c, 'go'); ['win', 'lose'].forEach(n => fix(c.chance, n)); ['quietGo', 'luckyGo'].forEach(n => fix(c.twist, n)); ['win', 'fled', 'talked', 'gone'].forEach(n => fix(c.battle, n)); });
    }
    for (const sc of Object.values(D.scenes)) for (const r of sc.route || []) fix(r, 'go');
    for (const d of Object.values(D.decks || {})) d.cards = d.cards.map(x => x === old ? id : x);
    if (D === C) for (const p of P || []) if (p.chapter === chapterFiles.indexOf(chFile)) fix(p,'entry');
    fix(D, 'start'); cur = id;
  }

  // ── 본문 블록 ──
  function blockCard(sc, i) {
    const list = sc.text, b = list[i], kind = typeof b === 'string' || 't' in b ? 't' : 'art' in b ? 'art' : 'etc';
    const top = h('div', { class: 'cardtop' }, h('h3', {}, kind === 't' ? '글' : kind === 'art' ? '삽화' : '기타'),
      h('span', { class: 'push' }), btn('↑', () => move(list, i, -1)), btn('↓', () => move(list, i, 1)), btn('✕', () => { list.splice(i, 1); touch(true); }, 'mini del'));
    const box = h('div', { class: 'card' }, top);
    const obj = () => { if (typeof list[i] === 'string') list[i] = { t: list[i] }; return list[i]; };
    if (kind === 't') {
      const ta = h('textarea', { value: typeof b === 'string' ? b : b.t, placeholder: '이야기를 적으세요. 빈 줄이 든 글을 붙여 넣으면 문단마다 나눕니다.' });
      ta.oninput = () => { if (typeof list[i] === 'string') list[i] = ta.value; else list[i].t = ta.value; touch(); };
      ta.onchange = () => {
        const parts = ta.value.split(/\n\s*\n/).map(x => x.replace(/\s*\n\s*/g, ' ').trim()).filter(Boolean);
        if (parts.length > 1) { const rest = parts.slice(1).map(t => (typeof list[i] === 'string' ? t : Object.assign({}, R.copy(list[i]), { t }))); if (typeof list[i] === 'string') list[i] = parts[0]; else list[i].t = parts[0]; list.splice(i + 1, 0, ...rest); touch(true); }
      };
      const wrapSel = (fx) => {
        const a = ta.selectionStart, b = ta.selectionEnd, mark = fx === R.FX_PAUSE ? '{' + fx + '}' : '{' + fx + ':' + (ta.value.slice(a, b) || '글') + '}';
        ta.setRangeText(mark, a, fx === R.FX_PAUSE ? a : b, 'end'); ta.oninput(); ta.focus();
      };
      const paint = h('select', { title: '글을 끌어 고른 뒤 선택', onchange: (e) => { if (e.target.value) wrapSel(e.target.value); e.target.value = ''; } }, [h('option', { value: '' }, '고른 글에 연출…'), ...keys(R.TEXT_FX).map(k => h('option', { value: k }, k + ' — ' + R.TEXT_FX[k].feel)), h('option', { value: R.FX_PAUSE }, '멈춤 — 잠깐 쉰다 (그 자리에)')]);
      const clear = btn('연출 지우기', () => { const a = ta.selectionStart, b = ta.selectionEnd; if (a === b) ta.value = R.plainText(ta.value); else ta.setRangeText(R.plainText(ta.value.slice(a, b)), a, b, 'select'); ta.oninput(); });
      const whole = h('select', { onchange: (e) => { if (e.target.value) obj().fx = e.target.value; else if (typeof list[i] === 'object') { delete list[i].fx; if (keys(list[i]).join() === 't' && !conditionDrafts.get(list[i])) list[i] = list[i].t; } touch(); } }, [h('option', { value: '' }, '문단 전체 연출 없음'), ...keys(R.TEXT_FX).map(k => h('option', { value: k, selected: typeof b === 'object' && b.fx === k }, '문단 전체: ' + k))]);
      box.append(ta, h('div', { class: 'row' }, paint, clear, whole));
    } else if (kind === 'art') {
      const row = h('div', { class: 'row' });
      row.append(h('span', { class: 'thumb' }, R.artNode(b.art)), selectFrom(keys(R.ART).filter(k => !R.ITEMS[k] || (C.art[k] || {}).src), b.art, (v) => { b.art = v; touch(true); }),
        h('select', { onchange: (e) => { if (e.target.value) b.place = e.target.value; else delete b.place; touch(); } }, [['', '가득'], ['left', '왼쪽에 작게'], ['right', '오른쪽에 작게']].map(x => h('option', { value: x[0], selected: (b.place || '') === x[0] }, x[1]))),
        btn('그림 파일 넣기', () => upload((id) => { b.art = id; touch(true); })));
      box.append(row, h('div', { class: 'row' }, h('label', {}, '설명글'), h('input', { class: 'grow', value: b.caption || '', oninput: (e) => { if (e.target.value) b.caption = e.target.value; else delete b.caption; touch(); } })));
    } else box.append(RAW.box(h, { draftId:'block:'+curKey()+':'+i, title: '직접 만든 블록', get: () => list[i], set: (v) => { list[i] = v; touch(true); } }));
    const when = typeof list[i] === 'object' && list[i].if;
    if (when || (typeof list[i] === 'object' && conditionDrafts.get(list[i]))) {
      box.append(rules(list[i], 'if', COND, '이 조건이 모두 맞을 때만 나온다'));
    } else box.append(h('div', { class: 'row' }, btn('조건 붙이기', () => { conditionDrafts.set(obj(), {}); touch(true); })));
    return box;
  }
  const selectFrom = (ids, v, fn, label) => h('select', { class: 'grow', onchange: (e) => fn(e.target.value) }, [...(v && !ids.includes(v) ? [h('option', { value: v, selected: true }, v + ' (없음)')] : v ? [] : [h('option', { value: '' }, '고르기…')]), ...ids.map(k => h('option', { value: k, selected: k === v }, label ? label(k) : (R.ART[k] && R.ART[k].alt ? R.ART[k].alt + ` (${k})` : k)))]);

  function upload(fn) {
    const f = $('file');
    f.value = '';
    f.onchange = async () => {
      const file = f.files[0]; if (!file) return;
      try {
        const res = await fetch('/api/art?name=' + encodeURIComponent(file.name), { method: 'POST', headers: { 'X-Editor': '1' }, body: file });
        const r = await res.json(); if (!res.ok) throw new Error(r.error);
        const base = file.name.replace(/\.[^.]+$/, '').replace(/[^\p{L}\p{N}_]/gu, '_').slice(0, 24);
        const id = freeId(R.ART, okId(base) ? base : '그림');
        C.art[id] = { src: r.src, alt: file.name.replace(/\.[^.]+$/, '') };
        sync(); fn(id);
      } catch (e) { alert('그림을 넣지 못했습니다: ' + e.message); }
    };
    f.click();
  }

  // ── 선택지 ──
  function choiceCard(sc, i) {
    const list = sc.choices, c = list[i], kind = c.battle ? 'battle' : c.shop !== undefined ? 'shop' : c.chance ? 'chance' : 'go';
    const box = h('div', { class: 'card' }, h('div', { class: 'cardtop' }, h('h3', {}, `선택지 ${i + 1}`), h('span', { class: 'push' }),
      rawBtn(`c:${curKey()}:${i}`, '원문'), btn('복사', () => { list.splice(i + 1, 0, R.copy(c)); touch(true); }), btn('↑', () => move(list, i, -1)), btn('↓', () => move(list, i, 1)), btn('✕', () => { if (confirm('이 선택지를 지울까요?')) { list.splice(i, 1); touch(true); } }, 'mini del')));
    const raw = rawBox(`c:${curKey()}:${i}`, { title: '선택지 원문', hint: '폼에 없는 칸(lock, enc.step, 새로 생긴 칸 …)도 여기서 고칩니다.', get: () => c, set: (v) => RAW.replace(c, v) });
    if (raw) { box.append(raw); return box; }
    box.append(h('div', { class: 'row' }, h('label', {}, '글'), h('input', { class: 'grow', value: c.t || '', oninput: (e) => { c.t = e.target.value; touch(); } })));
    choiceBody(sc, i, box);
    return box;
  }
  // [수정 2026-11-28] 선택지의 몸통(고르면 어떻게 되는가·효과·조건·인카운트). 칸 화면과 글쓰기가 함께 쓴다
  function choiceBody(sc, i, box) {
    const c = sc.choices[i], kind = c.battle ? 'battle' : c.shop !== undefined ? 'shop' : c.chance ? 'chance' : 'go';
    box.append(h('div', { class: 'row' }, h('label', {}, '고르면'), h('select', { onchange: (e) => {
      delete c.go; delete c.battle; delete c.chance; delete c.shop; delete c.arrival;
      if (e.target.value === 'go') c.go = ''; else if (e.target.value === 'shop') c.shop = keys(C.shops)[0] || '';
      else if (e.target.value === 'chance') c.chance = { p: 0.5, win: '', lose: '' }; else c.battle = { enemy: keys(R.ENEMIES)[0], win: '', fled: '', talked: '', gone: '' };
      touch(true);
    } }, [['go', '장면으로 간다'], ['chance', '확률로 갈린다'], ['battle', '전투가 벌어진다'], ['shop', '상인과 거래한다']].map(x => h('option', { value: x[0], selected: x[0] === kind }, x[1])))));
    if (kind === 'go') box.append(sceneInput(c, 'go', '갈 장면'));
    if (kind === 'go' || kind === 'chance') {
      const arrival = (o,k,label) => h('div',{class:'row'},h('label',{},label),
        h('input',{class:'grow',value:o[k]||'',placeholder:'다음 장면 본문 앞에 한 번 표시',oninput:e=>{
          if(e.target.value)o[k]=e.target.value;else delete o[k];touch();
        }}));
      if (kind === 'go') box.append(arrival(c,'arrival','도입 문장'));
      else box.append(arrival(c.chance,'winText','성공 도입'),arrival(c.chance,'loseText','실패 도입'));
    }
    if (kind === 'shop') box.append(h('div', { class: 'row' }, h('label', {}, '상인'), selectFrom(keys(R.SHOPS), c.shop, (v) => { c.shop = v; touch(); }, k => R.SHOPS[k].name)));
    if (kind === 'chance') box.append(h('div', { class: 'row' }, h('label', {}, '성공 확률(%)'), h('input', { type: 'number', min: 0, max: 100, value: Math.round(c.chance.p * 100), oninput: (e) => { c.chance.p = R.clamp(Number(e.target.value) || 0, 0, 100) / 100; touch(); } })), h('div', { class: 'row' }, h('label', {}, '돕는 특성'), h('select', { onchange: (e) => { if (e.target.value) c.chance.trait = e.target.value; else delete c.chance.trait; touch(); } }, [h('option', { value: '' }, '없음'), ...keys(R.TRAITS).map(k => h('option', { value: k, selected: c.chance.trait === k }, R.TRAITS[k].name))]), h('span', { class: 'hint' }, '한 단계마다 +10%')), sceneInput(c.chance, 'win', '성공하면'), sceneInput(c.chance, 'lose', '실패하면'));
    if (kind === 'battle') box.append(h('div', { class: 'row' }, h('label', {}, '상대'), selectFrom(keys(R.ENEMIES), c.battle.enemy, (v) => { c.battle.enemy = v; touch(); }, (k) => R.ENEMIES[k].name)),
      ...[['win', '이기면'], ['fled', '내가 도망치면'], ['talked', '회유하면'], ['gone', '상대가 달아나면']].map(x => sceneInput(c.battle, x[0], x[1])),
      h('label', { class: 'row' }, h('input', { type: 'checkbox', checked: !!c.battle.levelScaled, onchange: e => { if (e.target.checked) c.battle.levelScaled = true; else delete c.battle.levelScaled; touch(); } }), '성장 횟수에 맞춰 적 체력·기력을 보정한다'));
    if (kind === 'battle' || kind === 'shop') delete c.enc;
    box.append(rules(c, 'do', EFF, '효과 (돈·기력·아이템이 줄면 저절로 조건이 된다)'));
    // [수정 2026-11-27] 조건·인카운트는 쓰고 있거나 [더 보기]를 눌렀을 때만 펼친다
    const mk = `m:${curKey()}:${i}`, open = more.has(mk) || c.show || c.need || c.enc;
    if (!open) { box.append(h('div', { class: 'row' }, btn('조건·인카운트 더 보기', () => { more.add(mk); draw(); }))); return; }
    if (tab === 'scenes' && (kind === 'go' || kind === 'chance')) box.append(encRow(c));
    box.append(rules(c, 'show', COND, '조건이 안 맞으면 무조건 숨긴다 (이야기 흐름용)'), rules(c, 'need', COND, '필요한 것 — 이 장에서 구할 수 있으면 잠긴 채 보이고, 구할 수 없으면 저절로 숨는다'));
  }

  // [추가 2026-11-27] 원고로 쓰기(tools/editor/script.js). 적용하기 전까지는 장면을 바꾸지 않는다
  function scriptBox(sc) {
    const key = tab === 'enc' ? curKey() : chFile+'/'+cur;
    const stage = () => {
      drafts[key] = {file:chFile, enc:tab === 'enc' ? encId : null, id:cur, text:ta.value, base:drafts[key]?.base ?? JSON.stringify(sc)};
      draftChanged();
    };
    const ta = h('textarea', { class: 'script', spellcheck: false, value: drafts[key]?.text ?? SCRIPT.toText(sc, { scenes: D.scenes }) });
    const msg = h('div', {});
    // [추가 2026-11-27] 자동 완성(SCRIPT.suggest): ↑↓ 고르기, Tab(또는 고른 뒤 Enter) 넣기, Esc 닫기
    const pop = h('div', { class: 'suggest', hidden: true });
    let sug = null, sel = 0, moved = false;
    const flags = () => { const s = new Set(); (function walk(o) { if (!o || typeof o !== 'object') return; for (const k in o) { if (k === 'flag' || k === 'not') [].concat(o[k]).forEach(x => typeof x === 'string' && s.add(x)); else walk(o[k]); } })([chapters, X.encounters]); return [...s].sort(); };
    const close = () => { sug = null; pop.hidden = true; };
    const put = (it) => {
      const v = ta.value; ta.value = v.slice(0, sug.from) + it.insert + v.slice(sug.to);
      const at = sug.from + it.insert.length; ta.setSelectionRange(at, at); stage(); ta.focus();
      if (/:$/.test(it.insert)) update(); else close();
    };
    const paint = () => pop.replaceChildren(...sug.items.map((it, i) => h('button', { type: 'button', class: 'sitem' + (i === sel ? ' on' : ''), onmousedown: (e) => { e.preventDefault(); put(it); } }, it.label, it.hint ? h('small', {}, it.hint) : null)));
    function update() {
      const r = ta.selectionStart === ta.selectionEnd ? SCRIPT.suggest(ta.value, ta.selectionStart, { scenes: D.scenes, enc: tab === 'enc', flags: flags() }) : null;
      if (!r) return close();
      sug = r; sel = 0; moved = false; paint();
      const xy = caretXY(ta, ta.selectionStart);
      pop.style.left = Math.min(ta.offsetLeft + xy.x, ta.offsetLeft + ta.clientWidth - 260) + 'px'; pop.style.top = (ta.offsetTop + xy.y - ta.scrollTop + 4) + 'px';
      pop.hidden = false;
    }
    ta.oninput = () => { stage(); update(); };
    ta.addEventListener('click', update); ta.addEventListener('blur', () => setTimeout(close, 100));
    ta.addEventListener('keydown', (e) => {
      if (!sug) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + sug.items.length) % sug.items.length; moved = true; paint(); }
      else if (e.key === 'Tab' || (e.key === 'Enter' && moved && !e.ctrlKey)) { e.preventDefault(); e.stopImmediatePropagation(); put(sug.items[sel]); }
      else if (e.key === 'Escape') { e.preventDefault(); close(); }
    });
    const apply = () => {
      if (drafts[key] && drafts[key].base !== JSON.stringify(sc) && !confirm('장면이 변경됐습니다. 원고로 덮어쓸까요?')) return;
      const r = SCRIPT.parse(ta.value, sc, { scenes: D.scenes, okId, enc: tab === 'enc' });
      if (r.bad) { msg.replaceChildren(...r.bad.map(x => h('p', { class: 'warn' }, '⚠ ' + x))); return; }
      sc.title = r.scene.title; sc.text = r.scene.text; if (sc.death === undefined && sc.end === undefined) sc.choices = r.scene.choices;
      r.made.forEach(id => { if (!D.scenes[id]) D.scenes[id] = blank(id); });
      delete drafts[key];
      msg.replaceChildren(h('p', { class: 'hint' }, '적용했습니다' + (r.made.length ? ' · 새 장면: ' + r.made.join(', ') : '') + '. 저장은 위의 [저장].'));
      touch(true);
    };
    ta.addEventListener('keydown', (e) => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); apply(); } });
    return [h('h2', {}, '원고', drafts[key] !== undefined ? h('small', { class: 'hint' }, '  · 적용하지 않은 글이 있음') : null),
      h('p', { class: 'hint' }, '# 제목 / 문단은 빈 줄로 / > 선택지 글 [30분, 체력-1, 돈+2, 쉬기, 호밀빵+1, 기록:이름] → 갈 장면' + (tab === 'enc' ? '(원래 길)' : '') + ' — 없는 장면 이름을 쓰면 새로 만든다. ⟨ ⟩ 은 칸 화면에서 고칠 것이 더 있다는 표시. 죽음·결말·장면 설정은 [칸으로 고치기]에서.'),
      h('div', { class: 'scriptwrap' }, ta, pop), msg, h('div', { class: 'row' }, h('button', { type: 'button', class: 'main', onclick: apply }, '적용 (Ctrl+Enter)'), btn('처음대로', () => { delete drafts[key]; backup(); draw(); }, ''))];
  }
  // ── [추가 2026-11-28] 글쓰기: 글은 글만 쓴다. 문단·선택지에 붙은 것(조건·효과·갈 곳)은 옆에 표시로 보이고, 누르면 펼쳐서 고른다 ──
  const titleOf = (id) => (id === '@back' ? '원래 가려던 곳' : id === '@pause' ? '이야기를 멈추고 길로' : (D.scenes[id] && D.scenes[id].title) || id);
  const chip = (icon, text, cls, fn) => h('button', { type: 'button', class: 'wchip' + (cls ? ' ' + cls : ''), onclick: fn }, icon + ' ' + text);
  function choiceChips(c, open) {
    const out = [];
    if (c.battle) out.push(chip('⚔', ((R.ENEMIES[c.battle.enemy] || {}).name || c.battle.enemy) + ' 와(과) 싸움', '', open));
    else if (c.chance) out.push(chip('🎲', `${Math.round(c.chance.p * 100)}% → ${c.chance.win ? titleOf(c.chance.win) : '?'} / ${c.chance.lose ? titleOf(c.chance.lose) : '?'}`, !c.chance.win || !c.chance.lose ? 'miss' : '', open));
    else if (c.shop !== undefined) out.push(chip('🛒', (R.SHOPS[c.shop] || {}).name || '상인', '', open));
    else out.push(c.go ? chip('→', titleOf(c.go), D.scenes[c.go] || c.go === '@back' || c.go === '@pause' ? '' : 'miss', open) : chip('→', '갈 곳 정하기', 'miss', open));
    if (c.do && keys(c.do).length) out.push(chip('⚙', words(c.do, EFF), '', open));
    if (c.show) out.push(chip('👁', words(c.show, COND), 'cond', open));
    if (c.need) out.push(chip('🔒', words(c.need, COND), 'cond', open));
    if (c.enc) out.push(chip('🎲', `가는 길 인카운트 ${Math.round(c.enc.p * 100)}%`, '', open));
    return out;
  }
  function writeBox(sc, kind) {
    const list = sc.text, plain = (b) => typeof b === 'string' || (b && typeof b === 'object' && 't' in b && !('art' in b));
    const textOf = (b) => (typeof b === 'string' ? b : b.t || '');
    const setText = (i, v) => { if (typeof list[i] === 'string') list[i] = v; else list[i].t = v; };
    const asObj = (i) => { if (typeof list[i] === 'string') list[i] = { t: list[i] }; return list[i]; };
    const para = (i) => {
      const b = list[i], key = `w:p:${curKey()}:${i}`, isOpen = more.has(key);
      const toggle = () => { if (isOpen) { more.delete(key); if (typeof list[i] === 'object' && keys(list[i]).join() === 't') list[i] = list[i].t; } else { more.add(key); asObj(i); conditionDrafts.set(list[i], {}); } draw(); }; // 닫을 때 조건·연출이 없으면 다시 글만으로
      if (!plain(b)) return h('div', { class: 'wblock other' }, h('span', { class: 'wchip' }, b.art !== undefined ? '🖼 삽화 ' + b.art : '▦ 다른 블록'), h('span', { class: 'hint' }, ' — [칸으로 고치기]에서'), btn('✕', () => { list.splice(i, 1); touch(true); }, 'mini del'));
      const ta = h('textarea', { class: 'wpara', rows: 1, value: textOf(b), placeholder: i === 0 ? '이야기를 쓰세요. Enter 로 다음 문단.' : '' });
      ta.oninput = () => { setText(i, ta.value); touch(); };
      ta.onkeydown = (e) => {
        if (e.isComposing) return;
        if (e.key === 'Enter' && !e.shiftKey && !e.ctrlKey) { // 문단 나누기
          e.preventDefault(); const a = ta.selectionStart, v = ta.value;
          setText(i, v.slice(0, a).trim()); list.splice(i + 1, 0, v.slice(a).trim()); focusPara = [i + 1, 0]; touch(true);
        } else if (e.key === 'Backspace' && ta.selectionStart === 0 && ta.selectionEnd === 0 && i > 0 && typeof list[i] === 'string' && typeof list[i - 1] === 'string') { // 앞 문단과 합치기
          e.preventDefault(); const at = list[i - 1].length; list[i - 1] = list[i - 1] + (/[.?!…"'」』)]$/.test(list[i - 1]) && list[i] ? ' ' : '') + list[i]; list.splice(i, 1); focusPara = [i - 1, at]; touch(true); // 문장 끝에서 나눈 것이면 띄우고, 가운데서 나눈 것이면 그대로 붙인다
        }
      };
      ta.dataset.para = i;
      const chips = [];
      if (b.if) chips.push(chip('🔒', words(b.if, COND) + '일 때만', 'cond', toggle));
      if (b.fx) chips.push(chip('✨', '문단 전체: ' + b.fx, '', toggle));
      const fxSel = h('select', { class: 'mini', title: '글을 끌어 고른 뒤 고르면 그 부분에, 아무것도 안 고르면 문단 전체에', onchange: (e) => {
        const fx = e.target.value; e.target.value = ''; if (!fx) return;
        const a = ta.selectionStart, z = ta.selectionEnd;
        if (a !== z) { ta.setRangeText('{' + fx + ':' + ta.value.slice(a, z) + '}', a, z, 'end'); setText(i, ta.value); touch(true); }
        else { asObj(i).fx = fx; touch(true); }
      } }, [h('option', { value: '' }, '✨ 연출'), ...keys(R.TEXT_FX).map(k => h('option', { value: k }, k + ' — ' + R.TEXT_FX[k].feel))]);
      const tools = h('div', { class: 'wtools' }, btn(b.if ? '조건 고치기' : '🔒 조건 붙이기', toggle), fxSel, btn('↑', () => move(list, i, -1)), btn('↓', () => move(list, i, 1)), btn('✕', () => { list.splice(i, 1); if (!list.length) list.push(''); touch(true); }, 'mini del'));
      return h('div', { class: 'wblock' + (isOpen ? ' open' : '') }, ta, chips.length ? h('div', { class: 'wchips' }, chips) : null, tools,
        isOpen ? h('div', { class: 'sub' }, rules(list[i], 'if', COND, '이 조건이 모두 맞을 때만 이 문단이 나온다'), b.fx ? h('div', { class: 'row' }, btn('문단 전체 연출 지우기', () => { delete list[i].fx; touch(true); })) : null, h('div', { class: 'row' }, btn('닫기', toggle))) : null);
    };
    const choice = (i) => {
      const c = sc.choices[i], key = `w:c:${curKey()}:${i}`, isOpen = more.has(key);
      const toggle = () => { if (isOpen) more.delete(key); else more.add(key); draw(); };
      const inp = h(document.body.classList.contains('render-mobile') ? 'textarea' : 'input', { class: 'wchoice', rows: 2, value: c.t || '', placeholder: '선택지 글', oninput: (e) => { c.t = e.target.value; touch(); } });
      inp.dataset.choice = i;
      const panel = isOpen ? h('div', { class: 'sub' }) : null;
      if (panel) { choiceBody(sc, i, panel); panel.append(h('div', { class: 'row' }, btn('닫기', toggle))); }
      return h('div', { class: 'wline' + (isOpen ? ' open' : '') }, h('div', { class: 'row' }, h('span', { class: 'wmark' }, '▸'), inp, btn(isOpen ? '접기' : '＋ 붙이기', toggle), btn('↑', () => move(sc.choices, i, -1)), btn('✕', () => { if (confirm('이 선택지를 지울까요?')) { sc.choices.splice(i, 1); touch(true); } }, 'mini del')),
        h('div', { class: 'wchips' }, choiceChips(c, toggle)), panel);
    };
    if (!list.length) list.push('');
    return [h('div', { class: 'writer' }, list.map((_, i) => para(i))),
      h('div', { class: 'row' }, btn('＋ 문단', () => { list.push(''); focusPara = [list.length - 1, 0]; touch(true); }, ''), h('span', { class: 'hint' }, '글을 쓰다 Enter 로 다음 문단. 문단을 누르면 조건·연출 단추가 나온다.')),
      h('h2', {}, '끝맺음'),
      h('div', { class: 'row' }, h('select', { onchange: (e) => { delete sc.death; delete sc.end; if (e.target.value === 'death') sc.death = ''; if (e.target.value === 'end') sc.end = ''; touch(true); } }, [['none', '선택지로 이어진다'], ['death', '여기서 죽는다'], ['end', '장이 끝난다']].map(x => h('option', { value: x[0], selected: x[0] === kind }, x[1]))),
        kind === 'death' ? selectFrom(keys(R.DEATHS), sc.death, (v) => { sc.death = v; touch(); }, k => R.DEATHS[k].name) : kind === 'end' ? selectFrom(keys(R.ENDS), sc.end, (v) => { sc.end = v; touch(); }, k => R.ENDS[k].name) : null),
      ...(kind === 'none' ? [h('div', { class: 'writer choices' }, (sc.choices || []).map((_, i) => choice(i))),
        h('div', { class: 'row' }, btn('＋ 선택지', () => { (sc.choices = sc.choices || []).push({ t: '', go: '' }); touch(true); const all = document.querySelectorAll('#form .wchoice'); if (all.length) all[all.length - 1].focus(); }, ''), h('span', { class: 'hint' }, '선택지 글을 쓰고 [＋ 붙이기]로 갈 곳·효과·조건을 고른다. 빨간 표시는 아직 정하지 않은 것.'))] : [])];
  }
  // 글 칸 안 글자 위치의 화면 좌표(같은 모양의 숨은 칸에 그 앞 글을 써 보고 잰다)
  function caretXY(ta, pos) {
    const cs = getComputedStyle(ta), d = document.createElement('div');
    for (const p of ['fontFamily', 'fontSize', 'fontWeight', 'lineHeight', 'letterSpacing', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft', 'borderTopWidth', 'borderLeftWidth', 'wordBreak', 'overflowWrap', 'tabSize']) d.style[p] = cs[p];
    Object.assign(d.style, { position: 'absolute', visibility: 'hidden', whiteSpace: 'pre-wrap', boxSizing: cs.boxSizing, width: ta.offsetWidth + 'px', left: '-9999px', top: '0' });
    d.textContent = ta.value.slice(0, pos);
    const sp = document.createElement('span'); sp.textContent = '​'; d.append(sp); document.body.append(d);
    const r = { x: sp.offsetLeft, y: sp.offsetTop + sp.offsetHeight }; d.remove(); return r;
  }
  function drawTree() {
    const el = $('tree'); if (!el) return;
    if (!(tab === 'scenes' || tab === 'enc') || !D || !D.scenes[cur]) { el.replaceChildren(); return; }
    const keyOf = (id) => (tab === 'enc' ? R.encKey(encId, id) : id);
    TREE.render(el, { h, D, cur, go, bad: (id) => errs.some(e => e.scene === keyOf(id)),
      make: (id) => { if (!okId(id)) return alert('장면 이름은 글자로 시작하고 빈칸이 없어야 합니다.'); D.scenes[id] = blank(id); go(id); touch(true); },
      write: (c) => { const sc = D.scenes[cur], nid = freeId(D === C ? R.SCENES : D.scenes, '새장면'); D.scenes[nid] = blank(nid); if (c) c.go = nid; else (sc.choices = sc.choices || []).push({ t: '', go: nid }); touch(true); } });
  }

  // ── 장면 폼 ──
  function drawScene() {
    const sc = D.scenes[cur], f = $('form');
    if (!sc) { f.replaceChildren(h('p', {}, tab === 'enc' ? '왼쪽에서 인카운트를 고르거나 새로 만드세요.' : '왼쪽에서 장면을 고르세요.')); return; }
    const from = keys(D.scenes).filter(k => links(D.scenes[k]).includes(cur));
    const check = (label, on, fn) => h('label', { class: 'row' }, h('input', { type: 'checkbox', checked: on, onchange: (e) => fn(e.target.checked) }), label);
    const kind = sc.death !== undefined ? 'death' : sc.end !== undefined ? 'end' : 'none';
    // [수정 2026-11-26] 갈림 장면(route): 글·선택지가 없다. 편집기에서는 보기만 하고, 고칠 때는 장 파일을 직접(늘리는방법.txt 30번)
    if (sc.route) {
      f.replaceChildren(h('div', { id: 'warn' }),
        h('div', { class: 'row' }, h('label', {}, '제목'), h('input', { class: 'grow', value: sc.title || '', oninput: (e) => { sc.title = e.target.value; touch(); } })),
        h('p', { class: 'hint' }, `장면 이름: ${cur} · 오는 길: `, from.length ? from.map(k => [btn(D.scenes[k].title, () => go(k)), ' ']).flat() : '없음'),
        h('h2', {}, '갈림 — 위에서부터 조건이 맞는 첫 길로 곧장 간다 (글 없음)'),
        ...sc.route.map((r, i) => h('div', { class: 'row' }, `${i + 1}. ${r.if ? words(r.if, COND) : '그 밖에'} → `, r.deck ? `카드 묶음 ${r.deck}에서 한 장(다 쓰면 다음 줄)` : btn(r.go === '@pause' ? '이야기를 멈추고 길로' : ((D.scenes[r.go] || {}).title || r.go), () => D.scenes[r.go] && go(r.go)))),
        // [수정 2026-11-27] 갈림 장면도 원문으로 고친다(조건 if, 갈 곳 go, 카드 묶음 deck)
        RAW.box(h, { draftId:'route:'+curKey(), title: '갈림 장면 원문', hint: "route: [{ if: { 조건 }, go: '장면' }, { deck: '묶음' }, { go: '그 밖에' }] — 위에서부터 맞는 첫 줄로 간다. 카드 묶음은 [장 설정 원문]의 decks.", get: () => sc, set: (v) => { RAW.replace(sc, v); touch(true); } }));
      drawWarn(); return;
    }
    f.replaceChildren(...[ // [수정 2026-11-27] 닫힌 원문 칸(null)이 'null' 글자로 찍히지 않게 거른다
      ...(tab === 'enc' ? encForm() : []),
      h('div', { id: 'warn' }),
      h('div', { class: 'row' }, h('label', {}, '제목'), h('input', { class: 'grow', value: sc.title || '', oninput: (e) => { sc.title = e.target.value; touch(); } })),
      h('div', { class: 'row' }, h('label', {}, '장면 이름'), h('input', { class: 'grow', value: cur, onchange: (e) => { rename(cur, e.target.value.trim()); touch(true); } }), btn('흐름에서 보기', () => { flowAt = cur; flowDoc = tab === 'enc' ? encId : ''; setTab('flow'); draw(); }), rawBtn('s:' + curKey(), '장면 원문'), btn('장면 지우기', () => { if (confirm(`'${sc.title}' 장면을 지울까요?` + (from.length ? `\n이곳으로 오는 장면: ${from.join(', ')}` : ''))) { delete D.scenes[cur]; cur = from[0] || D.start; touch(true); } }, 'mini del')),
      rawBox('s:' + curKey(), { title: '장면 원문', hint: '장면 전체(글·선택지·효과·새 칸)를 글로 고칩니다.', get: () => sc, set: (v) => RAW.replace(sc, v) }),
      tab === 'scenes' ? h('div', { class: 'row' }, h('label', {}, '폴더'), h('input', { class: 'grow', list: 'dl-folders', value: sc.folder || '', placeholder: '예: 마을/여관 — 왼쪽 목록을 묶는다(게임에는 안 보임)', onchange: (e) => { const v = e.target.value.trim().replace(/\s*\/\s*/g, '/'); if (v) sc.folder = v; else delete sc.folder; touch(true); } })) : null,
      h('div', { class: 'row modes' }, ...[['write', '글쓰기'], ['form', '칸으로 고치기'], ['script', '원고(글자로)']].map(([m, label]) => h('button', { type: 'button', class: 'mini toggle' + (editMode === m ? ' on' : ''), onclick: () => { editMode = m; store.set('mode', m); draw(); } }, label))),
      h('p', { class: 'hint' }, '오는 길: ', from.length ? from.map(k => [btn(D.scenes[k].title, () => go(k)), ' ']).flat() : cur === D.start ? (tab === 'enc' ? '인카운트의 시작' : '이야기의 시작') : '없음'),
      ...(editMode === 'script' ? scriptBox(sc) : editMode === 'write' ? writeBox(sc, kind) : [h('h2', {}, '본문'),
      ...sc.text.map((_, i) => blockCard(sc, i)),
      h('div', { class: 'row' }, btn('＋ 글', () => { sc.text.push(''); touch(true); lastArea(); }, ''), btn('＋ 삽화', () => { sc.text.push({ art: keys(R.ART)[0] }); touch(true); }, '')),
      h('h2', {}, '이 장면의 끝맺음'),
      h('div', { class: 'row' }, h('select', { onchange: (e) => { delete sc.death; delete sc.end; if (e.target.value === 'death') sc.death = ''; if (e.target.value === 'end') sc.end = ''; touch(true); } }, [['none', '선택지로 이어진다'], ['death', '여기서 죽는다'], ['end', '장이 끝난다']].map(x => h('option', { value: x[0], selected: x[0] === kind }, x[1]))),
        kind === 'death' ? selectFrom(keys(R.DEATHS), sc.death, (v) => { sc.death = v; touch(); }, k => R.DEATHS[k].name) : kind === 'end' ? selectFrom(keys(R.ENDS), sc.end, (v) => { sc.end = v; touch(); }, k => R.ENDS[k].name) : null),
      ...(kind === 'none' ? [h('h2', {}, '선택지'), ...(sc.choices || []).map((_, i) => choiceCard(sc, i)), btn('＋ 선택지', () => { (sc.choices = sc.choices || []).push({ t: '', go: '' }); touch(true); }, '')] : [])]),
      h('h2', {}, '장면 설정'),
      rules(sc, 'on', EFF, '들어오면 생기는 효과 (체력 변화를 -1로 하면 다친 채 이어진다)'),
      h('div', { class: 'row' }, h('label', {}, '여기서 체력이 0이 되면'), h('select', { class: 'grow', onchange: (e) => { if (e.target.value) sc.hpDeath = e.target.value; else delete sc.hpDeath; touch(); } }, [['', R.DEATHS.wounds.name + ' (기본)'], ...keys(R.DEATHS).map(k => [k, R.DEATHS[k].name])].map(x => h('option', { value: x[0], selected: (sc.hpDeath || '') === x[0] }, x[1])))),
      check('죽으면 여기서 다시 시작할 수 있다', !!sc.checkpoint, (v) => { if (v) sc.checkpoint = true; else delete sc.checkpoint; touch(); }),
      h('div', { class: 'sub' }, h('b', {}, '정해진 때가 지나면 다른 장면으로'), ...(sc.timed || []).map((x, i) => h('div', {}, h('div', { class: 'row' }, h('input', { type: 'number', min: 1, value: x.day || 1, oninput: (e) => { const n = Number(e.target.value) || 1; if (n > 1) x.day = n; else delete x.day; touch(); } }), '일째', h('input', { type: 'time', value: x.after, oninput: (e) => { x.after = e.target.value; touch(); } }), '부터', btn('✕', () => { sc.timed.splice(i, 1); if (!sc.timed.length) delete sc.timed; touch(true); }, 'mini del')), sceneInput(x, 'go', '갈 장면'))),
        h('div', { class: 'row' }, btn('＋ 더하기', () => { (sc.timed = sc.timed || []).push({ after: '18:00', go: '' }); touch(true); })))
    ].filter(x => x !== null && x !== undefined && x !== false));
    drawWarn();
    if (focusPara) { const [i, at] = focusPara; focusPara = null; const ta = document.querySelector(`#form textarea.wpara[data-para="${i}"]`); if (ta) { ta.focus(); ta.setSelectionRange(at, at); } }
  }
  // [추가 2026-11-27] 장 설정 원문: 장면을 뺀 모든 것(제목, 시작, 카드 묶음 decks, 가명 aliases, 결말·지식·아이템 …)
  function drawChapterRaw() {
    $('form').replaceChildren(h('h2', {}, '장 설정 원문'), RAW.box(h, { title: chFile || 'A1.js', hint: '장면(scenes)을 뺀 장 전체입니다. 표로 고치는 것(결말·지식·아이템·상인·그림)도 여기 함께 있습니다.',
      get: () => { const o = Object.assign({}, C); delete o.scenes; return o; }, set: (v) => { delete v.scenes; RAW.replace(C, v, ['scenes']); for (const k in R.CHAPTER_PARTS) C[k] = C[k] || {}; touch(true); }, done: () => { rawOpen.delete('chapter'); draw(); } }));
  }
  // [추가 2026-11-27] 이야기 팩(data/storypacks.js)
  const DIFF = { early: '초반', mid: '중반', late: '후반' };
  function drawPacks() {
    const f = $('form');
    if (!P) { f.replaceChildren(h('p', { class: 'hint' }, 'data/storypacks.js 를 읽지 못했습니다.')); return; }
    const chapters = chapterFiles.length || 1;
    const card = (p, i) => {
      const key = 'p:' + i, row = (label, el) => h('div', { class: 'row' }, h('label', {}, label), el);
      const inp = (k, ph) => h('input', { class: 'grow', value: p[k] ?? '', placeholder: ph || '', oninput: (e) => { if (e.target.value === '') delete p[k]; else p[k] = e.target.value; touch(); } });
      const box = h('div', { class: 'card', 'data-id': p.id }, h('div', { class: 'cardtop' }, h('h3', {}, p.name || p.id, h('small', { class: 'hint' }, ' ' + p.id)), h('span', { class: 'push' }),
        rawBtn(key, '원문'), btn('↑', () => { if (i) { [P[i - 1], P[i]] = [P[i], P[i - 1]]; touch(true); } }), btn('✕', () => { if (confirm(`'${p.name}' 팩을 지울까요?`)) { P.splice(i, 1); touch(true); } }, 'mini del')));
      const raw = rawBox(key, { title: '팩 원문', hint: 'series, opening, gate, chance, unlock, after, follows, encounters, exclude … 모든 칸(스토리팩_구조.md).', get: () => p, set: (v) => RAW.replace(p, v) });
      if (raw) { box.append(raw); return box; }
      box.append(row('이름', inp('name')), row('설명', inp('desc')),
        row('난이도', h('select', { onchange: (e) => { p.difficulty = e.target.value; touch(); } }, keys(DIFF).map(k => h('option', { value: k, selected: p.difficulty === k }, DIFF[k])))),
        row('시작 장면', inp('entry')), row('시작 시각', h('input', { type: 'time', value: p.entryTimeTo || '', oninput: (e) => { if (e.target.value) p.entryTimeTo = e.target.value; else delete p.entryTimeTo; touch(); } })),
        row('장 파일 순서', h('input', { type: 'number', min: 0, max: Math.max(0, chapters - 1), value: p.chapter ?? 0, oninput: (e) => { p.chapter = Number(e.target.value) || 0; touch(); } }), h('span', { class: 'hint' }, '0 = A1.js')),
        row('연작 이름표', inp('series', '예: blackCastle')),
        row('카드 제목', inp('seriesName', '연작 첫 장에 지정')),
        row('카드 표지', inp('cover', '그림 이름표 (예: village)')),
        row('카드 소개', inp('seriesDesc', '새 모험에 보이는 소개글')),
        row('시작 추첨 확률(%)', h('input', { type: 'number', min: 0, max: 100, step: 'any', value: (p.opening || 0) * 100, oninput: e => { p.opening = R.clamp(Number(e.target.value), 0, 100) / 100; touch(); } })),
        row('같이 켰을 때 먼저 끝낼 팩', inp('after', '팩 이름표')),
        h('p', { class: 'hint' }, '시작 추첨에도 난이도 문턱이 적용됩니다. 결말별 연결은 원문의 follows에서 지정합니다. 같은 연작의 연결이 우선합니다.'),
        row('먼저 끝낼 팩(잠금)', inp('unlock', '팩 이름표')), h('p', { class: 'hint' }, `팩 안에서만 나오는 인카운트 ${(p.encounters || []).length}개 · 나머지 칸은 [원문]`));
      return box;
    };
    const add = () => { const id = (prompt('팩 이름표 (영어로 시작, 저장에 들어가니 나중에 바꾸지 않는다)', 'newPack') || '').trim(); if (!id) return; if (!/^[A-Za-z]\w*$/.test(id) || P.some(p => p.id === id)) return alert('쓸 수 없거나 이미 있는 이름표입니다.');
      P.push({ id, name: id, desc: '', difficulty: 'mid', entry: '', chapter: chapterFiles.indexOf(chFile), returnTo: 'after', encounters: [], exclude: [] }); touch(true); };
    f.replaceChildren(h('h2', {}, '이야기 팩'), h('p', { class: 'hint' }, '새 모험에서 고르는 이야기들(data/storypacks.js). 위에 있을수록 먼저 보인다. 장면은 [장면] 탭에서 그 장 파일을 골라 쓴다.'), btn('＋ 이야기 팩', add, ''), h('p', {}), ...P.map(card));
  }

  // ── 인카운트 ──
  const typeChips = (o, k) => ['place', 'kind'].map(g => h('div', { class: 'row' }, h('label', {}, g === 'place' ? '장소' : '종류'), ...keys(R.ENC_TYPES).filter(x => R.ENC_TYPES[x].group === g).map(x => {
    const on = (o[k] || []).includes(x);
    return h('button', { type: 'button', class: 'mini toggle' + (on ? ' on' : ''), 'aria-pressed': String(on), onclick: () => { o[k] = on ? o[k].filter(y => y !== x) : (o[k] || []).concat(x); touch(true); } }, R.ENC_TYPES[x].name);
  })));
  function encForm() {
    const E = D, ways = [];
    for (const id in C.scenes) (C.scenes[id].choices || []).forEach(c => { if (c.enc && R.encMatches(E, c.enc.types)) ways.push([id, c]); });
    return [h('div', { class: 'card' }, h('div', { class: 'cardtop' }, h('h3', {}, '인카운트 설정'), h('span', { class: 'push' }), rawBtn('e:' + encId, '설정 원문'), btn('인카운트 지우기', () => { if (!confirm(`'${E.name}' 인카운트를 지울까요?`)) return; delete X.encounters[encId]; encId = keys(X.encounters)[0] || null; pickDoc(); touch(true); }, 'mini del')),
      rawBox('e:' + encId, { title: '인카운트 설정 원문', hint: '장면(scenes)을 뺀 설정입니다. 장면은 왼쪽에서 하나씩 고칩니다.', get: () => { const o = Object.assign({}, E); delete o.scenes; return o; }, set: (v) => { delete v.scenes; RAW.replace(E, v, ['scenes']); } }),
      h('div', { class: 'row' }, h('label', {}, '이름'), h('input', { class: 'grow', value: E.name || '', oninput: (e) => { E.name = e.target.value; touch(); } })),
      ...typeChips(E, 'types'),
      h('div', { class: 'row' }, h('label', {}, '나올 비중'), h('input', { type: 'number', min: 0, step: 1, value: E.weight === undefined ? 1 : E.weight, oninput: (e) => { E.weight = Math.max(0, Number(e.target.value) || 0); touch(); } }), h('span', { class: 'hint' }, '클수록 같은 자리의 다른 인카운트보다 자주 나온다')),
      h('label', { class: 'row' }, h('input', { type: 'checkbox', checked: !!E.repeat, onchange: (e) => { if (e.target.checked) E.repeat = true; else delete E.repeat; touch(); } }), '한 판에 여러 번 나올 수 있다'),
      h('label', { class: 'row' }, h('input', { type: 'checkbox', checked: !!E.ambush, onchange: (e) => { if (e.target.checked) E.ambush = true; else delete E.ambush; touch(); } }), '피할 수 없는 습격 — 첫 장면은 전투 선택지만 두고, 동행의 샛길도 붙지 않는다'), // [추가 2026-11-27]
      h('div', { class: 'row' }, h('label', {}, '운'), h('select', { onchange: (e) => { if (e.target.value) E.luck = e.target.value; else delete E.luck; touch(); } }, [['', '상관없음'], ['good', '좋은 일 (축복받으면 잘 나옴)'], ['bad', '나쁜 일 (저주받으면 잘 나옴)']].map(x => h('option', { value: x[0], selected: (E.luck || '') === x[0] }, x[1])))),
      sceneInput(E, 'start', '첫 장면'), rules(E, 'if', COND, '이 조건이 모두 맞을 때만 나온다'),
      h('p', { class: 'hint' }, ways.length ? `나올 수 있는 길 ${ways.length}곳: ` : '아직 이 인카운트가 나올 길이 없습니다. 장면의 선택지에서 확률과 타입을 정하세요.', ways.slice(0, 12).map(([id, c]) => [btn(`${C.scenes[id].title} — ${c.t} (${Math.round(c.enc.p * 100)}%)`, () => go(id)), ' ']).flat()))];
  }
  function encRow(c) { // 선택지의 인카운트 설정
    const box = h('div', { class: 'sub' }, h('label', { class: 'row' }, h('input', { type: 'checkbox', checked: !!c.enc, onchange: (e) => { if (e.target.checked) c.enc = { p: 0.2, types: ['town'] }; else delete c.enc; touch(true); } }), h('b', {}, '🎲 가는 길에 랜덤 인카운트')));
    if (!c.enc) return box;
    const pool = keys(X.encounters).filter(id => R.encMatches(X.encounters[id], c.enc.types));
    box.append(h('div', { class: 'row' }, h('label', {}, '확률(%)'), h('input', { type: 'number', min: 0, max: 100, value: Math.round(c.enc.p * 100), oninput: (e) => { c.enc.p = R.clamp(Number(e.target.value) || 0, 0, 100) / 100; touch(); } }), h('input', { type: 'range', min: 0, max: 100, value: Math.round(c.enc.p * 100), oninput: (e) => { c.enc.p = Number(e.target.value) / 100; touch(); }, onchange: () => touch(true) })),
      ...typeChips(c.enc, 'types'), h('p', { class: 'hint' }, `나올 수 있는 인카운트 ${pool.length}개: `, pool.map(id => [btn(X.encounters[id].name, () => goEnc(id)), ' ']).flat()));
    return box;
  }
  function lastArea() { const a = [...document.querySelectorAll('#form textarea')].pop(); if (a) a.focus(); }
  function drawWarn() { const w = $('warn'); if (w) w.replaceChildren(...errs.filter(e => e.scene === curKey()).map(e => h('p', { class: 'warn' }, '⚠ ' + e.msg))); }
  function links(sc) { const to = []; (sc.route || []).forEach(r => { if (r.deck) to.push(...((R.DECKS[r.deck] || {}).cards || [])); else to.push(r.go); }); // [수정 2026-11-26] 갈림 장면
    (sc.timed || []).forEach(x => to.push(x.go)); (sc.choices || []).forEach(c => to.push(...R.outcomes(c))); return to; }

  // ── 목록 탭 ──
  const num = (o, k) => ({ get: () => (o()[k] ?? ''), set: (v) => { if (v === '') delete o()[k]; else o()[k] = Number(v); } });
  const TABS = {
    scenes: { t: '장면' }, enc: { t: '인카운트' }, flow: { t: '흐름' }, packs: { t: '이야기 팩' },
    knowledge: { t: '지식', help: '선택지 조건에 쓰는 앎입니다. 알게 되면 화면에 이 글이 나옵니다.', base: '지식', make: () => '', fields: (o, id) => [['글', () => o[id], (v) => { o[id] = v; }]] },
    deaths: { t: '죽음', help: '힌트는 도감에 남아 다음 판을 돕습니다.', base: '죽음', make: () => ({ name: '', hint: '' }), fields: (o, id) => [['이름', () => o[id].name, (v) => { o[id].name = v; }], ['힌트', () => o[id].hint, (v) => { o[id].hint = v; }]] },
    ends: { t: '끝', base: '끝', make: () => ({ name: '', desc: '' }), fields: (o, id) => [['이름', () => o[id].name, (v) => { o[id].name = v; }], ['설명', () => o[id].desc, (v) => { o[id].desc = v; }]] },
    items: {
      t: '아이템', help: '비워 둔 칸은 쓰지 않습니다. 더 자세한 설정은 늘리는방법.txt 3번을 보세요.', base: '물건', make: () => ({ name: '', desc: '' }),
      fields: (o, id) => {
        const x = o[id], use = () => (x.use = x.use || {}), N = (label, box, k) => { const f = num(box, k); return [label, f.get, f.set, 'number']; };
        return [['이름', () => x.name, (v) => { x.name = v; }], ['설명', () => x.desc || '', (v) => { x.desc = v; }], ['아이콘(그림문자)', () => (R.ART[id] || {}).glyph || '', (v) => { C.art[id] = Object.assign({}, C.art[id], { glyph: v }); }],
          ['효과 설명글', () => x.effect || '', (v) => { if (v) x.effect = v; else delete x.effect; }],
          ['쓰면 체력', () => (x.use && x.use.hp) ?? '', (v) => { if (v === '') { if (x.use) delete x.use.hp; } else use().hp = Number(v); if (x.use && !keys(x.use).length) delete x.use; }, 'number'],
          ['쓰면 기력', () => (x.use && x.use.en) ?? '', (v) => { if (v === '') { if (x.use) delete x.use.en; } else use().en = Number(v); if (x.use && !keys(x.use).length) delete x.use; }, 'number'],
          ['장착 부위', () => x.equip || '', (v) => { if (v) x.equip = v; else delete x.equip; }, [['', '없음'], ['weapon', '무기'], ['armor', '방어구']]], // [수정 2026-11-27] 고르기 단추
          ['막는 피해(방어구는 1)', () => x.armor ?? '', (v) => { if (v === '') delete x.armor; else x.armor = Number(v); }, 'number'],
          ['종류(상인이 사고파는 묶음)', () => x.tag || '', (v) => { if (v) x.tag = v; else delete x.tag; }, [['', '없음'], ['weapon', '무기'], ['armor', '방어구'], ['food', '식량'], ['magic', '마법']]],
          ['쓰면 최대 체력', () => (x.use && x.use.maxHp) ?? '', (v) => { if (v === '') { if (x.use) delete x.use.maxHp; } else use().maxHp = Number(v); if (x.use && !keys(x.use).length) delete x.use; }, 'number'],
          ['쓰면 최대 기력', () => (x.use && x.use.maxEn) ?? '', (v) => { if (v === '') { if (x.use) delete x.use.maxEn; } else use().maxEn = Number(v); if (x.use && !keys(x.use).length) delete x.use; }, 'number'],
          ['값(구입가, 최대 3)', () => x.price ?? '', (v) => { if (v === '') delete x.price; else x.price = Number(v); }, 'number'],
          ['무기 피해', () => x.dmg ?? '', (v) => { if (v === '') { delete x.dmg; delete x.equip; delete x.dur; } else { x.dmg = Number(v); x.equip = 'weapon'; x.dur = x.dur || 3; } }, 'number'],
          N('내구도', () => x, 'dur'), N('최소 수리 솜씨 (1~5, 일반 장비는 비움)', () => x, 'repairMinSkill'), N('가지면 늘어나는 칸', () => x, 'slots')];
      },
      // [추가 2026-11-28] 무기가 주는 기술(여럿). 근접 기술을 고르지 않으면 속성대로 센 공격 하나가 저절로 붙는다(R.ART_BY). 마법을 고르면 마법 무기
      extra: (x) => (x.equip !== 'weapon' ? [] : [h('div', { class: 'row' }, h('label', {}, '무기의 기술'), ...keys(R.SKILLS).map(k => { const on = (x.skills || []).includes(k), K = R.SKILLS[k]; return h('button', { type: 'button', class: 'mini toggle' + (on ? ' on' : ''), 'aria-pressed': String(on), title: K.type === 'magic' ? '마법: 마력만 쓴다' : '근접: 기력과 내구도를 쓴다', onclick: () => { const v = on ? x.skills.filter(y => y !== k) : (x.skills || []).concat(k); if (v.length) x.skills = v; else delete x.skills; touch(true); } }, (K.type === 'magic' ? '✦ ' : '') + K.name); }))])
    },
    shops: {
      t: '상인', help: '파는 값은 아이템의 값(구입가)이다. 남은 수를 비우면 끝없이 판다. 돈과 형편 변화는 플레이어에게 보이지 않는다.', base: '상인', make: () => ({ name: '', kind: 'peddler', money: 2, stock: {} }),
      fields: (o, id) => { const S = o[id]; return [['이름', () => S.name, (v) => { S.name = v; }], ['첫인사', () => S.hello || '', (v) => { if (v) S.hello = v; else delete S.hello; }], ['처음 가진 돈', () => S.money, (v) => { S.money = Number(v) || 0; }, 'number'], ['수리 솜씨(1~5, 비우면 안 함)', () => S.repair ?? '', (v) => { if (v === '') delete S.repair; else S.repair = Number(v); }, 'number'], ['무작위로 들여놓는 물건 수(비우면 고정 물건만)', () => S.random ?? '', (v) => { if (v === '') delete S.random; else S.random = Math.max(0, Number(v) || 0); }, 'number']]; }, // [수정 2026-11-28]
      extra: (S) => [
        h('div', { class: 'row' }, h('label', {}, '종류'), h('select', { onchange: (e) => { S.kind = e.target.value; touch(); } }, keys(R.SHOP_KINDS).map(k => h('option', { value: k, selected: k === S.kind }, R.SHOP_KINDS[k].name)))),
        h('div', { class: 'sub' }, h('b', {}, '파는 물건'), keys(S.stock).map(k => h('div', { class: 'row' }, h('label', {}, (R.ITEMS[k] || {}).name || k), h('input', { type: 'number', min: 0, placeholder: '무한', value: S.stock[k] === null ? '' : S.stock[k], oninput: (e) => { S.stock[k] = e.target.value === '' ? null : Number(e.target.value); touch(); } }), btn('✕', () => { delete S.stock[k]; touch(true); }, 'mini del'))),
          h('div', { class: 'row' }, h('select', { onchange: (e) => { if (e.target.value) { S.stock[e.target.value] = null; touch(true); } } }, [h('option', { value: '' }, '＋ 물건 더하기'), ...keys(R.ITEMS).filter(k => R.ITEMS[k].price && !(k in S.stock)).map(k => h('option', { value: k }, R.ITEMS[k].name))]))),
        h('div', { class: 'sub' }, h('b', {}, '형편 변화 (조건과 때가 되면 한 번)'), (S.events || []).map((e, i) => h('div', { class: 'card' },
          h('div', { class: 'row' }, h('label', {}, '돈 변화'), h('input', { type: 'number', value: e.money || 0, oninput: (x) => { e.money = Number(x.target.value) || 0; touch(); } }), h('label', {}, '이때부터'), h('input', { type: 'time', value: e.after || '', oninput: (x) => { if (x.target.value) e.after = x.target.value; else delete e.after; touch(); } }), btn('✕', () => { S.events.splice(i, 1); if (!S.events.length) delete S.events; touch(true); }, 'mini del')),
          rules(e, 'if', COND, '조건'))),
          h('div', { class: 'row' }, btn('＋ 더하기', () => { (S.events = S.events || []).push({ money: 1 }); touch(true); })))]
    },
    // [수정 2026-11-27] 적도 고친다: data/encounters.js 의 enemies 에 쓴다(같은 이름표면 data/common.js 의 적을 덮어쓴다)
    enemies: {
      t: '적', doc: 'enc', help: '행동(actions)·회유(talk)는 [원문]으로 고칩니다. 기본 적(data/common.js)은 [고쳐 쓰기]로 가져와 고칩니다. 늘리는방법.txt 7번.', base: '적',
      make: () => ({ art: '', name: '', desc: '', hp: 3, en: 3, speed: 3, xp: 1, death: 'wounds', intro: '', fall: '', actions: [{ name: '할퀴기', type: 'body', dmg: 1, w: 3, say: '' }], talk: [] }),
      fields: (o, id) => { const e = o[id], N = (k) => [k === 'hp' ? '체력' : k === 'en' ? '기력' : k === 'speed' ? '속도' : '경험', () => e[k] ?? '', (v) => { e[k] = Number(v) || 0; }, 'number'];
        return [['이름', () => e.name || '', (v) => { e.name = v; }], ['모습', () => e.desc || '', (v) => { e.desc = v; }], ['등급(1~20, 게임에 안 보임)', () => e.grade ?? '', (v) => { if (v === '') delete e.grade; else e.grade = R.clamp(Math.round(Number(v)) || 1, 1, 20); }, 'number'], N('hp'), N('en'), N('speed'), N('xp'),
          ['나타날 때의 글', () => e.intro || '', (v) => { e.intro = v; }], ['쓰러질 때의 글', () => e.fall || '', (v) => { if (v) e.fall = v; else delete e.fall; }],
          ['죽음(이름표)', () => e.death || '', (v) => { e.death = v; }], ['그림(이름표)', () => e.art || '', (v) => { e.art = v; }]]; },
      // [추가 2026-11-27] 약점(여럿 고를 수 있음): 준비 동작 중에 이 속성으로 맞으면 큰 공격이 끊긴다. 몸 공격의 속성도 여기서
      extra: (e) => [
        h('div', { class: 'row' }, h('label', {}, '약점'), ...keys(R.ELEMENTS).map(x => { const on = (e.weak || []).includes(x); return h('button', { type: 'button', class: 'mini toggle' + (on ? ' on' : ''), 'aria-pressed': String(on), onclick: () => { const w = on ? e.weak.filter(y => y !== x) : (e.weak || []).concat(x); if (w.length) e.weak = w; else delete e.weak; touch(true); } }, R.ELEMENTS[x]); }), h('span', { class: 'hint' }, '준비 동작 중에 맞으면 큰 공격이 끊긴다')),
        h('div', { class: 'row' }, h('label', {}, '몸 공격 속성'), ...[['', '타격(기본)'], ...keys(R.ELEMENTS).filter(x => x !== 'blunt').map(x => [x, R.ELEMENTS[x]])].map(([x, name]) => { const on = (e.bodyElem || '') === x; return h('button', { type: 'button', class: 'mini toggle' + (on ? ' on' : ''), 'aria-pressed': String(on), onclick: () => { if (x) e.bodyElem = x; else delete e.bodyElem; touch(true); } }, name); }))]
    },
    art: {
      t: '그림', help: '그림 파일을 넣으면 art 폴더에 복사됩니다.', base: '그림', make: null,
      fields: (o, id) => [['설명', () => o[id].alt || '', (v) => { o[id].alt = v; }], ['파일', () => o[id].src || '', (v) => { if (v) o[id].src = v; else delete o[id].src; }]]
    },
    battle: { t: '⚔ 전투 시험' } // [수정 2026-11-26] 작가 요청: 체력·기력·장비·적을 정해 진짜 전투 엔진으로 시험(tools/editor/battletest.js). 데이터를 쓰지 않는다
  };
  function drawTable() {
    const T = TABS[tab], o = (T.doc === 'enc' ? (X[tab] = X[tab] || {}) : C[tab]) || {}, f = $('form'), table = R[R.CHAPTER_PARTS[tab] || R.ENC_PARTS[tab]];
    const base = T.doc === 'enc' ? Object.assign({}, BASE_E[tab]) : Object.assign({}, BASE[tab], X[tab]);
    const card = (id) => {
      const box = h('div', { class: 'card', 'data-id': id }, h('div', { class: 'cardtop' }, tab === 'art' ? h('span', { class: 'thumb' }, R.artNode(id)) : null, h('h3', {}, id), h('span', { class: 'push' }), rawBtn(`t:${tab}:${id}`, '원문'), btn('✕', () => { if (confirm(`'${id}' 을(를) 지울까요?`)) { delete o[id]; touch(true); } }, 'mini del')));
      const raw = rawBox(`t:${tab}:${id}`, { title: '원문', hint: '폼에 없는 칸까지 모두 고칩니다.', want: typeof o[id] === 'string' ? 'string' : 'object', get: () => o[id], set: (v) => { if (typeof o[id] === 'object' && typeof v === 'object') RAW.replace(o[id], v); else o[id] = v; } });
      if (raw) { box.append(raw); return box; }
      T.fields(o, id).forEach(([label, get, set, type]) => box.append(h('div', { class: 'row' }, h('label', {}, label), Array.isArray(type)
        // [추가 2026-11-27] 고르기 단추: [[값, 이름], …]. 지금 값이 목록에 없으면 그 값도 단추로 보인다
        ? [...type, ...(get() && !type.some(x => x[0] === get()) ? [[get(), get()]] : [])].map(([v, name]) => h('button', { type: 'button', class: 'mini toggle' + (get() === v ? ' on' : ''), 'aria-pressed': String(get() === v), onclick: () => { set(v); touch(true); } }, name))
        : h('input', { class: type ? '' : 'grow', type: type || 'text', value: get(), oninput: (e) => { set(e.target.value); touch(); } }))));
      if (T.extra) box.append(...T.extra(o[id]));
      if (tab === 'art' || tab === 'items') box.append(h('div', { class: 'row' }, btn('그림 파일 넣기', () => upload((nid) => { if (nid !== id) { C.art[id] = Object.assign({}, C.art[id], { src: C.art[nid].src }); delete C.art[nid]; } touch(true); }))));
      return box;
    };
    const add = () => {
      if (!T.make) return upload(() => touch(true));
      const id = (prompt('이름표를 정하세요 (글자로 시작, 빈칸 없이)', freeId(table, T.base)) || '').trim();
      if (!id) return;
      if (!okId(id) || table[id]) return alert('쓸 수 없거나 이미 있는 이름표입니다.');
      o[id] = T.make();
      if (tab === 'items' && !R.ART[id]) C.art[id] = { glyph: '📦' };
      if (tab === 'enemies') { o[id].art = id; o[id].name = id; if (!R.ART[id]) X.art[id] = { glyph: '👾', alt: id }; }
      touch(true);
    };
    const basics = tab === 'ends' || tab === 'shops' ? [] : keys(base).filter(k => !o[k]);
    // 공용 데이터: 여기서 보고, 원하면 이 장에서 고쳐 쓴다
    const facts = (x) => (typeof x === 'string' ? x : [x.desc, x.hint, x.effect, x.alt, x.hp !== undefined && `체력 ${x.hp} · 기력 ${x.en} · 속도 ${x.speed}`, x.price && `값 ${x.price}`, x.dmg && `피해 ${x.dmg}`, x.dur && `내구도 ${x.dur}`].filter(Boolean).join(' · '));
    const all = Object.assign({}, ...Object.values(chapters).map(c=>c.scenes)); for (const e in X.encounters) for (const k in X.encounters[e].scenes) all[R.encKey(e, k)] = X.encounters[e].scenes[k];
    const used = (id) => keys(all).filter(k => FLOWUSE(all[k], tab, id));
    const usedRow = (id) => { const u = used(id); return u.length ? h('div', { class: 'row' }, h('span', { class: 'hint' }, '나오는 장면'), u.map(k => btn((R.encOf(k) ? '🎲 ' : '') + all[k].title, () => go(k)))) : null; };
    const baseCard = (id) => h('div', { class: 'card', 'data-id': id }, h('div', { class: 'cardtop' }, h('span', { class: 'thumb small' }, tab === 'items' || tab === 'art' || tab === 'enemies' ? R.artNode(tab === 'enemies' ? base[id].art : base[id].art || id) : ''), h('h3', {}, nameOf(base[id]) || id, h('small', { class: 'hint' }, ' ' + id)), h('span', { class: 'push' }),
      T.ro ? null : btn(T.doc === 'enc' ? '인카운트 파일로 가져와 고쳐 쓰기' : '이 장에서 고치기', () => { o[id] = R.copy(base[id]); touch(true); entry(tab, id); })), h('p', { class: 'hint' }, facts(base[id])), usedRow(id));
    f.replaceChildren(h('h2', {}, T.t), T.help ? h('p', { class: 'hint' }, T.help) : '', T.ro ? '' : btn('＋ ' + T.t, add, ''), h('p', {}), ...keys(o).map(id => { const c = card(id), u = usedRow(id); if (u) c.append(u); return c; }),
      ...(basics.length ? [h('h2', {}, T.ro ? '' : '기본으로 있는 것'), ...basics.map(baseCard)] : []));
  }
  // 장면이 그 항목을 쓰는가
  function FLOWUSE(sc, tb, id) {
    const kind = { items: 'item', knowledge: 'know', deaths: 'death', ends: 'end', shops: 'shop', enemies: 'enemy', art: 'art' }[tb];
    const look = (o) => { if (!o || typeof o !== 'object') return false; return keys(o).some(k => { const v = o[k];
      if (kind === 'item' && k === 'item' && v && id in v) return true;
      if (kind === 'item' && k === 'weapon' && (v === id || (v && v.id === id))) return true;
      if (kind === 'know' && (k === 'know' || k === 'not') && [].concat(v).includes(id)) return true;
      if (kind === 'death' && (k === 'death' || k === 'hpDeath') && v === id) return true;
      if (kind === 'shop' && k === 'shop' && (v === id || (v && typeof v === 'object' && id in v))) return true;
      if ((kind === 'end' || kind === 'enemy' || kind === 'art') && k === kind && v === id) return true;
      return look(v); }); };
    return look(sc);
  }

  // ── 옆 칸 ──
  // [추가 2026-11-27] 거르기: 전체 / 고칠 곳 / 최근 고친 것 / 아직 비어 있는 것
  function pass(id, sceneKey, o) {
    if (filter === 'all') return true;
    const key = tab === 'enc' ? null : sceneKey;
    if (filter === 'bad') return tab === 'enc' ? errs.some(e => R.encOf(e.scene) === id) : errs.some(e => e.scene === key);
    if (filter === 'recent') return tab === 'enc' ? recent.some(k => R.encOf(k) === id) : recent.includes(key);
    if (filter === 'empty') {
      const written = (b) => (typeof b === 'string' ? b.trim() !== '' : !!(b && (b.art || (b.t || '').trim())));
      const empty = (sc) => !sc.route && !(sc.text || []).some(written);
      return tab === 'enc' ? keys(o.scenes).some(k => empty(o.scenes[k])) : empty(o);
    }
    return true;
  }
  function filterRow() {
    return h('div', { class: 'row' }, h('select', { class: 'grow', onchange: (e) => { filter = e.target.value; drawSide(); } }, [['all', '전체'], ['bad', '⚠ 고칠 곳 있는 것'], ['recent', '최근에 고친 것'], ['empty', '아직 글이 빈 것']].map(x => h('option', { value: x[0], selected: filter === x[0] }, x[1]))));
  }
  // ids 를 폴더('마을/여관')로 묶어 접고 펴는 나무로. 항목을 끌어 폴더 머리에 놓으면 옮긴다(setF).
  function folderTree(ids, folderOf, item, ns, setF) {
    const root = { kids: {}, items: [] };
    for (const id of ids) { let n = root; for (const part of folderOf(id).split('/').filter(Boolean)) n = n.kids[part] = n.kids[part] || { kids: {}, items: [] }; n.items.push(id); }
    const count = (n) => n.items.length + keys(n.kids).reduce((a, k) => a + count(n.kids[k]), 0);
    const open = (path) => find || filter !== 'all' || !folded.has(ns + ':' + path);
    const drop = (path) => ({ ondragover: (e) => { e.preventDefault(); e.currentTarget.classList.add('over'); }, ondragleave: (e) => e.currentTarget.classList.remove('over'),
      ondrop: (e) => { e.preventDefault(); const id = e.dataTransfer.getData('text/scene'); if (id) setF(id, path); } });
    const draw1 = (n, path, depth) => [
      ...keys(n.kids).sort((a, b) => a.localeCompare(b, 'ko')).map(k => {
        const p = path ? path + '/' + k : k, on = open(p);
        return h('div', { class: 'folder' }, h('button', Object.assign({ type: 'button', class: 'fhead', title: '눌러서 접고 펴기 · 두 번 눌러 이름 바꾸기 · 장면을 끌어 놓으면 이 폴더로',
          onclick: () => { const k2 = ns + ':' + p; if (folded.has(k2)) folded.delete(k2); else folded.add(k2); store.set('folded', [...folded]); drawSide(); },
          ondblclick: () => { if (p.startsWith('장소: ')) return; const to = (prompt('폴더 이름 바꾸기 (/ 로 나누면 안쪽 폴더)', p) || '').trim().replace(/\s*\/\s*/g, '/'); if (!to || to === p) return; ids.filter(id => folderOf(id) === p || folderOf(id).startsWith(p + '/')).forEach(id => setF(id, to + folderOf(id).slice(p.length))); } }, drop(p)),
          (on ? '▾ ' : '▸ ') + k, h('small', {}, count(n.kids[k]))), on ? h('div', { class: 'nest' }, draw1(n.kids[k], p, depth + 1)) : null);
      }),
      ...n.items.map(item)];
    const loose = root.items.length && keys(root.kids).length ? [h('div', Object.assign({ class: 'fhead loose' }, drop('')), '분류 안 됨', h('small', {}, root.items.length))] : [];
    return [...draw1({ kids: root.kids, items: [] }, '', 0), ...loose, ...root.items.map(item)];
  }
  function drawSide() {
    const side = $('side'), keep = document.activeElement && document.activeElement.id === 'find', top = side.scrollTop;
    if (tab === 'enc') {
      const inp = h('input', { id: 'find', placeholder: '인카운트 찾기', value: find, oninput: (e) => { find = e.target.value; drawSide(); } }); inp.style.width = '100%';
      const make = () => { const id = (prompt('인카운트 이름표 (글자로 시작, 빈칸 없이)', freeId(X.encounters, '만남')) || '').trim(); if (!id) return; if (!okId(id) || X.encounters[id]) return alert('쓸 수 없거나 이미 있는 이름표입니다.'); X.encounters[id] = { name: id, types: ['town', 'person'], weight: 1, start: 'start', scenes: { start: { title: id, text: [''], choices: [{ t: '가던 길을 간다', go: '@back' }] } } }; touch(true); goEnc(id); };
      const encHit = (id) => (!find || (id + JSON.stringify(X.encounters[id])).includes(find)) && pass(id, null, X.encounters[id]);
      const place = (id) => { const E = X.encounters[id]; if (E.folder) return E.folder; const t = (E.types || []).find(x => R.ENC_TYPES[x] && R.ENC_TYPES[x].group === 'place'); return t ? '장소: ' + R.ENC_TYPES[t].name : ''; };
      side.replaceChildren(inp, filterRow(), h('div', { class: 'row' }, btn('＋ 새 인카운트', make, '')), ...folderTree(keys(X.encounters).filter(encHit), place, (id) => {
        const E = X.encounters[id], bad = errs.some(e => R.encOf(e.scene) === id);
        return h('div', {}, h('button', { class: 'item' + (id === encId ? ' on' : ''), draggable: 'true', ondragstart: (e) => e.dataTransfer.setData('text/scene', id), onclick: () => goEnc(id) }, E.name, h('small', {}, (E.types || []).map(x => (R.ENC_TYPES[x] || { name: x }).name).join('·')), bad ? h('span', { class: 'err' }, ' ⚠') : ''),
          id === encId ? h('div', { class: 'nest' }, keys(E.scenes).map(k => h('button', { class: 'item' + (k === cur ? ' sel' : ''), onclick: () => go(k) }, E.scenes[k].title || k, h('small', {}, k))), h('div', { class: 'row' }, btn('＋ 장면', () => { const k = freeId(E.scenes, '장면'); E.scenes[k] = blank(k); touch(true); go(k); }))) : null);
      }, 'e', (id, f) => { const E = X.encounters[id]; if (f && !f.startsWith('장소: ')) E.folder = f; else delete E.folder; touch(true); }));
      side.scrollTop = top;
      if (keep) { $('find').focus(); $('find').setSelectionRange(find.length, find.length); }
      return;
    }
    if (tab !== 'scenes') {
      side.replaceChildren(h('p', { class: 'hint' }, '확인할 곳'), ...(errs.length ? errs.map(e => h('button', { class: 'item', onclick: () => e.scene && go(e.scene) }, (e.scene ? e.scene + ': ' : '') + e.msg)) : [h('p', { class: 'hint' }, '문제 없음')]));
      return;
    }
    const inp = h('input', { id: 'find', placeholder: '장면·글 찾기', value: find, oninput: (e) => { find = e.target.value; drawSide(); } });
    inp.style.width = '100%';
    const hit = (id) => (!find || (id + JSON.stringify(D.scenes[id])).includes(find)) && pass(id, id, D.scenes[id]);
    const item = (id) => h('button', { class: 'item' + (id === cur ? ' on' : ''), draggable: 'true', ondragstart: (e) => e.dataTransfer.setData('text/scene', id), onclick: () => go(id) }, D.scenes[id].title || id, h('small', {}, id), errs.some(e => e.scene === id) ? h('span', { class: 'err' }, ' ⚠') : '');
    side.replaceChildren(inp, filterRow(), h('div', { class: 'row' }, btn('＋ 새 장면', () => { const id = freeId(D === C ? R.SCENES : D.scenes, '새장면'); D.scenes[id] = blank(id); const f = D.scenes[cur] && D.scenes[cur].folder; if (f) D.scenes[id].folder = f; go(id); touch(true); }, '')),
      ...folderTree(keys(D.scenes).filter(hit), (id) => D.scenes[id].folder || '', item, 's', (id, f) => { if (f) D.scenes[id].folder = f; else delete D.scenes[id].folder; touch(true); }),
      h('div', { class: 'row' }, rawBtn('chapter', '장 설정 원문 (카드 묶음·가명 …)')),
      h('div', { class: 'sub' }, h('b', {}, '이야기의 시작'), sceneInput(C, 'start', '장면'), h('div', { class: 'row' }, h('label', {}, '시각'), h('input', { type: 'time', value: C.startTime, oninput: (e) => { C.startTime = e.target.value; touch(); } }))));
    side.scrollTop = top;
    if (keep) { $('find').focus(); $('find').setSelectionRange(find.length, find.length); }
  }
  const words = (o, S) => flat(o, S).map(r => (S[r.k] ? S[r.k].t : r.k) + (r.id ? ' ' + r.id : '') + (r.n !== undefined ? ' ' + r.n : r.v !== undefined && r.v !== true ? ' ' + r.v : '')).join(', ');
  function drawPeek() {
    const p = $('peek'), sc = (tab === 'scenes' || tab === 'enc') && D.scenes[cur];
    if (!sc) { p.replaceChildren(h('p', { class: 'sys' }, '장면을 고르면 미리 볼 수 있습니다.')); return; }
    p.replaceChildren(h('h2', {}, sc.title || ''), ...(sc.text || []).map(b => { // [수정 2026-11-26] 갈림 장면은 글이 없다
      let n; try { n = R.blockNode(b); } catch { n = h('p', { class: 'sys' }, '(볼 수 없는 블록)'); }
      return typeof b === 'object' && b.if ? h('div', { class: 'when', 'data-when': words(b.if, COND) }, n) : n;
    }), ...(sc.choices || []).map(c => h('button', { class: 'go', onclick: () => D.scenes[c.go] && go(c.go) }, c.t || '(빈 선택지)', h('div', { class: 'sys' }, [c.show && '보이는 조건: ' + words(c.show, COND), c.need && '잠금: ' + words(c.need, COND), c.do && words(c.do, EFF)].filter(Boolean).join(' / ')))));
  }
  function drawLists() {
    const flags = new Set(editorFlags(project()).keys()), trust = new Set();
    (function walk(o) { if (!o || typeof o !== 'object') return; for (const k in o) { if (k === 'flag') [].concat(o[k]).forEach(x => flags.add(x)); else if (k === 'trust') keys(o[k]).forEach(x => trust.add(x)); else walk(o[k]); } })([chapters, X.encounters]);
    const dl = (id, list) => { const d = h('datalist', {}); d.id = id; d.append(...list.map(x => h('option', { value: x[0] }, x[1]))); return d; };
    $('lists').replaceChildren(dl('dl-scenes', [...(tab === 'enc' ? [['@back', '원래 가려던 곳으로']] : []), ...keys(D.scenes).map(k => [k, D.scenes[k].title])]), dl('dl-flags', [...flags].map(x => [x, ''])), dl('dl-not', [...[...flags].map(x => [x, '']), ...keys(R.KNOWLEDGE).map(k => [k, R.KNOWLEDGE[k]])]), dl('dl-trust', [...trust].map(x => [x, ''])), dl('dl-folders', [...new Set(keys(C.scenes).map(k => C.scenes[k].folder).filter(Boolean))].map(x => [x, ''])));
  }
  const goEncTab = () => { setTab('enc'); draw(); };
  function draw() {
    const y = $('form').scrollTop;
    $('tabs').replaceChildren(...keys(TABS).map(k => h('button', { 'aria-pressed': String(tab === k), onclick: () => { if (k === tab) return; setTab(k); draw(); $('form').scrollTop = 0; } }, TABS[k].t)));
    $('play').hidden = tab !== 'scenes' && tab !== 'enc';
    document.body.classList.toggle('flowing', tab === 'flow');
    if (tab === 'battle') { BATTLETEST.draw($('form'), { h, btn }); drawSide(); drawPeek(); drawTree(); showState(); return; } // [수정 2026-11-26] '전투 시험' 탭: 데이터를 고치지 않는다(dirty 안 됨)

    if (tab === 'scenes' && rawOpen.has('chapter')) drawChapterRaw();
    else if (tab === 'packs') drawPacks();
    else if (tab === 'scenes' || tab === 'enc') drawScene();
    else if (tab === 'flow') {
      if (!X.encounters[flowDoc]) flowDoc = '';
      const doc = flowDoc ? X.encounters[flowDoc] : C, open1 = (id) => (flowDoc ? goEnc(flowDoc, id) : go(id));
      const which = h('select', { onchange: (e) => { flowDoc = e.target.value; FLOW.reset(); draw(); } }, [h('option', { value: '' }, '이야기 전체'), ...keys(X.encounters).map(k => h('option', { value: k, selected: k === flowDoc }, '🎲 ' + X.encounters[k].name))]);
      FLOW.render($('form'), doc, { h, encId:flowDoc, go: open1, entry, enc: goEncTab, which, errs: () => errs.map(e => (flowDoc && e.scene ? { scene: e.scene.startsWith(`enc:${flowDoc}/`) ? e.scene.slice(5 + flowDoc.length) : null, msg: e.msg } : e)), make: (id) => { if (!okId(id)) return alert('장면 이름은 글자로 시작하고 빈칸이 없어야 합니다.'); doc.scenes[id] = { title: id, text: [''], choices: flowDoc ? [{ t: '가던 길을 간다', go: '@back' }] : [] }; touch(); sync(); open1(id); } }, flowAt);
    }
    else drawTable();
    flowAt = null;
    drawSide(); drawPeek(); drawTree(); drawLists(); showState();
    $('form').scrollTop = y;
  }

  $('save').onclick = () => save();
  addEventListener('keydown', (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); save(); } });
  // [추가 2026-11-27] 되돌리기: 글 칸 안에서는 그 칸의 되돌리기를 쓰고, 밖에서는 편집 전체를
  $('undo').onclick = () => travelTo(-1); $('redo').onclick = () => travelTo(1);
  addEventListener('keydown', (e) => { if (!(e.ctrlKey || e.metaKey) || /^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName)) return; const k = e.key.toLowerCase(); if (k === 'z' && !e.shiftKey) { e.preventDefault(); travelTo(-1); } else if (k === 'y' || (k === 'z' && e.shiftKey)) { e.preventDefault(); travelTo(1); } });
  addEventListener('beforeunload', (e) => { if (pending()) { backup(); e.preventDefault(); e.returnValue = true; } });
  addEventListener('pagehide', backup);
  document.addEventListener('visibilitychange', () => { if (document.hidden) backup(); });
  globalThis.EDITOR = { get chapter() { return C; }, get errs() { return errs; }, get encounters() { return X; }, go, goEnc, entry };
  open().catch(e => showState('이야기를 열지 못했습니다: ' + e.message, true));
})();
