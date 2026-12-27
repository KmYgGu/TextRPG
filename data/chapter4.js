RPG.addChapter({
  title: '막차는 두 번 선다', start: 'nt_start',
  knowledge: {
    ntRumor: '역무원의 말로는 마지막 화물칸이 비었다.',
    ntCode: '정비공의 구조 신호는 두 번, 한 번, 두 번이다.',
    ntList: '마지막 화물칸에 정비공 일곱 명이 탔다.',
    ntName: '모자를 쓴 역무원의 이름은 여울이다.'
  },
  items: {
    ntSeal: { name: '황동 검표기', price: 2, shop: false, desc: '표 한 장을 물리면 별 모양 구멍이 뚫린다. 안쪽에 일곱 개의 눈금이 있다.' },
    ntMeal: { name: '궤도역 도시락', price: 2, tag: 'food', shop: false, effect: '체력 +2 · 기력 +2', use: { hp: 2, en: 2 }, desc: '뚜껑을 열면 따뜻해진다. 숟가락은 접혀 있다.' }
  },
  art: { ntSeal: { glyph: '🎫' }, ntMeal: { glyph: '🍱' } },
  scenes: {
    nt_start: {
      title: '빈자리 하나', checkpoint: true,
      text: ['내 발밑으로 도시 하나가 지나갔다. 지붕이 먼저, 그다음에는 구름이, 끝으로 푸른 바다가 보였다. 바닥이 유리라는 걸 알기까지 한 걸음도 떼지 못했다.',
        '“발 좀 들어 보시겠어요?” 모자를 쓴 여자가 내 신발 밑에서 표를 한 장 빼냈다. “다행이다. 손님이 마지막이에요.”',
        '유리 너머로 긴 열차가 소리 없이 미끄러져 왔다. 맨 뒤 칸의 창만 철판으로 덮여 있었다.'],
      choices: [
        { t: '여기가 어딘지 묻는다', go: 'nt_desk' },
        { t: '열차를 따라 승강장 끝까지 걸어간다', go: 'nt_sign', do: { time: 10 } },
        { t: '표를 받아 곧장 탄다', go: 'nt_car' }
      ]
    },
    nt_desk: {
      title: '궤도역의 마지막 근무자',
      text: ['“남쪽 궤도역이요. 전 역무원 여울이고요.” 명찰의 글자가 거꾸로였다. 내가 가리키자 그녀가 한숨을 쉬었다. “아침에 거울 보면서 똑바로 달았는데.”',
        '닫힌 창구마다 짐이 쌓여 있었다. “역을 비우는 중이에요. 맨 뒤는 빈 화물칸이라 출발할 때 떼어 놓고 가요.”'],
      on: { know: ['ntName', 'ntRumor'] },
      choices: [
        { t: '남은 짐을 옮겨 준다', go: 'nt_lunch', do: { time: 15, en: -1 } },
        { t: '화물칸을 살피러 간다', go: 'nt_sign', do: { time: 10 } },
        { t: '객실로 들어간다', go: 'nt_car' }
      ]
    },
    nt_lunch: {
      title: '열세 번째 도시락',
      text: ['마지막 상자를 들어 올리자 밑에서 작은 목소리가 났다. “수고하셨습니다.” 상자를 내려놓았다. “수고하셨습니다.”',
        '“인사하는 도시락이에요. 팔리지도 않는데 사장이 열두 개를 시켰죠.” 여자가 한 개를 건넸다. 돌아서는데 내 짐 속에서 또 인사가 들렸다. 이번에는 둘이었다.'],
      choices: [
        { t: '한 개는 돌려주고 상자 밑의 종이를 읽는다', do: { item: { ntMeal: 1 }, xp: 1 }, go: 'nt_list' },
        { t: '두 개를 들고 객실로 간다', do: { item: { ntMeal: 2 }, trust: { ntDoubt: 1 } }, go: 'nt_car' }
      ]
    },
    nt_sign: {
      title: '기름 묻은 손바닥',
      text: ['철판에 검은 손바닥 자국이 일곱 개 나란히 찍혀 있었다. 가장 작은 손자국 옆에 비상시의 약속이 적혀 있었다.',
        '“문이 열리지 않을 때는 두 번, 한 번, 두 번. 바깥에서 같은 소리가 돌아올 때까지.”'],
      on: { know: 'ntCode' },
      choices: [
        { t: '손자국 아래 꽂힌 운송장을 꺼낸다', go: 'nt_list', do: { time: 10 } },
        { t: '같은 박자로 철판을 두드린다', go: 'nt_answer' },
        { t: '열차에 탄다', go: 'nt_car' }
      ]
    },
    nt_list: {
      title: '도착하지 않은 짐',
      text: ['운송장에는 무게 대신 이름이 적혀 있었다. 정비반 일곱 명. 마지막 화물칸 탑승 확인. 하차 확인란은 모두 비었다.',
        '아래쪽의 작은 종이가 바람에 들렸다. 서명란에 잉크가 번져 있었다.'],
      on: { know: 'ntList' },
      choices: [
        { t: '운송장을 들고 역무원에게 간다', go: 'nt_report' },
        { t: '화물칸에서 직접 대답을 듣는다', go: 'nt_answer' },
        { t: '서명을 흉내 내 출발을 취소한다', need: { trait: { lie: 1 } }, chance: { p: 0.45, trait: 'lie', win: 'nt_hold', lose: 'nt_alarm' } }
      ]
    },
    nt_car: {
      title: '등받이 너머',
      text: ['의자가 몸을 감쌌다. 옆자리의 노인은 잠든 채 손잡이를 꽉 쥐고 있었다. 창밖에서 파란 등이 하나씩 꺼졌다.',
        '등 뒤에서 두 번. 잠깐 쉬고 한 번. 그리고 두 번. 노인이 눈을 뜨지 않고 말했다. “저 사람들, 손 아프겠네.”'],
      choices: [
        { t: '노인에게 소리의 뜻을 묻는다', go: 'nt_old' },
        { t: '등받이 너머로 신호를 돌려준다', show: { know: 'ntCode' }, go: 'nt_answer' },
        { t: '빈칸이라고 들었다고 말한다', show: { know: 'ntRumor', not: 'ntList' }, go: 'nt_old' },
        { t: '안전띠를 매고 출발을 기다린다', go: 'nt_depart' }
      ]
    },
    nt_old: {
      title: '은퇴한 정비공',
      text: ['“마흔 해를 저 소리 듣고 살았지. 문이 안에서 잠기면 저렇게 해.” 노인이 손가락 두 개로 팔걸이를 두드렸다. “내 딸이 아직 저기 있거든.”',
        '그의 두 손은 안전띠를 풀지 못하고 자꾸만 어긋났다.'],
      on: { know: 'ntCode' },
      choices: [
        { t: '안전띠를 풀어 주고 함께 뒤로 간다', do: { flag: 'ntFather', time: 5 }, go: 'nt_answer' },
        { t: '노인을 남겨 두고 혼자 간다', go: 'nt_answer' }
      ]
    },
    nt_answer: {
      title: '대답',
      text: ['철판 너머에서 내 손을 따라 작은 진동이 돌아왔다. “일곱이요! 안에 일곱이 있어요!”',
        { if: { flag: 'ntFather' }, t: '노인이 문에 이마를 댔다. “아비다.” 안쪽에서 잠깐 말이 끊겼다. “아빠, 이번에는 제발 설명서 좀 읽어.”' },
        '바퀴가 돌기 시작했다. 연결쇠 위로 붉은 불이 들어왔다.'],
      on: { know: ['ntList', 'ntCode'] },
      choices: [
        { t: '역무원을 불러 신호를 들려준다', go: 'nt_report' },
        { t: '맨손으로 안전핀을 뽑는다', need: { trait: { strength: 2 } }, do: { en: -2 }, go: 'nt_hold' },
        { t: '연결쇠 사이로 팔을 넣는다', chance: { p: 0.45, trait: 'agility', win: 'nt_hold', lose: 'nt_injury' } },
        { t: '객실로 물러난다', go: 'nt_depart' }
      ]
    },
    nt_report: {
      title: '출발 허가',
      text: [{ if: { know: 'ntName' }, t: '여울은 내 말을 끝까지 듣고도 열쇠를 내놓지 않았다.' },
        { if: { not: 'ntName' }, t: '모자를 쓴 역무원이 열쇠를 등 뒤로 감췄다.' },
        '“제가 마지막으로 직접 확인했어요. 빈칸이었어요. 지금 멈추면 이 열차에 탄 사람들까지 못 나갈 수 있어요.”'],
      choices: [
        { t: '일곱 명의 탑승 기록과 구조 신호를 함께 설명한다', show: { know: ['ntList', 'ntCode'] }, go: 'nt_trust' },
        { t: '하차 확인이 없다고 알린다', show: { know: 'ntList' }, go: 'nt_check' },
        { t: '열쇠를 낚아챈다', do: { trust: { ntDoubt: 2 } }, chance: { p: 0.35, trait: 'steal', win: 'nt_hold', lose: 'nt_alarm' } },
        { t: '판단을 맡기고 물러난다', go: 'nt_depart' }
      ]
    },
    nt_trust: { route: [{ if: { trust: { ntDoubt: 1 } }, go: 'nt_check' }, { go: 'nt_hold' }] },
    nt_check: {
      title: '마지막 확인',
      text: ['역무원이 송수화기를 들었다. “정비반 응답하세요.” 울리는 건 잡음뿐이었다. 그녀가 다급하게 주파수 눈금을 돌렸다.'],
      choices: [
        { t: '노인에게 딸의 목소리를 확인해 달라고 한다', show: { flag: 'ntFather' }, go: 'nt_hold' },
        { t: '철판을 두드려 대답을 기다린다', go: 'nt_hold', do: { time: 10 } },
        { t: '검표기만 챙겨 객실로 간다', do: { item: { ntSeal: 1 } }, go: 'nt_depart' }
      ]
    },
    nt_alarm: {
      title: '경보음',
      text: ['발목에 얇은 띠가 감겼다. “승객의 안전을 위해 움직이지 마십시오.” 안내 음성이 상냥하게 말했다. 띠가 나를 안전하지 않은 속도로 객실까지 끌고 갔다.'],
      choices: [{ t: '객실에서 노인에게 도움을 청한다', go: 'nt_rescue' }, { t: '그대로 앉아 있는다', go: 'nt_depart' }]
    },
    nt_injury: {
      title: '두 손의 무게', on: { hp: -2 },
      text: ['소매가 톱니에 감겼다. 두 사람이 나를 붙들고 당겼다. 천이 찢어지는 소리가 났다.'],
      choices: [{ t: '남은 힘으로 손잡이를 당긴다', go: 'nt_hold', do: { en: -1 } }, { t: '도움을 청한다', go: 'nt_rescue' }]
    },
    nt_rescue: {
      title: '두 번째 정차',
      text: ['노인은 짐칸에서 붉은 손잡이를 꺼냈다. “정비공이 은퇴하면서 가져가면 안 되는 게 두 가지야. 이거랑, 이거 쓰는 법.”',
        '열차가 한 번 멈췄다. 뒤에서 작은 충격이 오더니 다시 한 번 멈췄다. 일곱 번째 사람이 올라왔을 때 노인은 처음으로 눈을 감았다.'],
      choices: [{ t: '두 사람에게 자리를 내어 준다', do: { xp: 2 }, go: 'nt_rest' }]
    },
    nt_hold: {
      title: '일곱 번의 검표',
      text: ['맨 뒤 칸의 문이 열렸다. 손에 기름이 묻은 사람들이 한 명씩 넘어왔다. 역무원은 표가 없는 사람에게도 검표기를 한 번씩 눌러 주었다. 찰칵. 일곱 번이었다.',
        '“이제 이걸 쓸 역도 없네요.” 그녀가 황동 검표기를 내게 내밀었다.'],
      choices: [
        { t: '검표기를 받아 둔다', do: { item: { ntSeal: 1 }, xp: 3 }, go: 'nt_rest' },
        { t: '마지막 근무 기념으로 간직하라고 한다', do: { xp: 3 }, go: 'nt_seat' }
      ]
    },
    nt_rest: {
      title: '식당 칸의 밤',
      text: ['식당 칸에서 누군가 잔을 돌렸다. 술이 한 바퀴 돌 때마다 일곱 명이 차례로 내 등을 두드렸다. 세 바퀴째부터는 내가 먼저 등을 내밀었다.',
        '담요를 덮고 누웠다. 멀리서 검표 소리가 한 번 더 들렸다.'],
      end: 'ntTogether'
    },
    nt_seat: {
      title: '끝까지 남은 사람',
      text: ['그녀는 제 표에 마지막 구멍을 뚫었다. 빈 좌석에 몸을 묻더니 내 어깨를 빌렸다. 잠든 사람의 모자가 흘러내려 내 눈까지 덮었다.'],
      end: 'ntTicket'
    },
    nt_depart: {
      title: '아무도 없는 칸',
      text: ['창밖에서 화물칸이 작아졌다. 누군가 창을 덮은 철판을 조금 밀어 올렸다. 그 틈에 얼굴들이 보였다.',
        '이미 멈출 역이 없었다. 밤이 깊도록 아무도 말하지 않았다. 차창에 머리를 기댔다. 눈꺼풀이 서서히 무거워졌다.'],
      end: 'ntLeft'
    }
  },
  ends: {
    ntTogether: { name: '일곱 번의 건배', desc: '마지막 화물칸에서 일곱 명이 무사히 돌아왔다.' },
    ntTicket: { name: '마지막 승차권', desc: '모두를 보낸 역무원이 마지막 승객이 되었다.' },
    ntLeft: { name: '유리창 너머', desc: '열차는 정시에 떠났다. 일곱 사람을 남겨 두고.' }
  }
});
