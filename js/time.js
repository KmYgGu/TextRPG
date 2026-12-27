// 시간. 시스템은 분 단위로 정확히 알고(s.time), 플레이어에게는 시간대 이름만 보인다.
// s.time = 1일째 0시부터 흐른 분
(function (R) {
  const DAY = 24 * 60;
  const min = (hhmm) => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; };
  // 시작 시각 순서. 첫 시각보다 이르면 마지막 시간대가 이어진다. (예: 새벽 2시는 아직 '저녁')
  R.PERIODS = [
    { name: '새벽', from: '04:00', icon: '🌄' },
    { name: '낮', from: '08:00', icon: '☀️' },
    { name: '점심', from: '12:00', icon: '🍚' },
    { name: '저녁', from: '18:00', icon: '🌙' }
  ];
  R.clock = (hhmm, day) => ((day || 1) - 1) * DAY + min(hhmm);
  R.dayOf = (s) => Math.floor(s.time / DAY) + 1;
  R.period = function (s) {
    const now = s.time % DAY, P = R.PERIODS;
    return P.reduce((p, x) => (min(x.from) <= now ? x : p), P[P.length - 1]);
  };
  // from 이상 to 미만. 자정을 넘는 범위(22:00~04:00)도 된다.
  R.between = function (s, from, to) {
    const now = s.time % DAY, a = min(from), b = min(to);
    return a <= b ? now >= a && now < b : now >= a || now < b;
  };
  // 다음으로 그 시각이 되는 때까지 흘려보낸다. 이미 그 시각이면 그대로.
  R.passTo = (s, hhmm) => { s.time += (min(hhmm) - (s.time % DAY) + DAY) % DAY; };
  // 선택지에 보일 소요 시간 느낌. 정확한 시간은 알려 주지 않는다.
  R.timeHint = (minutes, packId) => {
    const [short, medium, long] = R.STORYPACKS?.[packId]?.timeHintThresholds ?? [30, 90, 150];
    if (!minutes || minutes < short) return '';
    if (minutes < medium) return '시간이 조금 흐른다';
    return minutes < long ? '시간이 흐른다' : '시간이 많이 흐른다';
  };
})(globalThis.RPG = globalThis.RPG || {});
