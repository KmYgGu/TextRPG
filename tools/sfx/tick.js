// 타이핑 소리: 만든 소리(최소 0.5초)에서 첫 '톡' 하나만 잘라 짧게 만든다. 원본은 sound/candidates/raw/.
// 실행: node tools/sfx/tick.js [이름=typing] [길이초=0.08]   (ffmpeg 필요)
const { spawnSync } = require('child_process'), fs = require('fs'), path = require('path');
const DIR = path.join(__dirname, '..', '..', 'sound', 'candidates'), RAW = path.join(DIR, 'raw');
const name = process.argv[2] || 'typing', len = Number(process.argv[3]) || 0.08;
fs.mkdirSync(RAW, { recursive: true });
for (const f of fs.readdirSync(DIR).filter(f => f.startsWith(name + '_') && f.endsWith('.mp3'))) {
  const p = path.join(DIR, f), raw = path.join(RAW, f);
  if (!fs.existsSync(raw)) fs.copyFileSync(p, raw);
  // 앞의 조용한 부분을 걷어 내고 → len 초만 → 끝을 부드럽게 → 크기 맞춤
  const af = `silenceremove=start_periods=1:start_threshold=-45dB,atrim=0:${len},afade=t=out:st=${(len * 0.5).toFixed(3)}:d=${(len * 0.5).toFixed(3)},loudnorm=I=-20:TP=-2`;
  const r = spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', raw, '-af', af, '-ar', '44100', '-b:a', '128k', p], { encoding: 'utf8' });
  console.log(f, r.status === 0 ? '잘랐음' : '실패 ' + r.stderr);
}
