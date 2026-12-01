// 장을 가리지 않는 데이터: 무기 · 기술 · 아이템 · 지식 · 적 · 죽음
(function (R) {
  R.SKILLS = {
    // [수정 2026-11-28] 작가: 기술은 배우지 않는다. 장착한 무기가 준다 — 근접 무기는 '센 공격'(기력 + 평소의 내구도), 마법 무기는 마법(마력 + 무기의 내구도).
    // 무기 아이템의 skills 로 정하고, 없으면 속성에 따라 아래 power·thrust·smash·aim 중 하나(js/traits.js R.ART_BY).
    power: { name: '힘껏 베기', type: 'weapon', en: 1, bonus: 1 },
    thrust: { name: '깊이 찌르기', type: 'weapon', en: 1, bonus: 1 },
    smash: { name: '내려치기', type: 'weapon', en: 1, bonus: 1 },
    aim: { name: '겨눠 쏘기', type: 'weapon', en: 1, bonus: 1 },
    ember: { name: '불씨', type: 'magic', elem: 'fire', en: 1, dmg: 2 }, // [수정 2026-11-27] elem: 약점을 찌를 때 쓴다
    frost: { name: '서리 발목', type: 'magic', elem: 'ice', en: 1, dmg: 1, delay: 1 } // [수정 2026-11-28] 서리 맺힌 약초 막대가 준다(예전에는 배웠다)
  };

  // use: 먹거나 쓰는 효과 / throw: 전투에서 던지는 효과 / price: 값(구입가, 최대 3. 없으면 팔 수 없다) / tag: weapon·food (상인이 제값에 사는 기준)
  // equip: 장착 부위 / dur: 내구도 / dmg: 무기 피해 / stack: 겹치는 수
  // slots: 가지고 있으면 늘어나는 칸 / equipSlots: 장착하면 늘어나는 칸 / art: 그림 이름(없으면 자기 id)
  R.ITEMS = {
    sabre: { name: '이 빠진 군도', desc: '전쟁이 남긴 것.', equip: 'weapon', dmg: 1, dur: 6, price: 2, skills: ['power'] },
    sickle: { name: '약초 낫', desc: '풀을 베던 날이다.', equip: 'weapon', dmg: 1, dur: 6, price: 1 },
    club: { name: '장작개비', elem: 'blunt', desc: '없는 것보다는 낫다.', equip: 'weapon', dmg: 1, dur: 3, price: 1 },
    spear: { name: '탈영병의 창', elem: 'pierce', desc: '군번이 긁혀 있다.', equip: 'weapon', dmg: 1, dur: 7, price: 2 },
    greatsword: { name: '외눈의 대검', shop: false, desc: '사람 키만 하다.', equip: 'weapon', dmg: 2, dur: 7, price: 3 },
    sling: { name: '투석끈', elem: 'blunt', desc: '돌은 어디에나 있다. 끈이 삭을 때까지는.', equip: 'weapon', dmg: 1, dur: 6, price: 2, ranged: true },
    staff: { name: '마법 지팡이', elem: 'blunt', desc: '쥐고 있으면 손끝에 불씨가 인다.', equip: 'weapon', tag: 'magic', /* [수정 2026-11-28] 마법은 들고 있어야(내구도도 든다) */ dmg: 1, dur: 3, price: 3, skills: ['ember'] },
    notebook: { name: '빈 쪽지', desc: '기억 하나를 적어 두면 영영 잊지 않는다.', effect: "'나' 화면에서 기억을 적는다", record: true, price: 1 },
    // [추가 2026-11-28] 기억 각인(예전의 기술) → 물건. recordEn: 쓸 때마다 드는 기력(마력), 물건은 닳지 않는다
    bluethread: { name: '푸른 실 바늘', desc: '바늘 끝에 푸른 실이 감겨 있다. 살갗에 그은 글자는 눈을 감아도 보인다.', record: true, recordEn: 2 },
    // [추가 2026-11-28] 서리 발목(예전의 기술) → 마법 무기
    frostrod: { name: '서리 맺힌 약초 막대', elem: 'blunt', desc: '젖은 약초 줄기를 감아 묶은 막대. 쥐면 손끝이 시리다.', equip: 'weapon', tag: 'magic', dmg: 1, dur: 4, price: 3, skills: ['frost'] },
    bread: { name: '호밀빵', desc: '달지 않다.', effect: '체력 +1', use: { hp: 1 }, price: 1, tag: 'food' },
    herb: { name: '지혈초', desc: '씹어서 상처에 붙인다.', effect: '체력 +2', use: { hp: 2 }, price: 1 },
    tonic: { name: '쓴 강장제', desc: '혀가 저린다.', effect: '기력(마력) +3', use: { en: 3 }, price: 1 },
    sand: { name: '눈가루 주머니', desc: '얼굴에 뿌리면 한동안 앞을 못 본다.', effect: '피해 0 · 상대 차례를 크게 늦춤', throw: { delay: 1.5 }, price: 1 },
    firepot: { name: '기름 단지', desc: '불을 붙여 던진다.', effect: '피해 2', throw: { dmg: 2 }, price: 2 },
    crystal: { name: '수정초', shop: false, desc: '마력을 머금는 풀. 세 줌은 있어야 쓸모가 있다.', price: 1 },
    blackflame: { name: '흑염석 가루', shop: false, desc: '비율이 틀리면 역류한다고 들었다.', price: 2 },
    page: { name: '찢긴 책장', desc: '누군가 일부러 뜯어낸 흔적. 앞 장이 없어 배합 비율을 알 수 없다.' },
    candy: { name: '알록달록한 과자', shop: false, desc: '이 세상 것이 아닌 냄새가 난다. 아주 달다.', effect: '체력 +5', use: { hp: 5 }, price: 3, tag: 'food' },
    fang: { name: '들개 송곳니', desc: '누렇고 끝이 닳았다. 마을 상인이 사 줄 것이다.', price: 1 },
    ring: { name: '은가락지', shop: false, desc: '안쪽에 이름이 새겨져 있다. 이 마을에서 유일하게 본 이름이다.', price: 2 }
  };

  R.KNOWLEDGE = {
    burntSign: '마을 이름은 이곳 사람들이 스스로 태웠다',
    ratio: '수정초 세 줌에 흑염석 가루 반 숟갈',
    beastTame: '검은 짐승은 사람을 해치지 않는다',
    raid: '오늘 밤 탈영병들이 마을을 덮친다',
    boss: '외눈은 오른쪽이 보이지 않는다',
    disguise: '모자가 작은 여자는 총을 숨기고 있다'
    // [수정 2026-11-25] castleRumor('모자가 작은 여자가 검은 성으로 짐을 나른다는 소문')를 지웠다 — 작가 답: 데슈타프는 그런 소문이 나지 않게 변장한다. 예전 저장에 남은 것은 js/ui.js 가 이어하기 때 지운다
  };

  // actions.w = 고를 확률의 무게. charged = 준비 동작 뒤에만 나오는 큰 공격.
  R.ENEMIES = {
    // [수정 2026-11-26] dog: 체력 3→2 — 야생 짐승은 2~3(작가 요청: 보스도 최대 5). 남기는 것: 들개 송곳니(값 1). 경험 1
    dog: {
      art: 'dog', bodyElem: 'pierce', fall: '들개의 다리가 꺾였다. 낮은 낑낑거림이 잦아들다, 멎는다.', name: '굶주린 들개', desc: '갈비뼈가 셀 수 있을 만큼 드러났다. 굶주림이 겁을 먹어 치웠다.', hp: 2, en: 5, speed: 5, weak: ['blunt'], grade: 3, death: 'dog',
      intro: '덤불이 갈라지며 들개가 튀어나왔다. 잇몸까지 드러난 이빨 사이로 침이 길게 늘어진다. 굶은 짐승의 다리는 바람보다 빠르다.', remains: { fang: 1 },
      actions: [
        { name: '물기', type: 'body', dmg: 1, w: 4, say: ['들개가 낮게 파고들어 종아리를 물어뜯는다.', '누런 이빨이 번득인다. 팔뚝에서 살이 찢긴다.', '빙글 돌아 들어온 들개가 허벅지를 문다.'] },
        { name: '뒷걸음질', type: 'charge', w: 2, say: ['들개가 귀를 눕히고 물러난다. 뒷다리가 용수철처럼 움츠러든다. 덤벼들 셈이다.'] },
        { name: '목 노리기', type: 'body', dmg: 2, charged: true, w: 1, say: ['들개가 땅을 박차고 뛰어오른다. 뜨거운 입김이 목덜미에 닿는다.'] },
        { name: '으르렁거리기', type: 'guard', w: 2, say: ['들개가 배를 땅에 붙이고 빈틈을 살핀다.', '으르렁거림이 낮게 깔린다. 들개가 옆으로 슬금슬금 돈다.'] },
        { name: '달아나기', type: 'flee', hpBelow: 0, w: 5, say: ['들개가 꼬리를 말고 절뚝이며 덤불 속으로 사라진다.'] }
      ],
      // [수정 2026-11-26] 빵만이 아니라 식량(tag food)이면 무엇이든 — 작가 요청
      talk: [{ t: '먹을 것을 던져 준다', do: { food: -1 }, p: 0.9, yes: '들개가 그것을 물고 사라진다.', no: '들개는 쳐다보지도 않는다.' }]
    },
    // [수정 2026-11-26] scout: 체력 5→3 — 보통 사람은 3쯤(작가 요청). 남기는 것: 누빔옷(값 1, 늘 남음). 경험 1
    scout: {
      art: 'scout', remains: { padded: 1 }, fall: '척후의 창이 먼저 떨어졌다. 무릎이, 그다음에 온몸이 무너진다.', name: '탈영병 척후', desc: '군복 위에 남의 외투를 걸쳤다. 소매가 손등을 덮는다.', hp: 3, en: 2, speed: 4, weak: ['blunt'], grade: 5, weapon: 'spear', dur: 7, money: 2, items: { herb: 1 }, death: 'scout',
      intro: '모닥불 앞의 사내가 벌떡 일어났다. 창끝이 흔들림 없이 내 가슴을 찾아온다. 사람을 찔러 본 손이다.',
      actions: [
        { name: '찌르기', type: 'weapon', dmg: 1, w: 4, say: ['창이 짧게 찔러 들어온다. 쇠가 옆구리를 스친다.', '짧은 기합과 함께 창끝이 어깨를 파고든다.', '한 발 내디딘 척후가 허벅지를 노려 찌른다.'] },
        { name: '창을 당겨 잡기', type: 'charge', w: 2, say: ['척후가 창을 귀 옆까지 깊이 당긴다. 뒷발이 흙을 파고든다. 크게 온다.'] },
        { name: '꿰뚫기', type: 'weapon', dmg: 2, charged: true, w: 1, say: ['온몸의 무게를 실은 창이 곧장 뻗어 온다.'] },
        { name: '걷어차기', type: 'body', dmg: 1, w: 1, say: ['군홧발이 배를 걷어찬다. 숨이 턱 막힌다.', '흙먼지와 함께 발길질이 날아온다.'] },
        { name: '창대로 막기', type: 'guard', w: 2, say: ['척후가 창대를 가로로 세우고 한 걸음 물러선다.', '척후의 눈이 가늘어진다. 창대가 앞을 막아선다.'] },
        { name: '지혈초 쓰기', type: 'item', item: 'herb', w: 2, say: '척후가 지혈초를 질겅질겅 씹어 상처에 뱉어 붙인다.' }
      ],
      talk: [
        { t: '같은 연대였다고 둘러댄다', need: { trait: { lie: 1 } }, p: 0.6, yes: '"…어느 연대였어." 척후가 창을 내린다.', no: '"그래서 뭐. 다 끝났어."' },
        { t: '돈을 쥐여 준다', do: { money: -1 }, p: 0.5, yes: '척후가 돈을 챙기고 못 본 척한다.', no: '"이게 다야?"' }
      ]
    },
    // [수정 2026-11-26] hagen: 1장 보스. 체력 5 그대로(최대치). 경험 3(보스). 남기는 것: 찌그러진 흉갑(값 3, 늘 남음)
    hagen: {
      art: 'hagen', remains: { plate: 1 }, fall: '대검이 땅을 울리며 떨어진다. 외눈의 남은 눈에서 빛이 꺼져 간다.', name: '외눈', desc: '이름은 부하들도 모른다. 오른쪽 눈의 흉터가 불빛에 번들거린다.', hp: 5, en: 3, speed: 3, guard: 2, grade: 8, /* [추가 2026-11-27] 등급: 산적 우두머리 */ weapon: 'greatsword', dur: 7, money: 3, items: { tonic: 1, herb: 1 }, death: 'hagen', xp: 3,
      intro: '외눈이 대검을 어깨에서 내렸다. 칼끝이 닿은 돌바닥에 금이 갔다. 저것에 제대로 맞으면 두 번째는 없다.',
      actions: [
        { name: '옆으로 베기', type: 'weapon', dmg: 2, w: 4, say: ['대검이 바닥을 쓸며 무겁게 돌아온다. 피한다고 피했는데 늦었다.', '바람이 먼저 밀려오고, 쇳덩이가 뒤따른다.', '횃불이 휘청할 만큼 큰 칼바람이 옆구리를 덮친다.'] },
        { name: '대검 치켜들기', type: 'charge', w: 3, say: ['외눈이 대검을 머리 위로 천천히 치켜든다. 칼날이 달을 가린다.'] },
        { name: '내려찍기', type: 'weapon', dmg: 3, charged: true, w: 1, say: ['대검이 떨어진다. 밤하늘이 통째로 무너지는 것 같다.'] },
        { name: '칼등으로 막기', type: 'guard', w: 2, say: ['외눈이 문짝만 한 칼등 뒤로 몸을 숨긴다.', '대검이 벽처럼 세워진다. 그 너머에서 한 눈만 빛난다.'] },
        { name: '지혈초 쓰기', type: 'item', item: 'herb', w: 3, say: '외눈이 지혈초를 으깨 상처에 문지른다.' },
        { name: '손아귀로 조르기', type: 'body', dmg: 1, w: 1, say: ['솥뚜껑 같은 손이 멱살을 움켜쥐고 들어 올린다. 발끝이 땅에서 떨어진다.'] }
      ],
      talk: [
        { t: '보이지 않는 오른쪽에서 말을 건다', need: { know: 'boss' }, p: 0.4, yes: '외눈이 멈춘다. "…그걸 아는 놈은 오랜만이군. 오늘은 물러간다."', no: '"안다고 피할 수 있는 건 아니야."' },
        { t: '가진 돈을 내민다', do: { money: -3 }, p: 0.5, yes: '"목숨값치고는 싸군." 외눈이 등을 돌린다.', no: '"시체한테서 가져가도 같은 돈이야."' }
      ]
    }
  };

  // hint = 죽음 도감에 남아 다음 판을 돕는 글
  R.DEATHS = {
    wounds: { name: '상처를 덮어 둔 사람', hint: '체력이 바닥일 때 무리하면 그대로 끝난다.' },
    exhaust: { name: '빈 주먹', hint: '기력 없이 휘두른 맨손은 자기 목숨을 깎는다.' },
    dog: { name: '들개의 저녁', hint: '빠른 상대는 두 번씩 문다. 굶주린 것은 먹을 것으로 달랠 수 있다.' },
    scout: { name: '창끝의 이름 없는 사람', hint: '창을 깊이 당기면, 다음은 반드시 막아야 한다.' },
    hagen: { name: '두 동강', hint: '대검을 치켜든 다음에는 절대 맨몸으로 서 있지 말 것.' },
    well: { name: '우물 바닥', hint: '끊어질 듯한 밧줄은 끊어진다.' },
    backfire: { name: '역류', hint: '배합 비율을 모른 채 흑염석을 섞으면 안 된다. 아는 사람이 있다.' },
    beast: { name: '붉은 눈', hint: '해치지 않는 것에게 먼저 칼을 들이대지 말 것.' },
    stew: { name: '마지막 만찬', hint: '공짜로 주는 음식에서 쓴 냄새가 나면 먹지 말 것.' },
    name: { name: '이름을 부른 죄', hint: '이 마을에서 이름을 캐묻는 자는 살아남지 못한다. 물을 거라면 사람이 없는 곳에서.' },
    gun: { name: '모자 아래', hint: '변장한 사람의 모자를 벗기려 들지 말 것.' },
    asleep: { name: '마구간의 잠', hint: '밤이 온다는 걸 알면서 잠들지 말 것.' },
    arrow: { name: '등에 꽂힌 화살', hint: '들판은 달아나는 사람에게 너무 넓다.' }
  };
})(globalThis.RPG = globalThis.RPG || {});
