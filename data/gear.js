// 방어구와, 장비에 붙는 추가 효과·저주. 게임 화면은 이 수치를 설명하지 않는다(글과 느낌으로만 알게 한다).
// 물건의 armor: 막아 주는 피해 / fx: 고유 효과. 쓸 수 있는 효과는 js/gear.js 맨 위 참고.
(function (R) {
  Object.assign(R.ITEMS, {
    // [추가 2026-11-28] material: 방어구 재질(cloth 천 · leather 가죽 · metal 쇠) — 가죽 상인은 천·가죽만 다룬다
    vest: { name: '가죽 조끼', material: 'leather', desc: '몸에 착 붙는다. 움직일 때 소리가 나지 않는다.', equip: 'armor', armor: 1, dur: 3, price: 1, fx: { dodge: 0.12 } },
    padded: { name: '누빔옷', material: 'cloth', desc: '솜이 두툼하다. 주먹질 정도는 이불 속 일 같다.', equip: 'armor', armor: 1, dur: 4, price: 1, fx: { resist: { blunt: 1 } } },
    chain: { name: '사슬 셔츠', material: 'metal', desc: '고리 하나하나가 서로를 놓지 않는다. 칼날이 미끄러진다.', equip: 'armor', armor: 1, dur: 5, price: 2, fx: { resist: { slash: 1 } } },
    thorn: { name: '가시 외투', material: 'cloth', desc: '안감은 부드럽고 겉은 아무도 만지고 싶어 하지 않는다.', equip: 'armor', armor: 1, dur: 4, price: 2, fx: { thorns: 0.4 } },
    ashrobe: { name: '재투성이 로브', material: 'cloth', desc: '한 번 탄 천은 두 번 타지 않는다고 한다.', equip: 'armor', armor: 1, dur: 4, price: 2, fx: { resist: { fire: 1, ice: 1, magic: 1 } } },
    plate: { name: '찌그러진 흉갑', material: 'metal', desc: '송곳니도 창끝도 이 앞에서는 망설인다. 무겁다.', equip: 'armor', armor: 1, dur: 7, price: 3, fx: { resist: { pierce: 1 }, speed: -1 } },
    holywater: { name: '성수', desc: '눈물처럼 맑다. 몸에 들러붙은 것을 씻어 낸다고 한다.', effect: '', use: { purify: true }, price: 2 }
  });
  Object.assign(R.ART, { vest: { glyph: '🦺' }, padded: { glyph: '🧥' }, chain: { glyph: '⛓️' }, thorn: { glyph: '🌵' }, ashrobe: { glyph: '👘' }, plate: { glyph: '🛡️' }, holywater: { glyph: '💧' } });

  // 추가 효과: 이름 앞에 붙는다. traits 는 장착한 동안 그 특성을 더해 준다.
  R.AFFIXES = {
    strong: { name: '억센', on: ['weapon', 'armor'], traits: { strength: 1 }, hint: '쥐면 팔에 힘이 돈다.' },
    swift: { name: '재빠른', on: ['armor'], traits: { agility: 1 }, hint: '걸치면 걸음이 가벼워진다.' },
    charming: { name: '고운', on: ['armor'], traits: { beauty: 1 }, hint: '이상하게도, 누가 입어도 어울린다.' },
    awing: { name: '위압하는', on: ['weapon', 'armor'], traits: { charisma: 1 }, hint: '보는 사람이 먼저 눈을 피한다.' },
    wakeful: { name: '깨어 있는', on: ['armor'], traits: { sense: 1 }, hint: '위험이 다가오면 옷깃이 선다.' },
    keen: { name: '겨눈', on: ['weapon'], traits: { shoot: 1 }, hint: '가고 싶은 곳을 스스로 안다.' },
    dark: { name: '밤을 본', on: ['weapon', 'armor'], traits: { night: 1 }, hint: '어둠 속에서 희미하게 빛난다.' },
    lucky: { name: '복스러운', on: ['weapon', 'armor'], traits: { blessed: 1 }, hint: '안쪽에 작은 네잎클로버가 수놓아져 있다.' },
    sturdy: { name: '질긴', on: ['weapon', 'armor'], fx: { keep: 0.3 }, hint: '흠집이 저절로 아무는 것 같다.' }
  };
  // 저주: 장착하면 벗을 수 없다. 정화하거나 부서지면 풀린다. ('저주받음' 특성과는 다르다)
  R.CURSES = {
    heavy: { name: '짓누르는', fx: { speed: -1 }, feel: '어깨가 바닥으로 끌려 내려간다.' },
    hungry: { name: '스스로를 갉는', wear: 2, feel: '안쪽에서 무언가 사각사각 씹는 소리가 난다.' },
    thirsty: { name: '목마른', fx: { drain: 1 }, feel: '닿은 자리부터 기운이 빨려 나간다.' },
    muttering: { name: '중얼거리는', fx: { talk: -0.15 }, feel: '귓가에서 누군가 내 말을 흉내 낸다.' },
    beckoning: { name: '부르는', fx: { luck: -0.08 }, feel: '등 뒤에서 무언가가 따라오기 시작했다.' }
  };
})(globalThis.RPG = globalThis.RPG || {});
