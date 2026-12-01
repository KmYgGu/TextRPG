// 본문 블록(글 · 삽화 · …)과 타이핑 효과
(function (R) {
  const esc = (t) => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  R.esc = esc; R.el = el;

  // ── 그림: 파일이 있으면 파일, 없거나 실패하면 임시 그림 ──
  R.artNode = function (id, cls) {
    const a = R.ART[id] || { glyph: '❔', alt: id }, box = el('span', 'art ' + (cls || ''));
    const fallback = () => {
      box.innerHTML = a.svg ? `<svg viewBox="0 0 320 140" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${a.svg}</svg>` : `<span class="glyph" aria-hidden="true">${a.glyph || '❔'}</span>`;
    };
    if (a.alt) { box.setAttribute('role', 'img'); box.setAttribute('aria-label', a.alt); }
    if (a.src) { const img = new Image(); img.alt = ''; img.onerror = fallback; img.src = a.src; box.append(img); } else fallback();
    if (a.ratio) box.style.aspectRatio = a.ratio;
    return box;
  };

  // ── 본문 블록 종류. 새 종류는 여기에 하나 더하면 된다. (block) => 요소 ──
  R.BLOCKS = {
    t: (b) => R.richNode(b.k, b.t, b.fx),
    art: (b) => {
      const f = el('figure', 'fig ' + (b.place || 'full'));
      f.append(R.artNode(b.art, 'illust'));
      if (b.caption) f.append(el('figcaption', '', esc(b.caption)));
      return f;
    }
  };
  R.blockNode = function (b) {
    if (typeof b === 'string') b = { t: b };
    return R.BLOCKS[Object.keys(R.BLOCKS).find(k => k in b)](b);
  };

  // ── 타이핑 ──
  // 글자 자리는 처음부터 잡아 두고 보이기만 하므로, 치는 동안 줄바꿈이 흔들리지 않는다.
  const SPEEDS = { slow: 70, normal: 38, fast: 16, off: 0 };
  R.TYPE_SPEEDS = { slow: '느리게', normal: '보통', fast: '빠르게', off: '바로 보기' };
  const PAUSE = { '.': 8, '?': 8, '!': 8, '…': 7, ',': 4 };
  let job = null;
  R.typing = () => !!job;
  R.skipTyping = () => { if (job) job.finish(); };
  R.cancelTyping = () => { if (job) { cancelAnimationFrame(job.raf); job.stop(); job = null; } };

  // nodes: 순서대로 나타낼 요소들 / opt: { speed, scroller, onNode(i), onDone }
  R.type = function (nodes, opt) {
    R.cancelTyping();
    const ms = SPEEDS[opt.speed];
    const list = nodes.map(n => {
      if (!n.matches('p, h2') || n.querySelector('button')) return { n, segs: null };
      if (!n._segs) R.fillRich(n, n.textContent);
      return { n, segs: n._segs };
    });
    const reveal = (x) => { x.n.classList.remove('wait'); if (x.segs) x.segs.forEach(g => g.show(g.length)); };
    const me = { raf: 0 };
    // 손으로 밀어 올리면 따라가기를 멈춘다.
    let follow = true;
    const free = () => { follow = false; };
    ['wheel', 'touchmove'].forEach(e => opt.scroller.addEventListener(e, free, { passive: true }));
    me.stop = () => { ['wheel', 'touchmove'].forEach(e => opt.scroller.removeEventListener(e, free)); opt.scroller.removeAttribute('aria-busy'); };
    // i: 요소, gi: 그 안의 조각, at: 조각 안의 글자
    let i = 0, gi = 0, at = 0, budget = 0, last = 0, begun = -1;
    me.finish = () => {
      cancelAnimationFrame(me.raf); me.stop(); job = null;
      list.forEach((x, k) => { reveal(x); if (k >= i && opt.onNode) opt.onNode(k); });
      opt.onDone();
    };
    job = me;
    if (!ms || !list.length) return me.finish();
    list.forEach(x => { x.n.classList.add('wait'); if (x.segs) x.segs.forEach(g => g.show(0)); });
    opt.scroller.setAttribute('aria-busy', 'true');
    const tick = (now) => {
      budget += Math.min(100, now - (last || now)); last = now;
      while (i < list.length) {
        const x = list[i];
        if (begun < i) { begun = i; x.n.classList.remove('wait'); if (opt.onNode) opt.onNode(i); if (!x.segs) budget -= 350; }
        if (!x.segs) { if (budget < 0) break; i++; continue; }
        while (gi < x.segs.length) {
          const g = x.segs[gi], pace = R.fxOn ? g.pace || 1 : 1;
          while (at < g.length && budget >= ms * pace) {
            const c = g.chars[at++];
            if (g.pause) { budget -= R.fxOn ? g.pause : 0; continue; }
            if (R.tick && c && c.trim()) R.tick(); // [수정 2026-11-27] 타이핑 소리(js/sound.js, 간격은 거기서)
            const ends = at >= g.length && gi === x.segs.length - 1;
            budget -= ms * pace * (1 + (ends ? 0 : PAUSE[c] || 0));
          }
          g.show(at);
          if (at < g.length) break;
          gi++; at = 0;
        }
        if (gi < x.segs.length) break;
        reveal(x); i++; gi = 0; at = 0; budget -= ms * 8;
        if (budget < 0) break;
      }
      if (i >= list.length) return me.finish();
      if (follow) {
        const x = list[i], g = x.segs && x.segs[gi], spot = g && g.spot(at), box = opt.scroller.getBoundingClientRect();
        const bottom = box.bottom - parseFloat(getComputedStyle(opt.scroller).paddingBottom); // 소지품 단추에 가리지 않게
        const y = (spot || x.n).getBoundingClientRect();
        const low = spot ? y.top + 40 : x.segs ? -Infinity : y.bottom + 8;
        if (low > bottom) opt.scroller.scrollTop += low - bottom;
      }
      me.raf = requestAnimationFrame(tick);
    };
    me.raf = requestAnimationFrame(tick);
  };
})(globalThis.RPG = globalThis.RPG || {});
