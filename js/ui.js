// 화면 배치와 저장. 게임 규칙은 여기서 계산하지 않는다.
(function (R) {
  const $ = (id) => document.getElementById(id), esc = R.esc, el = R.el;
  const SAVE = 'textrpg.save', META = 'textrpg.meta', CONF = 'textrpg.conf';
  const OLD_WANDER = 'textrpg.wander'; // [수정 2026-11-26] 예전 떠돌이 저장. 옮기지 않고 지운다(작가: 예전 저장은 초기화해도 됨)
  const read = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* 저장 불가 환경 */ } };
  const meta = Object.assign({ deaths: {}, ends: {}, met: {}, foes: {} }, read(META));
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const conf = Object.assign({ speed: calm ? 'off' : 'normal', fx: !calm, sound: true, vol: 'mid', tick: true }, read(CONF));
  R.setFx(conf.fx);
  // [수정 2026-11-27] 효과음 켜기·크기(js/sound.js)
  const VOLS = { low: ['작게', 0.3], mid: ['보통', 0.6], high: ['크게', 1] };
  const setSound = () => { R.soundOn = conf.sound; R.tickOn = conf.tick; R.soundVol = (VOLS[conf.vol] || VOLS.mid)[1]; };
  setSound();
  const sfx = (node) => { if (node && node._sfx && !node._played) { node._played = true; R.play(node._sfx); } }; // 글이 나타날 때 한 번
  let s = null, bagOpen = false, testing = false;
  let seen = 0;                 // 이미 보여 준 이야기 기록 번호
  let rang = 0; // [수정 2026-11-27] 승패 소리를 낸 전투 번호(한 번만)
  let shownStat = null; // [추가 2026-11-28] 상태 줄에 마지막으로 보인 체력·기력·돈·경험·시간대(달라지면 움직인다)
  let bookNew = false; // [추가 2026-11-28] 도감에 새 항목이 생기면 도감 단추에 점(열면 사라짐)
  let lastUids = null; const freshUids = new Set(); // [추가 2026-11-28] 새로 들어온 물건(소지품을 열면 한 번 반짝)
  let choiceSig = ''; // [추가 2026-11-28] 선택지가 바뀌었을 때만 하나씩 올라오게
  const choicePage = { key: '', n: 0 }; // [추가 2026-11-28] 선택지를 나누어 볼 때 지금 쪽(장면이 바뀌면 처음으로)
  let seenBattle = { no: 0, n: 0 }; // 이미 보여 준 전투 글 수

  // [수정 2026-11-27] 최대치가 10을 넘으면 점 대신 숫자로
  // [수정 2026-11-28] 점 하나하나가 <i class="pip"> — 늘거나 준 점만 움직인다(R.flashPips)
  const pips = (n, max, cls) => (max > 10 ? `<span class="pips num ${cls}" role="img" aria-label="${n}/${max}">${n}<span class="off">/${max}</span></span>` : `<span class="pips ${cls}" role="img" aria-label="${n}/${max}">${'<i class="pip">●</i>'.repeat(Math.max(0, n))}${'<i class="pip off">●</i>'.repeat(Math.max(0, max - n))}</span>`);
  const button = (label, sub, fn, blocked) => {
    const b = el('button', '', esc(label) + (sub ? `<small>${esc(sub)}</small>` : ''));
    b.disabled = !!blocked; b.onclick = fn;
    return b;
  };

  const keep = () => { if (!testing) write(SAVE, s); }; // [수정 2026-11-26] 모험 저장은 하나(켠 팩·팩 상태·지금 자리가 s.adv 에)
  function commit() {
    keep();
    if (testing) return render();
    const newFoe = s.battle && !meta.foes[s.battle.id];
    if (R.noteFoe(meta.foes, s)) write(META, meta);
    if (newFoe) { R.play('codex'); bookNew = true; } // [수정 2026-11-27] 도감에 처음 오를 때
    for (const id in s.met) if (!meta.met[id]) { meta.met[id] = 1; write(META, meta); R.play('codex'); bookNew = true; }
    if (s.mode === 'dead' && !meta.deaths[s.death]) { meta.deaths[s.death] = 1; write(META, meta); bookNew = true; }
    const unlockedBefore = JSON.parse(JSON.stringify({ ends: meta.ends, cleared: meta.cleared || {} })); // [추가 2026-12-13] 이번 결말 전의 해금 상태(R.adoptUnlocked)
    if (s.mode === 'end' && !meta.ends[s.end]) { meta.ends[s.end] = 1; write(META, meta); bookNew = true; }
    // [수정 2026-11-26] 이야기 팩을 한 번 끝낸 기록(잠긴 팩을 여는 데 쓴다, R.packUnlocked). 판 저장과 따로라 처음부터·새 모험에도 남는다
    if (s.mode === 'end' && s.adv && s.adv.cur && !testing) { meta.cleared = meta.cleared || {}; if (!meta.cleared[s.adv.cur]) { meta.cleared[s.adv.cur] = 1; write(META, meta); } }
    // [추가 2026-12-13] 이 결말로 처음 열린 팩을 이번 모험에 더한다(작가 요청 T-11). 결말 화면에서 하므로 follows(곧장 이어짐)도 더한 팩을 본다
    if (s.mode === 'end' && s.adv && s.adv.cur && !testing && R.adoptUnlocked(s, unlockedBefore, meta).length) keep();
    render();
  }

  // ── 상태 줄 ── at: 글이 진행되는 동안 보여 줄 수치
  function renderStatus(at) {
    const M = s ? { hp: R.maxOf(s, 'hp'), en: R.maxOf(s, 'en'), money: R.RULES.MAX.money } : R.RULES.MAX, box = $('status');
    box.hidden = !s; if (!s) return;
    const [hp, en, , , money, xp, time] = at || [s.hp, s.en, 0, 0, s.money];
    document.body.classList.toggle('lowhp', hp > 0 && hp <= R.RULES.LOW_HP.at); // [추가 2026-11-27] 체력이 바닥이면 화면 가장자리가 붉게
    const P = R.period(time === undefined ? s : { time }); // [수정 2026-11-26] 기록의 at 에 경험·시각도 있으면 그 순간의 것으로
    box.innerHTML = `<span class="time"><span aria-hidden="true">${P.icon}</span> ${P.name}</span><span>체력 ${pips(hp, M.hp, 'hp')}</span><span>${R.energyName(s)} ${pips(en, M.en, 'en')}</span><span>돈 ${pips(money === undefined ? s.money : money, M.money, 'gold')}</span><span class="xp">경험 ${xp === undefined ? s.xp || 0 : xp}/${R.RULES.XP.max}</span><span class="menu"></span>`; // [수정 2026-11-26] 경험 표시
    box.lastChild.append(button('나', '', showMe), button('도감', '', showBook), button('설정', '', showConf));
    // [추가 2026-11-28] 늘고 준 것을 보인다: 점이 튀어나오거나 꺼지고, +1·-1 이 떠오른다. 체력이 줄면 그 줄이 흔들린다
    const now = { hp, en, gold: money === undefined ? s.money : money, xp: xp === undefined ? s.xp || 0 : xp, period: P.name };
    if (shownStat) for (const k of ['hp', 'en', 'gold']) R.flashPips(box.querySelector('.pips.' + k), shownStat[k], now[k]);
    if (shownStat && now.hp < shownStat.hp) { R.shake(box.querySelector('.pips.hp').parentNode); R.replay($('main'), 'shake'); R.replay(document.body, 'hurtflash'); } // 맞으면 화면이 흔들리고 붉게 번쩍
    if (shownStat && now.xp !== shownStat.xp) R.replay(box.querySelector('.xp'), 'up'); // 경험이 차오름
    box.querySelector('.xp').classList.toggle('ready', !!s.lvPending); // 특성을 고를 수 있으면 금빛
    if (shownStat && now.period !== shownStat.period) R.replay(box.querySelector('.time'), 'turn'); // 시간대가 바뀜
    if (bookNew) [...box.querySelectorAll('.menu button')].find(b => b.textContent === '도감').classList.add('dot');
    shownStat = now;
  }

  // ── 아래 칸: 소지품 단추 + (선택지 | 인벤토리) ──
  let fillChoices = () => {};
  function renderDock() {
    const bb = $('bagbtn'), busy = R.typing();
    const usable = s && (s.mode === 'scene' || s.mode === 'battle' || (s.mode === 'result' && !bt)); // [수정 2026-11-28] 전투 결과 창에서도 소지품 정리
    if (!usable) bagOpen = false;
    bb.hidden = !usable;
    if (usable) {
      bb.innerHTML = `<span>${bagOpen ? '닫기' : '소지품'}</span><span class="sys">${s.bag.length} / ${R.bagCap(s)}칸${s.ground.length ? ` · 바닥 ${s.ground.length}` : ''}</span>`;
      bb.setAttribute('aria-expanded', bagOpen);
      bb.disabled = busy;
      const uids = s.bag.map(x => x.uid); // [추가 2026-11-28]
      if (lastUids) { const fresh = uids.filter(u => !lastUids.includes(u)); fresh.forEach(u => freshUids.add(u)); if (fresh.length) R.replay(bb, 'bounce'); }
      lastUids = uids;
    }
    $('bag').hidden = !bagOpen; const shop = !!s && s.mode === 'shop';
    $('choices').hidden = bagOpen || shop; $('shop').hidden = !shop;
    const bar = $('choices'); bar.innerHTML = '';
    if (bagOpen) { R.renderBag($('bag'), s, { run: (fn) => { fn(); keep(); afterBag(); }, act: (id) => { bagOpen = false; R.act(s, id); commit(); }, redraw: renderDock, fresh: freshUids }); freshUids.clear(); }
    else if (shop) R.renderShop($('shop'), s, {
      done: () => { keep(); renderStatus(); renderDock(); },
      leave: (caught) => { R.closeShop(s); if (caught) { R.record(s, { pick: '손목을 붙잡혔다. 가게 밖으로 쫓겨난다', notes: [{ t: '수배중 +1', k: 'bad' }] }); keep(); R.resetShopView(); return commit(); } keep(); R.resetShopView(); renderDock(); },
      redraw: renderDock
    });
    else if (busy) bar.append(button('글 바로 보기', '', R.skipTyping));
    else {
      fillChoices(bar);
      const sig = [...bar.querySelectorAll('button')].map(b => b.textContent).join('|'); // [추가 2026-11-28]
      if (sig !== choiceSig) { choiceSig = sig; [...bar.children].forEach((c, i) => c.style.setProperty('--i', i)); R.replay(bar, 'enter'); }
    }
    hold();
  }
  // 소지품을 쓰면 수치와 기록만 새로 고치고 인벤토리는 열어 둔다.
  function afterBag() {
    if (s.mode === 'battle') return renderDock(); // 장착만 바뀐다
    if (s.mode === 'result') { renderStatus(); return renderDock(); } // [추가 2026-11-28] 결과 창: 줍기·버리기·쓰기
    if (s.mode !== 'scene') return commit();
    renderStatus(); renderLog(true); renderDock();
  }
  $('bagbtn').onclick = () => { bagOpen = !bagOpen; R.resetBagView(); renderDock(); };
  $('main').onclick = () => R.skipTyping();

  // 결과 글: 얻은 것은 녹색, 잃은 것은 빨간색
  function notesNode(notes) {
    const p = el('p', 'notes');
    p._segs = [];
    const add = (text, k) => { const g = R.plainSeg(text), box = el('span', k); box.append(...g.nodes); p.append(box); p._segs.push(g); };
    notes.forEach((n, i) => { if (i) add(' · ', ''); add(n.t, n.k); });
    p._sfx = R.sfxOf(notes);
    return p;
  }
  // ── 본문 ── 새 글은 화면 맨 위에서 시작하고, 읽은 글은 위로 밀려나 있다(위로 밀면 보인다).
  function entryNode(e) {
    if (e.pick) { const d = el('div', 'pick'); d.append(el('p', '', esc(e.pick))); if (e.notes && e.notes.length) d.append(notesNode(e.notes)); return d; }
    if (e.battle) { const d = el('div', 'bout'); e.battle.forEach(x => d.append(R.richNode(x.k, x.t))); return d; }
    const sec = el('section');
    if (e.enc && R.ENCOUNTERS[e.enc] && e.title) sec.append(el('p', 'kicker', '뜻밖의 일'));
    sec.append(el('h2', '', esc(e.title)), ...e.text.map(R.blockNode));
    if (e.notes.length) sec.append(notesNode(e.notes));
    return sec;
  }

  // 본문 끝의 빈자리. 새 글이 짧아도 맨 위까지 올라갈 수 있게 한다.
  const spacer = el('div', 'spacer');
  let anchor = null; // 새 글의 첫머리
  let moved = false; // 새 글이 나온 뒤 플레이어가 직접 밀었는지
  function fitSpacer() {
    if (!anchor || !anchor.isConnected) return;
    const main = $('main'), pad = parseFloat(getComputedStyle(main).paddingBottom);
    const rest = spacer.getBoundingClientRect().top - anchor.getBoundingClientRect().top;
    spacer.style.height = Math.max(0, main.clientHeight - pad - rest - 12) + 'px';
  }
  function toTop(node) {
    const main = $('main');
    anchor = node || null; moved = false;
    spacer.style.height = '0';
    main.append(spacer);
    if (!anchor) return;
    fitSpacer();
    main.scrollTop = anchor.getBoundingClientRect().top - main.getBoundingClientRect().top + main.scrollTop - 12;
  }
  ['wheel', 'touchmove', 'keydown', 'pointerdown'].forEach(e => $('main').addEventListener(e, () => { moved = true; }, { passive: true }));
  // 선택지가 나타나고 사라지며 본문 높이가 바뀌어도 새 글의 자리를 지킨다.
  function hold() {
    if (!anchor || !anchor.isConnected) return;
    fitSpacer();
    if (moved) return;
    const main = $('main'), box = main.getBoundingClientRect(), top = anchor.getBoundingClientRect().top - box.top - 12;
    const low = spacer.getBoundingClientRect().top - (box.bottom - parseFloat(getComputedStyle(main).paddingBottom));
    if (top > 1) main.scrollTop += top;                                   // 첫머리가 내려왔으면 다시 맨 위로
    else if (top < -8 && low > 0 && !R.typing()) main.scrollTop += low;   // 긴 글을 따라 내려온 뒤라면 끝이 가리지 않게
  }
  new ResizeObserver(hold).observe($('main'));

  // 이야기 기록을 그리고, 새로 나온 요소들을 돌려준다.
  function renderLog(instant) {
    const main = $('main'); main.innerHTML = '';
    const fresh = [];
    s.log.forEach((e) => {
      const n = entryNode(e), isNew = e.no > seen;
      main.append(n);
      if (!isNew) n.classList.add('old');
      else if (e.pick) fresh.push(...[...n.querySelectorAll('.notes')].map(p => { p._at = e.at; return p; })); // [수정 2026-11-26] 결과 줄이 나타날 때 상태 줄도 그때의 것으로
      else if (e.battle) [...n.children].forEach((p, i) => { if (i < e.shown) p.classList.add('old'); else fresh.push(p); });
      else { fresh.push(...n.children); const nt = n.querySelector(':scope > .notes'); if (nt) nt._at = e.at; }
    });
    const tail = s.mode === 'dead' ? [`죽음 — ${R.DEATHS[s.death].name}`, R.DEATHS[s.death].hint, 'hurt'] : s.mode === 'end' ? [`${(s.adv && R.STORYPACKS[s.adv.cur] || { name: '1장' }).name} 끝 — ${R.ENDS[s.end].name}`, R.ENDS[s.end].desc, ''] : null; // [수정 2026-11-26] 결말 머리에 이야기 팩 이름
    if (tail) { const sec = el('section', '', `<h2 class="${tail[2]}">${esc(tail[0])}</h2><p>${esc(tail[1])}</p>`); main.append(sec); if (s.mode === 'dead') sec.firstChild._sfx = 'gameover'; fresh.push(...sec.children);
      // [추가 2026-12-13] 이 결말로 처음 열려 이번 모험에 더해진 이야기(R.adoptUnlocked)
      const opened = s.mode === 'end' && s.adv && (s.adv.opened || []).filter(id => R.STORYPACKS[id] && id in s.adv.packs && s.adv.packs[id] === 'wait');
      if (opened && opened.length) { const p = el('p', 'sys', esc(`새 이야기가 열렸다 — ${opened.map(id => `「${R.STORYPACKS[id].name}」`).join(', ')}이(가) 이번 모험에 더해졌다`)); sec.append(p); fresh.push(p); } }
    seen = s.seq;
    if (!s.battle) {
      if (!fresh.length && main.lastElementChild) main.lastElementChild.classList.remove('old'); // 이어하기
      toTop(fresh[0] || main.lastElementChild);
    }
    return instant ? [] : fresh;
  }

  function renderScene() {
    fillChoices = s.mode === 'dead' ? (bar) => bar.append(
      button('직전 갈림길에서 다시', R.SCENES[s.checkpoint.scene].title, () => { s = R.retry(s); seen = 0; commit(); }))
      // [수정 2026-11-26] 죽음·결말 화면의 [처음으로] 뺌(작가: 첫 화면은 새 모험 말고는 의미가 없다. 도감은 위 상태 줄에서 연다). 결말에 이어 갈 팩이 없으면 [새 모험]
      : s.mode === 'end' ? (bar) => { if (s.adv && (s.adv.cur || Object.values(s.adv.packs || {}).includes('wait'))) bar.append(button(R.nextPacks(s).length ? '다음 이야기로' : R.STORYPACKS[s.adv.cur]?.overnight ? '눈을 뜬다' : '다시 길로', '이 이야기를 마치고 모험을 이어 간다', () => { if (s.adv.cur) R.leavePack(s); else { s.mode = 'scene'; s.end = null; R.enter(s, 'wander:' + R.WANDER.after); } commit(); })); else bar.append(button('새 모험', '새 특성·무기로, 이야기 팩을 다시 골라 떠난다', packChooser)); } : sceneChoices; // [수정 2026-12-13] 팩 밖에서 끝난 결말이라도 기다리는 팩(새로 더해진 팩 포함)이 있으면 [다시 길로]
    // [수정 2026-11-26] 모험: 죽음 화면에 판 요약과 '새 모험'. 길 위의 요약 줄·[처음으로]는 뺐다(작가 요청 — 새로 하려면 설정의 [모험을 처음부터])
    if (s.adv && s.mode === 'dead') {
      const base = fillChoices, line = R.runSummary(s);
      fillChoices = (bar) => {
        bar.append(el('p', 'group', esc(line))); base(bar);
        bar.append(button('새 모험', '새 특성·무기로, 이야기 팩을 다시 골라 떠난다', packChooser));
      };
    }
    const fresh = renderLog(false);
    // [수정 2026-11-26] 결과 줄(고른 선택지 아래·장면 끝)이 나타나는 그 순간 상태 줄을 맞춘다. 예전에는 다음 장면 글을 다 보여 준 뒤(또는 '글 바로 보기'를 눌러야) 바뀌었다(작가 요청 t-10)
    R.type(fresh, { speed: conf.speed, scroller: $('main'), onNode: (i) => { sfx(fresh[i]); if (fresh[i] && fresh[i]._at) renderStatus(fresh[i]._at); }, onDone: () => { renderStatus(); renderDock(); } });
    if (R.typing()) renderDock();
  }
  // [수정 2026-11-28] 레벨업 단추: 이야기 선택지 자리에서도, 전투 결과 창에서도(작가: 특성 선택은 그 전투창에서 해야 자연스럽다)
  function levelChoices(bar) {
    if (!(s.lvOffer && s.lvOffer.length)) return false;
    {
      bar.append(el('p', 'group', `더 강해질 수 있다 — 하나를 고른다${s.lvPending > 1 ? ` (남은 성장 ${s.lvPending})` : ''}`));
      s.lvOffer.forEach(id => {
        const l = R.baseLv(s, id), b = button(`${R.TRAITS[id].name} ${l ? `Lv${l} → Lv${l + 1}` : '새로 얻음 · Lv1'}`, `${R.TRAITS[id].desc} ${R.traitEffect(id, l + 1)}`, () => {
          R.pickLevel(s, id); R.record(s, { pick: `성장 — ${R.TRAITS[id].name} Lv${R.baseLv(s, id)}`, notes: [] }); commit();
        });
        b.classList.add('levelup'); bar.append(b);
      });
      return true;
    }
  }
  function sceneChoices(bar) {
    // [수정 2026-11-26] 레벨업: 고를 특성이 있으면 이야기 선택지 대신 큰 단추 셋을 먼저 보인다(휴대폰에서 누르기 쉽게)
    if (levelChoices(bar)) return;
    const all = [];
    for (const { c, i, blocked } of R.choices(s)) {
      const n = R.costNeed(c.do), cost = [];
      if (n.money) cost.push(`돈 -${n.money}`);
      if (n.en) cost.push(`${R.energyName(s)} -${n.en}`);
      for (const id in n.item || {}) cost.push(`${R.ITEMS[id].name} -${n.item[id]}`);
      if (n.food) { const fd = Object.keys(R.pickFood(s, n.food)); cost.push(`${fd.length ? fd.map(k => R.ITEMS[k].name).join(', ') : '먹을 것'} -${n.food}`); } // [수정 2026-11-26] 식량 소모는 실제로 나갈 것의 이름으로
      if (c.do && c.do.hp < 0) cost.push(`체력 ${c.do.hp}`);
      const timeHint = R.timeHint(c.do?.time, s.adv?.cur);
      if (timeHint) cost.push(timeHint);
      if (c.battle) cost.push('전투');
      if (c.shop) cost.push('거래');
      for (const id in (c.need || {}).trait || {}) if (!blocked) cost.push(R.TRAITS[id].name);
      if (c.chance && c.chance.trait && R.lv(s, c.chance.trait) && !cost.includes(R.TRAITS[c.chance.trait].name)) cost.push(R.TRAITS[c.chance.trait].name); // [수정 2026-11-26] 필요 특성과 확률 특성이 같으면 한 번만
      if (R.senses(s, c)) cost.push('어쩐지 불길하다');
      const cb = button(R.say(s, c.t), blocked || cost.join(' · '), () => { R.play('choice'); R.choose(s, i); if (s.mode === 'shop') { R.play('shop_open'); R.resetShopView(); seen = s.seq; keep(); renderStatus(); renderDock(); } else commit(); }, blocked);
      if (blocked) cb.addEventListener('pointerdown', () => R.play('locked')); // [수정 2026-11-27] 잠긴 선택지를 누르면
      all.push(cb);
    }
    // [추가 2026-11-28] 선택지가 많으면 나누어 보인다(스크롤 없이): (CHOICES_MAX - 1)개씩, 마지막 자리는 '다른 선택지 보기'
    const max = R.RULES.CHOICES_MAX, key = s.scene + ':' + s.seq;
    if (all.length <= max) return void bar.append(...all);
    if (choicePage.key !== key) { choicePage.key = key; choicePage.n = 0; }
    const per = max - 1, pages = Math.ceil(all.length / per), p = choicePage.n % pages;
    bar.append(...all.slice(p * per, p * per + per));
    const more = button(p === pages - 1 ? '처음 선택지로' : '다른 선택지 보기', `${p + 1} / ${pages}`, () => { choicePage.n = (p + 1) % pages; renderDock(); });
    more.classList.add('more'); bar.append(more);
  }

  // ── 전투 ──
  const GROUPS = { attack: '공격', guard: '방어', talk: '회유', flee: '도망' }; // 아이템은 소지품 칸에서
  function renderBattle() {
    const b = s.battle, main = $('main');
    renderLog(true);
    const from = seenBattle.no === b.no ? Math.min(seenBattle.n, b.log.length) : 0;
    const sec = el('div', 'bout');
    const ps = b.log.map((l, k) => { const p = R.richNode(l.k, l.t); p._sfx = l.sfx; if (k < from) p.classList.add('old'); sec.append(p); return p; });
    main.append(sec);
    seenBattle = { no: b.no, n: b.log.length };
    // [수정 2026-11-28] 결과 창: 고를 특성이 있으면 먼저 고르고, 바닥에 떨어진 것이 있으면 소지품에서 정리한 뒤 [계속]
    fillChoices = b.result ? (bt ? testResult : (bar) => { if (levelChoices(bar)) return; if (s.ground.length) bar.append(el('p', 'group', `바닥에 ${s.ground.length}가지가 떨어져 있다 — 소지품에서 줍거나 정리한다. 계속하면 두고 간다`)); bar.append(button('계속', '', () => { R.leaveBattle(s); seenBattle = { no: 0, n: 0 }; commit(); })); }) : battleChoices; // [수정 2026-11-26] 전투 시험이면 결과와 다시 하기 단추
    const foe = R.renderFoe($('foe'), s, pips, bt ? Infinity : ((meta.foes[b.id] || {}).info || 0)); // [수정 2026-11-27] 도감에 아는 만큼(전투 시험은 다)
    toTop(ps[from] || ps[ps.length - 1]);
    const ms = { slow: 1100, normal: 700, fast: 400, off: 0 }[conf.speed];
    const set = (at) => { renderStatus(at); foe.vital(at[2], at[3]); };
    // 어떤 차례의 글이 나오는 동안에는 그 차례의 말이 맨 앞에 있고, 다음 차례의 글이 시작되면 뒤로 간다.
    const before = (k) => { for (let i = k - 1; i >= 0; i--) if (b.log[i].n < b.log[k].n) return b.log[i].q; return b.log[0].q; };
    const fresh = ps.slice(from);
    if (fresh.length) { set((b.log[from - 1] || b.log[0]).at); foe.queue(before(from), 0); }
    foe.busy(fresh.length > 0);
    R.type(fresh, {
      speed: conf.speed, scroller: main,
      onNode: (i) => { const k = from + i; sfx(fresh[i]); if (b.log[k].ev === 'break') foe.tilt(); set(b.log[k].at); foe.queue(before(k), ms); },
      onDone: () => { foe.busy(false); set([s.hp, s.en, b.hp, b.en, s.money]); if (b.result) { foe.result(b.result.kind); if (rang !== b.no) { rang = b.no; R.play({ win: 'win', lose: 'lose' }[b.result.kind]); } } else foe.queue(R.turnQueue(s), ms); renderDock(); }
    });
    if (R.typing()) renderDock();
  }
  function battleChoices(bar) {
    const all = R.playerActions(s), grid = el('div', 'grid');
    for (const g in GROUPS) all.filter(a => a.group === g).forEach(a =>
      grid.append(button((g === 'talk' ? '회유: ' : '') + a.name, a.blocked ? `${a.info} · ${a.blocked}` : a.info, () => { R.play('choice'); R.act(s, a.id); commit(); }, a.blocked)));
    bar.append(grid);
  }

  // ── 창 ──
  function sheet(html) {
    R.hideTip();
    const d = $('sheet'); d.innerHTML = html;
    d.append(button('닫기', '', () => d.close()));
    if (!d.open) d.showModal();
    return d;
  }
  // ── 도감 ── 분류를 고르면 목록이 나온다. 새 분류는 BOOKS 에 더한다.
  const plainList = (src, got) => Object.keys(src).map(k => (got[k] ? `<p><b>${esc(src[k].name)}</b> <span class="sys">${esc(src[k].hint || src[k].desc || '')}</span></p>` : '<p class="sys">???</p>')).join('');
  const BOOKS = {
    met: { name: '만남', icon: '🎲', src: () => R.ENCOUNTERS, got: () => meta.met },
    foes: { name: '적', icon: '⚔️', src: () => R.ENEMIES, got: () => meta.foes, html: foeList },
    deaths: { name: '죽음', icon: '💀', src: () => R.DEATHS, got: () => meta.deaths },
    ends: { name: '끝', icon: '🏁', src: () => R.ENDS, got: () => meta.ends }
  };
  // [수정 2026-11-28] 적 도감: 처음에는 아이콘만 늘어놓고(만나지 못한 적은 ？), 누르면 그 적의 자세한 쪽으로
  function foeList(box) {
    const grid = el('div', 'foegrid');
    for (const id in R.ENEMIES) {
      const e = meta.foes[id], d = R.ENEMIES[id];
      const b = el('button', 'foetile' + (e ? '' : ' unknown')); b.type = 'button';
      if (e) { b.append(R.artNode(d.art, 'icon')); b.title = d.name; b.setAttribute('aria-label', d.name); b.onclick = () => showFoe(id); }
      else { b.textContent = '？'; b.disabled = true; b.setAttribute('aria-label', '아직 만나지 못한 적'); }
      grid.append(b);
    }
    box.append(grid);
  }
  function showFoe(id) {
    const d = sheet('<div class="page"></div>');
    d.insertBefore(button('← 적 목록', '', () => showBookPage('foes')), d.firstChild);
    foeCard(d.querySelector('.page'), id);
    d.scrollTop = 0;
  }
  function foeCard(box, id) {
    {
      const e = meta.foes[id], d = R.ENEMIES[id], card = el('div', 'foecard');
      const facts = R.foeFacts(id), n = Math.min(facts.length, e.info);
      const head = el('div', 'foehead'); head.append(R.artNode(d.art, 'icon'), el('div', '', `<b>${esc(d.name)}</b><div class="sys">만남 ${e.seen} · 쓰러뜨림 ${e.kills} · 정보 ${n}/${facts.length}</div>`));
      card.append(head);
      const ul = el('ul');
      facts.slice(0, n).forEach(x => ul.append(el('li', '', `<span class="sys">${esc(x.label)}</span><span>${esc(x.text)}</span>`)));
      if (n < facts.length) ul.append(el('li', 'sys', `아직 모르는 것 ${facts.length - n}가지`));
      card.append(ul); box.append(card);
    }
  }
  function showBook() {
    if (bookNew) { bookNew = false; renderStatus(); }
    const d = sheet('<h3>도감</h3><div class="books"></div>');
    for (const k in BOOKS) {
      const B = BOOKS[k], src = B.src(), n = Object.keys(src).filter(x => B.got()[x]).length;
      d.querySelector('.books').append(button(`${B.icon} ${B.name}`, `${n} / ${Object.keys(src).length}`, () => showBookPage(k)));
    }
  }
  function showBookPage(k) {
    const B = BOOKS[k], d = sheet(`<h3>${B.icon} ${esc(B.name)}</h3><div class="page"></div>`), box = d.querySelector('.page');
    if (B.html) B.html(box); else box.innerHTML = plainList(B.src(), B.got());
    d.insertBefore(button('← 분류로', '', showBook), d.firstChild);
    d.scrollTop = 0;
  }
  // 나: 특성 · 기술 · 기억
  const stars = (n) => '●'.repeat(n) + `<span class="off">${'●'.repeat(R.TRAIT_MAX - n)}</span>`;
  const originOf = (id) => { const o = s.origins[id]; return typeof o === 'string' ? `'${o}'에서 얻었다.` : R.plainText(((R.ORIGINS[id] || [])[o]) || ''); };
  function traitChip(id) {
    const b = el('button', 'trait', `${esc(R.TRAITS[id].name)} Lv${R.lv(s, id)} <span class="pips gold">${stars(R.lv(s, id))}</span>`); // [수정 2026-11-26] 단계를 'Lv2' 처럼도 보인다
    b.type = 'button';
    return R.withTip(b, () => `<b>${esc(R.TRAITS[id].name)} Lv${R.lv(s, id)}</b><div>${esc(R.TRAITS[id].desc)}</div><div class="sys">${esc(R.traitEffect(id, R.lv(s, id)))}</div>${originOf(id) ? `<hr><div class="sys">${esc(originOf(id))}</div>` : ''}`);
  }
  function showMe() {
    const sk = R.skillsOf(s).map(k => `<p>${esc(R.SKILLS[k].name)}</p>`).join('') || '<p class="sys">없음</p>';
    const mem = R.memList(s), rec = Object.keys(s.know).filter(k => s.recorded[k]), M = R.RULES.MEMORY.on;
    const d = sheet(`<h3>특성</h3><div id="traits"></div><h3>기술</h3>${sk}<h3>기억 ${M ? `${mem.length}/${R.memCap(s)}` : ''}</h3><div id="mem"></div>${rec.length ? '<h3>기록해 둔 것</h3>' + rec.map(k => `<p>${esc(R.KNOWLEDGE[k])}</p>`).join('') : ''}${Object.keys(s.forgot).length ? `<p class="sys">무언가 ${Object.keys(s.forgot).length}가지를 잊은 것 같다.</p>` : ''}`);
    const tb = d.querySelector('#traits');
    [...new Set([...Object.keys(s.traits), ...R.gearTraits(s)])].forEach(id => tb.append(traitChip(id)));
    if (!tb.children.length) tb.append(el('p', 'sys', '없음'));
    const box = d.querySelector('#mem');
    if (!mem.length) box.append(el('p', 'sys', '아직 없음'));
    const ways = M ? R.recordWays(s) : [];
    mem.forEach(k => {
      box.append(el('p', '', esc(R.KNOWLEDGE[k])));
      if (!ways.length) return;
      const row = el('div', 'row');
      ways.forEach(w => row.append(button(w.block || w.name, '', () => { R.recordFact(s, k, w.key); keep(); renderStatus(); renderDock(); showMe(); }, w.block)));
      box.append(row);
    });
    if (M && mem.length >= R.memCap(s)) box.append(el('p', 'bad', '더 기억하면 예전 것 하나를 잊는다.'));
    if (M && mem.length && !ways.length) box.append(el('p', 'sys', '적어 둘 것이 있다면 영영 잊지 않을 텐데.'));
  }
  function showConf() {
    const d = sheet('<h3>글 나오는 속도</h3><div class="grid"></div><h3>글 움직임</h3><div class="grid" id="fxset"></div><p class="sys">떨리거나 번지는 글의 연출을 켜고 끕니다.</p><h3>효과음</h3><div class="grid" id="sndset"></div><h3>타이핑 소리</h3><div class="grid" id="tickset"></div>');
    [[true, '켜기'], [false, '끄기']].forEach(([on, label]) => {
      const b = button(label, conf.fx === on ? '지금 설정' : '', () => { conf.fx = on; write(CONF, conf); R.setFx(on); showConf(); });
      b.setAttribute('aria-pressed', conf.fx === on);
      d.querySelector('#fxset').append(b);
    });
    [[false, '끄기'], ...Object.keys(VOLS).map(k => [k, VOLS[k][0]])].forEach(([v, label]) => { // [수정 2026-11-27] 효과음
      const now = v === false ? !conf.sound : conf.sound && conf.vol === v;
      const b = button(label, now ? '지금 설정' : '', () => { if (v === false) conf.sound = false; else { conf.sound = true; conf.vol = v; } write(CONF, conf); setSound(); if (v !== false) R.play('coin_gain'); showConf(); });
      b.setAttribute('aria-pressed', now);
      d.querySelector('#sndset').append(b);
    });
    [[true, '켜기'], [false, '끄기']].forEach(([on, label]) => { // [수정 2026-11-27] 타이핑 소리
      const b = button(label, conf.tick === on ? '지금 설정' : '', () => { conf.tick = on; write(CONF, conf); setSound(); showConf(); });
      b.setAttribute('aria-pressed', conf.tick === on);
      d.querySelector('#tickset').append(b);
    });
    for (const k in R.TYPE_SPEEDS) {
      const b = button(R.TYPE_SPEEDS[k], conf.speed === k ? '지금 설정' : '', () => { conf.speed = k; write(CONF, conf); if (k === 'off') R.skipTyping(); showConf(); });
      b.setAttribute('aria-pressed', conf.speed === k);
      d.querySelector('.grid').append(b);
    }
    // [수정 2026-11-26] 설정의 [처음으로] 대신 [모험을 처음부터](작가 요청: 첫 화면은 새로 하는 것 말고는 의미가 없다). 한 번 더 묻고, 그러면 저장을 지우고 이야기 팩 고르기로
    if (s && !testing) {
      const restart = button('모험을 처음부터', '지금 모험을 버리고 새 모험을 고른다', () => {
        const warn = el('div', 'danger-box', '<p class="bad">지금 모험은 사라진다. 되돌릴 수 없다.</p>');
        const yes = button('정말 처음부터', '저장된 모험을 지우고 이야기 팩 고르기로', () => {
          try { localStorage.removeItem(SAVE); } catch { /* 저장 불가 환경 */ }
          d.close(); packChooser();
        });
        yes.classList.add('danger');
        warn.append(yes, button('그만둔다', '', () => warn.replaceWith(restart)));
        restart.replaceWith(warn);
      });
      restart.classList.add('danger');
      d.insertBefore(restart, d.lastChild);
    }
  }

  // ── 첫 화면 ──
  function title() {
    R.cancelTyping(); s = null; bagOpen = false; seen = 0; document.body.className = ''; $('foe').hidden = true; anchor = null; R.hideTip();
    renderStatus();
    $('main').innerHTML = '';
    const box = el('div', '', '<h1>이름 모를 마을</h1><p class="sys">모험 시험판</p><p>잘못 고르면 다치고, 다친 채로 이야기는 이어진다. 작은 싸움도 얕보면 죽는다.</p>');
    $('main').append(box);
    fillChoices = (bar) => {
      const saved = R.migrate(read(SAVE)); // [수정 2026-11-26] 버전이 다른 예전 저장은 옮기지 않는다(이어하기가 안 보이고, 새 모험이 덮어쓴다)
      try { localStorage.removeItem(OLD_WANDER); } catch { /* 저장 불가 환경 */ }
      if (saved && saved.v === R.RULES.SAVE_VERSION && R.SCENES[saved.scene]) bar.append(button('이어하기', R.SCENES[saved.scene].title, () => {
        s = saved; seen = s.seq; if (s.battle) seenBattle = { no: s.battle.no, n: s.battle.log.length };
        // [수정 2026-11-25] 이어하기: 이제 없는 지식(예: 지운 castleRumor)이 예전 저장에 남아 있으면 지운다 — 기억 화면에 'undefined' 가 뜨지 않게
        for (const k of Object.keys(s.know || {})) if (!(k in R.KNOWLEDGE)) { delete s.know[k]; if (s.recorded) delete s.recorded[k]; if (s.forgot) delete s.forgot[k]; }
        render();
      }));
      // [수정 2026-11-26] 모험 하나: [이어하기] / [새 모험](이야기 팩 고르기). 따로 있던 떠돌이 단추는 없앴다
      bar.append(button('새 모험', '특성 두 가지와 무기 하나가 무작위로 정해진다. 이야기 팩을 고른다', packChooser));
      bar.append(button('도감', '', showBook), button('설정', '', showConf));
    };
    renderDock();
  }
  // [수정 2026-11-26] 새 모험: 이야기 팩 고르기(큰 단추로 켜고 끄기). 아무것도 켜지 않으면 길 위의 만남만 끝없이 이어진다
  function packChooser() {
    R.cancelTyping(); s = null; bagOpen = false; seen = 0; document.body.className = ''; $('foe').hidden = true; R.hideTip();
    renderStatus();
    const cards = R.storyCards(meta);
    const on = new Set(cards.filter(c => c.available.length && (conf.series
      ? conf.series.includes(c.id) : (!conf.packs ? !R.STORYPACKS[c.ids[0]].optIn : c.ids.some(id => conf.packs.includes(id))))).map(c => c.id));
    const main = $('main'), grid = el('div', 'story-grid');
    const header = el('section', 'story-header', '<h2>새 모험</h2><p>함께할 이야기를 고르세요. 여러 개를 선택할 수 있어요.</p>');
    const count = el('span', 'story-count');
    count.setAttribute('aria-live', 'polite');
    header.append(count);
    main.replaceChildren(header, grid);
    main.scrollTop = 0;
    for (const card of cards) {
      const b = el('button', 'story-card'), mark = el('span', 'story-mark');
      const art = R.artNode(card.cover, 'story-cover');
      art.setAttribute('aria-hidden', 'true');
      b.disabled = !card.available.length;
      const update = () => {
        b.setAttribute('aria-pressed', String(on.has(card.id)));
        mark.textContent = b.disabled ? '잠김' : on.has(card.id) ? '✓ 선택됨' : '선택 안 함';
      };
      const prev = R.STORYPACKS[R.STORYPACKS[card.ids[0]].unlock];
      const desc = b.disabled && prev ? '「' + prev.name + '」 완료 후 열림' : card.desc;
      b.append(art, mark, el('span', 'story-size', '총 ' + card.ids.length + '장'),
        el('strong', '', esc(card.name)), el('small', '', esc(desc || '')));
      b.onclick = () => {
        if (on.has(card.id)) on.delete(card.id); else on.add(card.id);
        update(); fillChoices($('choices'));
      };
      update(); grid.append(b);
    }
    fillChoices = bar => {
      count.textContent = on.size + ' / ' + cards.length + ' 선택';
      const leave = button('떠난다', on.size ? '선택한 이야기와 길 위의 만남' : '이야기 없이 랜덤 인카운트만 진행', () => {
        conf.series = [...on]; delete conf.packs; write(CONF, conf);
        s = R.newSeriesAdventure(conf.series, meta); seen = 0; intro();
      });
      const actions = el('div', 'story-actions');
      actions.append(button('뒤로', '', title), leave);
      bar.replaceChildren(actions);
    };
    renderDock();
  }
  // [수정 2026-11-26] 판 도중 처음으로(toTitle) 없앰 — 설정의 [모험을 처음부터]가 대신한다
  // 새로 시작할 때 정해진 것을 보여 준다
  function intro() {
    const w = s.bag[0] && R.ITEMS[s.bag[0].id];
    $('main').innerHTML = '';
    const box = el('section', '', '<h2>꿈을 꾸었다</h2>'), ps = [];
    Object.keys(s.traits).forEach(id => {
      const p = R.richNode('', (R.ORIGINS[id] || [])[s.origins[id]] || '');
      const tag = el('p', 'origin'); tag.append(traitChip(id));
      box.append(p, tag); ps.push(p, tag);
      if (!ps.some(x => x._sfx)) tag._sfx = 'trait';
    });
    if (w) { const p = R.richNode('', R.WEAPON_ORIGINS[s.bag[0].id] || `손에는 ${w.name}. ${w.desc}`); box.append(p); ps.push(p); }
    $('main').append(box);
    fillChoices = (bar) => bar.append(button('눈을 뜬다', '', () => commit()));
    renderStatus();
    R.type(ps, { speed: conf.speed, scroller: $('main'), onNode: (i) => sfx(ps[i]), onDone: renderIntroDock });
    renderIntroDock();
  }
  function renderIntroDock() {
    $('bagbtn').hidden = true; $('bag').hidden = $('shop').hidden = true; $('choices').hidden = false; $('choices').innerHTML = '';
    if (R.typing()) $('choices').append(button('글 바로 보기', '', R.skipTyping)); else fillChoices($('choices'));
  }
  function render() {
    R.cancelTyping();
    document.body.className = s.battle ? 'battle' : '';
    $('foe').hidden = !s.battle; R.hideTip();
    R.resetBagView(); bagOpen = false;
    if (s.battle) renderBattle(); else { if ($('status').hidden) renderStatus(); renderScene(); }
    $('choices').scrollTop = 0;
  }
  R.debug = () => s;
  // [수정 2026-11-26] 편집기의 '전투 시험': index.html?battletest=1 — 편집기가 localStorage(R.BATTLE_TEST_KEY)에 둔 설정으로 진짜 전투 엔진을 돌린다.
  // testing 이라 게임 저장·도감에 쓰지 않고, 이야기로 넘어가지 않는다(R.leaveBattle 을 부르지 않는다).
  let bt = null, btBefore = null;
  function startTest() {
    bt = read(R.BATTLE_TEST_KEY);
    if (!bt || !R.ENEMIES[bt.enemy]) { $('main').innerHTML = '<h2>전투 시험</h2><p>설정이 없습니다. 편집기의 [전투 시험] 탭에서 시작하세요.</p>'; return; }
    const M = R.RULES.MAX; if (bt.maxHp > 0) M.hp = bt.maxHp; if (bt.maxEn > 0) M.en = bt.maxEn; // 이 창에서만 바뀐다
    s = R.battleTestState(bt); s.checkpoint = R.copy(s);
    btBefore = { uid: s.uid, money: s.money, hp: s.hp };
    R.record(s, { title: `전투 시험 — ${R.ENEMIES[bt.enemy].name}`, text: [`체력 ${s.hp}/${R.maxOf(s, 'hp')} · ${R.energyName(s)} ${s.en}/${R.maxOf(s, 'en')} · 소지품 ${s.bag.map(x => R.itemName(x) + (x.n > 1 ? '×' + x.n : '') + (R.isEquipped(s, x) ? '(장착)' : '')).join(', ') || '없음'}`], notes: [] });
    seenBattle = { no: 0, n: 0 };
    R.startBattle(s, Object.assign({ enemy: bt.enemy }, R.BATTLE_TEST_ENDS), Math.random);
    commit();
  }
  function testResult(bar) {
    const r = s.battle.result, M = R.RULES.MAX;
    const got = [...s.bag, ...s.ground].filter(x => x.uid > btBefore.uid).map(x => R.itemName(x) + (x.n > 1 ? '×' + x.n : ''));
    if (s.money > btBefore.money) got.unshift('돈 ' + (s.money - btBefore.money));
    const xp = (s.xp || 0) + (s.lvPending || 0) * R.RULES.XP.max;
    bar.append(el('p', 'group', esc(`결과: ${R.BATTLE_RESULTS[r.kind]} · 남은 체력 ${s.hp}/${R.maxOf(s, 'hp')} · ${R.energyName(s)} ${s.en}/${R.maxOf(s, 'en')}`)));
    bar.append(el('p', 'group', esc(`얻은 것: ${r.kind === 'win' ? (got.join(', ') || '없음') : '없음'} · 경험 +${xp}${s.lvPending ? ' (레벨업 고르기는 시험에서 생략)' : ''}`)));
    const big = (b) => { b.classList.add('levelup'); return b; };
    bar.append(big(button('같은 설정으로 다시', '', startTest)), big(button('설정 바꾸기', '편집기로 돌아간다', () => { if (window.opener && !window.opener.closed) { window.opener.focus(); window.close(); } else location.href = '/editor'; })));
  }
  // 편집기의 '여기서 시험': index.html?play=장면&traits=strength:2,cook:1&weapon=staff — 저장을 건드리지 않는다.
  const q = new URLSearchParams(location.search), at = q.get('play');
  if (at && R.SCENES[at]) {
    testing = true;
    const key = 'ed.scene.' + q.get('session');
    const prepared = q.has('session') && read(key);
    if (prepared && R.SCENES[prepared.scene]) {
      s = prepared;
      try { localStorage.removeItem(key); } catch {}
    } else if (q.has('session')) {
      $('main').textContent = '장면 시험 기록이 없습니다. 편집기에서 다시 시작하세요.';
      return;
    } else {
      const tr = {}; (q.get('traits') || '').split(',').forEach(x => { const [id, n] = x.split(':'); if (R.TRAITS[id]) tr[id] = R.clamp(Number(n) || 1, 1, R.TRAIT_MAX); });
      const pid = R.packOf(at); // [수정 2026-11-26] 2장 이후의 장면은 그 팩에 들어간 채로 시험한다
      s = R.newGame(Object.assign(pid ? { adv: R.packAdv(pid) } : {}, Object.keys(tr).length ? { traits: tr } : {}, R.ITEMS[q.get('weapon')] ? { weapon: q.get('weapon') } : {}));
      s.log = [];
      if (R.encOf(at)) { s.detour = R.START_SCENE; s.met[R.encOf(at)] = 1; }
      R.enter(s, at);
    }
    if (!s.checkpoint) s.checkpoint = R.copy(s);
    commit();
  } else if (q.get('battletest')) { testing = true; startTest(); } // [수정 2026-11-26] 편집기 '전투 시험'
  else title();
})(globalThis.RPG = globalThis.RPG || {});
