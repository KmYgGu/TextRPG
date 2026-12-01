// 효과음. 어떤 소리가 나는지는 글(전투 기록·결과 줄)에 붙은 sfx 이름이 정하고, 여기서는 틀기만 한다.
// 소리 파일: sound/candidates/<이름>_<번호>.mp3 (tools/sfx/make.js 가 만든 후보). 고르기: sound/candidates/pick.html
(function (R) {
  // 게임에서 쓰는 후보 번호. 바꾸려면 숫자만 고친다. '다른이름:번호' 는 그 소리를 빌려 쓴다.
  R.SOUND_PICK = {
    hit_weapon: 1, hit_fist: 2, miss: 2, hurt: 2, guard: 4, armor_absorb: 2, persuade: 4, magic_cast: 3, flee: 2,
    weapon_break: 4, enemy_down: 2, battle_start: 1, win: 1, lose: 'gameover:3', gameover: 3, levelup: 1,
    coin_gain: 1, penalty: 3, heal: 4, curse: 1, purify: 3,
    item_get: 4, item_lost: 4, equip: 1, shop_open: 4, trade: 1, repair: 2, time_pass: 4,
    choice: 4, locked: 2, codex: 2, trait: 2,
    typing: 1, // 글자가 나올 때(R.tick)
    heartbeat: 1 // [추가 2026-11-27] 체력이 바닥일 때 내 차례마다. 고르기 전
  };
  // [2026-11-27] encounter·forget 은 만들었지만 쓰지 않는다(작가: 빨리 할 때 거슬린다). penalty 는 3차.
  // 한꺼번에 여러 소리가 겹치면(글 바로 보기 등) 앞에 있는 것 하나만
  R.SOUND_ORDER = ['gameover', 'lose', 'win', 'levelup', 'curse', 'purify', 'weapon_break', 'enemy_down', 'hurt', 'heartbeat', 'penalty', 'battle_start',
    'magic_cast', 'hit_weapon', 'hit_fist', 'armor_absorb', 'guard', 'miss', 'persuade', 'flee', 'repair', 'trade', 'item_get', 'item_lost', 'coin_gain', 'heal',
    'equip', 'shop_open', 'codex', 'time_pass', 'trait', 'choice', 'locked'];
  R.soundFile = (name) => {
    const v = R.SOUND_PICK[name]; if (v === undefined) return null;
    const [n, k] = typeof v === 'string' ? v.split(':') : [name, v];
    return `sound/candidates/${n}_${k}.mp3`;
  };
  // 결과 줄 여럿 중 소리 하나
  R.sfxOf = (list) => { const have = new Set((list || []).map(x => x && x.sfx).filter(Boolean)); return R.SOUND_ORDER.find(n => have.has(n)) || null; };

  R.soundOn = true; R.soundVol = 0.6;
  const cache = {}; // 한 번 만든 소리는 다시 쓴다
  let wait = null;
  R.play = (name) => {
    if (!name || !R.soundOn || !globalThis.Audio || !R.soundFile(name)) return;
    if (!wait) { wait = new Set(); setTimeout(flush, 0); }
    wait.add(name);
  };
  function flush() {
    const name = R.SOUND_ORDER.find(n => wait.has(n)); wait = null;
    if (!name) return;
    const a = cache[name] || (cache[name] = new Audio(R.soundFile(name)));
    a.volume = R.soundVol; a.currentTime = 0;
    a.play().catch(() => { /* 첫 클릭 전이거나 파일 없음 */ });
  }
  // [2026-11-27] 타이핑 소리: 글자가 나올 때 view-text 가 부른다. 다른 소리와 겹쳐도 되고, 너무 잦지 않게 간격을 둔다.
  R.tickOn = true;
  const TICK_GAP = 55, TICK_VOL = 0.35, ticks = []; let tickAt = 0, tickI = 0;
  R.tick = () => {
    if (!R.soundOn || !R.tickOn || !globalThis.Audio || !R.soundFile('typing')) return;
    const now = performance.now(); if (now - tickAt < TICK_GAP) return; tickAt = now;
    if (!ticks.length) for (let i = 0; i < 4; i++) ticks.push(new Audio(R.soundFile('typing'))); // 겹쳐 울릴 몫, 한 번만 만든다
    const a = ticks[tickI++ % ticks.length];
    a.volume = R.soundVol * TICK_VOL; a.playbackRate = 0.9 + Math.random() * 0.2; a.currentTime = 0;
    a.play().catch(() => {});
  };
})(globalThis.RPG = globalThis.RPG || {});
