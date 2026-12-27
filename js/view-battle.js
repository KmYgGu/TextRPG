// 전투 화면: 상대 판 · 차례 줄 · 설명 말풍선. 규칙은 계산하지 않는다.
(function (R) {
  const el = R.el, esc = R.esc;

  // ── 설명 말풍선: 마우스는 올리면, 손가락·키보드는 누르거나 고르면 나온다 ──
  let tip = null, owner = null;
  function hideTip() { if (tip) tip.hidden = true; if (owner) owner.removeAttribute('aria-describedby'); owner = null; }
  function showTip(node) {
    if (!tip) { tip = el('div'); tip.id = 'tip'; tip.setAttribute('role', 'tooltip'); document.body.append(tip); }
    hideTip();
    (node.closest('dialog') || document.body).append(tip); // 열린 창 위에도 보이게
    owner = node;
    tip.innerHTML = node._tip();
    tip.hidden = false;
    node.setAttribute('aria-describedby', 'tip');
    const a = node.getBoundingClientRect(), t = tip.getBoundingClientRect();
    tip.style.left = R.clamp(a.left, 8, Math.max(8, innerWidth - t.width - 8)) + 'px';
    tip.style.top = (a.bottom + 6 + t.height < innerHeight ? a.bottom + 6 : Math.max(8, a.top - t.height - 6)) + 'px';
  }
  // html: () => 말풍선 내용
  R.withTip = function (node, html) {
    node._tip = html;
    node.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') showTip(node); });
    node.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') hideTip(); });
    node.addEventListener('focus', () => { if (node.matches(':focus-visible')) showTip(node); });
    node.addEventListener('blur', hideTip);
    node.addEventListener('click', (e) => { e.stopPropagation(); if (owner === node && e.detail && matchMedia('(hover: none)').matches) hideTip(); else showTip(node); });
    return node;
  };
  document.addEventListener('click', hideTip);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') hideTip(); });
  R.hideTip = hideTip;

  // ── 차례 줄 ──
  let line = null, shown = '';
  const nodes = {};
  function token(key, s) {
    const me = key[0] === 'p', d = R.ENEMIES[s.battle.id];
    const t = el('span', 'turn ' + (me ? 'mine' : 'theirs'));
    if (me) t.textContent = '나'; else t.append(R.artNode(d.art, 'icon'));
    t.title = me ? '나' : d.name;
    return t;
  }
  // keys: 앞으로의 차례. 자리가 바뀐 말은 옮겨 가는 모습으로 보인다. ms가 0이면 바로 바뀐다.
  function setQueue(keys, s, ms) {
    const sig = keys.join();
    if (sig === shown) return;
    const was = {}, old = shown ? shown.split(',') : [];
    old.forEach(k => { was[k] = nodes[k].getBoundingClientRect(); nodes[k].getAnimations().forEach(a => a.cancel()); });
    shown = sig;
    line.replaceChildren(...keys.map(k => nodes[k] || (nodes[k] = token(k, s))));
    keys.forEach((k, i) => nodes[k].classList.toggle('now', i === 0));
    line.setAttribute('aria-label', '차례: ' + keys.map(k => (k[0] === 'p' ? '나' : R.ENEMIES[s.battle.id].name)).join(', '));
    if (!ms || !old.length) return;
    keys.forEach((k, i) => {
      const n = nodes[k];
      if (!was[k]) return void n.animate([{ opacity: 0 }, { opacity: 1 }], { duration: ms });
      const dx = was[k].left - n.getBoundingClientRect().left;
      if (!dx) return;
      const back = dx < 0; // 왼쪽에 있었다 = 차례를 마치고 뒤로 간다
      n.style.zIndex = back ? 2 : 1;
      n.animate(back
        ? [{ transform: `translate(${dx}px,0)` }, { transform: `translate(${dx}px,-1.1rem)`, offset: .25 }, { transform: 'translate(0,-1.1rem)', offset: .75 }, { transform: 'none' }]
        : [{ transform: `translate(${dx}px,0)` }, { transform: `translate(${dx}px,0)`, offset: .25 }, { transform: 'none' }],
      { duration: ms, easing: 'ease-in-out' });
    });
  }

  // [추가 2026-11-28] 수치가 바뀐 것을 보인다. span: pips(…)가 만든 것, from → to
  R.flashPips = function (span, from, to) {
    if (!span || from === undefined || from === to) return;
    const up = to > from, dots = span.querySelectorAll('.pip');
    if (dots.length) for (let k = Math.min(from, to); k < Math.max(from, to) && k < dots.length; k++) dots[k].classList.add(up ? 'gain' : 'lose');
    else span.classList.add(up ? 'up' : 'down');
    const f = el('b', 'float ' + (up ? 'up' : 'down'), (up ? '+' : '') + (to - from)); f.setAttribute('aria-hidden', 'true');
    f.addEventListener('animationend', () => f.remove()); span.append(f);
  };
  // 움직임 하나를 처음부터 다시(같은 것이 연달아 와도 보이게)
  R.replay = (node, cls) => { if (!node) return; node.classList.remove(cls); void node.offsetWidth; node.classList.add(cls); };
  R.shake = (node) => R.replay(node, 'shake');

  // ── 상대 판 ── 돌려주는 것: { vital(hp, en), queue(keys, ms), busy(bool) }
  const bubble = (title, lines) => `<b>${esc(title)}</b>` + lines.filter(Boolean).map(t => `<div>${esc(t)}</div>`).join('');
  function explain(a, cost, why, d) {
    const big = d.actions.find(x => x.charged);
    const what = a.dmg ? `피해 ${a.dmg}` : a.type === 'guard' ? `다음 자기 차례까지 받는 피해 -${d.guard || R.RULES.GUARD}`
      : a.type === 'charge' ? `다음 차례에 큰 공격${big ? ` — ${big.name} (피해 ${big.dmg})` : ''}`
        : a.type === 'item' ? R.ITEMS[a.item].effect : a.type === 'flee' ? '전투에서 달아난다. 전리품은 얻을 수 없다' : '';
    return bubble(a.name, [what, a.type !== 'charge' && cost && (a.type === 'item' ? `남은 것: ${cost}` : `소모: ${cost}`), why && `지금은 쓸 수 없다: ${why}`]);
  }
  // known: 도감에서 밝혀진 정보 수(R.foeFacts 의 앞에서부터). 모르는 행동은 '？'로 보인다
  // [수정 2026-11-27] 체력·기력 칸은 늘 보인다(작가: 글로만 보이면 장비 없이 싸울 때 너무 어렵다 — 모습 글은 뺐다)
  R.renderFoe = function (box, s, pips, known) {
    const b = s.battle, d = R.ENEMIES[b.id];
    const facts = new Set(R.foeFacts(b.id).slice(0, known === undefined ? Infinity : known).map(f => f.label));
    hideTip();
    if (box._no !== b.no) { box._no = b.no; shown = ''; for (const k in nodes) delete nodes[k]; line = null; box._pv = null; }
    const keep = line;
    box.innerHTML = '';
    const head = el('div', 'foehead'), icon = el('button', 'portrait'), mid = el('div'), vital = el('div', 'vital');
    icon.append(R.artNode(d.art, 'icon'));
    icon.setAttribute('aria-label', d.name + ' 살펴보기');
    const has = [b.weapon && `${R.ITEMS[b.weapon.id].name} (내구도 ${b.weapon.dur})`, b.money && `돈 ${b.money}`, ...Object.keys(b.items).map(i => `${R.ITEMS[i].name} ${b.items[i]}개`)].filter(Boolean);
    R.withTip(icon, () => bubble(d.name, [d.desc]) + '<hr>' + bubble('가진 것', has.length ? has : ['없음']));
    mid.append(el('strong', '', esc(d.name)), vital);
    head.append(icon, mid);
    const acts = el('div', 'acts');
    for (const { a, cost, can, why } of R.enemyActions(s)) {
      if (!facts.has(a.name)) { acts.append(R.withTip(el('button', 'act no unknown', '？'), () => bubble('？', ['아직 모르는 움직임']))); continue; }
      const hot = can && a.charged;
      const c = el('button', 'act' + (hot ? ' warn' : can ? '' : ' no'), (hot ? '▶ ' : '') + esc(a.name));
      acts.append(R.withTip(c, () => explain(a, cost, why, d)));
    }
    line = keep || el('div', 'turns');
    line.hidden = false;
    line.setAttribute('role', 'img');
    box.append(head, acts, line);
    return {
      vital: (hp, en) => {
        vital.innerHTML = `체력 ${pips(hp, R.battleMax(s, 'hp'), 'hp')} <span class="gap"></span>기력 ${pips(en, R.battleMax(s, 'en'), 'en')}`;
        const pv = box._pv; // [추가 2026-11-28] 줄어든 점이 꺼지고, 맞으면 초상이 흔들린다
        if (pv) { R.flashPips(vital.querySelector('.pips.hp'), pv[0], hp); R.flashPips(vital.querySelector('.pips.en'), pv[1], en); if (hp < pv[0]) R.shake(icon); }
        box._pv = [hp, en];
      },
      queue: (keys, ms) => setQueue(keys, s, ms),
      // 결과가 나오면 행동과 차례 대신 크게 보인다
      result: (kind) => {
        const good = ['win', 'talked', 'fled', 'gone'].includes(kind);
        acts.hidden = line.hidden = true;
        box.append(el('div', 'outcome ' + (kind === 'lose' ? 'lose' : kind === 'win' ? 'win' : good ? 'calm' : ''), esc(R.BATTLE_RESULTS[kind])));
      },
      busy: (on) => acts.classList.toggle('busy', on),
      tilt: () => R.replay(icon, 'tilt') // [추가 2026-11-28] 큰 공격이 끊겼을 때
    };
  };
})(globalThis.RPG = globalThis.RPG || {});
