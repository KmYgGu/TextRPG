// [추가 2026-11-26] 이야기 팩(확장팩). 작가 요청(t17): 모험을 시작할 때 고른 팩만, 길을 걷다 확률로 그 이야기를 타게 된다.
// 새 팩을 더하는 법은 스토리팩_구조.md / 늘리는방법.txt 27번.
//   id          팩 이름표(바꾸지 말 것 — 저장에 들어간다)
//   name        화면에 보이는 이름(언제든 바꿔도 된다)
//   desc        새 모험 화면의 한 줄 설명
//   difficulty  early(초반) · mid(중반) · late(후반) — gate 를 비우면 난이도별 기본 문턱(js/wander.js R.PACK_DIFFICULTY)
//   gate        들어갈 수 있게 되는 문턱: { day: 며칠째 이상, encs: 넘긴 만남 수, levels: 성장 횟수, xp: 얻은 경험 합 }
//   chance      문턱을 넘은 뒤 길을 한 걸음 걸을 때마다의 확률: base + ramp × (그동안 굴린 횟수), 최대 max
//   entry       팩이 시작되는 장면 / entryTimeTo: 시작할 때 그 시각까지 시간을 흘려보냄(없으면 그대로)
//   chapter     이 팩의 장면이 든 장 파일 순서(0 = data/A1.js) — 결말(end)에 닿으면 팩을 마치고 길로 돌아온다
//   returnTo    마친 뒤 돌아올 길 장면(없으면 data/wander.js 의 after)
//   encounters  이 팩 안에서만 나오는 인카운트(팩에 들어가기 전·마친 뒤의 길에서는 안 나온다)
//   exclude     이 팩 안에서는 나오지 않게 할 인카운트
// [수정 2026-11-26] 2장(t-9)과 함께 더한 칸 — 모두 없어도 된다
//   unlock      이 팩의 결말을 한 번이라도 본 뒤에야 새 모험 화면에서 켤 수 있다(잠겨 있으면 🔒 안내). 기록은 판 저장과 따로(textrpg.meta) — 처음부터·새 모험에도 남는다
//   after       같은 판에 그 팩도 켰다면, 그 팩을 마친 뒤에만 이 팩이 열린다
//   follows     { 팩: [결말…] } — 그 팩이 이 결말로 끝나면 길을 거치지 않고 곧장 이 팩으로 들어간다
// [편집기] 고친 줄이 달라져 원래 자리를 찾지 못한 설명글:
//   // 성문 앞에서 끝내면 곧장 이어진다
RPG.addStoryPack({
  id: 'village',
  series: 'blackCastle',
  seriesName: '잔영 데일리 아리아',
  cover: 'village',
  seriesDesc: '모두가 원하는 세상, 그런 세상에서 살 수 있을까',
  opening: 0.2, // 특성 소개 직후 마을 여정으로 바로 시작할 확률
  name: '이름 모를 마을',
  desc: '밤길 끝의 불빛. 이름을 묻지 않는 마을에서 하루를 보낸다.',
  difficulty: 'early',
  gate: {},
  chance: { base: 0.2, ramp: 0.15, max: 1 }, // 첫 걸음 20%, 걸을 때마다 +15%p → 늦어도 7걸음째에는 들어간다
  entry: 'journey',
  entryTimeTo: '00:30', // 밤길(00:30)로 들어가 마을 어귀에서 쓰러지고, 06:30 도랑에서 깬다
  chapter: 0,
  returnTo: 'after',
  // 마을과 1장에 기대는 인카운트: 마을 안(town·inn·alley)의 일들과, 길에서도 나오지만 마을 이야기를 하는 것들
  encounters: [
    'pickpocket',
    'kidReturn',
    'thugs',
    'oldWoman',
    'blackCat',
    'markedDoors',
    'letterReturn',
    'flourSack',
    'nameWriter',
    'bard',
    'refugeeFire',
    'runawayReturn',
    'hunter',
    'admirer'
  ],
  exclude: []
});

