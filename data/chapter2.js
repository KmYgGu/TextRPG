// '편집기 실행.bat' 으로 고칠 수 있다. 직접 고칠 때는 늘리는방법.txt 참고. (설명글 // 은 편집기로 저장해도 남는다)
// [추가 2026-11-26] 2장 '목적지가 없는 길'(이야기 팩 aimlessRoad, data/storypacks.js). 작가 요청(t-9): 2장은 산 위의 검은 성으로 가는 길 자체가 이야기.
// 구조: ar_start(갈림)가 1장 결말 표시(end_village_…)로 시작을 고른다 → A 그녀와 동행(시험 20개 중 5개, 카드 묶음 deshTest) / B 혼자 소문 추적(카드 묶음 rumorSrc) / C 소문을 못 들으면 @pause(팩을 마치지 않고 길로).
// 숨은 점수: trust.deshTest(시험마다 +1 / 0 / -1·-2). ar_judge 에서 5 이상이면 합격. 진짜 이름은 쓰지 않는다 — 글의 {가명} 자리에 판마다 다른 가명이 들어간다.
// [수정 2026-11-26] 그녀를 팔아넘기는 선택지는 조건부(build1.js sell): 수상한 점 증거(evAny, 둘 이상 ev2 — ar_ev*)가 있으면 확정, 없으면 거짓말 특성으로 확률(ar_sellLie/ar_sellFail), 둘 다 없으면 잠김.
// [수정 2026-11-26] 유혹 선택지(나쁘지만 당장 이득: 돈·물건·경험·기력, 대가는 점수), 엿보기(ar_peek*), 훔쳐 달아나기(소매치기 단계별 ar_stole1~3 / 들키면 ar_caught). 시작 점수 성 +3, 혼자 걷는 길 재회 +2 — 유혹 하나쯤은 만회할 수 있게. 동행 혜택은 js/companion.js.
// 자세한 설명은 스토리팩_구조.md. 편집기로 저장하면 이 설명글은 사라진다(수정기록.md 참고).
RPG.addChapter({
  title: '목적지가 없는 길',
  start: 'ar_start',
  startTime: '08:00',
  aliases: [
    '그레타',
    '한나',
    '엘자',
    '클라라',
    '프리다',
    '마르타',
    '로자',
    '이다',
    '넬레',
    '리자',
    '베르타',
    '우테',
    '질케',
    '카롤라',
    '엠마',
    '아다'
  ],
  decks: {
    deshTest: {
      cards: [
        'ar_t01',
        'ar_t02',
        'ar_t03',
        'ar_t04',
        'ar_t05',
        'ar_t06',
        'ar_t07',
        'ar_t08',
        'ar_t09',
        'ar_t10',
        'ar_t11',
        'ar_t12',
        'ar_t13',
        'ar_t14',
        'ar_t15',
        'ar_t16',
        'ar_t17',
        'ar_t18',
        'ar_t19',
        'ar_t20'
      ],
      n: 5
    },
    rumorSrc: {
      cards: ['ar_s1', 'ar_s2', 'ar_s3', 'ar_s4', 'ar_s5', 'ar_s6'],
      n: 4
    }
  },
  scenes: {
    ar_evDisguise: {
      title: '수상한 점 — 모자',
      on: { flag: 'evDisguise' },
      text: ['쫓기는 사람의 버릇은 같은 처지의 사람이 안다. 모자는 머리에 비해 너무 작았고, 그 안에 밀어 넣은 머리칼 한 가닥이 빠져나와 있었다.', '길목마다 그녀는 사람보다 장대와 창끝을 먼저 살폈다. {멈춤}{붉게:변장이었다.}'],
      choices: [
        {
          t: '모르는 척 다시 걷는다',
          go: 'ar_go',
          show: { not: 'evAny' },
          do: { flag: 'evAny' },
          enc: { p: 0.3, types: ['road', 'field', 'forest', 'mountain'] }
        },
        {
          t: '모르는 척 다시 걷는다',
          go: 'ar_go',
          show: { flag: 'evAny' },
          do: { flag: 'ev2' },
          enc: { p: 0.3, types: ['road', 'field', 'forest', 'mountain'] }
        }
      ]
    },
    ar_evPowder: {
      title: '수상한 점 — 손끝',
      on: { flag: 'evPowder' },
      text: ['빵을 받아 들 때 그녀의 손끝에서 희미하게 매캐한 냄새가 났다. 빵 냄새로 덮으려 한 냄새.', '{속삭임:화약이었다.} 그녀는 내가 코를 킁킁대는 것도 모르고 하품을 했다.'],
      choices: [
        {
          t: '모르는 척 다시 걷는다',
          go: 'ar_go',
          show: { not: 'evAny' },
          do: { flag: 'evAny' },
          enc: { p: 0.3, types: ['road', 'field', 'forest', 'mountain'] }
        },
        {
          t: '모르는 척 다시 걷는다',
          go: 'ar_go',
          show: { flag: 'evAny' },
          do: { flag: 'ev2' },
          enc: { p: 0.3, types: ['road', 'field', 'forest', 'mountain'] }
        }
      ]
    },
    ar_evGun: {
      title: '수상한 점 — 망토',
      on: { flag: 'evGun' },
      text: ['걸을 때마다 망토 왼쪽 자락이 반 박자 늦게 따라왔다. 무거운 것이 들어 있다. 쇠, 그것도 손에 익은 쇠.', '그녀는 앉을 때도 왼쪽을 바닥에 대지 않았다. {멈춤}늘 꺼낼 수 있는 쪽으로.'],
      choices: [
        {
          t: '모르는 척 다시 걷는다',
          go: 'ar_go',
          show: { not: 'evAny' },
          do: { flag: 'evAny' },
          enc: { p: 0.3, types: ['road', 'field', 'forest', 'mountain'] }
        },
        {
          t: '모르는 척 다시 걷는다',
          go: 'ar_go',
          show: { flag: 'evAny' },
          do: { flag: 'ev2' },
          enc: { p: 0.3, types: ['road', 'field', 'forest', 'mountain'] }
        }
      ]
    },
    ar_evAlias: {
      title: '수상한 점 — 이름',
      on: { flag: 'evAlias' },
      text: ['지난 주막에서 누군가 {가명}가 아닌 처음 듣는 이름으로 그녀를 불렀다.  그녀는 대답하지 않았지만, 아주 잠깐 고개가 돌아갔다.', '{흐려짐:그 이름을 부른 사람은 다음 날 아침 보이지 않았다.} 아마 먼저 떠났을 것이다.'],
      choices: [
        {
          t: '모르는 척 다시 걷는다',
          go: 'ar_go',
          show: { not: 'evAny' },
          do: { flag: 'evAny' },
          enc: { p: 0.3, types: ['road', 'field', 'forest', 'mountain'] }
        },
        {
          t: '모르는 척 다시 걷는다',
          go: 'ar_go',
          show: { flag: 'evAny' },
          do: { flag: 'ev2' },
          enc: { p: 0.3, types: ['road', 'field', 'forest', 'mountain'] }
        }
      ]
    },
    ar_evPapers: {
      title: '수상한 점 — 통행증',
      on: { flag: 'evPapers' },
      text: ['불빛 밖 어둠에서도 눈은 잘 보였다. 그녀가 망토 안쪽 솔기를 뜯고 종이 몇 장을 꺼내 세어 보고 있었다.', '통행증이었다. 넉 장. {멈춤}얼굴 그림은 다 같았고, 이름은 다 달랐다.'],
      choices: [
        {
          t: '모르는 척 다시 걷는다',
          go: 'ar_go',
          show: { not: 'evAny' },
          do: { flag: 'evAny' },
          enc: { p: 0.3, types: ['road', 'field', 'forest', 'mountain'] }
        },
        {
          t: '모르는 척 다시 걷는다',
          go: 'ar_go',
          show: { flag: 'evAny' },
          do: { flag: 'ev2' },
          enc: { p: 0.3, types: ['road', 'field', 'forest', 'mountain'] }
        }
      ]
    },
    ar_evNone: {
      title: '아무것도',
      text: ['한참 눈여겨보았지만 이상한 점은 찾지 못했다. 그녀는 그냥 걸음이 빠르고 빵을 좋아하는 사람이었다.', '"뭘 그렇게 봐?" {가명}가 고개를 갸웃했다.'],
      choices: [
        {
          t: '"아무것도." 하고 걷는다',
          go: 'ar_go',
          enc: { p: 0.3, types: ['road', 'field', 'forest', 'mountain'] }
        }
      ]
    },
    ar_sellLie: {
      title: '그럴듯한 이야기',
      on: { money: 2 },
      text: ['말이 술술 나왔다. 상대는 처음엔 눈을 가늘게 떴다가, 나중엔 고개를 끄덕였다. 동전이 손바닥에 떨어졌다.', '{가명}는 아무것도 모르는 얼굴로 앞서 걸었다. {멈춤}{흐려짐:정말 모르는 얼굴인지는 알 수 없었다.}'],
      choices: [
        {
          t: '주머니의 동전을 만지작거리며 따라간다',
          go: 'ar_go',
          enc: { p: 0.3, types: ['road', 'field', 'forest', 'mountain'] }
        }
      ]
    },
    ar_sellFail: {
      title: '들통',
      on: { trust: { deshTest: -1 } },
      text: ['상대가 코웃음을 쳤다. "증거도 없이? 그런 얘긴 나도 하겠네." 동전 한 닢 나오지 않았다.', '돌아서니 {가명}가 서 있었다. 언제부터였는지 모른다. "재밌는 얘기를 하던데." {떨림:웃지 않았다.}'],
      choices: [
        {
          t: '아무 말도 못 하고 따라간다',
          go: 'ar_go',
          enc: { p: 0.3, types: ['road', 'field', 'forest', 'mountain'] }
        }
      ]
    },
    ar_t01: {
      trialTwist: {
        quiet: '물통을 두고 갔다며 그녀가 금방 돌아왔다. 자루를 도로 둘러메고 이번에는 나도 데려갔다.',
        lucky: '자루에 손을 대자 밑솔기가 툭 터졌다. 양손으로 쏟아지는 빵을 받아 냈다. 돌아온 그녀가 내 무릎 가득 쌓인 빵을 보고 웃었다. "맡기길 잘했네."'
      },
      title: '맡겨 둔 자루',
      text: ['{가명}가 빵 자루를 내 발치에 내려놓았다. "물 좀 떠 올게. 잠깐만 봐 줘."', '자루 주둥이가 반쯤 열려 있었다. 빵 냄새 밑에서 {속삭임:기름 먹인 쇠 냄새}가 났다.'],
      choices: [
        { t: '자루 곁에 앉아 기다린다', do: { trust: { deshTest: 1 } }, go: 'ar_t01a' },
        { t: '열린 주둥이를 여며 묶어 둔다', do: { trust: { deshTest: 1 } }, go: 'ar_t01a' },
        { t: '자루 바닥을 더듬어 동전을 챙긴다', do: { money: 2, trust: { deshTest: -1 } }, go: 'ar_t01b' },
        {
          t: '빵 두 덩이를 내 짐에 옮겨 담는다',
          do: { item: { bread: 2 }, trust: { deshTest: -1 } },
          go: 'ar_t01b'
        },
        {
          t: '자루째 둘러메고 달아난다',
          need: { trait: { steal: 1 } },
          chance: { p: 0.35, trait: 'steal', win: 'ar_stole1', lose: 'ar_caught' }
        }
      ]
    },
    ar_t01a: {
      title: '맡겨 둔 자루',
      text: ['돌아온 {가명}가 자루를 한번 내려다보았다. 매듭이 그대로인 것을 보고는 아무 말 없이 물통을 내밀었다.', '물이 차고 달았다.'],
      choices: [
        {
          t: '다시 길을 걷는다',
          go: 'ar_go',
          enc: { p: 0.3, types: ['road', 'field', 'forest', 'mountain'] }
        },
        { t: '쫓기는 사람의 눈으로 그녀를 훑어본다', show: { not: 'evDisguise' }, need: { trait: { wanted: 1 } }, go: 'ar_evDisguise' }
      ]
    },
    ar_t01b: {
      title: '맡겨 둔 자루',
      text: ['돌아온 {가명}가 자루를 집어 들었다. 매듭을 고쳐 묶는 손이 조금 오래 걸렸다.', '"배고팠으면 진작에 말하지." 웃는 얼굴이었다. {멈춤}눈은 아니었다.'],
      choices: [
        {
          t: '다시 길을 걷는다',
          go: 'ar_go',
          enc: { p: 0.3, types: ['road', 'field', 'forest', 'mountain'] }
        },
        { t: '쫓기는 사람의 눈으로 그녀를 훑어본다', show: { not: 'evDisguise' }, need: { trait: { wanted: 1 } }, go: 'ar_evDisguise' }
      ]
    },
    ar_t02: {
      trialTwist: {
        quiet: '대꾸할 틈도 없이 나귀가 고삐를 끊고 달렸다. 행상은 제 짐을 쫓아 고개를 넘어갔다.',
        lucky: '모자 얘기를 꺼내자 행상이 손사래를 쳤다. "그렇게 작은 모자가 어딨소!" 뒤에서 듣고 있던 그녀가 웃음을 참았다. "거짓말 한번 그럴듯하게 하네."'
      },
      title: '캐묻는 행상',
      text: ['고갯마루에서 행상이 말을 걸어왔다. {가명}가 물을 길러 간 사이였다.', '"저 아가씨, 어디서 왔소? 근처에선 보기 드문 미모이던데. 요새 이 길로 다니는 사람도 드물어서 말이오." 행상의 눈이 내 짐보다 그녀가 간 쪽을 더 오래 보았다.'],
      choices: [
        { t: '나도 길에서 만났다며 어깨를 으쓱한다', do: { trust: { deshTest: 1 } }, go: 'ar_t02a' },
        { t: '말을 돌려 행상의 물건 값을 묻는다', do: { trust: { deshTest: 1 } }, go: 'ar_t02a' },
        { t: '그녀에 대해 행상에게 팔아넘긴다 — 본 것을 증거로 댄다', show: { flag: 'evAny', not: 'ev2' }, do: { money: 3, trust: { deshTest: -2 } }, go: 'ar_t02b' },
        {
          t: '그녀에 대해 행상에게 팔아넘긴다 — 본 것을 하나하나 짚어 댄다',
          show: { flag: 'ev2' },
          do: { money: 4, xp: 3, trust: { deshTest: -2 } },
          go: 'ar_t02b'
        },
        {
          t: '그녀에 대해 행상에게 팔아넘긴다 — 그럴듯하게 지어내서',
          show: { not: 'evAny' },
          need: { trait: { lie: 1 } },
          lock: '수상한 점(증거)이나 거짓말이 필요',
          do: { trust: { deshTest: -1 } },
          chance: { p: 0.3, trait: 'lie', win: 'ar_sellLie', lose: 'ar_sellFail' }
        }
      ]
    },
    ar_t02a: {
      title: '캐묻는 행상',
      text: ['행상은 김이 샌 얼굴로 짐을 꾸렸다. 돌아온 {가명}가 멀어지는 행상의 등을 오래 보았다.', '"뭐래?" "물건 사라던데." {가명}가 피식 웃었다.'],
      choices: [
        {
          t: '다시 길을 걷는다',
          go: 'ar_go',
          enc: { p: 0.3, types: ['road', 'field', 'forest', 'mountain'] }
        },
        {
          t: '빵을 건네는 그녀의 손끝에 정신을 모은다',
          show: { not: 'evPowder' },
          need: { trait: { focus: 1 } },
          chance: { p: 0.4, trait: 'focus', win: 'ar_evPowder', lose: 'ar_evNone' }
        }
      ]
    },
    ar_t02b: {
      title: '캐묻는 행상',
      text: ['행상은 고맙다며 길을 서둘렀다. 돌아온 {가명}는 행상의 발자국을 내려다보았다.', '"말이 많은 사람이었네." {흐려짐:누구를 두고 한 말인지는 알 수 없었다.}'],
      choices: [
        {
          t: '다시 길을 걷는다',
          go: 'ar_go',
          enc: { p: 0.3, types: ['road', 'field', 'forest', 'mountain'] }
        },
        {
          t: '빵을 건네는 그녀의 손끝에 정신을 모은다',
          show: { not: 'evPowder' },
          need: { trait: { focus: 1 } },
          chance: { p: 0.4, trait: 'focus', win: 'ar_evPowder', lose: 'ar_evNone' }
        }
      ]
    },
    ar_t03: {
      trialTwist: {
        quiet: '병사가 붓을 내려놓았다. 교대 나팔이 울렸다. 다음 병사는 장부를 덮고 우리를 그냥 보냈다.',
        lucky: '수상하다는 말에 병사가 그녀를 한참 보았다. "저 모자가 수상하긴 하지." 웃음이 번지고 장대가 올라갔다. 그녀가 내 옆구리를 쿡 찔렀다. "재치 있네."'
      },
      title: '길목의 장대',
      text: ['길목에 장대가 가로놓여 있었다. 창을 든 병사 둘이 지나가는 사람마다 이름과 갈 곳을 적었다.', '내 차례였다. "같이 가는 여자는 누구요?" 병사의 붓끝이 {가명}의 모자에서 멈췄다.'],
      choices: [
        { t: '누이라고 둘러댄다', do: { trust: { deshTest: 1 } }, go: 'ar_t03a' },
        { t: '장터에서 만난 짐꾼이라고 한다', do: { trust: { deshTest: 1 } }, go: 'ar_t03a' },
        { t: '저 여자가 수상하다고 귀띔하고 통행세를 면제받는다 — 본 것을 증거로 댄다', show: { flag: 'evAny', not: 'ev2' }, do: { money: 2, trust: { deshTest: -2 } }, go: 'ar_t03b' },
        {
          t: '저 여자가 수상하다고 귀띔하고 통행세를 면제받는다 — 본 것을 하나하나 짚어 댄다',
          show: { flag: 'ev2' },
          do: { money: 3, xp: 3, trust: { deshTest: -2 } },
          go: 'ar_t03b'
        },
        {
          t: '저 여자가 수상하다고 귀띔하고 통행세를 면제받는다 — 그럴듯하게 지어내서',
          show: { not: 'evAny' },
          need: { trait: { lie: 1 } },
          lock: '수상한 점(증거)이나 거짓말이 필요',
          do: { trust: { deshTest: -1 } },
          chance: { p: 0.3, trait: 'lie', win: 'ar_sellLie', lose: 'ar_sellFail' }
        }
      ]
    },
    ar_t03a: {
      title: '길목의 장대',
      text: ['병사는 장부에 무언가를 끼적이고 장대를 들었다.', '한참 지나서 {가명}가 중얼거렸다. "누이래." 어이없어하는 목소리였는데, {빛:걸음이 조금 가벼웠다}.'],
      choices: [
        {
          t: '다시 길을 걷는다',
          go: 'ar_go',
          enc: { p: 0.3, types: ['road', 'field', 'forest', 'mountain'] }
        },
        {
          t: '그녀의 걸음새가 어딘가 걸린다 — 눈여겨본다',
          show: { not: 'evGun' },
          need: { trait: { sense: 1 } },
          chance: { p: 0.4, trait: 'sense', win: 'ar_evGun', lose: 'ar_evNone' }
        }
      ]
    },
    ar_t03b: {
      title: '길목의 장대',
      text: ['병사가 장부에 그 말을 또박또박 적었다.', '지나온 뒤 {가명}는 모자챙을 깊이 눌러썼다. 한동안 내 쪽을 보지 않았다.'],
      choices: [
        {
          t: '다시 길을 걷는다',
          go: 'ar_go',
          enc: { p: 0.3, types: ['road', 'field', 'forest', 'mountain'] }
        },
        {
          t: '그녀의 걸음새가 어딘가 걸린다 — 눈여겨본다',
          show: { not: 'evGun' },
          need: { trait: { sense: 1 } },
          chance: { p: 0.4, trait: 'sense', win: 'ar_evGun', lose: 'ar_evNone' }
        }
      ]
    },
    ar_t04: {
      trialTwist: { quiet: '젖은 장작이 터지며 재가 날렸다. 눈을 비비고 보니 쇠붙이는 이미 망토 속에 있었다.', lucky: '몸을 기울이다 쇠붙이에 난 실금 하나를 발견했다. 내 손끝을 따라 보던 그녀가 표정을 굳혔다. "그대로 썼으면 큰일 날 뻔했네."' },
      title: '불가의 쇠',
      text: ['밤, 모닥불 앞. {가명}가 망토 안쪽에서 무언가를 꺼내 닦기 시작했다. 쇠가 불빛을 받아 둥글게 빛났다.', '그녀는 내가 보고 있는 걸 알면서도 손을 멈추지 않았다.'],
      choices: [
        { t: '못 본 척 불만 들여다본다', do: { trust: { deshTest: 1 } }, go: 'ar_t04a' },
        { t: '장작을 하나 더 넣어 준다', do: { trust: { deshTest: 1 } }, go: 'ar_t04a' },
        { t: '어디서 났는지, 어디에 쓰는지 캐묻는다', do: { trust: { deshTest: -1 } }, go: 'ar_t04b' },
        { t: '쇠가 움직이는 모양을 어깨 너머로 눈에 익힌다', do: { xp: 3, trust: { deshTest: -1 } }, go: 'ar_t04b' },
        {
          t: '그녀가 잠들면 저 쇠를 품고 달아난다',
          need: { trait: { steal: 3 } },
          chance: { p: 0.25, trait: 'steal', win: 'ar_stole3', lose: 'ar_caught' }
        }
      ]
    },
    ar_t04a: {
      title: '불가의 쇠',
      text: ['{맥박:철컥.} 쇠가 망토 안으로 돌아갔다. "불 꺼지겠다." {가명}가 장작 하나를 더 던져 넣었다.', '그 밤은 이상하게 따뜻했다.'],
      choices: [
        {
          t: '다시 길을 걷는다',
          go: 'ar_go',
          enc: { p: 0.3, types: ['road', 'field', 'forest', 'mountain'] }
        },
        {
          t: '그녀를 부르던 소리들을 떠올려 맞춰 본다',
          show: { not: 'evAlias' },
          need: { trait: { memory: 1 } },
          chance: { p: 0.4, trait: 'memory', win: 'ar_evAlias', lose: 'ar_evNone' }
        }
      ]
    },
    ar_t04b: {
      title: '불가의 쇠',
      text: ['{가명}가 손을 멈추고 나를 보았다. 쇠는 망토 안으로 들어갔다. "궁금한 게 참 많네."', '그날 밤 그녀는 불 건너편, 조금 먼 자리에 누웠다.'],
      choices: [
        {
          t: '다시 길을 걷는다',
          go: 'ar_go',
          enc: { p: 0.3, types: ['road', 'field', 'forest', 'mountain'] }
        },
        {
          t: '그녀를 부르던 소리들을 떠올려 맞춰 본다',
          show: { not: 'evAlias' },
          need: { trait: { memory: 1 } },
          chance: { p: 0.4, trait: 'memory', win: 'ar_evAlias', lose: 'ar_evNone' }
        }
      ]
    },
    ar_t05: {
      trialTwist: {
        quiet: '종이가 손끝에서 한 번 펄럭이더니 바람을 타고 그녀의 등짐에 도로 붙었다.',
        lucky: '종이를 집어 들자 잼 얼룩이 움직였다. 깨알만 한 벌레였다. 털어 내는 걸 본 그녀가 제 소매를 몇 번이나 들춰 보았다. "고마워. 저거 물면 오래 가."'
      },
      title: '떨어진 쪽지',
      text: ['{가명}의 소매에서 접힌 종이 한 장이 떨어졌다. 그녀는 모르고 앞서 걸었다.', '바람에 종이가 반쯤 펼쳐졌다. 낯선 글씨가 빼곡했고, 귀퉁이에 잼 얼룩 같은 것이 묻어 있었다.'],
      choices: [
        { t: '접힌 그대로 주워 건넨다', do: { trust: { deshTest: 1 } }, go: 'ar_t05a' },
        { t: '펼쳐서 읽어 본다 — 낯선 글씨에서 뭐라도 배울지 모른다', do: { xp: 3, trust: { deshTest: -1 } }, go: 'ar_t05b' },
        { t: '내 주머니에 넣어 둔다', do: { trust: { deshTest: -1 } }, go: 'ar_t05b' }
      ]
    },
    ar_t05a: {
      title: '떨어진 쪽지',
      text: ['{가명}가 종이를 받아 들고 잠깐 굳었다. 접힌 자국이 처음 그대로인 걸 확인하고서야 숨을 내쉬었다.', '"……고마워. 이거 잃어버리면 {물결:잔소리를 백 번은 들어.}"'],
      choices: [
        {
          t: '다시 길을 걷는다',
          go: 'ar_go',
          enc: { p: 0.3, types: ['road', 'field', 'forest', 'mountain'] }
        },
        {
          t: '밤, 불빛 밖에서 그녀의 망토 안쪽을 본다',
          show: { not: 'evPapers' },
          need: { trait: { night: 1 } },
          chance: { p: 0.4, trait: 'night', win: 'ar_evPapers', lose: 'ar_evNone' }
        }
      ]
    },
    ar_t05b: {
      title: '떨어진 쪽지',
      text: ['한참 뒤 {가명}가 소매를 더듬다가 걸음을 멈췄다. 내가 내민 종이를 받아 펼쳐진 자국을 손끝으로 쓸었다.', '아무 말도 하지 않았다. {떨림:그게 더 무서웠다.}'],
      choices: [
        {
          t: '다시 길을 걷는다',
          go: 'ar_go',
          enc: { p: 0.3, types: ['road', 'field', 'forest', 'mountain'] }
        },
        {
          t: '밤, 불빛 밖에서 그녀의 망토 안쪽을 본다',
          show: { not: 'evPapers' },
          need: { trait: { night: 1 } },
          chance: { p: 0.4, trait: 'night', win: 'ar_evPapers', lose: 'ar_evNone' }
        }
      ]
    },
    ar_t06: {
      trialTwist: {
        quiet: '주방에서 접시 깨지는 소리가 났다. 모두 그쪽을 보는 사이 이야깃거리는 다른 데로 넘어갔다.',
        lucky: '첫 대목부터 탁자에 웃음이 터졌다. "그런 여자가 어디 있소!" 아무도 믿지 않았다. 그녀가 내 잔에 물을 따라 주며 속삭였다. "저 사람들, 이제 아무리 얘기해도 안 믿겠다."'
      },
      title: '긴 탁자',
      text: ['주막의 긴 탁자. 옆자리 사내가 술잔을 들이밀었다. "여행 이야기 하나 해 보쇼. 저 모자 쓴 아가씨랑은 어떻게 다니게 됐소?"', '탁자의 눈들이 모두 이쪽으로 쏠렸다. {가명}는 저쪽 끝에서 빵만 뜯고 있었다.'],
      choices: [
        { t: '말도 안 되는 모험담을 지어낸다', do: { trust: { deshTest: 1 } }, go: 'ar_t06a' },
        { t: '"그냥 길동무요." 하고 잔을 비운다', do: { trust: { deshTest: 1 } }, go: 'ar_t06a' },
        {
          t: '그녀 이야기까지 다 풀어놓고 술과 동전을 얻는다 — 본 것을 증거로 댄다',
          show: { flag: 'evAny', not: 'ev2' },
          do: { money: 2, en: 2, trust: { deshTest: -2 } },
          go: 'ar_t06b'
        },
        {
          t: '그녀 이야기까지 다 풀어놓고 술과 동전을 얻는다 — 본 것을 하나하나 짚어 댄다',
          show: { flag: 'ev2' },
          do: { money: 3, en: 2, xp: 3, trust: { deshTest: -2 } },
          go: 'ar_t06b'
        },
        {
          t: '그녀 이야기까지 다 풀어놓고 술과 동전을 얻는다 — 그럴듯하게 지어내서',
          show: { not: 'evAny' },
          need: { trait: { lie: 1 } },
          lock: '수상한 점(증거)이나 거짓말이 필요',
          do: { trust: { deshTest: -1 } },
          chance: { p: 0.3, trait: 'lie', win: 'ar_sellLie', lose: 'ar_sellFail' }
        }
      ]
    },
    ar_t06a: {
      title: '긴 탁자',
      text: ['탁자가 웃음바다가 되었다. 나는 용을 두 번 잡았고, 공주에게 한 번 차였다.', '저쪽 끝에서 {가명}가 빵을 씹다 말고 어깨를 들썩였다. 웃음을 참는 어깨였다.'],
      choices: [
        {
          t: '다시 길을 걷는다',
          go: 'ar_go',
          enc: { p: 0.3, types: ['road', 'field', 'forest', 'mountain'] }
        },
        { t: '쫓기는 사람의 눈으로 그녀를 훑어본다', show: { not: 'evDisguise' }, need: { trait: { wanted: 1 } }, go: 'ar_evDisguise' }
      ]
    },
    ar_t06b: {
      title: '긴 탁자',
      text: ['사람들은 귀를 기울였고, 나는 신이 났다. 이야기가 끝났을 때 {가명}의 자리는 비어 있었다.', '그녀는 문밖에서 기다리고 있었다. 하늘만 보고 있었다.'],
      choices: [
        {
          t: '다시 길을 걷는다',
          go: 'ar_go',
          enc: { p: 0.3, types: ['road', 'field', 'forest', 'mountain'] }
        },
        { t: '쫓기는 사람의 눈으로 그녀를 훑어본다', show: { not: 'evDisguise' }, need: { trait: { wanted: 1 } }, go: 'ar_evDisguise' }
      ]
    },
    ar_t07: {
      trialTwist: {
        quiet: '마침 지나가던 수레가 자갈을 요란하게 밟았다. "뭐라고?" 그녀가 물었다가 이내 고개를 저었다.',
        lucky: '몇 번을 조르자 그녀가 내 말투를 흉내 냈다. 내가 다시 따라 하자 둘 다 웃음이 터졌다. 한참 뒤 그녀가 말했다. "이름 갖고 웃어 본 건 처음이네."'
      },
      title: '이름의 값',
      text: ['"{가명}가 진짜 이름일 것 같아?" 그녀가 불쑥 물었다. 장난스러운 목소리였지만 눈은 나를 재고 있었다.', '"궁금하면 물어봐. 대답은 안 해 줄 거지만."'],
      choices: [
        { t: '"{가명}가 좋아. 그렇게 부를게." 하고 만다', do: { trust: { deshTest: 1 } }, go: 'ar_t07a' },
        { t: '"내 이름도 대단한 건 아니야." 하고 웃는다', do: { trust: { deshTest: 1 } }, go: 'ar_t07a' },
        { t: '진짜 이름을 알려 달라고 조른다', do: { trust: { deshTest: -1 } }, go: 'ar_t07b' },
        {
          t: '대답 대신, 모자 아래 얼굴부터 허리께까지 천천히 훑어본다',
          do: { en: 1 },
          chance: { p: 0.5, win: 'ar_peekTease', lose: 'ar_peekCold' }
        }
      ]
    },
    ar_t07a: {
      title: '이름의 값',
      text: ['그녀가 한참 나를 보다가 고개를 돌렸다.', '"……싱겁긴." {빛:그 말이 이상하게 다정하게 들렸다.}'],
      choices: [
        {
          t: '다시 길을 걷는다',
          go: 'ar_go',
          enc: { p: 0.3, types: ['road', 'field', 'forest', 'mountain'] }
        },
        {
          t: '빵을 건네는 그녀의 손끝에 정신을 모은다',
          show: { not: 'evPowder' },
          need: { trait: { focus: 1 } },
          chance: { p: 0.4, trait: 'focus', win: 'ar_evPowder', lose: 'ar_evNone' }
        }
      ]
    },
    ar_t07b: {
      title: '이름의 값',
      text: ['"알려주는 줄 알았어? 순진하긴." 그녀가 웃으며 앞서 걸었다.', '웃음이 한 박자 일찍 끝났다.'],
      choices: [
        {
          t: '다시 길을 걷는다',
          go: 'ar_go',
          enc: { p: 0.3, types: ['road', 'field', 'forest', 'mountain'] }
        },
        {
          t: '빵을 건네는 그녀의 손끝에 정신을 모은다',
          show: { not: 'evPowder' },
          need: { trait: { focus: 1 } },
          chance: { p: 0.4, trait: 'focus', win: 'ar_evPowder', lose: 'ar_evNone' }
        }
      ]
    },
    ar_t08: {
      trialTwist: { quiet: '행렬 뒤에서 누군가 아이의 이름을 불렀다. 아이가 벌떡 일어나 그쪽으로 뛰었다.', lucky: '아이가 동전을 펴 보이려다 도랑에 떨어뜨렸다. 건져 올린 동전을 닦아 손에 얹어 주자 아이가 웃었다. 그녀는 마지막 장면만 본 모양이었다.' },
      title: '도랑가의 아이',
      text: ['길가 도랑에 아이 하나가 웅크리고 있었다. 피란민 행렬에서 떨어진 모양이었다. 무릎을 끌어안은 팔이 막대기 같았다.', '아이의 눈이 {가명}의 빵 자루에 붙어 떨어지지 않았다.'],
      choices: [
        { t: '내 먹을 것을 나눠 준다', do: { food: -1, trust: { deshTest: 1 } }, go: 'ar_t08a' },
        { t: '행렬이 간 쪽까지 함께 조금 걸어 준다', do: { time: 60, trust: { deshTest: 1 } }, go: 'ar_t08a' },
        { t: '모른 척 지나간다', go: 'ar_t08b' },
        { t: '아이가 쥔 동전 몇 닢을 빵 부스러기와 바꿔 받는다', do: { money: 1, trust: { deshTest: -1 } }, go: 'ar_t08b' }
      ]
    },
    ar_t08a: {
      title: '도랑가의 아이',
      text: ['아이는 그것을 두 손으로 받았다. 먹지 않고 품에 넣었다. 어딘가 나눠 먹을 사람이 있는 얼굴이었다.', '돌아서니 {가명}가 자루를 끌러 아이 쪽으로 빵 반 덩이를 더 굴려 보내고 있었다. 나를 보지 않았다.'],
      choices: [
        {
          t: '다시 길을 걷는다',
          go: 'ar_go',
          enc: { p: 0.3, types: ['road', 'field', 'forest', 'mountain'] }
        },
        {
          t: '그녀의 걸음새가 어딘가 걸린다 — 눈여겨본다',
          show: { not: 'evGun' },
          need: { trait: { sense: 1 } },
          chance: { p: 0.4, trait: 'sense', win: 'ar_evGun', lose: 'ar_evNone' }
        }
      ]
    },
    ar_t08b: {
      title: '도랑가의 아이',
      text: ['아이의 시선이 우리 등을 따라왔다.', '한참 걸은 뒤에야 {가명}가 말했다. "……저런 애들이 많아." 그 뒤로는 말이 없었다.'],
      choices: [
        {
          t: '다시 길을 걷는다',
          go: 'ar_go',
          enc: { p: 0.3, types: ['road', 'field', 'forest', 'mountain'] }
        },
        {
          t: '그녀의 걸음새가 어딘가 걸린다 — 눈여겨본다',
          show: { not: 'evGun' },
          need: { trait: { sense: 1 } },
          chance: { p: 0.4, trait: 'sense', win: 'ar_evGun', lose: 'ar_evNone' }
        }
      ]
    },
    ar_t09: {
      trialTwist: { quiet: '가느다란 철사가 툭 끊어졌다. 날개를 퍼덕이는 소리가 덤불 저편으로 멀어졌다.', lucky: '값을 가늠하려고 날개를 펼친 순간 녀석이 손목을 박차고 날았다. "날개부터 펴 줘야 하는구나." 그녀가 빈 덫을 내려다보며 고개를 끄덕였다.' },
      title: '쇠덫',
      text: ['덤불 속에서 끽끽 소리가 났다. 쇠덫에 손바닥만 한 것이 걸려 있었다. 박쥐 날개에 강아지 얼굴. 다리를 문 쇠이빨 사이로 검푸른 피가 배어 나왔다.', '"잡으면 장터에서 값 좀 받겠는데." {가명}가 무심하게 말했다.'],
      choices: [
        { t: '덫을 벌려 풀어 준다', do: { trust: { deshTest: 1 } }, go: 'ar_t09a' },
        { t: '그대로 두고 간다', go: 'ar_t09b' },
        { t: '잡아서 장터에 내다 판다 — 신기한 놈이라 값이 꽤 나간다', do: { money: 3, trust: { deshTest: -1 } }, go: 'ar_t09b' }
      ]
    },
    ar_t09a: {
      title: '쇠덫',
      text: ['쇠이빨이 벌어지자 그것은 절뚝이며 날아올랐다. 한 바퀴 돌고, 내 어깨에 똥을 떨어뜨리고 갔다.', '{가명}가 배를 잡고 웃었다. "좋은 일 해놓고선 똥받았네."'],
      choices: [
        {
          t: '다시 길을 걷는다',
          go: 'ar_go',
          enc: { p: 0.3, types: ['road', 'field', 'forest', 'mountain'] }
        },
        {
          t: '그녀를 부르던 소리들을 떠올려 맞춰 본다',
          show: { not: 'evAlias' },
          need: { trait: { memory: 1 } },
          chance: { p: 0.4, trait: 'memory', win: 'ar_evAlias', lose: 'ar_evNone' }
        }
      ]
    },
    ar_t09b: {
      title: '쇠덫',
      text: ['끽끽 소리가 등 뒤로 오래 따라왔다.', '{가명}는 걸음을 늦추지도 서두르지도 않았다.'],
      choices: [
        {
          t: '다시 길을 걷는다',
          go: 'ar_go',
          enc: { p: 0.3, types: ['road', 'field', 'forest', 'mountain'] }
        },
        {
          t: '그녀를 부르던 소리들을 떠올려 맞춰 본다',
          show: { not: 'evAlias' },
          need: { trait: { memory: 1 } },
          chance: { p: 0.4, trait: 'memory', win: 'ar_evAlias', lose: 'ar_evNone' }
        }
      ]
    },
    ar_t10: {
      trialTwist: {
        quiet: '말발굽 소리가 헛간 앞에서 방향을 틀었다. 짚더미를 다시 보았을 때는 군화도 사라지고 없었다.',
        lucky: '내 손짓을 본 기병들이 헛간 너머로 내달렸다. 탈영병이 반대편으로 기어 나갔다. 그녀가 내 손을 내려다봤다. "손가락 하나로 살렸네."'
      },
      title: '짚더미 속 군화',
      text: ['헛간 짚더미 밖으로 군화 끝이 삐져나와 있었다. 군복이 너무 커서 소매를 세 번 접은 앳된 탈영병이었다.', '멀리서 {맥박:말발굽 소리}가 났다. 추격대였다.'],
      choices: [
        { t: '짚을 덮어 주고, 추격대에게 아무도 못 봤다고 한다', do: { trust: { deshTest: 1 } }, go: 'ar_t10a' },
        { t: '먹을 것을 쥐여 주고 뒷길을 알려 준다', do: { food: -1, trust: { deshTest: 1 } }, go: 'ar_t10a' },
        { t: '모른 척 헛간을 나온다', go: 'ar_t10b' },
        { t: '추격대에게 손짓으로 알리고 포상금을 받는다', do: { money: 3, trust: { deshTest: -2 } }, go: 'ar_t10b' }
      ]
    },
    ar_t10a: {
      title: '짚더미 속 군화',
      text: ['말발굽 소리가 멀어졌다. 짚더미가 조금 들썩였다. 고맙다는 말은 없었다.', '{가명}가 헛간 문을 닫아 주며 중얼거렸다. "전쟁 끝났다는 소식은 늘 늦게 와."'],
      choices: [
        {
          t: '다시 길을 걷는다',
          go: 'ar_go',
          enc: { p: 0.3, types: ['road', 'field', 'forest', 'mountain'] }
        },
        {
          t: '밤, 불빛 밖에서 그녀의 망토 안쪽을 본다',
          show: { not: 'evPapers' },
          need: { trait: { night: 1 } },
          chance: { p: 0.4, trait: 'night', win: 'ar_evPapers', lose: 'ar_evNone' }
        }
      ]
    },
    ar_t10b: {
      title: '짚더미 속 군화',
      text: ['헛간에서 나오자 {가명}가 담에 기대 서 있었다. 무엇을 봤는지는 말하지 않았다.', '그날은 내가 앞장서 걸었다. 등 뒤가 서늘했다.'],
      choices: [
        {
          t: '다시 길을 걷는다',
          go: 'ar_go',
          enc: { p: 0.3, types: ['road', 'field', 'forest', 'mountain'] }
        },
        {
          t: '밤, 불빛 밖에서 그녀의 망토 안쪽을 본다',
          show: { not: 'evPapers' },
          need: { trait: { night: 1 } },
          chance: { p: 0.4, trait: 'night', win: 'ar_evPapers', lose: 'ar_evNone' }
        }
      ]
    },
    ar_t11: {
      trialTwist: {
        quiet: '저 멀리서 빈 수레가 돌아왔다. 노인은 다가오는 사람들을 보자 물동이부터 챙겼다.',
        lucky: '주머니에 손을 뻗다 빵 밑에 깔린 개미 떼를 보고 급히 털어 냈다. 노인은 연신 고맙다며 손을 잡았다. 그녀가 내 소매에 기어오른 개미를 떼어 주었다.'
      },
      title: '이정표 아래 노인',
      text: ['이정표 아래 노인이 앉아 있었다. 곁에 물 한 동이와 빵 한 덩이. 마을이 노인을 여기 두고 간 것이다. 먹을 입을 하나 줄이려고.', '노인은 우리를 보고 웃었다. 이가 하나도 없었다.'],
      choices: [
        { t: '곁에 앉아 한동안 말동무를 해 준다', do: { time: 60, trust: { deshTest: 1 } }, go: 'ar_t11a' },
        { t: '개울에서 물동이를 채워 준다', do: { trust: { deshTest: 1 } }, go: 'ar_t11a' },
        { t: '지나간다', go: 'ar_t11b' },
        {
          t: '빵과 노인의 동전 주머니를 슬쩍 챙긴다',
          do: { item: { bread: 1 }, money: 2, trust: { deshTest: -2 } },
          go: 'ar_t11b'
        }
      ]
    },
    ar_t11a: {
      title: '이정표 아래 노인',
      text: ['노인은 젊을 적 이야기를 했다. 같은 이야기를 세 번. {가명}는 세 번 다 처음 듣는 얼굴로 들었다.', '일어설 때 그녀가 노인의 어깨에 제 망토 자락을 덮어 주는 것을 보았다.'],
      choices: [
        {
          t: '다시 길을 걷는다',
          go: 'ar_go',
          enc: { p: 0.3, types: ['road', 'field', 'forest', 'mountain'] }
        },
        { t: '쫓기는 사람의 눈으로 그녀를 훑어본다', show: { not: 'evDisguise' }, need: { trait: { wanted: 1 } }, go: 'ar_evDisguise' }
      ]
    },
    ar_t11b: {
      title: '이정표 아래 노인',
      text: ['노인의 웃음이 등 뒤에 남았다.', '{가명}는 이정표를 지나며 손바닥으로 한 번 쓸었다. 아무 글자도 없는 이정표였다.'],
      choices: [
        {
          t: '다시 길을 걷는다',
          go: 'ar_go',
          enc: { p: 0.3, types: ['road', 'field', 'forest', 'mountain'] }
        },
        { t: '쫓기는 사람의 눈으로 그녀를 훑어본다', show: { not: 'evDisguise' }, need: { trait: { wanted: 1 } }, go: 'ar_evDisguise' }
      ]
    },
    ar_t12: {
      trialTwist: { quiet: '풀숲에서 휘파람이 들렸다. 개가 귀를 세웠다. 군복 차림의 사내가 달려와 개를 안고 사라졌다.', lucky: '은 장식을 빼자 팽팽하던 목줄이 느슨해졌다. 개가 처음으로 깊게 숨을 쉬었다. "난 화살만 보고 있었는데." 그녀가 작게 말했다.' },
      title: '길 위의 군견',
      text: ['길 한복판에 늙은 군견이 엎드려 있었다. 뒷다리에 화살이 박혀 있었다. 으르렁거릴 힘도 없어 보였다.', '{가명}가 걸음을 멈추고 내 쪽을 보았다. 내 선택을 그대로 따를 듯한 눈이었다.'],
      choices: [
        {
          t: '지혈초로 상처를 감싸 준다',
          do: { item: { herb: -1 }, trust: { deshTest: 1 } },
          go: 'ar_t12a'
        },
        { t: '화살을 뽑고 옷자락을 찢어 묶어 준다', do: { time: 30, trust: { deshTest: 1 } }, go: 'ar_t12a' },
        { t: '고통을 끝내 준다', go: 'ar_t12b' },
        { t: '목줄의 은 장식을 떼어 챙긴다', do: { money: 2, trust: { deshTest: -1 } }, go: 'ar_t12b' }
      ]
    },
    ar_t12a: {
      title: '길 위의 군견',
      text: ['개는 낑낑대다가 내 손등을 한 번 핥았다. 우리가 떠날 때까지 일어나지 못했지만, 꼬리가 땅을 두 번 쳤다.', '{가명}가 소매로 눈가를 훔쳤다. "먼지가 많네, 이 길."'],
      choices: [
        {
          t: '다시 길을 걷는다',
          go: 'ar_go',
          enc: { p: 0.3, types: ['road', 'field', 'forest', 'mountain'] }
        },
        {
          t: '빵을 건네는 그녀의 손끝에 정신을 모은다',
          show: { not: 'evPowder' },
          need: { trait: { focus: 1 } },
          chance: { p: 0.4, trait: 'focus', win: 'ar_evPowder', lose: 'ar_evNone' }
        }
      ]
    },
    ar_t12b: {
      title: '길 위의 군견',
      text: ['{가명}는 아무 말도 하지 않았다.', '다만 그날 밤, 그녀가 빵 부스러기를 모아 길가에 두는 것을 보았다.'],
      choices: [
        {
          t: '다시 길을 걷는다',
          go: 'ar_go',
          enc: { p: 0.3, types: ['road', 'field', 'forest', 'mountain'] }
        },
        {
          t: '빵을 건네는 그녀의 손끝에 정신을 모은다',
          show: { not: 'evPowder' },
          need: { trait: { focus: 1 } },
          chance: { p: 0.4, trait: 'focus', win: 'ar_evPowder', lose: 'ar_evNone' }
        }
      ]
    },
    ar_t13: {
      trialTwist: {
        quiet: '골목에서 쏟아져 나온 장꾼들 사이로 사내가 사라졌다. 다시 주머니를 더듬자 안쪽 솔기에 동전이 걸려 있었다.',
        lucky: '소란에 놀란 사내가 그릇을 놓쳤다. 굴러가는 그릇을 발로 막자 그 밑에 숨겼던 주머니들이 쏟아졌다. 제 것을 찾은 장꾼들이 우리에게 연신 인사를 했다.'
      },
      title: '동냥 그릇',
      text: ['장터 어귀에서 동냥 그릇을 든 사내와 부딪쳤다. 몇 걸음 뒤에야 알았다. {떨림:주머니가 가벼워져 있었다.}', '돌아보니 사내가 골목으로 절뚝이며 도망치고 있었다. 빨리 뛰지도 못하는 다리였다.'],
      choices: [
        { t: '쫓아가 돌려받고, 그중 하나는 쥐여 준다', do: { trust: { deshTest: 1 } }, go: 'ar_t13a' },
        { t: '그냥 둔다. 저 다리로는 오늘 저녁도 못 벌 것이다', do: { money: -1, trust: { deshTest: 1 } }, go: 'ar_t13a' },
        { t: '경비를 부르고 사례금을 받는다', do: { money: 1, trust: { deshTest: -1 } }, go: 'ar_t13b' },
        { t: '쫓아가 흠씬 두들기고 동냥 그릇까지 털어 온다', do: { money: 2, trust: { deshTest: -2 } }, go: 'ar_t13b' }
      ]
    },
    ar_t13a: {
      title: '동냥 그릇',
      text: ['사내는 손바닥의 동전을 한참 내려다보았다. 그러고는 모자를 벗어 꾸벅 고개를 숙였다.', '골목 입구에서 {가명}가 팔짱을 끼고 보고 있었다. "손해 보는 장사네." 말과 달리 입꼬리가 올라가 있었다.'],
      choices: [
        {
          t: '다시 길을 걷는다',
          go: 'ar_go',
          enc: { p: 0.3, types: ['road', 'field', 'forest', 'mountain'] }
        },
        {
          t: '그녀의 걸음새가 어딘가 걸린다 — 눈여겨본다',
          show: { not: 'evGun' },
          need: { trait: { sense: 1 } },
          chance: { p: 0.4, trait: 'sense', win: 'ar_evGun', lose: 'ar_evNone' }
        }
      ]
    },
    ar_t13b: {
      title: '동냥 그릇',
      text: ['골목에서 나오자 {가명}가 먼저 걷기 시작했다.', '장터를 벗어날 때까지 한 번도 돌아보지 않았다.'],
      choices: [
        {
          t: '다시 길을 걷는다',
          go: 'ar_go',
          enc: { p: 0.3, types: ['road', 'field', 'forest', 'mountain'] }
        },
        {
          t: '그녀의 걸음새가 어딘가 걸린다 — 눈여겨본다',
          show: { not: 'evGun' },
          need: { trait: { sense: 1 } },
          chance: { p: 0.4, trait: 'sense', win: 'ar_evGun', lose: 'ar_evNone' }
        }
      ]
    },
    ar_t14: {
      trialTwist: { quiet: '언덕 너머에서 장례 행렬이 올라왔다. 우리는 길을 비켜 주고 조용히 언덕을 내려갔다.', lucky: '돌을 들어내자 밑에서 글자가 드러났다. 비에 씻겨 반쯤 지워진 이름이었다. 그녀가 손으로 흙을 쓸었다. "찾아 줬네."' },
      title: '이름 없는 돌무더기',
      text: ['언덕배기에 돌무더기가 줄지어 있었다. 무덤이었다. 이름을 새긴 돌은 하나도 없었다.', '{가명}가 그 앞에서 걸음을 멈췄다. {천천히:오래 서 있었다.}'],
      choices: [
        { t: '돌 하나를 주워 무더기 위에 얹는다', do: { trust: { deshTest: 1 } }, go: 'ar_t14a' },
        { t: '그녀가 걸음을 뗄 때까지 말없이 기다린다', do: { trust: { deshTest: 1 } }, go: 'ar_t14a' },
        { t: '먼저 걸어간다', go: 'ar_t14b' },
        { t: '돌무더기를 헤쳐 함께 묻힌 것을 챙긴다', do: { money: 3, trust: { deshTest: -2 } }, go: 'ar_t14b' }
      ]
    },
    ar_t14a: {
      title: '이름 없는 돌무더기',
      text: ['{가명}도 돌 하나를 얹었다. 그러고는 모자를 벗어 가슴에 댔다. 바람이 갈색 머리칼을 흩었다.', '다시 걸을 때, 그녀가 처음으로 내 옆에서 걸었다.'],
      choices: [
        {
          t: '다시 길을 걷는다',
          go: 'ar_go',
          enc: { p: 0.3, types: ['road', 'field', 'forest', 'mountain'] }
        },
        {
          t: '그녀를 부르던 소리들을 떠올려 맞춰 본다',
          show: { not: 'evAlias' },
          need: { trait: { memory: 1 } },
          chance: { p: 0.4, trait: 'memory', win: 'ar_evAlias', lose: 'ar_evNone' }
        }
      ]
    },
    ar_t14b: {
      title: '이름 없는 돌무더기',
      text: ['{가명}는 한참 뒤에야 따라왔다.', '눈가가 붉었는지는 모자챙 때문에 보이지 않았다.'],
      choices: [
        {
          t: '다시 길을 걷는다',
          go: 'ar_go',
          enc: { p: 0.3, types: ['road', 'field', 'forest', 'mountain'] }
        },
        {
          t: '그녀를 부르던 소리들을 떠올려 맞춰 본다',
          show: { not: 'evAlias' },
          need: { trait: { memory: 1 } },
          chance: { p: 0.4, trait: 'memory', win: 'ar_evAlias', lose: 'ar_evNone' }
        }
      ]
    },
    ar_t15: {
      trialTwist: {
        quiet: '멀리서 뿔피리 소리가 길게 울렸다. 늑대들의 귀가 그쪽으로 돌아갔다. 순식간에 비탈이 비었다.',
        lucky: '바위에 오르다 발밑의 너덜이 무너졌다. 돌 구르는 소리에 늑대들이 흩어졌다. 그녀가 아래서 손을 내밀었다. "위에서 보니까 길이 보이지?"'
      },
      title: '바위 그늘의 눈',
      text: ['해 질 무렵 바위 비탈. 그림자 속에서 {붉게:눈들이 켜졌다}. 늑대들이었다.', '{가명}가 망토 안으로 손을 넣으며 내 등 쪽으로 반걸음 물러섰다. 등과 등이 거의 닿았다.'],
      choices: [
        {
          t: '등을 맞대고 앞의 놈을 맡는다',
          do: { trust: { deshTest: 1 } },
          battle: { enemy: 'hillwolf', win: 'ar_t15a', talked: 'ar_t15a', gone: 'ar_t15a', fled: 'ar_t15b' }
        },
        { t: '불붙은 가지를 휘둘러 무리를 물린다', do: { en: -1, trust: { deshTest: 1 } }, go: 'ar_t15a' },
        {
          t: '그녀를 두고 바위 위로 달아나, 바위틈 늑대 굴의 가죽을 챙긴다',
          do: { item: { wolfpelt: 2 }, trust: { deshTest: -2 } },
          go: 'ar_t15b'
        }
      ]
    },
    ar_t15a: {
      title: '바위 그늘의 눈',
      text: ['마지막 눈이 꺼지자 {가명}가 숨을 내쉬었다. 망토 안의 손이 빠져나왔다. 빈손이었다.', '"……쓸 일 없어서 다행이네." 그녀가 내 어깨를 툭 쳤다.'],
      choices: [
        {
          t: '다시 길을 걷는다',
          go: 'ar_go',
          enc: { p: 0.3, types: ['road', 'field', 'forest', 'mountain'] }
        },
        {
          t: '밤, 불빛 밖에서 그녀의 망토 안쪽을 본다',
          show: { not: 'evPapers' },
          need: { trait: { night: 1 } },
          chance: { p: 0.4, trait: 'night', win: 'ar_evPapers', lose: 'ar_evNone' }
        }
      ]
    },
    ar_t15b: {
      title: '바위 그늘의 눈',
      text: ['{쿵:탕.} 한 번. 그 소리면 충분했던 모양이다. 늑대들은 이미 흩어지고 있었다.', '{가명}가 저만치에서 나를 보고 있었다. 아무 표정도 없었다.'],
      choices: [
        {
          t: '다시 길을 걷는다',
          go: 'ar_go',
          enc: { p: 0.3, types: ['road', 'field', 'forest', 'mountain'] }
        },
        {
          t: '밤, 불빛 밖에서 그녀의 망토 안쪽을 본다',
          show: { not: 'evPapers' },
          need: { trait: { night: 1 } },
          chance: { p: 0.4, trait: 'night', win: 'ar_evPapers', lose: 'ar_evNone' }
        }
      ]
    },
    ar_t16: {
      trialTwist: { quiet: '물안개가 걷히며 바로 아래 멀쩡한 돌다리가 드러났다. 우리는 말없이 비탈을 내려갔다.', lucky: '내가 서둘러 건너는 바람에 썩은 널빤지 하나가 빠졌다. 그녀는 그 자리를 가볍게 넘었다. "먼저 밟아 봐 준 거야?"' },
      title: '끊어진 널빤지',
      text: ['계곡을 건너는 밧줄 다리의 널빤지가 반쯤 떨어져 나가 있었다. 아래로 물소리가 멀었다. 한 사람씩 건너야 했다.', '{가명}가 밧줄을 당겨 보며 말했다. "누가 먼저 갈래?"'],
      choices: [
        { t: '먼저 건너가 저쪽에서 밧줄을 단단히 붙잡아 준다', do: { trust: { deshTest: 1 } }, go: 'ar_t16a' },
        { t: '이쪽에서 밧줄을 붙잡고 있을 테니 먼저 가라고 한다', do: { trust: { deshTest: 1 } }, go: 'ar_t16a' },
        { t: '못 건너겠다고 버틴다', go: 'ar_t16b' },
        {
          t: '먼저 건너가 그녀를 기다리지 않고 볕 좋은 데서 쉰다',
          do: { en: 2, hp: 1, trust: { deshTest: -2 } },
          go: 'ar_t16b'
        }
      ]
    },
    ar_t16a: {
      title: '끊어진 널빤지',
      text: ['{가명}가 마지막 널빤지를 딛고 건너왔다. 손바닥이 밧줄에 쓸려 붉었다.', '그녀가 내 손바닥도 펴 보더니 혀를 찼다. "둘 다 바보네."'],
      choices: [
        {
          t: '다시 길을 걷는다',
          go: 'ar_go',
          enc: { p: 0.3, types: ['road', 'field', 'forest', 'mountain'] }
        },
        { t: '쫓기는 사람의 눈으로 그녀를 훑어본다', show: { not: 'evDisguise' }, need: { trait: { wanted: 1 } }, go: 'ar_evDisguise' }
      ]
    },
    ar_t16b: {
      title: '끊어진 널빤지',
      text: ['한참 뒤에야 {가명}가 따라붙었다. 망토 자락이 젖어 있었다.', '어디로 어떻게 건너왔는지는 묻지 않았다.'],
      choices: [
        {
          t: '다시 길을 걷는다',
          go: 'ar_go',
          enc: { p: 0.3, types: ['road', 'field', 'forest', 'mountain'] }
        },
        { t: '쫓기는 사람의 눈으로 그녀를 훑어본다', show: { not: 'evDisguise' }, need: { trait: { wanted: 1 } }, go: 'ar_evDisguise' }
      ]
    },
    ar_t17: {
      trialTwist: { quiet: '덤불 뒤에서 누군가 사내를 다급히 불렀다. 창끝이 흔들리더니 풀숲으로 사라졌다.', lucky: '내 쪽으로 시선을 돌린 사내가 발밑의 덩굴에 걸려 넘어졌다. 그녀가 재빨리 창을 걷어찼다. "눈길을 끌어 줘서 쉬웠어."' },
      title: '덤불의 창',
      text: ['덤불이 갈라지며 누더기를 걸친 사내가 창을 내밀었다. "가진 거 다 내놔!" 창끝이 {가명} 쪽을 향했다.', '그녀는 빵 자루를 끌어안은 채 움직이지 않았다. 망토 안의 손도.'],
      choices: [
        {
          t: '그녀 앞으로 나서서 창끝을 받는다',
          do: { trust: { deshTest: 1 } },
          battle: { enemy: 'ragdeserter', win: 'ar_t17a', talked: 'ar_t17a', gone: 'ar_t17a', fled: 'ar_t17b' }
        },
        { t: '내 먹을 것을 사내에게 던져 준다', do: { food: -1, trust: { deshTest: 1 } }, go: 'ar_t17a' },
        {
          t: '"저 여자가 더 가졌다"며 그녀를 가리키고, 사내가 그쪽을 보는 사이 전대를 낚아챈다 — 본 것을 증거로 댄다',
          show: { flag: 'evAny', not: 'ev2' },
          do: { money: 2, trust: { deshTest: -2 } },
          go: 'ar_t17b'
        },
        {
          t: '"저 여자가 더 가졌다"며 그녀를 가리키고, 사내가 그쪽을 보는 사이 전대를 낚아챈다 — 본 것을 하나하나 짚어 댄다',
          show: { flag: 'ev2' },
          do: { money: 3, xp: 3, trust: { deshTest: -2 } },
          go: 'ar_t17b'
        },
        {
          t: '"저 여자가 더 가졌다"며 그녀를 가리키고, 사내가 그쪽을 보는 사이 전대를 낚아챈다 — 그럴듯하게 지어내서',
          show: { not: 'evAny' },
          need: { trait: { lie: 1 } },
          lock: '수상한 점(증거)이나 거짓말이 필요',
          do: { trust: { deshTest: -1 } },
          chance: { p: 0.3, trait: 'lie', win: 'ar_sellLie', lose: 'ar_sellFail' }
        },
        { t: '혼자 덤불로 몸을 숨긴다', do: { trust: { deshTest: -2 } }, go: 'ar_t17b' }
      ]
    },
    ar_t17a: {
      title: '덤불의 창',
      text: ['사내가 사라진 덤불을 보며 {가명}가 빵 자루를 내려놓았다.', '"나 지켜 준 거야, 지금?" 어이없다는 듯 웃었는데, 그 웃음이 오래갔다.'],
      choices: [
        {
          t: '다시 길을 걷는다',
          go: 'ar_go',
          enc: { p: 0.3, types: ['road', 'field', 'forest', 'mountain'] }
        },
        {
          t: '빵을 건네는 그녀의 손끝에 정신을 모은다',
          show: { not: 'evPowder' },
          need: { trait: { focus: 1 } },
          chance: { p: 0.4, trait: 'focus', win: 'ar_evPowder', lose: 'ar_evNone' }
        }
      ]
    },
    ar_t17b: {
      title: '덤불의 창',
      text: ['{쿵:탕.} 사내가 창을 떨어뜨리고 달아났다. 창 자루 한가운데 동그란 구멍이 나 있었다.', '{가명}는 망토를 여미며 내 옆을 지나갔다. "알았어. 이제 알겠어."'],
      choices: [
        {
          t: '다시 길을 걷는다',
          go: 'ar_go',
          enc: { p: 0.3, types: ['road', 'field', 'forest', 'mountain'] }
        },
        {
          t: '빵을 건네는 그녀의 손끝에 정신을 모은다',
          show: { not: 'evPowder' },
          need: { trait: { focus: 1 } },
          chance: { p: 0.4, trait: 'focus', win: 'ar_evPowder', lose: 'ar_evNone' }
        }
      ]
    },
    ar_t18: {
      trialTwist: { quiet: '아침 이슬을 잔뜩 머금은 줄이 제 무게를 못 이겨 끊어졌다. 그녀가 발목에 남은 실을 털어 냈다.', lucky: '줄 끝을 잡아당기자 나뭇가지가 휘어지며 발목의 고리가 풀렸다. 그녀가 발을 두어 번 굴러 봤다. "어떻게 알았어?"' },
      title: '발목의 실',
      text: ['안개 낀 숲길. 앞서 걷던 {가명}가 멈췄다. 그녀의 발목에 희끄무레한 줄이 감겨 있었다.', '위에서 무언가가 {천천히:내려오고 있었다.}'],
      choices: [
        {
          t: '줄을 끊고 그녀를 잡아당긴다',
          do: { trust: { deshTest: 1 } },
          battle: { enemy: 'fogspider', win: 'ar_t18a', talked: 'ar_t18a', gone: 'ar_t18a', fled: 'ar_t18b' }
        },
        { t: '불붙은 가지로 줄을 태운다', do: { en: -1, trust: { deshTest: 1 } }, go: 'ar_t18a' },
        {
          t: '그녀를 두고 물러나며 줄 끝의 실타래를 감아 챙긴다',
          do: { item: { silkreel: 2 }, trust: { deshTest: -2 } },
          go: 'ar_t18b'
        }
      ]
    },
    ar_t18a: {
      title: '발목의 실',
      text: ['{가명}가 발목의 끈적한 것을 털어 내며 투덜거렸다. "거미 싫어. 진짜 싫어."', '그러다가 작게 덧붙였다. "……고마워."'],
      choices: [
        {
          t: '다시 길을 걷는다',
          go: 'ar_go',
          enc: { p: 0.3, types: ['road', 'field', 'forest', 'mountain'] }
        },
        {
          t: '그녀의 걸음새가 어딘가 걸린다 — 눈여겨본다',
          show: { not: 'evGun' },
          need: { trait: { sense: 1 } },
          chance: { p: 0.4, trait: 'sense', win: 'ar_evGun', lose: 'ar_evNone' }
        }
      ]
    },
    ar_t18b: {
      title: '발목의 실',
      text: ['{쿵:탕.} 안개 속에서 무언가 떨어지는 소리. {가명}가 혼자 줄을 끊고 걸어 나왔다.', '나를 지나쳐 앞으로 갔다. 어깨가 딱딱했다.'],
      choices: [
        {
          t: '다시 길을 걷는다',
          go: 'ar_go',
          enc: { p: 0.3, types: ['road', 'field', 'forest', 'mountain'] }
        },
        {
          t: '그녀의 걸음새가 어딘가 걸린다 — 눈여겨본다',
          show: { not: 'evGun' },
          need: { trait: { sense: 1 } },
          chance: { p: 0.4, trait: 'sense', win: 'ar_evGun', lose: 'ar_evNone' }
        }
      ]
    },
    ar_t19: {
      trialTwist: { quiet: '새벽까지 불은 얌전히 탔다. 그녀가 눈을 떴을 때는 마지막 숯도 희게 식어 있었다.' },
      title: '불침번',
      text: ['{가명}가 모닥불 건너편에서 망토를 덮고 누웠다. 금세 숨소리가 고르게 바뀌었다.', '빵 자루와, 망토 안쪽의 묵직한 것이 바로 손 닿는 데 있었다. 숲은 조용했다.'],
      choices: [
        { t: '밤새 불을 지키며 깨어 있는다', do: { trust: { deshTest: 1 } }, go: 'ar_t19a' },
        { t: '나도 잠든다', go: 'ar_t19b' },
        {
          t: '잠든 얼굴 가까이 다가가 오래 들여다본다',
          chance: { p: 0.5, trait: 'agility', win: 'ar_peekSleep', lose: 'ar_peekSleepCaught' }
        },
        {
          t: '망토 속 돈주머니와 여벌 모자를 챙겨 밤길로 사라진다',
          need: { trait: { steal: 2 } },
          chance: { p: 0.3, trait: 'steal', win: 'ar_stole2', lose: 'ar_caught' }
        },
        {
          t: '망토 안쪽의 묵직한 쇠를 빼내 밤길로 사라진다',
          need: { trait: { steal: 3 } },
          chance: { p: 0.25, trait: 'steal', win: 'ar_stole3', lose: 'ar_caught' }
        }
      ]
    },
    ar_t19a: {
      title: '불침번',
      text: ['새벽녘에 {가명}가 일어나 앉았다. 눈이 맑았다. 한숨도 안 잔 사람 같았다.', '"불 안 꺼뜨렸네." 그녀가 데운 물을 반 잔 건넸다.'],
      choices: [
        {
          t: '다시 길을 걷는다',
          go: 'ar_go',
          enc: { p: 0.3, types: ['road', 'field', 'forest', 'mountain'] }
        },
        {
          t: '그녀를 부르던 소리들을 떠올려 맞춰 본다',
          show: { not: 'evAlias' },
          need: { trait: { memory: 1 } },
          chance: { p: 0.4, trait: 'memory', win: 'ar_evAlias', lose: 'ar_evNone' }
        }
      ]
    },
    ar_t19b: {
      title: '불침번',
      text: ['아침에 일어나니 {가명}가 이미 짐을 꾸리고 있었다. 눈 밑이 검었다.', '한숨도 못 잔 얼굴이었다. {흐려짐:아니면, 안 잔 얼굴이었다.}'],
      choices: [
        {
          t: '다시 길을 걷는다',
          go: 'ar_go',
          enc: { p: 0.3, types: ['road', 'field', 'forest', 'mountain'] }
        },
        {
          t: '그녀를 부르던 소리들을 떠올려 맞춰 본다',
          show: { not: 'evAlias' },
          need: { trait: { memory: 1 } },
          chance: { p: 0.4, trait: 'memory', win: 'ar_evAlias', lose: 'ar_evNone' }
        }
      ]
    },
    ar_t20: {
      trialTwist: {
        quiet: '자잘한 돌 몇 개가 벼랑 아래로 튀었다. 그걸로 끝이었다. 그녀는 신발 끈을 마저 묶었다.',
        lucky: '바위 밑으로 몸을 던지자 그녀도 나를 따라 굴러 들어왔다. 돌 무더기가 코앞을 스쳤다. "나는 저 틈이 보이지도 않았어." 그녀가 내 옷의 흙을 털어 주었다.'
      },
      title: '벼랑길의 돌',
      text: ['좁은 벼랑길. 위에서 작은 돌이 하나 굴러 내려왔다. 이어서 둘.', '{가명}는 앞에서 고개를 숙이고 신발 끈을 매고 있었다.'],
      choices: [
        { t: '소리쳐 알리고 그녀를 잡아당긴다', do: { trust: { deshTest: 1 } }, go: 'ar_t20a' },
        { t: '내 몸으로 그녀를 덮는다', do: { hp: -1, trust: { deshTest: 1 } }, go: 'ar_t20a' },
        { t: '혼자 바위 밑으로 몸을 피한다', do: { trust: { deshTest: -1 } }, go: 'ar_t20b' }
      ]
    },
    ar_t20a: {
      title: '벼랑길의 돌',
      text: ['{쿵:우르르.} 돌이 방금 그녀가 있던 자리를 쓸고 지나갔다. {가명}가 내 팔에 매달린 채 한참 숨을 몰아쉬었다.', '"……빚졌다." 그녀는 그 말을 아주 싫어하는 사람처럼 말했다.'],
      choices: [
        {
          t: '다시 길을 걷는다',
          go: 'ar_go',
          enc: { p: 0.3, types: ['road', 'field', 'forest', 'mountain'] }
        },
        {
          t: '밤, 불빛 밖에서 그녀의 망토 안쪽을 본다',
          show: { not: 'evPapers' },
          need: { trait: { night: 1 } },
          chance: { p: 0.4, trait: 'night', win: 'ar_evPapers', lose: 'ar_evNone' }
        }
      ]
    },
    ar_t20b: {
      title: '벼랑길의 돌',
      text: ['돌 더미 너머에서 {가명}가 먼지를 털며 일어났다. 다친 데는 없어 보였다.', '그녀가 굴러온 돌을 발끝으로 밀어 벼랑 아래로 떨어뜨렸다. 한참 아래에서 소리가 났다.'],
      choices: [
        {
          t: '다시 길을 걷는다',
          go: 'ar_go',
          enc: { p: 0.3, types: ['road', 'field', 'forest', 'mountain'] }
        },
        {
          t: '밤, 불빛 밖에서 그녀의 망토 안쪽을 본다',
          show: { not: 'evPapers' },
          need: { trait: { night: 1 } },
          chance: { p: 0.4, trait: 'night', win: 'ar_evPapers', lose: 'ar_evNone' }
        }
      ]
    },
    ar_start: {
      title: '(갈림) 2장 시작',
      route: [
        { if: { flag: 'arMiss2' }, go: 'ar_sure' },
        { if: { flag: 'arMiss1' }, go: 'ar_again' },
        { if: { flag: 'end_village_castle' }, go: 'ar_aStart' },
        {
          if: { flag: ['end_village_serve', 'deshSawServe'] },
          go: 'ar_serveSeen'
        },
        { if: { flag: 'end_village_serve' }, go: 'ar_serveAway' },
        { if: { flag: 'end_village_forest' }, go: 'ar_forestStart' },
        { if: { flag: 'end_village_road' }, go: 'ar_roadStart' },
        { go: 'ar_innStart' }
      ]
    },
    ar_go: {
      title: '(갈림) 다음 걸음',
      route: [
        { if: { flag: 'arWithHer', not: 'arAlone' }, deck: 'deshTest' },
        { if: { flag: 'arWithHer', not: 'arAlone' }, go: 'ar_aFoot' },
        {
          if: { flag: 'end_village_road', trust: { destaf: 2 }, not: ['arMetAgain', 'arWithHer'] },
          go: 'ar_meet'
        },
        {
          if: {
            flag: ['end_village_serve', 'deshAwayServe', 'metWoman'],
            not: ['arMetAgain', 'arWithHer']
          },
          go: 'ar_meet'
        },
        { if: { flag: 'rumor2' }, go: 'ar_foot' },
        { deck: 'rumorSrc' },
        { go: 'ar_miss' }
      ]
    },
    ar_hear: {
      title: '(갈림) 소문 한 단계',
      route: [{ if: { not: 'rumor1' }, go: 'ar_r1' }, { if: { not: 'rumor2' }, go: 'ar_r2' }, { go: 'ar_r3' }]
    },
    ar_judge: {
      title: '(갈림) 시험의 끝',
      route: [
        { if: { trust: { deshTest: 5 } }, go: 'ar_pass' },
        { go: 'ar_left' }
      ]
    },
    ar_aStart: {
      title: '새벽 산길',
      checkpoint: true,
      text: [
        '"이름." 앞서 걷던 여자가 불쑥 말했다. "부를 이름은 있어야지. {가명}. 그렇게 불러."',
        '여관에서는 끝내 대지 않던 이름이었다. {물결:혀에 익은 듯 매끄러웠다.}',
        '"따라오는 건 네 맘이야. 대신 내 걸음에 맞춰. 난 빨리 걷거든." 빵 자루가 그녀의 등에서 출렁였다.'
      ],
      choices: [
        {
          t: '{가명}의 걸음에 맞춰 걷는다',
          go: 'ar_aInn',
          do: { flag: 'arWithHer', trust: { deshTest: 3 }, deal: 'deshTest', time: 600 }
        }
      ]
    },
    ar_aInn: {
      title: '길가 주막',
      text: ['해 질 녘 길가 주막. "오늘은 여기서 묵자." {가명}가 구석 자리에 앉아 모자챙을 내렸다.', '화덕 앞에서 얼굴이 붉은 사내가 목소리를 낮추고 있었다. 듣는 사람들이 하나같이 문 쪽으로 등을 붙이고 앉아 있었다.'],
      choices: [
        { t: '사내의 이야기에 귀를 기울인다', go: 'ar_r1' },
        { t: '일찍 잠자리에 든다', go: 'ar_go', do: { hp: 1, en: 1, time: 600, rest: true } },
        {
          t: '칸막이 너머 물소리 쪽을 슬쩍 엿본다',
          chance: { p: 0.5, trait: 'agility', win: 'ar_peekInn', lose: 'ar_peekInnCaught' }
        }
      ]
    },
    ar_serveSeen: {
      title: '흩어진 행렬',
      checkpoint: true,
      text: [
        '횃불의 행렬은 사흘 만에 흩어졌다. 사흘 내내, 밤마다 행렬 끝의 횃불이 하나씩 꺼졌다. 아침에 보면 횃대 한가운데 {붉게:동그란 구멍}이 뚫려 있었다.',
        '흩어지기 전날 밤에는 내 횃불이 꺼졌다. 구멍은 손가락 한 마디 차이로 내 귀 옆을 지나 있었다. {멈춤}일부러 빗나간 것이었다.',
        '누구 짓인지 아는 사람은 없었다. 탈영병들은 그 뒤로 산 쪽을 향해서는 오줌도 누지 않았다.'
      ],
      choices: [
        { t: '행렬을 떠나 혼자 걷는다', go: 'ar_r1', do: { deal: 'rumorSrc' } }
      ]
    },
    ar_serveAway: {
      title: '흩어진 행렬',
      checkpoint: true,
      text: ['횃불의 행렬은 사흘 만에 흩어졌다. 대장이 없는 무리는 오래가지 않았다. 누구는 남쪽으로, 누구는 집이 있던 자리로 갔다.', '마지막 밤, 모닥불 앞에서 늙은 탈영병 하나가 산 쪽을 턱짓했다. 다른 이들이 일제히 입을 다물었다.'],
      choices: [
        { t: '늙은 탈영병의 이야기를 듣는다', go: 'ar_r1', do: { deal: 'rumorSrc' } }
      ]
    },
    ar_forestStart: {
      title: '숲의 끝',
      checkpoint: true,
      text: [
        '붉은 눈은 숲 끝까지 앞서 걷다가 멈췄다. 나무 사이로 넓은 들이 보였다. 짐승은 한 번 뒤를 돌아보고, {흐려짐:어둠 속으로 녹아들었다}.',
        '숲 가장자리에 숯 굽는 움막이 있었다. 얼굴이 새까만 사내가 짐승이 사라진 쪽을 보며 이마에 손가락을 댔다. "저놈을 따라왔다고? 그럼 들어 두게."'
      ],
      choices: [
        { t: '사내 곁에 앉는다', go: 'ar_r1', do: { deal: 'rumorSrc' } }
      ]
    },
    ar_roadStart: {
      title: '휘는 길',
      checkpoint: true,
      text: ['이름 없는 마을이 등 뒤로 멀어진 지 며칠. 길은 자꾸만 한쪽으로 휘었다. 어느 갈림길에서든, 넓은 쪽이 같은 방향을 가리켰다.', '지나는 사람들은 그 방향을 보지 않으려 애쓰는 것 같았다. {서서히:어디로 가는 길인지, 아무도 말해 주지 않았다.}'],
      choices: [
        {
          t: '휘는 길을 따라간다',
          go: 'ar_go',
          do: { deal: 'rumorSrc', time: 120 },
          enc: { p: 0.25, types: ['road', 'field', 'forest', 'mountain'] }
        }
      ]
    },
    ar_innStart: {
      title: '길가 주막',
      checkpoint: true,
      text: ['해 질 녘, 길가 주막의 불빛. 처마 밑 이정표의 글자는 비바람에 다 지워져 있었다.', '"이 길이 어디로 가오?" 주인은 대답 대신 잔을 닦았다. 다른 손님들도 못 들은 척했다. {서서히:어디로 가는 길인지, 아무도 말해 주지 않았다.}'],
      choices: [
        {
          t: '주막을 나서 길을 따라간다',
          go: 'ar_go',
          do: { deal: 'rumorSrc', time: 120 },
          enc: { p: 0.25, types: ['road', 'field', 'forest', 'mountain'] }
        }
      ]
    },
    ar_again: {
      title: '낯익은 이정표',
      checkpoint: true,
      text: ['길이 다시 그쪽으로 휘었다. 지난번에 지나친 이정표가 보였다. 누군가 그 위에 돌을 하나 더 얹어 두었다.', '이번에는 끝까지 가 볼 생각이었다.'],
      choices: [
        {
          t: '이정표를 지나 걷는다',
          go: 'ar_go',
          do: { deal: 'rumorSrc', time: 120 },
          enc: { p: 0.25, types: ['road', 'field', 'forest', 'mountain'] }
        }
      ]
    },
    ar_sure: {
      title: '쓰러진 짐수레',
      checkpoint: true,
      on: { flag: ['rumor1', 'rumor2'] },
      text: [
        '길가에 쓰러진 짐수레 옆에서 늙은 행상이 숨을 고르고 있었다. 물을 건네자 행상이 내 손목을 붙잡았다. "자네, 저 산 쪽으로 가려는 거지. 눈을 보면 알아. 세 번째로 돌아오는 눈이야."',
        '"산 위에 검은 성이 있네. 올라간 사람은 있어도 내려온 사람은 없지. 산허리엔 안개가 사는데, 그 안에선 같은 바위를 세 번 지나치게 돼. {속삭임:길을 아는 건 짐승뿐이야.}"',
        '행상은 손목을 놓지 않았다. "가려거든, 이름을 부르는 소리에 대답하지 말게."'
      ],
      choices: [
        { t: '행상을 수레에 기대 앉히고 산 쪽으로 간다', go: 'ar_go', do: { time: 240 } }
      ]
    },
    ar_r1: {
      title: '첫 번째 소문',
      on: { flag: 'rumor1' },
      text: [
        '목소리를 낮춘 사람이 말했다. 말하는 내내 산 쪽은 한 번도 보지 않았다.',
        '"산 위에 {붉게:검은 성}이 있소. 올라간 사람은 있어도 내려온 사람은 없지. 몇 해 전 장정 열둘이 횃불을 들고 올라갔소. 이튿날 아침, 마을 어귀에 횃불 열두 자루가 꽂혀 있었다더군. 하나도 다 타지 않은 채로."',
        '"밤에 산에서 누가 이름을 부르거든 대답하지 마시오. 그 열둘 중 하나의 목소리니까. {떨림:대답한 사람은 그날 밤 자리에서 일어나, 눈을 뜬 채로 산으로 걸어간다오.}"'
      ],
      choices: [
        { t: '{가명}에게 이 소문을 어떻게 생각하냐고 묻는다', go: 'ar_ask1', show: { flag: 'arWithHer', not: 'arAlone' } },
        {
          t: '고개를 끄덕이고 일어선다',
          go: 'ar_go',
          enc: { p: 0.25, types: ['road', 'field', 'forest', 'mountain'] }
        }
      ]
    },
    ar_r2: {
      title: '두 번째 소문',
      on: { flag: 'rumor2' },
      text: [
        '"산허리엔 안개가 살아." 그 사람은 마치 안개가 엿듣기라도 할 것처럼 속삭였다. "들어간 사람은 같은 바위를 세 번 지나치지. {멈춤}네 번째엔 바위가 사람을 지나친다고들 해."',
        '"길을 아는 건 짐승뿐이야. 사냥꾼 하나가 안개에서 돌아온 적이 있어. 사흘을 걸었다는데, 산을 내려온 건 들어간 그날 저녁이었지. 신발 바닥이 다 닳아 있었고."',
        '"그 뒤로 그 사람은 아무것도 먹지 않았어. 배가 안 고프다고. {흐려짐:그냥, 안 고프다고.}"'
      ],
      choices: [
        {
          t: '고개를 끄덕이고 일어선다',
          go: 'ar_go',
          enc: { p: 0.25, types: ['road', 'field', 'forest', 'mountain'] }
        }
      ]
    },
    ar_r3: {
      title: '세 번째 소문',
      on: { flag: 'rumor3' },
      text: [
        '"성문은 배부른 자에겐 안 열린대." 노파가 이 빠진 잇몸을 드러내고 웃었다. 웃음이 아니었다. "굶은 자가 문 앞에 서면, 안에서 빗장 뽑는 소리가 난다는 거야."',
        '"들어간 사람이 어찌 됐는지는 아무도 몰라. 다만 그 문 앞 돌계단에 신발이 놓여 있대. {천천히:가지런히, 한 켤레씩.} 진흙이 마른 것도 있고, 아직 젖은 것도 있고."'
      ],
      choices: [
        {
          t: '노파에게 고개를 숙이고 물러난다',
          go: 'ar_go',
          enc: { p: 0.25, types: ['road', 'field', 'forest', 'mountain'] }
        }
      ]
    },
    ar_ask1: {
      title: '그녀의 대답',
      text: ['{가명}는 빵을 씹다 말고 웃었다. "횃불 열두 자루? 아깝다, 기름값."', '"무서운 얘기는 배부를 때 들어야 재밌어. 그 사람들, 배가 고팠나 보네." 웃음 끝이 아주 잠깐, {멈춤}늦게 따라왔다.'],
      choices: [{ t: '더 묻지 않는다', go: 'ar_go' }]
    },
    ar_nothing: {
      title: '빈손',
      text: ['아무 말도 얻지 못했다. 사람들은 그쪽 이야기가 나오면 입을 다물거나 자리를 떴다.', '길은 계속 이어졌다.'],
      choices: [
        {
          t: '다시 걷는다',
          go: 'ar_go',
          enc: { p: 0.25, types: ['road', 'field', 'forest', 'mountain'] }
        }
      ]
    },
    ar_s1: {
      title: '주막의 취객',
      text: ['주막 구석에서 취객 하나가 혼잣말을 하고 있었다. "……열둘이었어, 열둘." 술잔이 비자 그는 사람들을 둘러보았다. 아무도 눈을 맞추지 않았다.'],
      choices: [
        { t: '술 한 잔을 사 준다', go: 'ar_hear', do: { money: -1 } },
        { t: '옆에 앉아 맞장구를 쳐 준다', go: 'ar_hear', need: { trait: { social: 1 } } },
        {
          t: '구석에서 귀만 기울인다',
          chance: { p: 0.4, trait: 'sense', win: 'ar_hear', lose: 'ar_nothing' }
        },
        {
          t: '주막을 나온다',
          go: 'ar_go',
          enc: { p: 0.25, types: ['road', 'field', 'forest', 'mountain'] }
        }
      ]
    },
    ar_s2: {
      title: '피란민의 모닥불',
      text: ['길가 공터에 피란민 몇이 불을 피우고 있었다. 냄비에는 물만 끓고 있었다. 아이 하나가 산 쪽을 가리키자 어미가 그 손가락을 황급히 접었다.'],
      choices: [
        { t: '먹을 것을 냄비에 넣어 준다', go: 'ar_hear', do: { food: -1 } },
        {
          t: '아이에게 몸짓으로 말을 건다',
          need: { trait: { social: 1 } },
          chance: { p: 0.7, trait: 'social', win: 'ar_hear', lose: 'ar_nothing' }
        },
        { t: '불만 쬐다 일어선다', go: 'ar_nothing', do: { en: 1, time: 60 } }
      ]
    },
    ar_s3: {
      title: '덤불 너머의 목소리',
      text: ['덤불 너머에서 누더기를 걸친 탈영병들이 무언가를 다투고 있었다. "……그쪽으론 안 가. 안개 들어간 놈 봤잖아." 창 한 자루가 이쪽을 향해 기울어 있었다.'],
      choices: [
        {
          t: '덤불을 헤치고 나선다',
          battle: { enemy: 'ragdeserter', win: 'ar_hear', talked: 'ar_hear', gone: 'ar_nothing', fled: 'ar_nothing' }
        },
        {
          t: '덤불 뒤에서 숨죽여 엿듣는다',
          chance: { p: 0.5, trait: 'sense', win: 'ar_hear', lose: 'ar_nothing' }
        },
        {
          t: '조용히 돌아간다',
          go: 'ar_go',
          enc: { p: 0.25, types: ['road', 'field', 'forest', 'mountain'] }
        }
      ]
    },
    ar_s4: {
      title: '사냥꾼의 덫 길',
      text: ['나무마다 칼자국 표시가 이어져 있었다. 덫을 놓는 길이었다. 표시는 산 쪽으로 가다가, 어느 나무에서 뚝 끊겨 있었다.'],
      choices: [
        {
          t: '표시를 따라 사냥꾼의 움막을 찾는다',
          chance: { p: 0.5, trait: 'sense', win: 'ar_hear', lose: 'ar_nothing' },
          do: { time: 60 }
        },
        { t: '망가진 덫을 고쳐 놓고 기다린다', go: 'ar_hear', do: { time: 180, en: -1 } },
        {
          t: '지나친다',
          go: 'ar_go',
          enc: { p: 0.25, types: ['road', 'field', 'forest', 'mountain'] }
        }
      ]
    },
    ar_s5: {
      title: '긁힌 이정표',
      text: ['이정표의 한쪽 팔이 통째로 뽑혀 있었다. 남은 기둥에는 누군가 손톱으로 긁은 듯한 글자가 빼곡했다. 같은 말이 몇 번이고.'],
      choices: [
        {
          t: '긁힌 글자를 손끝으로 더듬어 읽는다',
          chance: { p: 0.6, trait: 'sense', win: 'ar_hear', lose: 'ar_nothing' }
        },
        { t: '이정표 아래 돌무더기를 들춘다', go: 'ar_hear', do: { money: 1, time: 30 } },
        {
          t: '지나친다',
          go: 'ar_go',
          enc: { p: 0.25, types: ['road', 'field', 'forest', 'mountain'] }
        }
      ]
    },
    ar_s6: {
      title: '반대로 가는 수레',
      text: ['짐을 산더미처럼 실은 수레가 맞은편에서 왔다. 바퀴 하나가 진흙에 빠져 있었다. 수레를 끄는 가족은 자꾸만 등 뒤, 산 쪽을 돌아보았다.'],
      choices: [
        { t: '수레를 밀어 준다', go: 'ar_hear', do: { en: -1 } },
        {
          t: '왜 그리 서두르냐고 묻는다',
          chance: { p: 0.5, trait: 'social', win: 'ar_hear', lose: 'ar_nothing' }
        },
        {
          t: '길을 비켜 준다',
          go: 'ar_go',
          enc: { p: 0.25, types: ['road', 'field', 'forest', 'mountain'] }
        }
      ]
    },
    ar_meet: {
      title: '우물가의 모자',
      checkpoint: true,
      text: [
        '우물가에 낯익은 작은 모자가 있었다. 빵 자루를 내려놓고 물을 긷던 여자가 고개를 들었다. 초록빛 눈이 나를 알아보았다.',
        { if: { flag: 'end_village_road' }, t: '"또 보네. 마을에선 이름도 못 물었지." 여자가 손을 털고 일어섰다. "{가명}. 그렇게 불러. 같은 방향이면, 같이 걷든가."' },
        { if: { flag: 'end_village_serve' }, t: '"……또 보네." 여자의 코끝이 찡그려졌다. "횃불 냄새가 나." 그 이상은 묻지 않았다. {멈춤}눈은 웃지 않았다. "{가명}. 같은 방향이면, 뭐."' }
      ],
      choices: [
        {
          t: '같이 걷자고 한다',
          go: 'ar_go',
          show: { flag: 'end_village_road' },
          do: { flag: ['arMetAgain', 'arWithHer'], trust: { deshTest: 2 }, deal: 'deshTest' }
        },
        {
          t: '같이 걷자고 한다',
          go: 'ar_go',
          show: { flag: 'end_village_serve' },
          do: { flag: ['arMetAgain', 'arWithHer'], deal: 'deshTest' }
        },
        {
          t: '고개만 끄덕이고 혼자 간다',
          go: 'ar_go',
          do: { flag: 'arMetAgain' },
          enc: { p: 0.25, types: ['road', 'field', 'forest', 'mountain'] }
        }
      ]
    },
    ar_aFoot: {
      title: '산기슭 마을',
      checkpoint: true,
      on: { flag: ['rumor2', 'rumor3'] },
      text: [
        '산기슭의 작은 마을. 집집마다 창이 산 쪽으로는 하나도 나 있지 않았다. 우물가 노인이 우리를 보더니 혀를 찼다.',
        '"올라갈 셈이오? 산허리엔 안개가 살아. 들어간 사람은 같은 바위를 세 번 지나치지. 돌아온 사냥꾼 하나는 그 뒤로 아무것도 먹지 않았소. 배가 안 고프다고."',
        '"성문은 배부른 자에겐 안 열린다더군. 그 문 앞 돌계단엔 {천천히:신발이 가지런히, 한 켤레씩} 놓여 있다오."'
      ],
      choices: [
        { t: '{가명}에게 이 소문을 어떻게 생각하냐고 묻는다', go: 'ar_aAsk2' },
        { t: '산 아래에서 밤을 보낸다', go: 'ar_aCamp' }
      ]
    },
    ar_aAsk2: {
      title: '그녀의 대답',
      text: ['"안개는 원래 길을 잃게 해. 산은 다 그래." {가명}가 모자챙을 내렸다.', '신발 이야기에서는 피식 웃었다. "배부른 자에겐 안 열린다고? 그럼 난 글렀네. 늘 배가 부르거든." 빵 자루를 툭 쳤다. {멈춤}그러고는 그 이야기를 다시 꺼내지 않았다.'],
      choices: [{ t: '산 아래에서 밤을 보낸다', go: 'ar_aCamp' }]
    },
    ar_aCamp: {
      title: '마지막 모닥불',
      checkpoint: true,
      on: { flag: 'arAtCamp' },
      text: ['그날 밤 산 아래 모닥불. {가명}는 말이 없었다. 불빛 너머로 나를 오래 보았다. {서서히:무언가를 저울질하는 눈이었다.}', '한참 뒤 그녀가 일어나 냇가 쪽으로 갔다. 빵 자루와 망토는 불가에 두고. 이윽고 물 끼얹는 소리가 났다.'],
      choices: [
        { t: '눈을 감는다', go: 'ar_judge', do: { hp: 1, en: 2, time: 480, rest: true } },
        {
          t: '그녀의 빵 자루에서 한 덩이를 몰래 꺼내 먹고 눈을 감는다',
          go: 'ar_judge',
          do: { hp: 2, en: 2, time: 480, trust: { deshTest: -1 }, rest: true }
        },
        {
          t: '물소리 쪽으로 살금살금 다가간다',
          chance: { p: 0.5, trait: 'agility', win: 'ar_peekCamp', lose: 'ar_peekCampCaught' }
        },
        {
          t: '빵 자루를 둘러메고 어둠 속으로 달아난다',
          need: { trait: { steal: 1 } },
          chance: { p: 0.35, trait: 'steal', win: 'ar_stole1', lose: 'ar_caught' }
        },
        {
          t: '망토 속 돈주머니와 여벌 모자를 챙겨 달아난다',
          need: { trait: { steal: 2 } },
          chance: { p: 0.3, trait: 'steal', win: 'ar_stole2', lose: 'ar_caught' }
        },
        {
          t: '망토 안쪽의 묵직한 쇠를 빼내 달아난다',
          need: { trait: { steal: 3 } },
          chance: { p: 0.25, trait: 'steal', win: 'ar_stole3', lose: 'ar_caught' }
        }
      ]
    },
    ar_peekNext: {
      title: '(갈림) 엿본 뒤',
      route: [
        { if: { flag: 'arAtCamp' }, go: 'ar_judge' },
        { go: 'ar_go' }
      ]
    },
    ar_peekInn: {
      title: '칸막이 틈',
      on: { en: 2 },
      text: [
        '칸막이 틈으로 등불 빛이 새어 나왔다. 모자를 벗은 갈색 머리칼이 젖은 어깨 위로 쏟아지고, 수건이 목덜미를 따라 천천히 내려갔다. {맥박:숨 쉬는 법을 잠깐 잊었다.}',
        '그림자는 끝내 이쪽을 돌아보지 않았다. 자리로 돌아와 누웠지만, 피곤이 어디로 갔는지 몰랐다.'
      ],
      choices: [
        { t: '이불을 머리끝까지 덮는다', go: 'ar_peekNext', do: { time: 480, rest: true } } // [수정 2026-11-28] 잠 — 밤샘으로 치지 않게
      ]
    },
    ar_peekInnCaught: {
      title: '칸막이 틈',
      text: ['물소리가 뚝 멎었다. 칸막이 위로 초록 눈 하나가 올라왔다. {멈춤}"……재밌어?"'],
      choices: [
        {
          t: '"길을 잃었어." 하고 시치미를 뗀다',
          chance: { p: 0.4, trait: 'lie', win: 'ar_peekTease', lose: 'ar_peekCold' }
        },
        {
          t: '얼굴을 붉히고 고개를 숙인다',
          chance: { p: 0.5, win: 'ar_peekTease', lose: 'ar_peekCold' }
        }
      ]
    },
    ar_peekCamp: {
      title: '냇가',
      on: { en: 2 },
      text: [
        '달빛 아래 냇물. {가명}가 셔츠를 바위에 걸쳐 두고 팔에 물을 끼얹고 있었다. 젖은 등에 머리칼이 달라붙고, 물방울이 허리께로 굴러 떨어졌다.',
        '{속삭임:나뭇가지 하나 밟지 않았다.} 그녀는 콧노래를 흥얼거렸다. 불가로 돌아와 누운 뒤에도 가슴이 오래 뛰었다.'
      ],
      choices: [
        { t: '눈을 감는다', go: 'ar_peekNext', do: { time: 480, rest: true } } // [수정 2026-11-28] 잠 — 밤샘으로 치지 않게
      ]
    },
    ar_peekCampCaught: {
      title: '냇가',
      text: ['발밑에서 마른 가지가 뚝 부러졌다. 콧노래가 멎었다. {멈춤}"거기. 같이 씻을 거 아니면 돌아서."'],
      choices: [
        {
          t: '"길을 잃었어." 하고 시치미를 뗀다',
          chance: { p: 0.4, trait: 'lie', win: 'ar_peekTease', lose: 'ar_peekCold' }
        },
        {
          t: '얼굴을 붉히고 고개를 숙인다',
          chance: { p: 0.5, win: 'ar_peekTease', lose: 'ar_peekCold' }
        }
      ]
    },
    ar_peekSleep: {
      title: '불빛 아래',
      on: { en: 2 },
      text: ['불빛이 잠든 얼굴 위에서 흔들렸다. 늘 장난기 어린 입매가 풀려 있었다. 흘러내린 망토 사이로 드러난 어깨 위에 머리칼이 길게 쏟아져 있었다.', '{빛:한참을 그렇게 보고 있었다.} 이상하게 마음이 놓여, 남은 밤이 짧았다.'],
      choices: [{ t: '불가로 돌아간다', go: 'ar_peekNext' }]
    },
    ar_peekSleepCaught: {
      title: '불빛 아래',
      text: ['눈꺼풀이 열렸다. 초록 눈이 바로 앞에서 나를 보았다. 잠기운이 하나도 없는 눈이었다. {멈춤}"……뭐 해?"'],
      choices: [
        {
          t: '"길을 잃었어." 하고 시치미를 뗀다',
          chance: { p: 0.4, trait: 'lie', win: 'ar_peekTease', lose: 'ar_peekCold' }
        },
        {
          t: '얼굴을 붉히고 고개를 숙인다',
          chance: { p: 0.5, win: 'ar_peekTease', lose: 'ar_peekCold' }
        }
      ]
    },
    ar_peekTease: {
      title: '구경값',
      on: { en: 1 },
      text: ['{가명}가 피식 웃었다. "구경값은 나중에 받을게. 비싸." 모자챙 끝이 툭, 내 이마를 쳤다.', '어쩐지 얼굴이 화끈거려 한동안 피곤한 줄 몰랐다.'],
      choices: [{ t: '헛기침을 한다', go: 'ar_peekNext' }]
    },
    ar_peekCold: {
      title: '등',
      on: { trust: { deshTest: -2 } },
      text: ['{가명}는 아무 말 없이 등을 돌렸다. {멈춤}그 뒤로 한참, 그녀의 웃음소리를 듣지 못했다.'],
      choices: [{ t: '입을 다문다', go: 'ar_peekNext' }]
    },
    ar_stole1: {
      title: '달아난 밤',
      on: { item: { bread: 3 }, money: 2, flag: ['arAlone', 'arStole'] },
      text: ['빵 자루는 생각보다 가벼웠다. 바닥에서 동전이 짤랑였다.', '밤길을 한참 달렸다. 뒤쫓는 발소리는 없었다.', '동이 틀 무렵 돌아보니, 먼 언덕 위에 작은 모자 하나가 서 있었다. 손을 흔들지도, 부르지도 않았다. {흐려짐:그러고는 반대편으로 사라졌다.}'],
      choices: [
        {
          t: '혼자 걷는다',
          go: 'ar_go',
          do: { deal: 'rumorSrc' },
          enc: { p: 0.25, types: ['road', 'field', 'forest', 'mountain'] }
        }
      ]
    },
    ar_stole2: {
      title: '달아난 밤',
      on: { item: { deshHat: 1 }, money: 3, flag: ['arAlone', 'arStole'] },
      text: [
        '돈주머니는 묵직했고, 여벌 모자는 손바닥에 얹힐 만큼 작았다.',
        '밤길을 한참 달렸다. 뒤쫓는 발소리는 없었다.',
        '동이 틀 무렵 돌아보니, 먼 언덕 위에 작은 모자 하나가 서 있었다. 손을 흔들지도, 부르지도 않았다. {흐려짐:그러고는 반대편으로 사라졌다.}'
      ],
      choices: [
        {
          t: '혼자 걷는다',
          go: 'ar_go',
          do: { deal: 'rumorSrc' },
          enc: { p: 0.25, types: ['road', 'field', 'forest', 'mountain'] }
        }
      ]
    },
    ar_stole3: {
      title: '달아난 밤',
      on: { weapon: 'deshGun', flag: ['arAlone', 'arStole'] },
      text: ['쇠는 손바닥에 감기듯 무거웠다. 아직 체온이 남아 있었다.', '밤길을 한참 달렸다. 뒤쫓는 발소리는 없었다.', '동이 틀 무렵 돌아보니, 먼 언덕 위에 작은 모자 하나가 서 있었다. 손을 흔들지도, 부르지도 않았다. {흐려짐:그러고는 반대편으로 사라졌다.}'],
      choices: [
        {
          t: '혼자 걷는다',
          go: 'ar_go',
          do: { deal: 'rumorSrc' },
          enc: { p: 0.25, types: ['road', 'field', 'forest', 'mountain'] }
        }
      ]
    },
    ar_caught: {
      title: '붙잡힌 손목',
      text: ['손목이 붙잡혔다. 아프지 않게, 그러나 빠져나갈 수 없게.', '{가명}는 되찾은 것을 제자리에 넣고 손을 놓았다. "……그래." {멈춤}그게 다였다. 화를 내지도, 웃지도 않았다.'],
      choices: [
        { t: '아침을 기다린다', go: 'ar_caughtDawn', do: { time: 360 } }
      ]
    },
    ar_caughtDawn: {
      title: '빈자리',
      checkpoint: true,
      on: { flag: 'arAlone' },
      text: ['아침에 그녀는 없었다. 빵도, 화살표도 없었다. 불씨만 정성껏 재로 덮여 있었다.'],
      choices: [
        { t: '온 길로 돌아간다', go: 'ar_endTurn' },
        {
          t: '혼자 걷는다',
          go: 'ar_go',
          do: { deal: 'rumorSrc' },
          enc: { p: 0.25, types: ['road', 'field', 'forest', 'mountain'] }
        }
      ]
    },
    ar_pass: {
      title: '산허리',
      text: ['눈을 뜨니 {가명}가 불 위에 냄비를 걸고 있었다. "일어났어? 먹어. 오늘은 많이 걸어."', '그릇을 비우자 그녀가 모자를 고쳐 썼다. "하나만. 지금부터는 묻지 말고 따라와."'],
      choices: [
        { t: '{가명}의 뒤를 따른다', go: 'ar_aFog', do: { hp: 1 } }
      ]
    },
    ar_aFog: {
      title: '안개',
      text: ['안개가 산허리를 삼키고 있었다. "여기서부턴 눈 감아." {가명}가 내 손을 끌어 제 망토 자락을 쥐여 주었다. "놓치면 못 찾아. 진짜로."', '눈을 감고 걸었다. 발밑이 몇 번이나 바뀌었다. 같은 바위를 지나는 느낌이 세 번. {멈춤}네 번째에는 없었다.'],
      choices: [{ t: '망토 자락을 놓지 않는다', go: 'ar_aGate' }]
    },
    ar_aGate: {
      title: '문 앞의 두 사람',
      end: 'gateTwo',
      text: [
        '"눈 떠." 검은 돌로 쌓은 벽이 하늘까지 닿아 있었다. 사람 키의 세 배쯤 되는 문에 쇠 띠가 감겨 있었다. 문지기도, 횃불도 없었다.',
        '{가명}가 모자를 벗었다. 눌려 있던 갈색 머리가 어깨 아래로 쏟아졌다. "들어올 거면 신발 털고. 잔소리 듣기 싫으면."',
        '그녀가 두드리지도 않았는데, {천천히:안쪽에서 빗장이 움직이는 소리가 났다.} 문이 열리기 직전이었다.'
      ]
    },
    ar_left: {
      title: '꺼진 불',
      checkpoint: true,
      text: [
        '눈을 뜨니 불은 재가 되어 있었다. {가명}의 자리는 비어 있었다. 빵 자루도, 망토도.',
        '재 옆에 빵 반 덩이가 놓여 있었다. 아직 따뜻했다. 그 옆 납작한 돌에 숯으로 그린 화살표 하나. 내가 걸어온 길 쪽이었다.',
        '화가 난 글씨가 아니었다. {흐려짐:미안해하는 글씨였다.}'
      ],
      choices: [
        { t: '화살표를 따라 온 길로 돌아간다', go: 'ar_endBread' },
        {
          t: '빵을 챙겨, 화살표 반대쪽 산으로 간다',
          go: 'ar_foot',
          do: { flag: ['arAlone', 'arLeftBread'], item: { bread: 1 } }
        }
      ]
    },
    ar_endBread: {
      title: '두고 간 빵',
      end: 'bread',
      on: { item: { bread: 1 } },
      text: ['화살표를 따라 걸었다. 빵 반 덩이는 오래 따뜻했다. 혼자 먹을 만큼만 남겨 둔, 정확한 반이었다.', '산은 등 뒤에서 점점 작아졌다. 그녀가 어디로 갔는지는 모른다. {서서히:다만 다시 만나면, 이번에는 빵값을 갚을 생각이었다.}']
    },
    ar_foot: {
      title: '산기슭 마을',
      checkpoint: true,
      text: [
        '산기슭의 작은 마을. 집집마다 창이 산 쪽으로는 하나도 나 있지 않았다. 낯선 사람이 산을 올려다보기만 해도 사람들은 문을 닫았다.',
        { if: { flag: 'arLeftBread' }, t: '품 안의 빵 반 덩이가 아직 온기를 냈다.' },
        { if: { flag: 'arAlone' }, t: '등 뒤가 허전했다. 불을 피우는 것도, 길을 고르는 것도 이제 혼자 몫이었다.' },
        '산허리는 하얬다. 구름이 아니라 안개였다. {속삭임:낮인데도 움직이지 않는 안개.}'
      ],
      choices: [
        { t: '우물가 노파에게 산 이야기를 묻는다', go: 'ar_r3', show: { not: 'rumor3' } },
        { t: '산길을 오른다', go: 'ar_slope', do: { time: 120 } },
        { t: '산을 등지고 돌아선다', go: 'ar_endTurn' }
      ]
    },
    ar_slope: {
      title: '바위 비탈',
      text: [
        '산길은 금세 좁아졌다. 바위 그늘에서 {붉게:눈들이 켜졌다}. 늑대들이었다. 굶은 짐승의 눈이었다.',
        '혼자였다. 등을 맡길 사람은 없었다.',
        { if: { flag: 'arAlone' }, t: '반걸음 뒤에서 들리던 철컥 소리가 없었다. 그녀가 있었다면 첫 발에 흩어졌을 놈들이다.' }
      ],
      choices: [
        {
          t: '앞으로 나오는 놈과 맞선다',
          battle: { enemy: 'hillwolf', win: 'ar_fog', talked: 'ar_fog', gone: 'ar_fog', fled: 'ar_foot' }
        },
        { t: '불붙은 가지를 휘두르며 지나간다', go: 'ar_fog', do: { en: -1 } },
        { t: '바위 사이로 멀리 돌아간다', go: 'ar_fog', do: { time: 180, en: -1 } },
        { t: '물러나 산기슭으로 내려간다', go: 'ar_foot' }
      ]
    },
    ar_fog: {
      title: '안개',
      checkpoint: true,
      text: [
        '산허리에서 안개가 길을 삼켰다. 한 걸음 앞의 발이 보이지 않았다. 어디선가 {속삭임:누가 내 이름을 불렀다.} 대답하지 않았다.',
        { if: { flag: 'rumor2' }, t: '길을 아는 건 짐승뿐이라고 했다. 발밑 진흙에 작은 발자국이 이어져 있었다.' },
        { if: { flag: 'end_village_forest' }, t: '안개 저편에서 {붉게:붉은 불빛 두 개}가 깜빡였다. 다가오지도, 멀어지지도 않았다.' }
      ],
      choices: [
        // [수정 2026-12-05] 작가: 그녀와 헤어지면 혼자 성으로 가는 길은 매우 어렵거나 운이 따라야 한다 → 안개를 지나는 길이 모두 운(chance)이 되었다. 놓치면 ar_fogLost(두 번째면 결말 '안개에 밀려남' → 3장 모집령)
        {
          t: '짐승 발자국을 따라간다',
          chance: { p: 0.3, trait: 'sense', win: 'ar_fog2', lose: 'ar_fogLost' },
          show: { flag: 'rumor2' }
        },
        {
          t: '붉은 불빛 쪽으로 걷는다',
          chance: { p: 0.45, win: 'ar_fog2', lose: 'ar_fogLost' },
          show: { flag: 'end_village_forest' }
        },
        {
          t: '주저앉아 안개가 옅어지기를 기다린다',
          chance: { p: 0.15, trait: 'night', win: 'ar_fog2', lose: 'ar_fogLost' },
          do: { time: 240 }
        },
        { t: '바위에 표시를 하며 똑바로 걷는다', go: 'ar_fogLoop' },
        { t: '돌아선다', go: 'ar_endTurn' }
      ]
    },
    ar_fogLoop: {
      title: '세 번째 바위',
      on: { hp: -1, time: 180 },
      hpDeath: 'fog',
      text: [
        '바위에 칼자국을 냈다. 한참 걸었다. 칼자국 난 바위가 나왔다. 또 걸었다. 또 나왔다.',
        '세 번째에는 바위의 칼자국이 두 개로 늘어 있었다. {떨림:나는 하나만 냈다.}',
        '주저앉아 숨을 골랐다. 발이 퉁퉁 부어 있었다. 짐승만 길을 안다던 말이 떠올랐다.'
      ],
      choices: [{ t: '일어선다', go: 'ar_fog' }]
    },
    ar_fog2: {
      title: '움직이지 않는 안개',
      text: ['발자국을 따라 걸었다. 안개가 한 곳에서만 움직이지 않았다. {서서히:그것은 안개가 아니라 거미줄이었다.} 줄 위의 무언가가 나를 알아보았다.'],
      choices: [
        {
          t: '줄을 끊으며 맞선다',
          battle: { enemy: 'fogspider', win: 'ar_gate', talked: 'ar_gate', gone: 'ar_gate', fled: 'ar_fog' }
        },
        {
          t: '줄 아래로 기어서 지나간다',
          chance: { p: 0.6, trait: 'agility', win: 'ar_gate', lose: 'ar_web' }
        },
        { t: '먹을 것을 줄에 걸어 두고 비켜 간다', go: 'ar_gate', do: { food: -1 } }
      ]
    },
    ar_web: {
      title: '줄',
      on: { hp: -1 },
      hpDeath: 'web',
      text: ['줄이 등에 감겼다. 몸을 비틀어 빠져나오는 데 한참 걸렸다. 문 자리가 저려 왔다.', '저린 팔을 끌어안고 안개 밖으로 굴러 나왔다.'],
      choices: [{ t: '몸을 일으킨다', go: 'ar_gate' }]
    },
    ar_gate: {
      title: '검은 문',
      checkpoint: true,
      text: [
        '안개가 칼로 자른 듯 끝났다. 눈앞에 {서서히:검은 돌로 쌓은 벽}이 있었다. 이음매가 보이지 않는 돌. 올려다보면 첨탑 끝이 구름에 닿아 있었다.',
        '문은 하나. 사람 키의 세 배쯤 되는 나무 문에 쇠 띠가 감겨 있었다. 문지기도, 횃불도 없었다. 그런데 안쪽 어딘가에서 무언가 굽는 냄새가 났다.',
        { if: { flag: 'rumor3' }, t: '문 앞 돌계단에 신발이 놓여 있었다. {천천히:가지런히, 한 켤레씩.} 진흙이 마른 것, 아직 젖은 것.' }
      ],
      choices: [
        { t: '문을 두드린다', go: 'ar_endGate' },
        { t: '신발을 벗어 그 끝에 나란히 놓는다', go: 'ar_endGate2', show: { flag: 'rumor3' } },
        { t: '돌아선다', go: 'ar_endTurn' }
      ]
    },
    ar_endGate: {
      title: '안개의 문',
      end: 'gateAlone',
      text: ['주먹을 들었다. 손등이 문에 닿기 전에, 안쪽에서 무거운 것이 끌리는 소리가 났다. {멈춤}빗장이었다.', '주먹을 내리지 않았다. 문이 열릴지, 열리면 무엇이 있을지는 모른다. 다만 여기까지 걸어온 것은 나였다.']
    },
    ar_endGate2: {
      title: '안개의 문',
      end: 'gateAlone',
      text: ['신발 끈을 풀었다. 가지런히 놓인 신발들 끝에 내 것을 나란히 놓았다. 맨발에 돌계단이 차가웠다.', '{천천히:안쪽에서 빗장 뽑는 소리가 났다.} 배가 고팠다. 아주 오래, 배가 고팠던 것 같았다.']
    },
    // [추가 2026-12-05] 안개에서 길을 놓침: 처음이면 산기슭으로 밀려나고(다시 오를 수 있다), 두 번째면 결말 '안개에 밀려남'
    ar_fogLost: {
      title: '(갈림) 길을 놓침',
      route: [
        { if: { flag: 'arFogLost' }, go: 'ar_endLost' },
        { go: 'ar_fogLost1' }
      ]
    },
    ar_fogLost1: {
      title: '밀려난 자리',
      on: { hp: -1, time: 240, flag: 'arFogLost' },
      hpDeath: 'fog',
      text: [
        '발자국이 바위 앞에서 끊겼다. 돌아보니 지나온 발자국도 없었다. {속삭임:누가 또 내 이름을 불렀다.} 이번에는 대답할 뻔했다.',
        '얼마나 헤맸는지 모른다. 무릎이 꺾여 주저앉고 보니, 산기슭 마을의 지붕이 발아래 있었다. 안개가 나를 {서서히:여기까지 밀어낸 것이었다.}'
      ],
      choices: [
        { t: '이를 악물고 다시 산을 오른다', go: 'ar_slope', do: { time: 120 } },
        { t: '산을 등지고 돌아선다', go: 'ar_endTurn' }
      ]
    },
    ar_endLost: {
      title: '안개에 밀려남',
      end: 'lost',
      on: { hp: -1 },
      text: [
        '두 번째였다. 같은 바위, 같은 부름, 같은 지붕. 안개는 화를 내지도, 길을 내주지도 않았다. 그저 {천천히:문을 닫듯이} 나를 산 아래에 내려놓았다.',
        '산기슭 마을 우물가에서 물을 떠 마셨다. 등 뒤의 산은 여전히 하얬다. {서서히:저 위에 무엇이 있든, 이번에는 나를 부르지 않았다.}'
      ]
    },
    ar_endTurn: {
      title: '산기슭에서',
      end: 'turned',
      text: ['산을 등졌다. 내려오는 길은 올라갈 때보다 짧았다. 아무도 이름을 부르지 않았다.', '산 아래 마을의 불빛이 보였다. {서서히:무서운 것을 보러 가지 않는 것도, 사는 법이었다.}']
    },
    ar_miss: {
      title: '비켜 가는 길',
      text: [
        '며칠을 걸었다. 길은 번번이 어딘가의 앞에서 휘어 버렸다. 물어도 아무도 대답하지 않았다.',
        { if: { flag: 'rumor1' }, t: '산 위의 검은 성. 그 소문 하나만 머릿속에서 굴러다녔다. 가는 길을 아는 사람은 없었다.' },
        '{서서히:길은 다시 어디로든 이어져 있었다.}'
      ],
      choices: [
        { t: '다른 길로 걷는다', go: '@pause', show: { not: 'arMiss1' }, do: { flag: 'arMiss1' } },
        { t: '다른 길로 걷는다', go: '@pause', show: { flag: 'arMiss1', not: 'arMiss2' }, do: { flag: 'arMiss2' } },
        { t: '다른 길로 걷는다', go: '@pause', show: { flag: 'arMiss2' } }
      ]
    }
  },
  ends: {
    gateTwo: {
      name: '문 앞의 두 사람',
      desc: '모자가 작은 여자와 함께 검은 문 앞에 섰다.'
    },
    gateAlone: {
      name: '안개의 문',
      desc: '혼자서 안개를 지나 검은 문 앞에 섰다.'
    },
    bread: {
      name: '두고 간 빵',
      desc: '빵 반 덩이와 숯 화살표를 따라 돌아섰다.'
    },
    turned: {
      name: '산기슭에서 돌아섬',
      desc: '무서운 것을 보러 가지 않기로 했다.'
    },
    // [추가 2026-12-05] 혼자 안개를 두 번 놓치면
    lost: {
      name: '안개에 밀려남',
      desc: '안개는 끝내 길을 내주지 않았다.'
    }
  },
  knowledge: {},
  deaths: {
    fog: {
      name: '같은 바위',
      hint: '안개 속에서는 똑바로 걸어도 같은 자리로 돌아온다. 길을 아는 것을 따를 것. 소문에 답이 있었다.'
    }
  },
  items: {
    deshHat: {
      name: '작은 모자',
      material: 'cloth', // [추가 2026-11-28]
      shop: false, // [추가 2026-11-28] 무작위 상인이 들여놓지 않는다(이야기에 쓰이거나 단 하나뿐인 물건)
      desc: '누구 머리에 맞춘 건지 모를 만큼 작다. 쓰면 이상하게 눈에 덜 띈다.',
      equip: 'armor',
      armor: 1,
      dur: 4,
      price: 3,
      fx: { dodge: 0.2 }
    },
    deshGun: {
      name: '손에 감기는 총',
      shop: false, // [추가 2026-11-28] 무작위 상인이 들여놓지 않는다(이야기에 쓰이거나 단 하나뿐인 물건)
      elem: 'pierce',
      desc: '손때가 반들반들하다. 총구 끝에 그을음이 없다 — 늘 닦아 온 물건이다.',
      equip: 'weapon',
      dmg: 2,
      dur: 6,
      price: 3,
      ranged: true
    }
  },
  art: {
    deshHat: { glyph: '🎩' },
    deshGun: { glyph: '🔫' }
  },
  shops: {},
  enemies: {}
});
