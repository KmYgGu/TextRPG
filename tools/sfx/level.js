// 소리 크기 맞추기: 너무 작게 나온 후보를 다른 소리와 비슷하게 키운다(가장 큰 곳을 -1dB 로).
// 원본은 sound/candidates/raw/ 에 남긴다. 이미 raw 에 있는 것(맞춘 것)은 건너뛴다.
// 실행: node tools/sfx/level.js 이름 이름 …   (ffmpeg 필요)
const { spawnSync } = require('child_process'), fs = require('fs'), path = require('path');
const DIR = path.join(__dirname, '..', '..', 'sound', 'candidates'), RAW = path.join(DIR, 'raw');
fs.mkdirSync(RAW, { recursive: true });
const measure = (f) => { const r = spawnSync('ffmpeg', ['-hide_banner', '-i', f, '-af', 'volumedetect', '-f', 'null', '-'], { encoding: 'utf8' }); const o = r.stderr || '';
  return { max: +(/max_volume: (-?[\d.]+)/.exec(o) || [0, 0])[1], mean: +(/mean_volume: (-?[\d.]+)/.exec(o) || [0, -99])[1] }; };
const names = process.argv.slice(2);
for (const f of fs.readdirSync(DIR).filter(f => f.endsWith('.mp3') && names.some(n => f.startsWith(n + '_')))) {
  const p = path.join(DIR, f), v = measure(p), gain = -1 - v.max;
  let note = '';
  if (gain > 1 && !fs.existsSync(path.join(RAW, f))) {
    fs.copyFileSync(p, path.join(RAW, f));
    spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', path.join(RAW, f), '-af', `volume=${gain.toFixed(1)}dB`, '-b:a', '128k', p]);
    note = ` (+${gain.toFixed(1)}dB)`;
  }
  console.log(f.padEnd(20), '평균', measure(p).mean, 'dB' + note);
}