// [추가 2026-11-26] 2장(t-9). 이름·설명·첫 장면에서 목적지(산 위의 검은 성)를 말하지 않는다 — 소문과 도착으로 조금씩 드러난다(작가 요청)
RPG.addStoryPack({
  id: 'aimlessRoad',
  series: 'blackCastle',
  nights: true, // [추가 2026-11-28] 이 팩 안에서도 밤샘(잠 없이 새벽을 넘기면 기력 -1) — js/wander.js
  name: '목적지가 없는 길',
  desc: '어디로 이어지는지 아무도 말해 주지 않는 길. 걷다 보면 알게 될지도 모른다.',
  difficulty: 'mid',
  chance: { base: 0.15, ramp: 0.1, max: 1 },
  entry: 'ar_start',
  chapter: 1,
  returnTo: 'after',
  unlock: 'village', // 「이름 모를 마을」을 어떤 결말로든 한 번 끝내야 켤 수 있다
  after: 'village', // 같은 판에 마을도 켰다면 마을을 마친 뒤에
  follows: { village: ['castle'] }, // 마을을 '성으로 가는 길'로 끝내면 곧장 이어진다
  encounters: [],
  exclude: []
});

// [추가 2026-12-05] 3장(작가 답 2026-12-05): 성 안(식구 다섯) 또는 산 아래의 모집령. 2장을 성문 앞에서 끝내면(두 사람·혼자) 곧장 이어지고,
// 그 밖의 결말(두고 간 빵·돌아섬·안개에 밀려남)이나 2장 없이 들어오면 모집령부터 시작한다. 갈림은 data/A3.js 의 c3_start.
RPG.addStoryPack({
  id: 'castleDoor',
  series: 'blackCastle',
  name: '문이 열린 뒤',
  desc: '문이 열리면 긴 식탁이, 닫히면 산 아래의 종소리가 기다린다.',
  difficulty: 'mid',
  chance: { base: 0.15, ramp: 0.1, max: 1 },
  entry: 'c3_start',
  chapter: 2,
  returnTo: 'after',
  unlock: 'aimlessRoad', // 「목적지가 없는 길」을 어떤 결말로든 한 번 끝내야 켤 수 있다
  after: 'aimlessRoad', // 같은 판에 2장도 켰다면 2장을 마친 뒤에
  follows: {
    aimlessRoad: ['gateTwo', 'gateAlone']
  },
  encounters: [],
  exclude: []
});

RPG.addStoryPack({
  id: 'earthSpring',
  series: 'earthVoyage',
  seriesName: '전설의 슈퍼 사이어인!',
  revision: 4,
  legacyFlagPrefix: 'earth',
  name: '별이 사라지기 전',
  cover: 'earthSpring',
  desc: '꽃놀이가 한창인 지구에 커다란 우주선이 내려왔다. 남쪽 은하에서 피난 온 사람들이 사이어인의 왕자를 찾는다.',
  difficulty: 'early',
  gate: {},
  opening: 0.2,
  chance: { base: 0.2, ramp: 0.15, max: 1 },
  entry: 'earthPicnic',
  chapter: 3,
  overnight: true,
  deadlineMinutes: 720,
  timeHintThresholds: [5, 10, 20],
  follows: { village: ['road', 'forest'] },
  returnTo: 'after',
  encounters: ['orbitIce', 'orbitDrift', 'orbitCall', 'willowBus', 'willowBoat'],
  exclude: []
});

RPG.addStoryPack({
  id: 'earthKingdom',
  series: 'earthVoyage',
  name: '왕국의 첫날',
  desc: '수색선이 떠난 뒤, 붉은 지붕 사이로 난 길을 따라간다.',
  chapter: 4,
  entry: 'earthLand',
  after: 'earthSpring',
  follows: { earthSpring: ['earthArrived'] },
  chance: { base: 0, ramp: 0, max: 0 },
  opening: 0,
  overnight: true,
  timeHintThresholds: [5, 10, 20],
  encounters: [],
  exclude: []
});
