// 효과음 후보 만들기 (ElevenLabs 효과음 생성)
// 키: TextRPG/.env 에  ELEVENLABS_API_KEY=키  한 줄 (또는 환경 변수). .env 는 올리지 않는다(.gitignore).
// 실행: node tools/sfx/make.js            → 아직 없는 후보만 만든다(다시 돌려도 크레딧을 두 번 쓰지 않음)
//       node tools/sfx/make.js hit_fist   → 그 소리만
// 결과: sound/candidates/<이름>_1~4.mp3, sound/candidates/list.js, 쓴 크레딧은 끝에 출력
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const OUT = path.join(ROOT, 'sound', 'candidates');
const TAKES = 4;

// [이름, 쓰는 곳, 만들 때 설명, 길이(초)]
const LIST = [
  ['hit_weapon', '무기로 공격 적중', 'short sword slash hitting flesh, single hit', 0.8],
  // [2차 11-27] hit_fist·guard·persuade 는 1차가 거의 안 들림, hurt 는 신음 빼기, weapon_break 는 삽질처럼 들림 → 1차는 old_v1/
  ['hit_fist', '맨손 공격', 'loud punchy fist impact hitting a body, clear and close', 0.6, 0.75],
  ['miss', '공격이 빗나감', 'quick whoosh of a swing missing, air only', 0.6],
  ['hurt', '내가 맞음(체력 감소)', 'sharp heavy impact thud with a deep bass hit, taking damage, no voice', 0.7, 0.75],
  ['guard', '방어', 'loud hard knock of a strike blocked by a wooden shield, clear', 0.7, 0.75],
  ['armor_absorb', '방어구가 피해를 막음', 'blade glancing off metal armor, clank', 0.7],
  ['magic_cast', '마법 사용', 'short mystical shimmer of a spell being cast', 1.2],
  ['persuade', '회유 시도', 'short gentle two note harp pluck, calm and hopeful, clear', 1.0, 0.75],
  ['flee', '도망', 'hurried footsteps running away on dirt', 1.5],
  ['weapon_break', '무기가 부서짐', 'sharp splintering snap of a wooden staff breaking in half, crisp crack, no digging', 0.8, 0.75],
  ['enemy_down', '적이 쓰러짐', 'body collapsing onto dirt ground', 1.0],
  ['battle_start', '전투 시작', 'tense single low war drum hit with short tail', 1.2],
  ['win', '승리 표시', 'short triumphant low brass sting, medieval', 1.8],
  ['lose', '(안 씀 → gameover)', 'dark descending low tone, somber', 1.8],
  ['gameover', '게임오버', 'deep church bell toll slowly fading', 3.0],
  ['levelup', '레벨업', 'warm rising chime, magical, short', 1.5],
  ['coin_gain', '돈 증가', 'a few coins dropping into a leather pouch', 0.8],
  ['coin_loss', '(안 씀 → penalty)', 'single coin clink sliding away on wood', 0.8],
  // [3차] 2차(low muted thump)는 들리지 않음 → old_v2/
  ['penalty', '불이익(체력·기력·돈이 줄어듦)', 'clear short descending two note tone, negative game feedback, bright mid range, clearly audible', 0.8, 0.8],
  // 3·4순위
  ['item_get', '물건 얻음', 'leather bag rustle as an item is put inside, clear', 0.8, 0.75],
  ['item_lost', '물건 잃음·버림', 'small wooden object dropped on a wooden floor, clear knock', 0.7, 0.75],
  ['equip', '장착', 'leather strap and metal buckle being tightened', 0.8, 0.75],
  ['shop_open', '상점 들어감', 'wooden door creaking open with a small shop bell ringing', 1.5, 0.75],
  ['trade', '사고팔기 성사', 'a few coins counted onto a wooden counter', 1.0, 0.75],
  ['repair', '대장간 수리', 'blacksmith hammer striking an anvil twice, ringing metal', 1.2, 0.75],
  ['encounter', '(안 씀)', 'sudden rustle in bushes, startling, close', 1.0, 0.75],
  ['time_pass', '시간이 바뀜', 'soft wind chime with distant birds, gentle', 2.0, 0.6],
  ['choice', '선택지 누름', 'soft paper page tap click, short', 0.5, 0.8],
  ['locked', '잠긴 선택지 누름', 'dull muted wooden thunk of a locked door handle, short', 0.5, 0.8],
  ['codex', '도감 새 항목', 'quill pen scribbling quickly on parchment', 1.0, 0.75],
  ['trait', '시작 특성 뽑기', 'playing cards shuffling then one card flipped onto a table', 1.5, 0.75],
  // 글자가 나올 때. 만든 뒤 tools/sfx/tick.js 로 앞의 '톡' 한 번만 잘라 쓴다
  ['typing', '글자가 나올 때(타이핑)', 'single very short soft quill pen tick on paper, one tap only, dry, close', 0.5, 0.8],
  // [2차] 1차(낮고 먹먹한 쿵쿵)는 들리지 않음 → old_v1/
  ['heartbeat', '체력이 바닥일 때(내 차례마다)', 'heartbeat sound effect, two sharp punchy thumps like knocking on a wooden door, lub dub, clearly audible on small phone speakers, mid range, no music', 1.0, 0.85],
  ['forget', '(안 씀)', 'faint airy whisper fading away, ghostly, soft', 1.5, 0.6],
  ['heal', '체력·기력 회복', 'soft warm breath with a gentle chime', 1.2],
  ['curse', '저주에 걸림', 'eerie whisper over a low ominous hum', 1.8],
  ['purify', '정화(성당·성수)', 'bright holy bell, airy and clean', 1.8],
];

