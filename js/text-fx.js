// 글 연출. 글 안에 {떨림:이렇게} 쓰면 그 부분이, 블록에 fx: '떨림' 을 쓰면 문단 전체가 움직인다.
// {멈춤} 은 잠깐 쉰다. 모양은 fx.css, 이름과 속도는 여기.
(function (R) {
  // cls: fx.css 의 이름 / pace: 글자 나오는 속도 배수(클수록 느리다) / feel: 편집기에 보일 설명
  R.TEXT_FX = {
    떨림: { cls: 'shake', feel: '두려움, 추위' },
    물결: { cls: 'wave', feel: '몽롱함, 신비로움' },
    맥박: { cls: 'pulse', feel: '긴장, 심장 소리' },
    쿵: { cls: 'thud', feel: '큰 소리, 충돌' },
    번쩍: { cls: 'flash', feel: '갑작스러운 충격' },
    서서히: { cls: 'emerge', pace: 1.6, feel: '어둠에서 드러남, 깨어남' },
    흐려짐: { cls: 'dim', pace: 1.8, feel: '의식을 잃음, 멀어짐' },
    속삭임: { cls: 'whisper', pace: 1.8, feel: '작은 목소리, 비밀' },
    붉게: { cls: 'blood', feel: '피, 분노, 고통' },
    서리: { cls: 'frost', feel: '차가움, 마법' },
    빛: { cls: 'glow', feel: '희망, 따뜻함' },
    일그러짐: { cls: 'warp', feel: '혼란, 마력의 폭주' },
    천천히: { cls: 'plain', pace: 3, feel: '무겁게 읽히는 말' },
    빠르게: { cls: 'plain', pace: 0.35, feel: '다급함' }
  };
  R.FX_PAUSE = '멈춤';
  const PAUSE_MS = 700;
  R.fxOn = true;
  R.setFx = (on) => { R.fxOn = on; if (globalThis.document) document.documentElement.classList.toggle('nofx', !on); };

  const own = (id) => Object.prototype.hasOwnProperty.call(R.TEXT_FX, id);
  // [{ text, fx }] 또는 { pause: true }. 모르는 이름은 글 그대로 둔다.
  R.parseText = function (text, fx) {
    const out = [], re = /\{([^{}:]+)(?::([^{}]*))?\}/g, push = (t, f) => { if (t) out.push({ text: t, fx: f && own(f) ? f : null }); };
    let last = 0, m;
    text = String(text);
    while ((m = re.exec(text))) {
      const name = m[1].trim();
      if (m[2] === undefined ? name !== R.FX_PAUSE : !own(name)) continue;
      push(text.slice(last, m.index), fx);
      if (m[2] === undefined) out.push({ pause: true }); else push(m[2], name);
      last = m.index + m[0].length;
    }
    push(text.slice(last), fx);
    return out;
  };
  R.plainText = (text) => R.parseText(text).map(x => x.text || '').join('');

  // 조각 하나 = { length, pace, pause, show(k) 앞에서 k글자까지 보임, spot(k) k번째 글자의 요소 }
  function plainSeg(text) {
    const chars = Array.from(text), on = document.createElement('span'), rest = document.createElement('span');
    rest.className = 'rest';
    on.textContent = text;
    return { nodes: [on, rest], length: chars.length, pace: 1, chars, show(k) { on.textContent = chars.slice(0, k).join(''); rest.textContent = chars.slice(k).join(''); }, spot: () => rest };
  }
  R.plainSeg = plainSeg;
  function fxSeg(text, fx) {
    const F = R.TEXT_FX[fx], chars = Array.from(text), box = document.createElement('span'), els = [];
    box.className = 'fx fx-' + F.cls;
    box.setAttribute('role', 'img'); box.setAttribute('aria-label', text);
    box.style.setProperty('--n', chars.length);
    let word = null;
    chars.forEach((c, i) => { // 낱말이 줄 끝에서 쪼개지지 않게 낱말마다 묶는다
      if (/\s/.test(c)) { word = null; box.append(' '); els.push(null); return; }
      if (!word) { word = document.createElement('span'); word.className = 'w'; box.append(word); }
      const e = document.createElement('span');
      e.className = 'c in'; e.textContent = c; e.style.setProperty('--i', i);
      word.append(e); els.push(e);
    });
    let shown = chars.length;
    return {
      nodes: [box], length: chars.length, pace: F.pace || 1, chars,
      show(k) { for (let i = Math.min(k, shown); i < Math.max(k, shown); i++) if (els[i]) els[i].classList.toggle('in', i < k); shown = k; box.classList.toggle('done', k >= chars.length); },
      spot: (k) => els[k] || els.slice(k).find(Boolean) || box
    };
  }
  // 글을 문단 요소로. 처음에는 다 보이는 상태이고, 타이핑할 때 node._segs 로 하나씩 드러낸다.
  R.fillRich = function (node, text, fx) {
    const segs = [];
    node.replaceChildren();
    for (const x of R.parseText(text, fx)) {
      const g = x.pause ? { nodes: [], length: 1, pause: PAUSE_MS, chars: [''], show() {}, spot: () => null } : x.fx ? fxSeg(x.text, x.fx) : plainSeg(x.text);
      node.append(...g.nodes);
      segs.push(g);
    }
    node._segs = segs;
    return node;
  };
  R.richNode = (cls, text, fx) => { const p = document.createElement('p'); if (cls) p.className = cls; return R.fillRich(p, text, fx); };
})(globalThis.RPG = globalThis.RPG || {});
