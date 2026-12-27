// B1 · 지구에서 신혹성 베지터까지
RPG.addChapter({
  title: '별이 사라지기 전', start: 'earthPicnic',
  knowledge: {
    earthGoku: '손오공은 오반의 아버지다. 학교 면접 도중 남쪽 은하의 소식을 듣고 사라졌다고 한다.',
    earthAlias: '카카로트는 지구에서 손오공으로 불린다.',
    earthPrince: '사이어인의 왕자 베지터와 그 아들 트랭크스가 새 왕국에 초대받았다.',
    earthEnvoy: '파라가스는 전설의 초사이어인을 막아 달라며 베지터를 찾아왔다.',
    earthBroly: '브로리는 파라가스의 아들이다. 베지터와 함께 수색을 나갔다.',
    earthRelay: '피콜로가 뒤따라올 수 있도록 착륙 후에도 유도등을 켜 두기로 했다.',
    earthSignal: '작업자들은 쇠를 세 번 두드려 작업을 멈추라는 신호를 보낸다.',
    earthExit: '채석장 선로의 짧은 쪽 끝에 화물선이 있다.',
    earthVoice: '남쪽 은하에서 흩어진 피난민들이 제칠 관측소의 구조 방송으로 서로를 찾고 있다.',
    earthHome: '가족을 찾는 이들은 신혹성 베지터의 식당 문에 고향과 이름을 적어 붙인다.',
    earthRefugees: '앙골과 함께 지구에 온 병사들은 남쪽 은하의 피난민들이다. 베지터를 모시려고 파라가스의 부하가 됐다.',
    earthMap: '궁전 정원의 노란 꽃이 핀 벽 뒤로 화물 선로가 지난다.'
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
        '“여기는 남쪽 은하 제칠 관측소. 피난 중 가족과 헤어진 분들께 다시 알립니다.” 끊어질 듯 가느다란 목소리가 흘러나왔다.',
        '별 이름과 사람 이름이 번갈아 이어졌다. 그러다 “동쪽 잔디밭에 착륙합니다” 하는 굵은 목소리가 끼어들었다. 돼지 한 마리가 잔디밭에서 마구 손을 흔들었다. “여기 사람 있다고!”',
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
        '발뒤꿈치가 따끔했다. 잔돌이 하나둘 솟더니 {쿵:풀밭이 통째로 내려앉았다.} 꽃잎이 걷힌 자리에 커다란 우주선 한 척이 내려앉아 있었다. 고개를 한껏 젖혀도 꼭대기가 보이지 않았다. 강 건너 유리창마다 둥근 선체가 비쳤다.',
        '선체 옆구리가 열렸다. 제복을 입은 이들이 두 줄로 내려와 나무 그늘까지 융단을 굴렸다. 한 뼘이 모자랐다. 한쪽 눈을 다친 사내가 무릎을 꿇은 채 그만큼 기어갔다.',
        '“사이어인의 왕자 베지터 전하. 파라가스, 전하를 신혹성 베지터의 왕좌에 모시러 왔습니다!”',
        '베지터가 뒤에 늘어선 이들을 훑었다. “저놈들도 사이어인이냐?”',
        '“앙골이라고 합니다, 전하.” 맨 앞의 병사가 한 발 나섰다. “저희는 모두 남쪽 은하에서 피난 온 사람들입니다. 사이어인의 왕자께서 지구에 살아 계시단 말을 듣고, 전하를 모시러 가겠다고 파라가스 님 밑에 자원했습니다.”',
        '옆 사람이 앙골의 팔꿈치를 쿡 찔렀다. “집 얘기도.” 앙골이 한 번 침을 삼켰다. “저희가 이제 겨우 집을 다시 지었습니다. 이번에는 쫓겨나지 않게 해 주십시오.”',
        '파라가스가 신호를 보내자 앙골이 기다란 심지에 불을 붙였다. “그럼 왕위에 오르시겠습니까, 전하?” “싫다.”',
        '“앙골. 즉위식 폭죽은 도로 실어라.” 앙골은 대답할 틈도 없이 타들어 가는 심지를 군홧발로 비볐다.',
        '“아버지, 아는 분이세요?” 보랏빛 머리의 청년이 물었다. “트랭크스, 내가 온 우주의 사이어인을 외우고 다니겠냐?”',
        '파라가스가 손을 들어 올렸다. 손바닥 위로 금빛 궁전이 떠올랐다. 그 아래 융단 끝에서 종이 한 장이 나풀거렸다.'
      ],
      on: { know: ['earthPrince', 'earthRefugees'] },
      choices: [
        { t: '왕자의 어깨 너머로 궁전을 들여다본다', go: 'earthSpeech' },
        { t: '병사의 발에 밟히기 전에 종이를 빼낸다', go: 'earthRamp', do: { time: 10 } },
        { t: '앙골에게 제칠 관측소에서 들은 이름을 들려준다', show: { know: 'earthVoice' }, go: 'earthBroadcast', do: { time: 5 } }
      ]
    },
    earthRamp: {
      title: '반으로 접힌 종이',
      text: [
        '누군가 서툰 솜씨로 집을 한 채 그려 놓았다. 지붕은 빨갛고 문은 파랬다. 창문마다 얼굴이 하나씩 들여다보였다.',
        '“우리 막내가 그렸습니다.” 앙골이 몸을 숙였다. “저희 집을 잊어버리면 어쩌느냐고요. 제가 길을 좀 못 찾습니다.”',
        '그림 뒤에 고향과 이름이 두 줄씩 적혀 있었다. “새 동네 식당 문에 이렇게 써 붙입니다. 뒤늦게 도착한 사람들도 제 식구를 찾을 수 있게요.”'
      ],
      on: { know: 'earthHome' },
      choices: [
        { t: '접힌 모서리를 펴서 앙골의 가슴주머니에 넣어 준다', do: { flag: 'earthClerk' }, go: 'earthSpeech' },
        { t: '베지터에게도 아이가 그린 집을 보여 준다', do: { flag: 'earthOutcry', time: 5 }, go: 'earthSpeech' }
      ]
    },
    earthBroadcast: {
      title: '한 번 더 불러 주시오',
      text: [
        '세 번째 이름을 말했을 때 뒤에 서 있던 병사 하나가 줄에서 뛰쳐나왔다. “그 앞에 어느 별이라고 했소? 한 번만 더.”',
        '나는 눈을 감았다. 노래 끝에 섞여 들었던 목소리를 되짚었다. 입안에서 맴도는 건 자꾸만 노랫가락이었다.',
        '앙골이 병사의 어깨를 잡았다. “천천히. 오늘 못 들으면 내일 또 들어 보자.”'
      ],
      choices: [
        { t: '기억나는 대로 별 이름의 첫 음절을 짚어 본다', go: 'earthSpeech' },
        { t: '앙골에게 녹음테이프를 건네 함께 들어 보라고 한다', show: { item: { earthReel: 1 } }, do: { item: { earthReel: -1 }, flag: 'earthShared', time: 5 }, go: 'earthSpeech' },
        { t: '크리링에게 다음 방송도 받아 달라고 부탁한다', do: { flag: 'earthListenAgain', time: 5 }, go: 'earthSpeech' }
      ]
    },
    earthSpeech: {
      title: '왕국의 전경',
      text: [
        { if: { flag: 'earthOutcry' }, t: '베지터가 그림을 한참 들여다보았다. “창문이 너무 많군. 저걸 다 지키려면 꽤 강해야겠어.” 그림을 돌려줄 때는 양손을 썼다.' },
        { if: { flag: 'earthShared' }, t: '앙골이 테이프를 병사에게 건넸다. “이따 내 옆에 앉으시오. 내게도 들려줄 게 있으니.”' },
        { if: { flag: 'earthListenAgain' }, t: '크리링은 두 마디나 남은 마지막 곡을 포기했다. 우롱이 누구보다 먼저 박수를 쳤다.' },
        '손바닥 위의 궁전에서 음악이 흘러나왔다. 정원 너머로 노란 꽃밭과 붉은 지붕이 늘어섰다. 병사들 사이에서 저마다 제 집을 가리키는 손이 올라왔다.',
        '“다만 남쪽 은하를 초토화한 전설의 초사이어인이 저희 왕국까지 노리고 있습니다. 전하께서도 두려우시다면…….”',
        '“어디서 말 같잖은 소리를! 그놈이 지금 여기 있나?”',
        '“아뇨.”',
        '베지터가 나무 뒤에서 나왔다. “그럼 당장 가자.”'
      ],
      on: { know: 'earthEnvoy' },
      choices: [
        { t: '정원 너머로 이어진 길을 눈으로 따라간다', go: 'earthPhotos', do: { time: 20 } },
        { t: '작은 수레가 꽃밭 뒤로 사라지는 자리를 짚는다', need: { trait: { sense: 1 } }, go: 'earthPhotos', do: { time: 5 } },
        { t: '왕자를 따라 승선구로 간다', go: 'earthBoard', do: { time: 5 } }
      ]
    },
    earthPhotos: {
      title: '돌 틈에 핀 꽃',
      text: [
        '노란 꽃밭 사이에서 작은 바퀴 두 개가 빙글빙글 돌았다. 눈을 가까이 대자 돌담 밑으로 수레가 빠져나갈 만한 틈이 보였다.',
        '“저기가 지름길입니다.” 앙골이 말했다. “전하를 모시고 행진할 때는 큰길로 가야 합니다. 두 번이나 연습했습니다. 오늘도 자꾸 저기로 가게 되더군요.”'
      ],
      on: { know: 'earthMap' },
      choices: [
        { t: '트랭크스에게 수레가 드나드는 지름길을 알려 준다', go: 'earthBoard', do: { flag: 'earthConfide', time: 5 } },
        { t: '행진할 때 앙골 앞에 서서 길을 잡겠다고 한다', go: 'earthBoard', do: { flag: 'earthGuide', time: 5 } }
      ]
    },
    earthBoard: {
      title: '승선구',
      text: [
        '“오반아, 너까지 가면 네 엄마한테 누가 설명하냐?” 머리를 빡빡 깎은 사내가 물었다. “크리링 아저씨요.” 둘은 거의 동시에 배에 올랐다. 뒤에서 병사가 명부를 읽었다. “무천도사 님, 우롱 님. 창가는 한 분만 앉으시라고요.”',
        '파라가스가 내 발치에 떨어진 꽃잎을 털어 주었다. “전하의 귀한 손님도 타시지요.” 트랭크스가 내 귀에 속삭였다. “저 사람은 아직 아버지한테 친구가 몇 명인지 모르나 봐요.”',
        { if: { flag: 'earthConfide' }, t: '그가 손을 펴 보였다. 손바닥에 내가 말한 지름길을 그려 놓았다. “도착하면 제가 먼저 찾아볼게요.”' },
        { if: { flag: 'earthGuide' }, t: '앙골이 내 뒤에 한 줄로 서라고 외쳤다. 내가 신발 끈을 묶으려고 쭈그려 앉자 맨 뒤에서부터 차례로 무릎을 꿇었다.' },
        { if: { flag: 'earthAccomplice' }, t: '오반이 내 쪽을 가리켰다. “저분 손에 든 도시락 통은 꼭 받아 주세요. 지난번에도 아버지가 통째로 드셨어요.”' },
        { if: { flag: 'earthClear' }, t: '아이의 신발을 주워 온 사내가 내게 꾸벅 인사했다. “나무 위에 계신 저분이 선생님을 찾던데요.”' },
        '나뭇가지 사이에서 하얀 망토 자락이 펄럭였다. 배에서는 발판을 거두는 쇳소리가 났다.',
        { if: { timeLeftAtMost: 680 }, t: '발판 아래 깔렸던 풀이 한 포기씩 일어섰다. 맨 끝에 서 있던 병사가 뛰어올라 난간에 매달렸다.' }
      ],
      choices: [
        { t: '트랭크스를 따라 배에 오른다', go: 'earthCabin', do: { time: 5 } },
        { t: '나무 위에서 손짓하는 사내에게 간다', go: 'earthPiccolo', do: { time: 10 } },
        { t: '앙골에게 식당 문에 붙일 종이가 더 필요한지 묻는다', go: 'earthJob', show: { know: 'earthHome' }, do: { time: 5 } },
        { t: '앙골 옆에 앉아 녹음에서 들린 이름들을 받아 적는다', go: 'earthJob', show: { flag: 'earthShared' }, do: { time: 5 } },
        { t: '강가에 남아 돗자리를 걷는다', go: 'earthStay' }
      ]
    },
    earthPiccolo: {
      title: '나무 위의 감시자',
      text: [
        '“피콜로다. 목소리 낮춰. 놈들이 내가 여기 있는 걸 알면…….”',
        '“피콜로 아저씨! 저 다녀올게요!” 창문에서 오반이 양팔을 흔들었다. 병사들이 일제히 나무를 올려다보았다. 피콜로가 나더러 대신 손을 흔들라고 했다.',
        '“저 녀석, 돌아올 때도 길을 잃을 거다.” 피콜로가 앞장선 병사를 턱으로 가리켰다. “착륙해도 유도등은 켜 두라고 해라. 나도 그 불빛을 보고 따라갈 테니.”',
        { if: { timeLeftAtMost: 675 }, t: '쇠사슬이 팽팽해졌다. 발판이 내 키보다 높이 올라갔다. 피콜로가 내 허리띠를 잡았다. “던져도 되겠나?”' }
      ],
      on: { know: 'earthRelay' },
      choices: [
        { t: '피콜로에게 승선구까지 올려 달라고 한다', go: 'earthCabin', do: { flag: 'earthLift' } },
        { t: '강가에 남아 사람들이 두고 간 짐을 챙긴다', go: 'earthStay' }
      ]
    },
    earthJob: {
      title: '왕자 전하의 필체',
      text: [
        '앙골이 종이 한 묶음을 꺼냈다. 고향, 이름, 마지막으로 헤어진 곳. 마지막 칸에 적힌 장소는 다들 달랐다.',
        '“글씨가 반듯한 사람을 찾고 있습니다.” 파라가스가 내 옆에 앉았다. “전하께도 부탁드려 봤습니다만…….”',
        '그가 내민 종이에는 구멍이 세 개 뚫려 있었다. “세 자를 쓰셨군요.” “점을 찍으신 겁니다.”',
        '앙골이 잉크병을 내 쪽으로 밀었다. 병 입구에 검은 지문이 겹겹이 말라붙어 있었다.'
      ],
      choices: [
        { t: '소매를 걷고 파라가스 곁에서 명단을 정리한다', go: 'earthCabin', do: { flag: 'earthAgent' } },
        { t: '글을 모르는 이들을 위해 집 그림을 덧붙인다', go: 'earthCabin', do: { flag: 'earthAsked', time: 5 } }
      ]
    },
    earthCabin: {
      title: '창가 자리',
      text: [
        { if: { flag: 'earthLift' }, t: '두 발이 바닥에 닿았을 때 나는 이미 객실 안이었다. 등 뒤에 손바닥 자국이 따끈하게 남았다.' },
        { if: { flag: 'earthAsked' }, t: '빨간 지붕을 그릴 때마다 앙골이 옆에서 굴뚝 하나를 덧그렸다. 어느새 온 마을에 저녁밥 짓는 연기가 피어올랐다.' },
        { if: { flag: 'earthWithChild' }, t: '오반이 내 옆자리를 잡아 뒀다. “아버지가 어딜 가셨는지 짐작이 가요. 저희도 그쪽으로 간대요.”' },
        '첫 진동에 베지터가 내 손을 꽉 잡았다. “겁먹을 것 없다.” 내가 손을 빼자 그가 다시 붙들었다. “아직 이륙이 끝나지 않았다.”',
        { if: { flag: 'earthCover' }, t: '트랭크스가 내 손과 자기 손을 바꿔 놓았다. 베지터는 눈을 감고 있었다. 트랭크스는 몹시 만족스러워 보였다.' },
        '강물이 실처럼 가늘어졌다. 물길을 따라 시선을 옮기다 그만 창에 이마를 부딪쳤다. {서서히:내가 딛고 있던 땅이 둥글었다.}',
        '트랭크스가 항로표를 펼쳤다. “저는 아버지가 왕이 된다는 게 아직도 실감이 안 나요. 그러면 전…….” 그가 목소리를 낮췄다. “왕자라고 불러 보실래요? 한 번만.”'
      ],
      choices: [
        { t: '피콜로가 부탁한 유도등 이야기를 트랭크스에게 전한다', show: { know: 'earthRelay' }, go: 'earthLand', do: { time: 480, flag: 'earthReported' } },
        { t: '트랭크스에게 가족을 찾는 이들의 사정을 들려준다', show: { know: 'earthHome' }, go: 'earthLand', do: { time: 480, flag: 'earthWarn' } },
        { t: '크리링과 녹음테이프를 끝까지 들어 본다', show: { item: { earthReel: 1 } }, go: 'earthLand', do: { time: 480, flag: 'earthPlayed', know: 'earthSignal' } },
        { t: '허리를 굽혀 왕자 전하께 창가 자리를 양보한다', go: 'earthLand', do: { time: 480, flag: 'earthTitle' } },
        { t: '창에 이마를 대고 눈을 붙인다', go: 'earthLand', do: { time: 480, hp: 1, en: 2, rest: true } }
      ]
    },
    earthLand: {
      title: '신혹성 베지터', checkpoint: true,
      text: [
        { if: { flag: 'earthReported' }, t: '트랭크스가 착륙등을 켜 두겠다며 출입구 쪽으로 갔다. 한참 있다가 얼굴만 내밀었다. “왕자 얘기는 우리 둘만 아는 겁니다.”' },
        { if: { flag: 'earthWarn' }, t: '“가족을 찾으러 오는 분들이 있으면 바로 들여보내야겠네요.” 트랭크스가 출입구로 달려갔다.' },
        { if: { flag: 'earthPlayed' }, t: '테이프 끝에 쇳소리가 세 번 남아 있었다. “샤모성 작업반, 중지 신호 확인. 다들 연장 놓고 피해!” 크리링은 제 노래보다 이 소리가 더 잘 녹음됐다며 볼륨을 줄였다.' },
        { if: { flag: 'earthTitle' }, t: '“고맙네.” 트랭크스가 창가에 앉았다. 자는 줄 알았던 베지터가 눈을 떴다. “재미있냐?”' },
        '문이 열리자 모래가 이 사이에서 씹혔다. 금빛 궁전은 눈이 아플 만큼 반짝였는데 그 아래에는 흙벽밖에 없었다. 누군가 내 소매에 붙어 온 꽃잎을 신기한 듯 만졌다.',
        '“제 아들 브로리입니다. 전하를 모시고 전설의 초사이어인을 찾으러 갈 겁니다.” 파라가스가 소개하자 내 옆의 덩치 큰 청년이 얼른 손을 거뒀다.',
        '“꽃이 아직도 피나?” 그가 물었다. “어디에요?” “지구에.”',
        '베지터가 벌써 공중에 떠 있었다. 브로리가 무릎을 굽혔다. {쿵:발치에서 돌가루가 터졌다.} 두 사람은 금세 시야에서 사라졌다.',
        '멀리서 채찍 소리가 났다. 오반과 크리링이 궁전 옆 비탈로 뛰어 내려갔다. 착륙장에서 기다리던 병사가 앙골에게 손을 흔들었다. “모아입니다! 여기부터는 제가 맡겠습니다.” 그가 우주선 문에 굵은 사슬을 걸었다.'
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
        { if: { flag: 'earthConfide', not: 'earthWall' }, t: '담벼락의 꽃 옆에 작은 화살표가 그려져 있다. 트랭크스가 손바닥에 그렸던 길이다.' },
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
        { if: { flag: 'earthClerk' }, t: '“앙골한테 들었습니다. 딸애 그림을 찾아 주셨다지요?” 모아가 사슬 한쪽을 느슨하게 풀었다.' },
        { if: { flag: 'earthReported' }, t: '문 안쪽에 트랭크스의 장화가 보였다. 앞코가 문틈을 딱 막고 있다.' },
        { if: { flag: 'earthWarn' }, t: '트랭크스가 난간에 기대어 내 쪽으로 쇠막대를 슬쩍 굴렸다.' },
        '문짝에 누런 기름이 번져 있다. 옆에 세워 둔 쇠막대는 내 팔뚝보다 굵었다.'
      ],
      on: { flag: 'earthGateDone' },
      choices: [
        { t: '앙골이 부탁한 짐이 있다며 문을 잡아 달라고 한다', show: { flag: 'earthClerk' }, go: 'earthReturn', do: { flag: 'earthOpen', time: 5 } },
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
        '전령이 종이를 말아 쥐고 목청을 가다듬었다. “고향과 이름을 적어서 식당 문에 붙이시오. 오늘 도착한 분들도 빠짐없이!”'
      ],
      choices: [
        { t: '병사가 등을 돌린 틈에 호각을 길게 분다', go: 'earthReturn', do: { flag: 'earthShift', trust: { earthSuspicion: 1 }, time: 5 } },
        { t: '돌을 세 번 두드리는 박자를 외우며 물러난다', go: 'earthReturn', do: { know: 'earthSignal', time: 5 } },
        { t: '가족을 찾는 사람들의 이름을 외워 둔다', go: 'earthReturn', do: { know: 'earthHome', time: 10 } }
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
        '문을 열어 준 사람은 없었다. 빈 그릇 앞에 어느새 검은 머리의 사내가 앉아 있었다. “오반아, 아버지 왔다. 남쪽 은하에 사람 찾으러 갔더니 너희가 먼저 여기 와 있더라. 이거 먹어도 되냐?”',
        '“손오공!” 크리링이 반색했다. “그건 내 거야!”',
        '“버독의 아들 카카로트로군. 지구에선 손오공이라고 한다지?” 파라가스가 자리를 내주었다. 브로리가 자기 몫의 접시를 팔꿈치로 슬며시 가렸다.',
        { if: { flag: 'earthMetGoku' }, t: '오공이 나를 보더니 슬그머니 제 접시를 뒤집었다. 바닥에 닭 한 마리가 그려져 있었다.' },
        '탁자 밑에서 작은 손이 종이 한 장을 내밀었다. “저기요, 글 읽을 줄 알아요?” 앙골과 같은 제복을 입은 이들이 문간에 줄을 서 있었다.'
      ],
      on: { know: ['earthAlias','earthBroly'] },
      choices: [
        { t: '브로리에게 접시를 그렇게 지키고 있는 까닭을 묻는다', go: 'earthBrolyRoom' },
        { t: '트랭크스에게 조용히 자리를 옮기자고 한다', go: 'earthWatch' },
        { t: '종이를 받아 파라가스와 남은 이름을 마저 읽는다', show: { flag: 'earthAgent' }, go: 'earthFatherRoom' },
        { t: '아이에게 식당 문에 붙일 종이를 달라고 한다', show: { know: 'earthHome', not: 'earthAgent' }, go: 'earthFatherRoom' },
        { t: '베지터를 따라 바깥으로 나가 하늘을 살핀다', go: 'earthNight' }
      ]
    },
    earthBrolyRoom: {
      title: '물 한 잔',
      text: [
        '브로리가 내 앞으로 접시를 슬쩍 밀었다. “여기 있으면 저 녀석 손이 안 닿겠지?” 내가 접시를 받기도 전에 고기 두 점이 사라졌다.',
        '“지난번에 조난선 하나를 끌어 줬어. 내가 밧줄을 풀러 간 사이에 저놈이 자기 이름을 뱃전에 새겼지. 구조자 카카로트. 그리고 구조비로 식량을 다 먹었어.”',
        '“그래서 어떻게 됐는데요?”',
        '“내가 다시 끌고 갔지. 식량을 사러.”',
        '복도에서 오공이 내일 아침도 잘 부탁한다고 외쳤다. 브로리는 빈 접시를 내려다보았다. “아침은 각자 먹기로 했는데.”'
      ],
      choices: [
        { t: '오공이 내게도 아들 도시락을 먹였다고 털어놓는다', show: { flag: 'earthAccomplice' }, go: 'earthNight', do: { flag: 'earthBlame' } },
        { t: '오공이 사라진 복도를 가리킨다', go: 'earthFlowerEnd', do: { flag: 'earthPoint' } },
        { t: '접시를 들고 문간의 아이에게 종이를 받아 주러 간다', go: 'earthFatherRoom' },
        { t: '빈 접시를 탁자에 내려놓고 밖으로 나간다', go: 'earthNight' }
      ]
    },
    earthWatch: {
      title: '먼저 찾는 쪽',
      text: [
        '트랭크스가 무릎에 종이를 펴고 앉았다. “아버지가 저만 할 때는 어디서 주무셨는지 아세요? 저분들 얘기를 듣다 보니 아버지 고향 얘기도 한번 듣고 싶어서요.”',
        { if: { flag: 'earthReported' }, t: '그가 창밖으로 푸른 유도등을 가리켰다. “피콜로 씨가 보시겠죠? 이쪽에서 제일 밝은 걸로 켜 놨어요.”' },
        { if: { flag: 'earthShared' }, t: '앙골이 손가락으로 동그라미를 그려 보였다. “그 이름이 맞답니다. 그 친구, 동생이 살아 있다는 걸 오늘 처음 알았어요.”' },
        '바깥에서 접시 깨지는 소리가 났다. 이어서 한꺼번에 여러 사람이 누굴 부르는 소리. 트랭크스가 벌떡 일어섰다. “저기 아버지도 계셨는데.”'
      ],
      choices: [
        { t: '트랭크스와 함께 사람들 사이에서 베지터를 찾는다', go: 'earthWatchEnd' },
        { t: '앙골이 찾던 가족에게 길을 안내한다', show: { flag: 'earthShared' }, go: 'earthWatchEnd', do: { flag: 'earthFamily' } },
        { t: '녹음테이프를 틀어 찾는 이가 있는지 묻는다', show: { item: { earthReel: 1 } }, go: 'earthWatchEnd', do: { flag: 'earthEvidence' } },
        { t: '접시가 깨진 쪽으로 먼저 달려간다', go: 'earthNight' }
      ]
    },
    earthFatherRoom: {
      title: '식당 문 앞',
      text: [
        '파라가스가 빈 솥을 뒤집어 아이를 앉혔다. 아이가 발뒤꿈치로 솥을 찰 때마다 속이 텅 빈 소리가 났다. “마지막으로 아버지를 어디서 봤느냐?”',
        '“강가요.”',
        '“강 이름은?” 아이는 고개를 저었다. “그럼 거기서 아버지랑 뭘 했지?”',
        '“낚시요. 한 마리도 못 잡았어요. 아버지가 물에 빠지셔서.”',
        '파라가스가 종이에 또박또박 적었다. ‘강에 빠진 아버지를 찾습니다.’ 문밖에서 웃음이 터졌다. 누군가 뒤에서 밀었는지 양쪽 문짝이 쾅 맞부딪쳤다.',
        { if: { trust: { earthSuspicion: 2 } }, t: '아까부터 뒤따라오던 병사들이 줄을 세우겠다며 바깥에 사슬을 쳤다. 문고리까지 한데 묶여 버렸다.' }
      ],
      choices: [
        { t: '파라가스 옆에 서서 강에 빠진 아버지를 소리쳐 찾는다', go: 'earthAgentEnd' },
        { t: '문을 밀고 나가 뜰에 모인 사람들을 살핀다', go: 'earthDoor' },
        { t: '모아에게 열쇠를 넣었던 주머니를 떠올리라고 외친다', show: { flag: 'earthKind' }, go: 'earthNight', do: { flag: 'earthMoa' } }
      ]
    },
    earthDoor: { route: [
      { if: { trust: { earthSuspicion: 2 } }, go: 'earthChain' },
      { go: 'earthNight' }
    ] },
    earthChain: {
      title: '문밖의 사슬',
      text: ['문이 손가락 두 마디만큼 벌어졌다가 닫혔다. 사슬 너머로 내 말을 덮을 만큼 큰 함성이 들렸다.', '창 아래에는 돌바닥이 까마득했다. 사슬을 두른 문은 경첩 하나가 반쯤 빠져 있다.'],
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
        '뜰 한복판에 오공이 맨발로 서 있었다. 한 손에는 산더미처럼 쌓인 빈 그릇이, 다른 손에는 아이 하나가 들려 있었다. 바닥에는 깨진 접시가 흩어져 있었다.',
        '“넘어지는 녀석을 받긴 받았는데, 누가 얘네 아버지냐?” 대여섯 명이 손을 들었다. “야, 너 아버지가 많구나!”',
        '“애를 여섯이나 데려왔잖아, 이 멍청아!” 베지터가 소리쳤다. 오공의 등과 목에 매달린 아이들이 그제야 하나씩 고개를 내밀었다. 브로리는 그 밑에서 오공의 옷자락을 꼭 잡은 아이의 손가락을 살살 펴 주고 있었다.',
        { if: { flag: 'earthLate' }, t: '브로리 주위로 사람들이 빽빽이 몰렸다. 접시를 하나 더 건네 줄 틈도 없었다.' },
        '그때 뜰의 등불이 일제히 가늘어졌다. 하늘 한쪽이 잠깐 푸르게 물들었다. 가장 먼저 고개를 든 건 오공이었다.',
        { if: { flag: 'earthFather' }, t: '베지터가 나를 알아보았다. “목청 좋은 놈이군. 아까처럼 한번 외쳐 봐라. 내 아들이 어디 있는지 안 보인다.”' }
      ],
      choices: [
        { t: '베지터에게 아이들이 전하를 기다린다고 귀띔한다', go: 'earthRoyalEnd' },
        { t: '오반과 함께 탁자 밑으로 숨은 아이를 데려온다', go: 'earthWatchEnd', do: { flag: 'earthAid' } },
        { t: '브로리의 시선이 닿는 곳으로 오공의 그릇을 굴린다', show: { not: 'earthLate' }, go: 'earthFlowerEnd' },
        { t: '우주선으로 달려가 사람들을 불러 모은다', show: { flag: ['earthOpen','earthFreed'] }, go: 'earthRescue', do: { flag: 'earthShipEscape' } }
      ]
    },
    earthRoyalEnd: {
      title: '왕자의 등',
      text: [
        '“알고 있다.” 베지터가 대답했다. “아까부터 내 뒤에 한 놈이 붙어 있다.”',
        '그의 망토 뒤에서 작은 얼굴 하나가 나왔다. “전하, 우리 집은 지켜 주실 거죠?” 왕자가 한쪽 무릎을 꿇었다. 아이의 손에는 빨간 지붕과 파란 문이 그려진 종이가 들려 있었다.',
        '“트랭크스. 저 집까지 가는 길을 외워 둬라.”',
        '“제가 지키러 갈까요?” “네놈은 길이나 가르쳐 줘. 내가 간다.” 아이가 다시 망토를 움켜쥐었다. 베지터는 그 짧은 보폭에 맞춰 걷기 시작했다.'
      ],
      on: { flag: 'earthPride' }, end: 'earthRoyal'
    },
    earthWatchEnd: {
      title: '아버지를 찾습니다',
      text: [
        { if: { flag: 'earthEvidence' }, t: '테이프에서 크리링의 고음이 길게 뻗었다. 트랭크스가 귀를 틀어막기 직전, 세 번의 쇳소리와 함께 샤모성 작업반의 목소리가 흘러나왔다.' },
        { if: { flag: 'earthAid' }, t: '탁자 밑의 아이가 트랭크스의 목에 매달렸다. “아저씨도 아빠 잃어버렸어요?”' },
        { if: { flag: 'earthFamily' }, t: '앙골이 가리킨 형제는 문 하나를 사이에 두고 서로 다른 줄에 서 있었다. 문을 열어 주자 둘이 동시에 같은 욕을 했다. 목소리까지 닮았다.' },
        '트랭크스가 종이에 또박또박 적었다. ‘아버지를 찾습니다. 팔짱을 끼고 계십니다. 제가 부르면 대답을 잘 안 하십니다.’',
        '“그 옆에 서 있는 보라색 머리도 적어라.” 등 뒤에서 목소리가 났다.',
        '트랭크스가 고개를 홱 돌렸다. 베지터가 팔짱을 풀었다. “나도 한참 찾았으니까.”'
      ],
      on: { xp: 1, flag: 'earthInvestigate' }, end: 'earthWatch'
    },
    earthAgentEnd: {
      title: '강에 빠진 아버지',
      text: [
        '한 사내가 군중을 헤치고 나왔다. “그날은 바닥이 좀 미끄러웠습니다.” 아이가 솥에서 뛰어내렸다.',
        '파라가스는 부자가 멀어지는 동안 연필 끝으로 종이에 찍힌 점 하나를 문질렀다. “나도 예전에 아들 앞에서 한번 빠졌지요.”',
        '“아드님이 건져 주셨습니까?” “강을 들어 올렸습니다.” 그는 새 종이를 내 쪽으로 밀었다. “자, 다음 분.”'
      ],
      on: { flag: 'earthAgent' }, end: 'earthAgent'
    },
    earthFlowerEnd: {
      title: '그릇을 돌려주는 법',
      text: [
        { if: { flag: 'earthPoint' }, t: '브로리가 빈 그릇 하나를 집어 들고 복도 끝까지 단숨에 달렸다. 문밖에서 오공이 마주 달려왔다.' },
        { if: { not: 'earthPoint' }, t: '내가 굴린 그릇이 브로리의 발끝에 닿았다. 그가 허리를 굽혔다.' },
        '브로리가 그릇을 내밀자 오공이 눈을 빛냈다. “더 있어?”',
        '“있지.” 브로리가 그릇을 뒤집었다. 밑바닥에 닭 그림이 있었다. “네 몫은 따로 챙겨 놨어.”',
        '오공이 처음으로 입을 다물었다. {멈춤}브로리는 그 얼굴을 한참 보다가 주머니에서 빵 한 덩이를 꺼내 반으로 갈랐다. 반쪽은 제 입에 넣고 남은 반쪽은 도로 주머니에 넣었다.'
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
    earthRoyal: { name: '왕자의 등', desc: '베지터가 아이의 집으로 가는 길을 물었다.' },
    earthWatch: { name: '아버지를 찾습니다', desc: '트랭크스와 베지터가 서로를 찾았다.' },
    earthAgent: { name: '강에 빠진 아버지', desc: '파라가스와 함께 피난민 가족의 재회를 도왔다.' },
    earthFlower: { name: '그릇을 돌려주는 법', desc: '브로리가 오공의 몫을 따로 챙겨 주었다.' },
    earthEvacuated: { name: '가는 길만 적힌 표', desc: '샤모성 사람들과 함께 새 터전을 찾아 떠났다.' },
    earthRemain: { name: '돗자리 한 귀퉁이', desc: '지구에 남아 손오공이 데려온 아이를 돌봤다.' }
  }
});
