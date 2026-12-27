// B1 · 지구에서 신혹성 베지터까지
RPG.addChapter({
  title: '별이 사라지기 전', start: 'earthPicnic',
  knowledge: {
    earthGoku: '손오공은 오반의 아버지다. 학교 면접 도중 남쪽 은하의 소식을 듣고 사라졌다고 한다.',
    earthAlias: '카카로트는 지구에서 손오공으로 불린다.',
    earthPrince: '사이어인의 왕자 베지터와 그 아들 트랭크스가 새 왕국에 초대받았다.',
    earthEnvoy: '파라가스는 전설의 초사이어인을 막아 달라며 베지터를 찾아왔다.',
    earthBroly: '브로리는 머리 장식이 빛나자 아버지의 명령에 따랐다.',
    earthComet: '피콜로는 신혹성 베지터 쪽으로 혜성이 접근하고 있다고 했다.',
    earthSignal: '작업자들은 쇠를 세 번 두드려 작업을 멈추라는 신호를 보낸다.',
    earthExit: '채석장 선로의 짧은 쪽 끝에 화물선이 있다.',
    earthVoice: '남쪽 은하의 구조 방송에서 지구의 강변 공원 주소를 불렀다.',
    earthHome: '운항표에 적힌 귀환지는 지구다. 귀환 인원은 두 명뿐이다.',
    earthSwitch: '파라가스가 손목의 단추를 누르면 브로리의 머리 장식이 빛난다.',
    earthMap: '왕국의 정원과 광장은 같은 폐허를 서로 다른 각도에서 찍은 사진이었다.'
  },
  items: {
    earthBuckle: { name: '채찍의 은버클', art: 'earthWhip', price: 2, shop: false, desc: '안쪽에 샤모성 글자가 새겨져 있다. 채찍 끈을 풀면 작은 은 고리만 남는다.' },
    earthReel: { name: '녹음 테이프', price: 1, shop: false, desc: '노랫소리 사이로 멀리서 온 구조 요청이 들린다.' }
  },
  enemies: {
    earthWarden: {
      name: '채석장 감독관', art: 'earthWhip', desc: '손목에 채찍 끈을 두 번 감았다.',
      hp: 3, en: 2, grade: 3, speed: 2, money: 0, xp: 2, death: 'wounds', remains: { earthBuckle: 1 },
      intro: '그의 채찍이 내 발 앞에 길게 금을 그었다.',
      actions: [
        { name: '채찍질', type: 'body', dmg: 1, w: 3, say: '채찍이 옆구리로 날아든다.' },
        { name: '끈 정리', type: 'guard', w: 1, say: '엉킨 끈을 풀며 얼굴을 가렸다.' }
      ],
      talk: [{ t: '왕자가 직접 작업장을 보러 온다고 으름장을 놓는다', trait: 'eloquence', p: 0.4, yes: '그가 채찍을 등 뒤에 숨겼다.', no: '그가 코웃음을 쳤다.' }]
    }
  },
  art: { earthWhip: { glyph: '🪢' }, earthReel: { glyph: '📼' }, earthSpring: { glyph: '🌸', alt: '강변에 흩날리는 꽃잎' } },
  scenes: {
    earthPicnic: {
      title: '내 자리에는 누가 앉았나', checkpoint: true,
      text: [
        '{서서히:귓속에서 벌 한 마리가 울었다.} 고개를 돌리자 뺨에 달라붙은 꽃잎에서 벌이 날아갔다. 머리 위가 온통 연분홍이다. 강 건너에는 유리로 지은 탑들이 줄을 지었고, 그 사이를 바퀴 없는 수레가 오갔다.',
        '내 신발 두 짝이 돗자리 귀퉁이를 누르고 있었다. 한 짝엔 먹다 남긴 닭 뼈까지 꽂혀 있었다.',
        '“잠깐 빌렸어. 바람이 불잖아.” 입가에 양념을 묻힌 사내가 말했다. 바람은 없었다.',
        '보랏빛 머리의 청년이 빈 접시를 걷어 갔다. 저편에서 누군가 노래를 시작했다. 첫 소절이 채 끝나기도 전에 강에 떠 있던 오리들이 일제히 물속으로 들어갔다.'
      ],
      choices: [
        { t: '신발을 돌려받고 내 몫의 음식도 요구한다', go: 'earthLunch' },
        { t: '노랫소리 뒤에 섞인 이상한 목소리를 듣는다', go: 'earthRadio' },
        { t: '혼자서 접시를 나르는 청년을 도와준다', go: 'earthSon' }
      ]
    },
    earthLunch: {
      title: '둘이 먹다 하나가 없어져도',
      text: [
        '“난 손오공이야. 야, 네 몫은 내가 따로 챙겨 놨지.” 그가 내민 접시에는 닭 그림이 그려져 있었다.',
        '내가 접시를 뒤집어 보자 그제야 그는 등 뒤에서 도시락을 꺼냈다. 뚜껑에는 아이 글씨로 ‘아버지 손대지 마세요’라고 적혀 있었다.',
        '“너도 읽을 줄 아냐? 오늘따라 다들 똑똑하네.”',
        '멀리서 여자가 외쳤다. “오공 씨! 오반이 학교 면접 가야 한다니까!” 그가 내 손에 도시락을 떠넘기고 달아났다.'
      ],
      on: { flag: 'earthMetGoku' },
      choices: [
        { t: '도시락을 주인에게 돌려준다', go: 'earthChild', do: { flag: 'earthHonest' } },
        { t: '그가 돌아오기 전에 내 몫부터 먹는다', go: 'earthChild', do: { hp: 1, en: 2, flag: 'earthAccomplice' } }
      ]
    },
    earthChild: {
      title: '보호자 한 분',
      text: [
        '“손오반입니다. 방금 저희 아버지가 폐를 끼쳤죠?” 아이가 내게 꾸벅 인사했다.',
        { if: { flag: 'earthHonest' }, t: '오반은 계란말이를 반으로 갈라 내게 주었다. “아버지가 배고프다고 하시면 이걸 드리려고 했어요. 그런데 오늘은 제가 먹고 싶네요.”' },
        { if: { flag: 'earthAccomplice' }, t: '오반이 내 입가를 손수건으로 닦아 주었다. “아버지가 또 남한테 죄를 나눠 주셨네요.”' },
        '오반이 주머니에서 울리는 작은 기계를 꺼냈다. “여보세요? 엄마? 면접 보시다가 아버지가 사라지셨다고요?” 귀에서 떼어 놓은 기계가 쩌렁쩌렁 울렸다. “그래! 계왕님인지 뭔지, 남쪽 은하가 없어졌다더니 내 옆에서 저도 없어졌어!”',
        '“교장 선생님께는 제가…….” 오반이 잠깐 생각하더니 돗자리에 도로 앉았다. “이번엔 어머니한테 제가 설명 안 할래요.”'
      ],
      on: { know: 'earthGoku' },
      choices: [
        { t: '오반과 함께 하늘을 살핀다', go: 'earthLanding', do: { flag: 'earthWithChild', time: 5 } },
        { t: '갑자기 노래가 멎은 쪽으로 간다', go: 'earthRadio', do: { time: 10 } }
      ]
    },
    earthRadio: {
      title: '박수가 들어갈 자리',
      text: [
        '“크리링, 한 곡 끝났으면 좀 쉬어라!” 선글라스를 낀 노인이 녹음기에서 전지를 뽑았다. “무천도사님, 이건 제 목소리가 아니잖아요.” 머리를 빡빡 깎은 사내가 마이크를 내려놓았다.',
        '“여기는 남쪽 은하 제칠 관측소. 다음 좌표에 착륙할 함선을…….” 전지가 빠진 녹음기에서 여전히 목소리가 흘러나왔다.',
        '숫자가 이어졌다. 돼지 한 마리가 배달 영수증을 펼쳤다. “지구, 버들강 시민공원, 동쪽 잔디밭. 여기잖아!”',
        '“우롱, 전지 좀 도로 넣어 줘. 이거 녹음해야겠다.” 크리링이 빈 테이프를 찾았다. 우롱이 방금 부른 노래 위에 덮어쓰라고 했다.'
      ],
      on: { know: 'earthVoice' },
      choices: [
        { t: '테이프에 구조 방송을 녹음한다', go: 'earthLanding', do: { item: { earthReel: 1 }, time: 20 } },
        { t: '동쪽 잔디밭에서 사람들을 물린다', go: 'earthLanding', do: { flag: 'earthClear', time: 5 } }
      ]
    },
    earthSon: {
      title: '아버지가 보고 계실 때',
      text: [
        '“감사합니다. 저는 트랭크스입니다. 이쪽은 제 아버지시고요.” 나무 그늘의 사내는 팔짱을 낀 채 눈을 감고 있었다.',
        '청년이 접시 스무 장을 손끝에 세웠다. “아버지, 보세요.” 대답이 없었다. 접시를 서른 장으로 늘렸다.',
        '“그만해라. 손목 다친다.”',
        '청년이 활짝 웃었다. 접시 서른 장이 내 쪽으로 기울었다.'
      ],
      choices: [
        { t: '돗자리를 당겨 접시를 받아 낸다', go: 'earthLanding', do: { flag: 'earthCover', time: 5 } },
        { t: '아버지에게 아들이 다친다고 외친다', go: 'earthLanding', do: { flag: 'earthFather', time: 5 } }
      ]
    },
    earthLanding: {
      title: '동쪽 잔디밭',
      text: [
        { if: { flag: 'earthClear' }, t: '마지막 아이를 울타리 너머로 넘겼다. 아이가 벗어 놓은 신발 한 짝이 풀밭 한가운데 남았다.' },
        { if: { flag: 'earthCover' }, t: '접시 서른 장이 돗자리에 무사히 안겼다. 트랭크스가 내 손을 맞잡았다. “이번엔 제가 받아 드릴게요. 뭐든지요.”' },
        { if: { flag: 'earthFather' }, t: '눈을 감고 있던 사내가 접시를 죄다 낚아챘다. 아들의 손목을 살피고는 내게 고개를 끄덕였다.' },
        '발뒤꿈치가 따끔했다. 흙 속에서 잔돌이 하나둘 솟더니 {쿵:풀밭이 통째로 내려앉았다.} 꽃잎이 걷힌 자리에 웬 은빛 배가 있었다. 배 밑바닥에는 물때 대신 시커먼 그을음이 묻어 있다.',
        '제복 차림의 병사들이 나무 그늘에 앉은 사내 앞까지 융단을 굴렸다. 한 뼘이 모자랐다. 한쪽 눈을 다친 사내가 무릎을 꿇은 채 그만큼 기어갔다.',
        '“사이어인의 왕자 베지터 전하. 파라가스, 전하를 신혹성 베지터의 왕좌에 모시러 왔습니다!”',
        '“싫다.”',
        '“모아. 즉위식 폭죽은 도로 실어라.” 병사 하나가 타들어 가는 심지를 황급히 발로 비볐다.',
        '“아버지, 아는 분이세요?” 보랏빛 머리의 청년이 물었다. “트랭크스, 내가 온 우주의 사이어인을 외우고 다니겠냐?”',
        '파라가스가 손을 들어 올렸다. 손바닥 위로 금빛 궁전이 떠올랐다. 그 아래 융단 끝에서 종이 한 장이 나풀거렸다.'
      ],
      on: { know: 'earthPrince' },
      choices: [
        { t: '왕자의 어깨 너머로 궁전을 들여다본다', go: 'earthSpeech' },
        { t: '병사의 발에 밟히기 전에 종이를 빼낸다', go: 'earthRamp', do: { time: 10 } },
        { t: '착륙 지점을 미리 알던 관측소 이야기를 꺼낸다', show: { know: 'earthVoice' }, go: 'earthDenial', do: { time: 5, trust: { earthSuspicion: 1 } } }
      ]
    },
    earthRamp: {
      title: '왕복',
      text: [
        '모서리가 반듯한 종이에서 매캐한 냄새가 났다. 한쪽에는 ‘출발지 지구’라는 글자 아래로 빈칸이 길게 이어졌다. 반대쪽은 두 줄로 끝이다. 돌아올 사람은 둘.',
        '한쪽 귀퉁이에 연필로 작게 적혀 있었다. ‘전하도 포함입니까?’ 그 아래 붉은 잉크가 종이를 뚫고 번져 있었다. ‘아니.’',
        '“모아! 운항표!” 병사가 고개를 돌리다 내 손에 들린 종이를 보았다. “제가 여쭤봤단 말은 제발…….”'
      ],
      on: { know: 'earthHome' },
      choices: [
        { t: '모아의 주머니에 접어 넣어 준다', do: { flag: 'earthClerk' }, go: 'earthSpeech' },
        { t: '왕자가 돌아갈 자리부터 마련하라고 큰소리친다', do: { flag: 'earthOutcry', trust: { earthSuspicion: 1 }, time: 5 }, go: 'earthSpeech' }
      ]
    },
    earthDenial: {
      title: '일곱 번째',
      text: [
        '“제칠 관측소는 어젯밤에 소멸했습니다.” 파라가스가 고개를 숙였다. “애석한 일이지요.”',
        '나는 몇 번째 관측소인지 말하지 않았다.',
        '그가 고개를 들었다. 웃음이 입가에만 남아 있었다. “혹시 더 들으신 게 있습니까?”'
      ],
      choices: [
        { t: '모른 척 그의 손바닥 위를 가리킨다', go: 'earthSpeech' },
        { t: '녹음한 테이프를 그의 손에 쥐여 준다', show: { item: { earthReel: 1 } }, do: { item: { earthReel: -1 }, flag: 'earthSold', time: 5 }, go: 'earthSpeech' },
        { t: '제칠이라는 말은 어디서 들었느냐고 되묻는다', do: { trust: { earthSuspicion: 1 }, time: 5 }, go: 'earthSpeech' }
      ]
    },
    earthSpeech: {
      title: '왕국의 전경',
      text: [
        { if: { flag: 'earthOutcry' }, t: '“왕이 자기 나라를 두고 돌아갈 이유가 어디 있나?” 베지터가 받아쳤다. 아들은 웃지 않았다.' },
        { if: { flag: 'earthSold' }, t: '파라가스가 테이프를 품에 넣었다. “답례는 배 안에서 하지요.”' },
        '손바닥 위의 궁전에서 음악이 흘러나왔다. 정원과 광장이 번갈아 나타날 때마다 똑같은 자리에 검은 금이 한 줄씩 갔다.',
        '“다만 남쪽 은하를 초토화한 전설의 초사이어인이 저희 왕국까지 노리고 있습니다. 전하께서도 두려우시다면…….”',
        '“어디서 말 같잖은 소리를! 그놈이 지금 여기 있나?”',
        '“아뇨.”',
        '베지터가 나무 뒤에서 나왔다. “그럼 당장 가자.”'
      ],
      on: { know: 'earthEnvoy' },
      choices: [
        { t: '광장과 정원의 그림을 다시 겹쳐 본다', go: 'earthPhotos', do: { time: 20 } },
        { t: '금이 간 자리만 손가락으로 짚어 따라간다', need: { trait: { sense: 1 } }, go: 'earthPhotos', do: { time: 5 } },
        { t: '왕자를 따라 승선구로 간다', go: 'earthBoard', do: { time: 5 } }
      ]
    },
    earthPhotos: {
      title: '돌 틈에 핀 꽃',
      text: [
        '정원 한 귀퉁이에 돌을 비집고 난 노란 꽃이 있었다. 광장의 분수 뒤에도 있었다. 부러진 꽃대 하나가 같은 방향으로 기울어져 있다. 풀 한 포기까지 같은 폐허에 정원과 광장을 번갈아 덧씌운 것이다.',
        '빛이 꺼졌다. 등 뒤에서 파라가스의 목소리가 들렸다. “어느 쪽이 더 마음에 드십니까?”'
      ],
      on: { know: 'earthMap' },
      choices: [
        { t: '꽃이 예쁘다고 말하고 트랭크스에게만 귀띔한다', go: 'earthBoard', do: { flag: 'earthConfide', time: 5 } },
        { t: '두 곳에 같은 꽃이 핀 까닭을 묻는다', go: 'earthBoard', do: { trust: { earthSuspicion: 1 }, time: 5 } }
      ]
    },
    earthBoard: {
      title: '승선구',
      text: [
        '“오반아, 너까지 가면 네 엄마한테 누가 설명하냐?” 머리를 빡빡 깎은 사내가 물었다. “크리링 아저씨요.” 둘은 거의 동시에 배에 올랐다. 뒤에서 병사가 명부를 읽었다. “무천도사 님, 우롱 님. 창가는 한 분만 앉으시라고요.”',
        '파라가스가 내 발치에 떨어진 꽃잎을 털어 주었다. “전하의 귀한 손님도 타시지요.” 트랭크스가 내 귀에 속삭였다. “저 사람은 아직 아버지한테 친구가 몇 명인지 모르나 봐요.”',
        { if: { flag: 'earthConfide' }, t: '그가 손을 펴 보였다. 손바닥에 내가 말한 벽의 금을 그려 놓았다. “도착하면 제가 먼저 찾아볼게요.”' },
        { if: { flag: 'earthAccomplice' }, t: '오반이 내 쪽을 가리켰다. “저분 손에 든 도시락 통은 꼭 받아 주세요. 지난번에도 아버지가 통째로 드셨어요.”' },
        { if: { flag: 'earthClear' }, t: '아이의 신발을 주워 온 사내가 내게 꾸벅 인사했다. “나무 위에 계신 저분이 선생님을 찾던데요.”' },
        '나뭇가지 사이에서 하얀 망토 자락이 펄럭였다. 배에서는 발판을 거두는 쇳소리가 났다.',
        { if: { timeLeftAtMost: 680 }, t: '발판 아래 깔렸던 풀이 한 포기씩 일어섰다. 맨 끝에 서 있던 병사가 뛰어올라 난간에 매달렸다.' }
      ],
      choices: [
        { t: '트랭크스를 따라 배에 오른다', go: 'earthCabin', do: { time: 5 } },
        { t: '나무 위에서 손짓하는 사내에게 간다', go: 'earthPiccolo', do: { time: 10 } },
        { t: '파라가스에게 돌아오는 배의 자리를 한 칸 달라고 한다', go: 'earthJob', show: { know: 'earthHome' }, do: { time: 5 } },
        { t: '파라가스를 따라가 테이프 값을 받는다', go: 'earthJob', show: { flag: 'earthSold' }, do: { time: 5 } },
        { t: '강가에 남아 돗자리를 걷는다', go: 'earthStay' }
      ]
    },
    earthPiccolo: {
      title: '나무 위의 감시자',
      text: [
        '“피콜로다. 목소리 낮춰. 놈들이 내가 여기 있는 걸 알면…….”',
        '“피콜로 아저씨! 저 다녀올게요!” 창문에서 오반이 양팔을 흔들었다. 병사들이 일제히 나무를 올려다보았다. 피콜로가 나더러 대신 손을 흔들라고 했다.',
        '그가 흙 위에 별 하나와 긴 꼬리를 그렸다. “신혹성 베지터 쪽으로 혜성이 가고 있다. 내가 뒤따라가겠다. 먼저 타거든 저 녀석들한테도 알려 줘.”',
        { if: { timeLeftAtMost: 675 }, t: '쇠사슬이 팽팽해졌다. 발판이 내 키보다 높이 올라갔다. 피콜로가 내 허리띠를 잡았다. “던져도 되겠나?”' }
      ],
      on: { know: 'earthComet' },
      choices: [
        { t: '피콜로에게 승선구까지 올려 달라고 한다', go: 'earthCabin', do: { flag: 'earthLift' } },
        { t: '강가에 남아 흙바닥의 그림을 지킨다', go: 'earthStay' }
      ]
    },
    earthJob: {
      title: '이름 하나',
      text: [
        '“제 아들 곁에서 카카로트라는 이름을 들으시면 바로 제게 알려 주십시오. 그럼 귀환 명단은 제가 알아서 하지요.”',
        '“알릴 때도 그 이름을 말해야 할 텐데요.”',
        '파라가스가 나를 한참 보았다. “그때는 그 자식이라고 하십시오.”',
        '그가 내 등을 밀어 배에 올렸다. 제복 등판 아래로 길게 팬 흉터가 보였다.'
      ],
      choices: [
        { t: '그 자식을 보면 누구보다 먼저 알리겠다고 약속한다', go: 'earthCabin', do: { flag: 'earthAgent' } },
        { t: '왜 아들이 그 이름을 들으면 안 되는지 따진다', go: 'earthCabin', do: { flag: 'earthAsked', time: 5, trust: { earthSuspicion: 1 } } }
      ]
    },
    earthCabin: {
      title: '창가 자리',
      text: [
        { if: { flag: 'earthLift' }, t: '두 발이 바닥에 닿았을 때 나는 이미 객실 안이었다. 등 뒤에 손바닥 자국이 따끈하게 남았다.' },
        { if: { flag: 'earthAsked' }, t: '“내 아들이 갓 태어났을 때도 다들 그 아이의 힘부터 물었습니다.” 파라가스가 제 손바닥을 내려다봤다. “살아는 있느냐고 묻는 놈이 하나 없었지.”' },
        { if: { flag: 'earthWithChild' }, t: '오반이 내 옆자리를 잡아 뒀다. “아버지가 어딜 가셨는지 짐작이 가요. 저희도 그쪽으로 간대요.”' },
        '첫 진동에 베지터가 내 손을 꽉 잡았다. “겁먹을 것 없다.” 내가 손을 빼자 그가 다시 붙들었다. “아직 이륙이 끝나지 않았다.”',
        { if: { flag: 'earthCover' }, t: '트랭크스가 내 손과 자기 손을 바꿔 놓았다. 베지터는 눈을 감고 있었다. 트랭크스는 몹시 만족스러워 보였다.' },
        '강물이 실처럼 가늘어졌다. 물길을 따라 시선을 옮기다 그만 창에 이마를 부딪쳤다. {서서히:내가 딛고 있던 땅이 둥글었다.}',
        '트랭크스가 항로표를 펼쳤다. “아버지 앞에선 말 못 했는데, 저쪽에서 우릴 데리러 온 게 영 마음에 걸립니다.”'
      ],
      choices: [
        { t: '피콜로가 그려 준 궤적을 항로표에 옮긴다', show: { know: 'earthComet' }, go: 'earthLand', do: { time: 480, flag: 'earthReported' } },
        { t: '귀환 명단의 두 자리에 관해 이야기한다', show: { know: 'earthHome' }, go: 'earthLand', do: { time: 480, flag: 'earthWarn' } },
        { t: '크리링과 녹음테이프를 끝까지 들어 본다', show: { item: { earthReel: 1 } }, go: 'earthLand', do: { time: 480, flag: 'earthPlayed', know: 'earthSignal' } },
        { t: '사절의 발소리를 따라 조종실 문에 귀를 댄다', go: 'earthLand', do: { time: 480, flag: 'earthSpy', trust: { earthSuspicion: 1 } } },
        { t: '창에 이마를 대고 눈을 붙인다', go: 'earthLand', do: { time: 480, hp: 1, en: 2, rest: true } }
      ]
    },
    earthLand: {
      title: '신혹성 베지터', checkpoint: true,
      text: [
        { if: { flag: 'earthReported' }, t: '트랭크스가 두 선이 겹친 자리를 손톱으로 긁었다. “여기가 착륙장이에요. 제가 배를 지켜 둘게요.”' },
        { if: { flag: 'earthWarn' }, t: '“둘이서 타고 가면 되겠네요. 아버지하고 저하고.” 트랭크스가 내 얼굴을 보더니 항로표를 접었다. “농담이에요. 출입구는 제가 열어 둘게요.”' },
        { if: { flag: 'earthPlayed' }, t: '테이프 끝에 쇳소리가 세 번 남아 있었다. “샤모성 작업반, 중지 신호 확인. 다들 연장 놓고 피해!” 크리링은 제 노래보다 이 소리가 더 잘 녹음됐다며 볼륨을 줄였다.' },
        { if: { flag: 'earthSpy' }, t: '“전하께서 돌아오실 때까지 기다릴까요?” 조종실 안에서 모아가 물었다. “모아야. 돌아오시게 할 거였으면 내가 여기까지 왔겠느냐.”' },
        '문이 열리자 모래가 이 사이에서 씹혔다. 금빛 궁전은 눈이 아플 만큼 반짝였는데 그 아래에는 흙벽밖에 없었다. 누군가 내 소매에 붙어 온 꽃잎을 신기한 듯 만졌다.',
        '“제 아들 브로리입니다. 전하를 모시고 전설의 초사이어인을 찾으러 갈 겁니다.” 파라가스가 소개하자 내 옆의 덩치 큰 청년이 얼른 손을 거뒀다.',
        '“꽃이 아직도 피나?” 그가 물었다. “어디에요?” “지구.”',
        '베지터가 벌써 공중에 떠 있었다. 브로리가 무릎을 굽혔다. {쿵:발치에서 돌가루가 터졌다.} 두 사람은 금세 시야에서 사라졌다.',
        '멀리서 채찍 소리가 났다. 오반과 크리링이 궁전 옆 비탈로 뛰어 내려갔다. 모아는 우주선 문에 굵은 사슬을 걸고 있었다.'
      ],
      choices: [
        { t: '비탈 아래로 두 사람을 따라간다', go: 'earthMine', do: { time: 10 } },
        { t: '사슬을 걸기 전에 모아를 부른다', go: 'earthGate', do: { time: 5 } },
        { t: '파라가스와 궁전 뜰로 들어간다', go: 'earthYard', do: { time: 5 } }
      ]
    },
    // 도착 후에는 조사에 쓴 시간에 따라 왕자의 귀환과 경비 교대가 앞선다.
    earthReturn: {
      route: [
        { if: { timeLeftAtMost: 110 }, go: 'earthSupper' },
        { go: 'earthYard' }
      ]
    },
    earthYard: {
      title: '궁전 뜰',
      text: [
        { if: { not: 'earthVisited' }, t: '뜰에 발을 들이니 신발 밑창이 쩍 달라붙었다. 돌바닥의 금칠이 아직 덜 말랐다. 우주선과 채석장 사이로 궤도가 두 갈래 나 있었다.' },
        { if: { flag: 'earthVisited' }, t: '뜰로 돌아왔다. 금빛 발자국 사이에 내 신발 밑창 무늬가 섞여 있다.' },
        { if: { flag: 'earthConfide', not: 'earthWall' }, t: '벽에 그어진 금을 따라 작은 화살표가 그려져 있다. 트랭크스가 손바닥에 옮겨 그렸던 모양이다.' },
        { if: { flag: 'earthShift', not: 'earthMineDone' }, t: '교대 호각에 응답하는 소리가 비탈에서 들렸다. 병사들이 자리를 비우기 시작했다.' },
        { if: { flag: 'earthPatched' }, t: '갈림쇠가 꼭 맞물렸다. 빈 수레 하나가 짧은 선로를 따라 미끄러져 내려갔다.' },
        { if: { flag: 'earthOpen' }, t: '우주선 문은 열려 있었다. 문에 끼운 쇠막대가 바람에 달그락거렸다.' },
        { if: { flag: 'earthFreed' }, t: '비탈 아래서 들리던 채찍 소리가 멎었다. 발이 작은 이들이 내 발자국을 밟으며 지나갔다.' },
        { if: { trust: { earthSuspicion: 2 } }, t: '내가 멎으면 뒤따라오던 군화 두 켤레도 멎었다. 한쪽이 재채기를 하자 다른 한쪽이 작은 소리로 욕을 했다.' },
        { if: { timeLeftAtMost: 145 }, t: '궁전의 긴 그림자가 선로를 덮었다. 하늘 끝에서 별 두 개가 점점 커졌다. {속삭임:일찍도 돌아오는군.} 등 뒤에서 누군가 중얼거렸다.' }
      ],
      choices: [
        { t: '망치 소리를 따라 채석장으로 간다', show: { not: 'earthMineDone' }, go: 'earthMine', do: { flag: 'earthVisited', time: 10 } },
        { t: '우주선 사슬에 걸린 자물쇠를 살핀다', show: { not: 'earthGateDone' }, go: 'earthGate', do: { flag: 'earthVisited', time: 5 } },
        { t: '금칠이 벗겨진 벽을 따라 걷는다', show: { not: 'earthWall' }, go: 'earthTrack', do: { flag: 'earthVisited', time: 20 } },
        { t: '사진 속 꽃이 피어 있던 틈으로 빠져나간다', show: { know: 'earthMap', not: 'earthWall' }, go: 'earthTrack', do: { flag: 'earthVisited', time: 5 } },
        { t: '지나가는 병사들 틈에 끼어 전령의 말을 엿듣는다', show: { not: 'earthListen' }, go: 'earthPost', do: { flag: ['earthVisited','earthListen'], time: 20 } },
        { t: '우주선 틈으로 비탈 뒤의 사람들을 들여보낸다', show: { flag: ['earthFreed','earthOpen'] }, go: 'earthRescue', do: { flag: 'earthShipEscape' } },
        { t: '샤모성 사람들을 화물선 쪽으로 이끈다', show: { flag: ['earthFreed','earthPatched'], know: 'earthExit' }, go: 'earthRescue' },
        { t: '연회장 뒷문으로 들어가 빈 그릇들을 나른다', go: 'earthSupper', do: { flag: 'earthKitchen', time: 20, en: 1 } },
        { t: '먼지 묻은 소매를 털고 연회장으로 들어간다', go: 'earthSupper', do: { time: 10 } }
      ]
    },
    earthGate: {
      title: '우주선 아래',
      text: [
        '모아가 사슬을 겨드랑이에 끼고 주머니를 뒤졌다. 왼쪽 주머니에서 꺼낸 열쇠를 오른쪽에 넣고 다시 왼쪽부터 찾기 시작했다.',
        { if: { flag: 'earthClerk' }, t: '그가 나를 알아보고 목소리를 낮췄다. “이번에는 제가 못 본 걸로 할까요?”' },
        { if: { flag: 'earthReported' }, t: '문 안쪽에 트랭크스의 장화가 보였다. 앞코가 문틈을 딱 막고 있다.' },
        { if: { flag: 'earthWarn' }, t: '트랭크스가 난간에 기대어 내 쪽으로 쇠막대를 슬쩍 굴렸다.' },
        '문짝에 누런 기름이 번져 있다. 옆에 세워 둔 쇠막대는 내 팔뚝보다 굵었다.'
      ],
      on: { flag: 'earthGateDone' },
      choices: [
        { t: '모아에게 아까 그 종이 이야기를 속삭인다', show: { flag: 'earthClerk' }, go: 'earthReturn', do: { flag: 'earthOpen', time: 5 } },
        { t: '문 안쪽의 장화를 두 번 두드린다', show: { flag: 'earthReported' }, go: 'earthReturn', do: { flag: 'earthOpen', time: 5 } },
        { t: '굴러온 쇠막대를 문에 끼운다', show: { flag: 'earthWarn' }, go: 'earthReturn', do: { flag: 'earthOpen', time: 5 } },
        { t: '쇠막대를 들어 문틈에 세운다', need: { trait: { strength: 1 }, en: 1 }, go: 'earthReturn', do: { en: -1, flag: 'earthOpen', time: 10 } },
        { t: '열쇠를 주머니째 슬쩍 빼낸다', need: { trait: { steal: 1 } }, do: { time: 5 }, chance: { p: 0.55, trait: 'steal', win: 'earthKey', lose: 'earthCaught' } },
        { t: '기름을 바른 쇠막대를 돌 위에 굴려 문틈까지 민다', go: 'earthReturn', do: { time: 35, flag: 'earthOpen', trust: { earthSuspicion: 1 } } },
        { t: '열쇠가 든 주머니를 가리켜 주고 뜰로 간다', go: 'earthReturn', do: { flag: 'earthKind', time: 5 } }
      ]
    },
    earthKey: {
      title: '주머니째',
      text: ['실밥이 툭 끊겼다. 열쇠 꾸러미 안쪽에 납작한 호각이 매달려 있다. 손톱만 한 글씨로 ‘교대’라고 새겨져 있었다.'],
      choices: [
        { t: '자물쇠를 열고 사슬을 풀어 둔다', go: 'earthReturn', do: { flag: 'earthOpen', time: 5 } },
        { t: '채석장 쪽을 향해 호각을 분다', go: 'earthReturn', do: { flag: 'earthShift', time: 5 } }
      ]
    },
    earthCaught: {
      title: '주머니의 주인',
      text: ['주머니 안에 이미 손 하나가 들어 있었다. 모아와 나는 한동안 손을 잡고 서 있었다. “잘 부탁드립니다.” 그가 먼저 허리를 굽혔다. 그 너머로 창끝이 보였다.'],
      choices: [
        { t: '깍듯이 맞절하고 물러난다', go: 'earthReturn', do: { trust: { earthSuspicion: 1 }, time: 10 } },
        { t: '옷값을 쥐여 주고 문을 열어 달라고 한다', need: { money: 2 }, go: 'earthReturn', do: { money: -2, flag: 'earthOpen', time: 5 } }
      ]
    },
    earthTrack: {
      title: '벽 너머의 꽃',
      text: [
        '갈라진 벽에 노란 꽃 한 송이가 피어 있었다. 코를 대니 꽃에서 기름 냄새가 났다. 줄기 아래로 굵은 쇠줄이 갈림쇠까지 뻗어 있다.',
        '긴 쪽 선로는 채석장으로, 짧은 쪽은 화물선의 벌린 아가리로 이어졌다. 갈림쇠에 꽃대만 한 못 하나가 부러져 박혀 있었다.',
        { if: { flag: 'earthConfide' }, t: '흙 위에 새 못과 메모가 놓여 있다. “제가 찾았다고 아버지한테 꼭 좀.”' }
      ],
      on: { flag: 'earthWall', know: 'earthExit' },
      choices: [
        { t: '트랭크스가 남긴 못으로 갈아 끼운다', show: { flag: 'earthConfide' }, go: 'earthReturn', do: { time: 5, flag: 'earthPatched' } },
        { t: '갈림쇠에 감긴 철사를 구부려 못을 대신한다', need: { trait: { craft: 1 } }, go: 'earthReturn', do: { time: 10, flag: 'earthPatched' } },
        { t: '돌로 부러진 못을 조금씩 밀어낸 뒤 쇠줄을 묶는다', go: 'earthReturn', do: { time: 45, flag: 'earthPatched' } },
        { t: '선로의 방향만 외워 두고 뜰로 돌아간다', go: 'earthReturn', do: { time: 5 } }
      ]
    },
    earthPost: {
      title: '교대 시간',
      text: [
        '“셋을 치면 쉬고, 한 번 길게 불면 교대. 또 거꾸로 하면 네놈도 저기 내려가서 돌 나른다.” 병사가 조그만 호각을 내 앞에 매달았다.',
        '전령이 명령서를 읽다 말고 하늘을 올려다봤다. “왕자님이 돌아오시면 저 종이부터 태워. 특히 지구로 돌아갈 놈들 이름 적힌 거.”'
      ],
      choices: [
        { t: '병사가 등을 돌린 틈에 호각을 길게 분다', go: 'earthReturn', do: { flag: 'earthShift', trust: { earthSuspicion: 1 }, time: 5 } },
        { t: '돌을 세 번 두드리는 박자를 외우며 물러난다', go: 'earthReturn', do: { know: 'earthSignal', time: 5 } },
        { t: '명령서 뒷장의 귀환 인원을 세어 본다', go: 'earthReturn', do: { know: 'earthHome', time: 10 } }
      ]
    },
    earthMine: {
      title: '비탈 아래',
      text: [
        '쇠고리가 발목을 스칠 때마다 흰 돌가루가 붉게 뭉쳤다. 작은 사람들이 한 줄로 수레를 밀고 있었다. 오반이 수레 하나를 번쩍 들었다. 바퀴 밑에서 아이가 기어 나왔다.',
        '“우린 샤모성에서 끌려왔어요. 금발의 사내 하나가 우리 마을을 쑥대밭으로 만들었지요.” 아이의 할아버지가 조심스레 오반의 검은 머리를 만졌다.',
        '저 위에서 채찍이 울렸다. 크리링이 아이를 업고 고개를 까딱했다. “저 양반 손목에 감긴 끈 보여? 감아 둔 쪽으로 파고들면 돼. 먼저 해 볼래?”',
        { if: { flag: 'earthShift' }, t: '호각 소리를 들은 병사들이 줄지어 비탈을 올라갔다. 감독관도 뒤늦게 그들을 쫓았다. 어깨에 걸친 채찍이 언덕 너머로 사라졌다.' },
        { if: { flag: 'earthHonest' }, t: '오반이 내게 아이를 맡아 달라고 했다. “아까 제 도시락 지켜 주셨잖아요. 이번엔 제가 할게요.”' },
        { if: { know: 'earthSignal' }, t: '노인이 돌을 들고 내 손을 본다. 세 번. 손바닥으로 박자를 짚어 보이자 고개를 끄덕였다.' }
      ],
      on: { flag: 'earthMineDone' },
      choices: [
        { t: '교대하는 틈에 수레에서 사람들을 빼낸다', show: { flag: 'earthShift' }, go: 'earthBreak', do: { time: 5 } },
        { t: '아이를 받아 안고 오반에게 앞을 맡긴다', show: { flag: 'earthHonest', not: 'earthShift' }, go: 'earthBreak', do: { time: 5 } },
        { t: '쇠고리에 돌을 세 번 내리친다', show: { know: 'earthSignal' }, go: 'earthBreak', do: { time: 5 } },
        { t: '크리링에게 아이를 맡기고 채찍 안쪽으로 파고든다', show: { not: 'earthShift' }, battle: { enemy: 'earthWarden', win: 'earthBreak', talked: 'earthBreak', fled: 'earthReturn', gone: 'earthBreak' } },
        { t: '크리링에게 신호를 보내고 빈 수레를 굴려 길을 막는다', show: { not: 'earthShift' }, go: 'earthBreak', do: { time: 20, en: -1 } },
        { t: '두 사람에게 맡기고 비탈을 올라간다', go: 'earthReturn', do: { flag: 'earthLeftMine', time: 5 } }
      ]
    },
    earthBreak: {
      title: '작업 중지',
      text: [
        '첫 수레가 멈추자 그 뒤로 하나씩, 끝이 보이지 않던 행렬이 멈췄다. 일손을 놓은 사람들이 비탈 뒤로 몰려들었다.',
        '노인이 아이를 등에 둘러업었다. “지금 가면 어디까지 갈 수 있겠소?”',
        { if: { flag: 'earthOpen' }, t: '우주선 출입구에 끼워 둔 쇠막대가 보였다. 사람 하나씩은 지나갈 만하다.' },
        { if: { flag: 'earthPatched', know: 'earthExit' }, t: '짧은 선로 끝에 화물선이 입을 벌리고 있었다. 갈림쇠는 단단히 맞물려 있다.' },
        { if: { timeLeftAtMost: 145 }, t: '머리 위로 그림자가 빠르게 지나갔다. 아이가 노인의 옷깃 속에 얼굴을 묻었다.' }
      ],
      on: { flag: 'earthFreed', xp: 1 },
      choices: [
        { t: '우주선의 벌어진 문으로 한 사람씩 들여보낸다', show: { flag: 'earthOpen' }, go: 'earthRescue', do: { flag: 'earthShipEscape' } },
        { t: '아이부터 수레에 태워 화물선 쪽으로 민다', show: { flag: 'earthPatched', know: 'earthExit' }, go: 'earthRescue' },
        { t: '사람들을 비탈 뒤에 숨기고 뜰로 돌아간다', go: 'earthReturn', do: { time: 5 } },
        { t: '오반과 함께 사람들을 데리고 연회장으로 간다', go: 'earthSupper', do: { flag: 'earthWitness', time: 10 } }
      ]
    },
    earthSupper: {
      title: '빈 그릇 하나',
      text: [
        { if: { timeLeftAtMost: 110 }, t: '굉음이 두 번 났다. 병사들이 양쪽에서 선로를 걷어 올렸다. 먼저 내려선 베지터가 내 어깨를 밀치고 연회장으로 들어갔다.' },
        { if: { flag: 'earthLeftMine' }, t: '오반이 흙 묻은 아이를 안고 돌아왔다. 크리링은 손바닥에 박힌 채찍 가시를 이로 뽑고 있었다.' },
        { if: { flag: 'earthWitness' }, t: '노인의 발목을 본 베지터가 옆자리를 가리켰다. 파라가스가 입을 열자 그가 말을 잘랐다. “내 백성이라며. 내 식탁에 누굴 앉힐지도 네놈한테 물어봐야 하나?”' },
        { if: { flag: 'earthKitchen' }, t: '빈 접시를 나르는 내게 주방장이 뜨끈한 국물을 한 사발 떠 주었다. “귀한 손님이 한 분 더 오신대. 어떻게 아느냐고? 고기가 벌써 반이 없어졌거든.”' },
        { if: { not: 'earthWitness' }, t: '연회장 문이 열리자 수색을 마친 두 사람이 식탁에 앉았다. 브로리가 의자를 조금 당기자 돌바닥이 길게 패었다.' },
        '“그 전설이라는 놈, 그림자도 없더군.” 베지터가 젓가락을 내던졌다. 브로리가 허공에서 받아 가지런히 놓아 주었다. “그러게요. 저도 한번 보고 싶었는데.”',
        '문을 열어 준 사람은 없었다. 빈 그릇 앞에 어느새 검은 머리의 사내가 앉아 있었다. “오반아, 아버지 왔다. 남쪽 은하에서 쫓아온 기가 여기서 끝나더라. 이거 먹어도 되냐?”',
        '“손오공!” 크리링이 반색했다. “그건 내 거야!”',
        '“버독의 아들, 카카로트…….” 파라가스의 숟가락이 접시를 긁었다. 브로리 앞의 물잔에 금이 갔다.',
        { if: { flag: 'earthMetGoku' }, t: '오공이 나를 보더니 슬그머니 제 접시를 뒤집었다. 바닥에 닭 한 마리가 그려져 있었다.' },
        '파라가스가 소매 속에서 무언가를 눌렀다. 브로리의 머리 장식이 번쩍였다. “예, 아버지.” 아무도 그에게 말을 걸지 않았다.'
      ],
      on: { know: ['earthAlias','earthSwitch','earthBroly'] },
      choices: [
        { t: '브로리 앞에 놓인 깨진 잔을 치워 준다', go: 'earthBrolyRoom' },
        { t: '트랭크스에게 조용히 자리를 옮기자고 한다', go: 'earthWatch' },
        { t: '파라가스에게 그 자식이 왔다고 보고한다', show: { flag: 'earthAgent' }, go: 'earthFatherRoom' },
        { t: '파라가스에게 왕자의 귀환표를 내놓으라고 한다', show: { know: 'earthHome' }, go: 'earthFatherRoom' },
        { t: '베지터를 따라 바깥으로 나가 하늘을 살핀다', go: 'earthNight' }
      ]
    },
    earthBrolyRoom: {
      title: '물 한 잔',
      text: [
        '브로리는 깨진 조각을 하나하나 손바닥에 올려놓았다. “저 녀석이 왜 싫은지 알아?” 그는 내 대답을 기다리지 않았다.',
        '“지난번에 조난선 하나를 끌어 줬어. 내가 밧줄을 풀러 간 사이에 저놈이 자기 이름을 뱃전에 새겼지. 구조자 카카로트. 그리고 구조비로 식량을 다 먹었어.”',
        '“그래서 어떻게 됐는데요?”',
        '“내가 다시 끌고 갔지. 식량을 사러.”',
        '복도에서 오공이 누군가에게 내일 아침도 잘 부탁한다고 했다. {떨림:손바닥 안에서 유리가 가루가 됐다.}'
      ],
      choices: [
        { t: '오공이 내게도 아들 도시락을 먹였다고 털어놓는다', show: { flag: 'earthAccomplice' }, go: 'earthNight', do: { flag: 'earthBlame' } },
        { t: '오공이 사라진 복도를 가리킨다', go: 'earthFlowerEnd', do: { flag: 'earthPoint' } },
        { t: '머리 장식의 빛을 가리키며 아버지가 찾는다고 한다', show: { know: 'earthSwitch' }, go: 'earthFatherRoom' },
        { t: '물수건을 건네고 밖으로 나간다', go: 'earthNight' }
      ]
    },
    earthWatch: {
      title: '용의자 둘',
      text: [
        '트랭크스가 종이에 파라가스의 이름을 썼다. 바로 밑에 베지터라고 적었다. “혹시 한 분 더 적어도 될까요?” 내가 고개를 끄덕이자 그는 내 이름을 물었다.',
        { if: { flag: 'earthReported' }, t: '그가 항로표와 관측 기록을 포갰다. 혜성의 궤적과 착륙장이 만나는 자리에 동그라미가 여러 겹 그려져 있다.' },
        { if: { flag: 'earthSold' }, t: '그가 끊어진 녹음테이프를 꺼냈다. “파라가스가 당신한테 받는 걸 봤습니다. 이걸 왜 태우려고 했을까요?”' },
        '창밖의 모래가 갑자기 위로 쏟아졌다. 궁전 외벽에 사람 모양으로 구멍이 뚫렸다.'
      ],
      choices: [
        { t: '창밖에서 기척이 난 쪽을 함께 살펴보자고 한다', show: { not: 'earthSwitch' }, go: 'earthWatchEnd' },
        { t: '트랭크스에게 손목 장치가 작동한 순간을 설명한다', show: { know: 'earthSwitch' }, go: 'earthWatchEnd' },
        { t: '구조 방송을 들려주고 작업장으로 안내한다', show: { item: { earthReel: 1 } }, go: 'earthWatchEnd', do: { flag: 'earthEvidence' } },
        { t: '먼저 구멍 너머로 뛰어든다', go: 'earthNight' }
      ]
    },
    earthFatherRoom: {
      title: '아버지의 손',
      text: [
        '파라가스가 문빗장을 걸었다. 손목의 장치 아래 살이 시커멓게 데어 있었다.',
        '“베지터왕은 태어난 지 하루 된 내 아들을 죽이라 했습니다. 전투력이 일만이라더군요. 난 그날 그 애가 몇 근으로 태어났는지도 몰랐는데.”',
        '그는 한동안 손을 쥐었다 폈다. “부자를 함께 내다 버렸지요. 별이 부서지는 날 날 살려 낸 건 그 핏덩이였습니다.”',
        '“그런데도 왕자를 왕으로 모십니까?”',
        '“그럼요. 아비가 물려준 걸 하나도 빠짐없이 돌려드려야지.” 벽에 걸린 지도 위로 긴 빛의 꼬리가 지나갔다.',
        { if: { trust: { earthSuspicion: 2 } }, t: '문밖의 병사가 안에서 건 빗장 위로 사슬까지 감았다. 파라가스가 낮게 웃었다. “날 그렇게 캐고 다니셨다면서요.”' }
      ],
      choices: [
        { t: '파라가스 곁에 남아 손목의 상처를 감싼다', go: 'earthAgentEnd' },
        { t: '왕자에게 알리겠다며 문을 걷어찬다', go: 'earthDoor' },
        { t: '모아에게 열쇠를 넣었던 주머니를 떠올리라고 외친다', show: { flag: 'earthKind' }, go: 'earthNight', do: { flag: 'earthMoa' } }
      ]
    },
    earthDoor: { route: [
      { if: { trust: { earthSuspicion: 2 } }, go: 'earthChain' },
      { go: 'earthNight' }
    ] },
    earthChain: {
      title: '문밖의 사슬',
      text: ['발등이 얼얼했다. 문이 손가락 두 마디만큼 열렸다 닫혔다. 파라가스는 어느새 창틀에 올라가 있었다. “먼저 실례.”', '창 아래에는 돌바닥이 까마득했다. 사슬을 두른 문은 경첩 하나가 반쯤 빠져 있다.'],
      choices: [
        { t: '문짝을 어깨로 들이받는다', do: { hp: -1 }, hpDeath: 'wounds', go: 'earthNight' },
        { t: '경첩의 핀을 골라 뽑는다', need: { trait: { craft: 1 } }, go: 'earthNight' },
        { t: '창가에서 트랭크스에게 받아 달라고 외친다', show: { flag: 'earthCover' }, go: 'earthNight', do: { flag: 'earthCatch' } },
        { t: '창틀에 매달려 아래층 처마까지 발을 뻗는다', go: 'earthNight', do: { time: 20, flag: 'earthLate' } }
      ]
    },
    earthNight: {
      title: '잠들지 못한 밤',
      text: [
        { if: { flag: 'earthCatch' }, t: '접시 서른 장 대신 이번에는 내가 트랭크스의 두 팔에 떨어졌다. “말씀드렸죠? 뭐든지요.”' },
        { if: { flag: 'earthMoa' }, t: '모아가 문을 열어 줬다. “오른쪽이었지요. 감사합니다.”' },
        { if: { flag: 'earthBlame' }, t: '“도시락까지…….” 뒤에서 브로리의 목소리가 낮게 깔렸다.' },
        '뜰 한복판에 오공이 맨발로 서 있었다. 뺨을 타고 피 한 줄기가 흘렀다. 그 앞에서 브로리의 몸이 푸른빛에 잠겼다.',
        '“야, 이제 알겠다. 남쪽 은하에 남아 있던 그 기, 네 거지?” 오공이 이를 드러내고 웃었다. “그런데 너 내 밥그릇은 어디다 뒀냐?”',
        '발밑에서 금칠이 죄다 들떴다. 베지터는 팔짱을 낀 채 꼼짝도 하지 않았다. 가까이 가 보니 팔꿈치가 잘게 떨렸다.',
        { if: { flag: 'earthLate' }, t: '이미 복도는 무너졌다. 브로리에게 다가갈 길이 보이지 않았다.' },
        { if: { flag: 'earthFather' }, t: '베지터가 나를 알아보았다. “목청 좋은 놈이군. 아까처럼 한번 외쳐 봐라. 내 아들이 어디 있는지 안 보인다.”' }
      ],
      choices: [
        { t: '베지터에게 트랭크스가 지켜보고 있다고 말한다', go: 'earthRoyalEnd' },
        { t: '오반과 함께 무너진 식탁 밑에서 사람들을 꺼낸다', go: 'earthWatchEnd', do: { flag: 'earthAid' } },
        { t: '브로리의 시선이 닿는 곳으로 오공의 그릇을 굴린다', show: { not: 'earthLate' }, go: 'earthFlowerEnd' },
        { t: '우주선으로 달려가 사람들을 불러 모은다', show: { flag: ['earthOpen','earthFreed'] }, go: 'earthRescue', do: { flag: 'earthShipEscape' } }
      ]
    },
    earthRoyalEnd: {
      title: '왕자의 등',
      text: [
        '“알고 있다.” 베지터가 대답했다. “저 녀석은 내가 재채기만 해도 쳐다본다.”',
        '뒤에서 아버지를 부르는 소리가 났다. 첫걸음에 베지터의 무릎이 꺾였다. 두 번째 걸음은 조금 나았다.',
        '“트랭크스. 이번엔 똑똑히 봐 둬라.”',
        '왕자가 내 앞을 가로막았다. 이번에는 내가 그의 손을 잡고 있었다. 나는 손가락을 하나씩 폈다.'
      ],
      on: { flag: 'earthPride' }, end: 'earthRoyal'
    },
    earthWatchEnd: {
      title: '세 번째 이름',
      text: [
        { if: { flag: 'earthEvidence' }, t: '테이프에서 크리링의 고음이 길게 뻗었다. 트랭크스가 귀를 틀어막기 직전, 세 번의 쇳소리와 함께 샤모성 작업반의 목소리가 흘러나왔다.' },
        { if: { flag: 'earthAid' }, t: '식탁을 들어 올리자 트랭크스가 그 아래서 작은 아이를 안고 나왔다. 그의 손에 구겨진 종이가 한 장 들려 있었다.' },
        '트랭크스가 무릎에 종이를 펴 놓았다. 파라가스, 베지터. 그는 세 번째 칸을 새까맣게 칠했다.',
        '“같이 가시죠. 아버지를 혼자 두면 안 되겠어요.”',
        '뒤집힌 종이 뒷면에는 훨씬 작은 글씨로 같은 말이 빼곡했다. 아버지께 여쭤볼 것. 아버지께 여쭤볼 것. 그 아래는 전부 비어 있었다.'
      ],
      on: { xp: 1, flag: 'earthInvestigate' }, end: 'earthWatch'
    },
    earthAgentEnd: {
      title: '돌아오는 표',
      text: [
        '붕대를 감아 주는 동안 파라가스가 내게 조종석 열쇠를 맡겼다. “아들이 어릴 적에는 이렇게 손을 잡아 주기만 해도 금방 잠들곤 했습니다.”',
        '창밖에서 {쿵:첫 폭음이 울렸다.} 그가 다급히 팔을 뻗었다. 장치의 단추는 내가 감은 붕대 아래 있었다.',
        '“이런.” 그가 나를 보았다. “매듭은 누가 가르쳐 줬나? 아주 잘 묶었어.”'
      ],
      on: { flag: 'earthAgent' }, end: 'earthAgent'
    },
    earthFlowerEnd: {
      title: '그릇을 돌려주는 법',
      text: [
        { if: { flag: 'earthPoint' }, t: '브로리가 빈 그릇 하나를 집어 들고 복도 끝까지 단숨에 달렸다. 문밖에서 오공이 마주 달려왔다.' },
        { if: { not: 'earthPoint' }, t: '내가 굴린 그릇이 브로리의 발끝에 닿았다. 그가 허리를 굽혔다.' },
        '브로리가 오공 쪽으로 빈 그릇을 던졌다. 오공이 고개를 숙였다. 멀리서 산허리 하나가 비스듬히 주저앉았다.',
        '“밥은 다 먹었잖아.” 브로리가 중얼거렸다. 그의 발치에서 돌멩이가 하나씩 떠올랐다.',
        '파라가스가 손목을 마구 눌렀다. 머리 장식에 가느다란 금이 갔다. {멈춤}그 틈에 끼어 있던 연분홍 꽃잎 하나가 불씨처럼 오그라들었다.'
      ],
      on: { flag: 'earthFlower' }, end: 'earthFlower'
    },
    earthRescue: {
      title: '가는 길만 적힌 표',
      text: [
        { if: { flag: 'earthShipEscape' }, t: '마지막 사람이 문틈을 비집고 들어오자 내가 쇠막대를 걷어찼다. 문이 닫혔다. 조종석으로 기어 올라간 노인이 익숙한 손놀림으로 배를 띄웠다.' },
        { if: { not: 'earthShipEscape' }, t: '갈림쇠가 철컥 돌아갔다. 짧은 선로 끝에서 수레가 화물선 안으로 미끄러졌다. 노인이 조종석에 앉았다. “이 배도 우리 손으로 지었소.”' },
        '아이가 내게 행선지를 물었다. 샤모성으로 가자고 하려다 노인의 얼굴을 보았다. 그가 조용히 고개를 저었다.',
        '나는 창에 입김을 불고 강을 하나 그렸다. 그 옆에는 나무 한 그루와, 물속에 머리를 처박은 오리 몇 마리를 그려 넣었다.'
      ],
      on: { xp: 3, flag: 'earthEvacuated' }, end: 'earthEvacuated'
    },
    earthStay: {
      title: '돗자리 한 귀퉁이',
      text: [
        '배가 뜬 자리에 발을 디디니 따뜻했다. 꽃잎을 털어 내고 돗자리를 펴는데 반대편이 자꾸 펄럭였다.',
        '“야, 한쪽 좀 잡아 줘.” 검은 머리의 사내가 불쑥 나타났다. 어깨에 작은 아이가 축 늘어져 있었다. “누가 찾거든 손오공은 남쪽 은하에 갔다고 해 줘. 거기 아직 한 명 더 있어.”',
        '아이를 눕히고 보니 사내는 벌써 사라졌다. 나는 신발을 벗었다. 한 짝씩 돗자리 귀퉁이에 올려 두었다.',
        '이번에는 바람이 불었다.'
      ],
      end: 'earthRemain'
    }
  },
  ends: {
    earthRoyal: { name: '왕자의 등', desc: '베지터가 아들 앞에서 다시 한 걸음을 내디뎠다.' },
    earthWatch: { name: '세 번째 이름', desc: '트랭크스와 함께 왕자를 찾으러 갔다.' },
    earthAgent: { name: '돌아오는 표', desc: '파라가스 곁에서 조종석 열쇠를 맡았다.' },
    earthFlower: { name: '그릇을 돌려주는 법', desc: '브로리의 머리 장식에 금이 가는 순간을 보았다.' },
    earthEvacuated: { name: '가는 길만 적힌 표', desc: '샤모성 사람들과 함께 새 터전을 찾아 떠났다.' },
    earthRemain: { name: '돗자리 한 귀퉁이', desc: '지구에 남아 손오공이 데려온 아이를 돌봤다.' }
  }
});