function key() {
  if (process.env.ELEVENLABS_API_KEY) return process.env.ELEVENLABS_API_KEY.trim();
  const f = path.join(ROOT, '.env');
  if (fs.existsSync(f)) { const m = /^\s*ELEVENLABS_API_KEY\s*=\s*['"]?([^'"\r\n]+)/m.exec(fs.readFileSync(f, 'utf8')); if (m && !/여기에/.test(m[1])) return m[1].trim(); }
  console.error('키가 없습니다. TextRPG/.env 에 ELEVENLABS_API_KEY=키 를 적어 주세요.'); process.exit(1);
}
const KEY = key();
const api = (p, opt = {}) => fetch('https://api.elevenlabs.io' + p, { ...opt, headers: { 'xi-api-key': KEY, 'Content-Type': 'application/json', ...(opt.headers || {}) } });

async function credits() {
  try { const r = await api('/v1/user/subscription'); if (!r.ok) return null; const j = await r.json(); return { used: j.character_count, limit: j.character_limit }; } catch { return null; }
}

async function make([name, , text, sec, inf], n) {
  const file = path.join(OUT, `${name}_${n}.mp3`);
  if (fs.existsSync(file)) return 'skip';
  const r = await api('/v1/sound-generation', { method: 'POST', body: JSON.stringify({ text, duration_seconds: Math.max(0.5, sec), prompt_influence: inf || 0.5 }) });
  if (!r.ok) throw Error(`${name}_${n}: ${r.status} ${(await r.text()).slice(0, 200)}`);
  fs.writeFileSync(file, Buffer.from(await r.arrayBuffer()));
  return 'made';
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const only = process.argv.slice(2), list = only.length ? LIST.filter(x => only.includes(x[0])) : LIST;
  const before = await credits();
  let made = 0, failed = 0;
  for (const s of list) for (let n = 1; n <= TAKES; n++) {
    try { if ((await make(s, n)) === 'made') { made++; process.stdout.write(`${s[0]}_${n} `); } }
    catch (e) { failed++; console.error('\n실패', e.message); if (/401|quota|credit/i.test(e.message)) { n = TAKES; } }
  }
  fs.writeFileSync(path.join(OUT, 'list.js'), '// tools/sfx/make.js 가 만든다\nglobalThis.SFX_CANDIDATES = ' + JSON.stringify(LIST.map(([name, use, text, sec]) => ({ name, use, text, sec, takes: TAKES })), null, 1) + ';\n');
  const after = await credits();
  console.log(`\n만든 것 ${made}개, 실패 ${failed}개`);
  if (before && after) console.log(`크레딧: ${after.used - before.used} 사용 (이번 달 ${after.used} / ${after.limit}, 남은 것 ${after.limit - after.used})`);
  else console.log('크레딧을 읽지 못했습니다(키에 사용자 정보 읽기 권한이 없음). ElevenLabs 사이트의 사용량에서 확인하세요.');
})();
