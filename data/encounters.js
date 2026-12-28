// 랜덤 인카운트. '편집기 실행.bat' 의 [인카운트] 탭에서 더하고 고칠 수 있다.
RPG.addEncounters({
  // [추가 2026-11-28] 인카운트 25곳의 첫 장면 text 맨 앞에 { art: 'enc_<id>' } 도트 삽화를 넣었다(그림 목록은 data/art.js)
  // [추가 2026-11-29] 2차로 19곳 더(같은 방식) · 3차로 9곳 · 4차로 8곳 · oldWoman(집 안 국 냄비) — 62곳 전부
  encounters: {
    willowBus: {
      name: '종점까지 가는 버스', types: ['riverside', 'person'], start: 'meet',
      scenes: {
        meet: {
          title: '종점까지 가는 버스', checkpoint: true, on: { flag: 'earthBus' },
          text: [
            '학교 앞에 선 버스에서 사람들이 쏟아져 나왔다. 기사 혼자 뒷문에 매달린 유모차를 빼내느라 애를 먹고 있었다. 내가 손잡이를 비틀어 주자 앞바퀴가 쏙 빠졌다.',
            '“마침 빈 차로 돌아가는 길인데 태워 드릴까요? 버들강 시민공원까진 강변 길로 쭉 갑니다. 종점 차고지는 다리 건너고요.”',
            '강 쪽에서 커다란 엔진 소리가 났다. 기사가 고개를 쑥 내밀었다. “저렇게 낮게 나는 비행기는 처음 보네. 다리 막히겠는데.”'
          ],
          choices: [
            { t: '기사 옆에 앉아 시민공원 입구에서 문을 열어 달라고 한다', go: '@back', do: { flag: 'earthParkBound', time: 10 } },
            { t: '맨 뒷자리에 누워 다리 건너 차고지까지 눈을 붙인다', go: '@back', do: { time: 60, en: 2, rest: true } }
          ]
        }
      }
    },
    willowBoat: {
      name: '그물에 걸린 봄', types: ['riverside', 'water'], start: 'meet',
      scenes: {
        meet: {
          title: '그물에 걸린 봄', checkpoint: true, on: { flag: 'earthBoat' },
          text: [
            '강둑에서 누가 새끼줄을 던졌다. 얼결에 줄을 잡고 당기자 꽃잎을 잔뜩 뒤집어쓴 나룻배 한 척이 딸려 왔다.',
            '“공원 나루에 이 손님부터 내려 줘야 하는데.” 뱃사공의 발치에서 오리가 꽥 울었다. 발목에 그물이 엉켜 있었다.',
            '“그냥 하류까지 가서 그물이랑 한꺼번에 풀어 주든가. 품삯은 줄 테니 그물 걷는 것까지 도와줄 텐가?” 공원 쪽 나무들이 바람에 휘청거렸다. 오리가 그쪽으로 목을 길게 뺐다.'
          ],
          choices: [
            { t: '매듭을 하나씩 풀어 오리와 함께 공원 나루에 내린다', go: '@back', do: { flag: 'earthParkBound', time: 20 } },
            { t: '그물코 하나만 벌려 오리 발을 빼고 곧장 공원으로 노를 젓는다', need: { trait: { craft: 1 } }, go: '@back', do: { flag: 'earthParkBound', time: 5, xp: 1 } },
            { t: '뱃사공과 하류까지 내려가 그물을 걷는다', go: '@back', do: { time: 60, money: 2 } }
          ]
        }
      }
    },
    orbitIce: {
      name: '창밖의 눈보라', types: ['space', 'wonder'], start: 'meet',
      scenes: {
        meet: {
          title: '창밖의 눈보라', checkpoint: true, on: { time: 60 },
          text: [
            '창밖으로 눈이 내렸다. 손바닥만 한 눈송이 하나가 창을 스치자 {쿵:의자가 옆으로 튀었다.} 그제야 흰 덩어리 하나하나가 바위만 한 얼음인 줄 알았다.',
            '“저 사이를 지나갑니다. 움직이지 마십시오!” 앙골이 외쳤다. 천장에 매달아 둔 짐 그물 한쪽이 실밥만 남겨 놓고 풀리고 있었다.',
            '그물 아래서 무천도사가 입을 벌리고 잤다. 우롱이 두 손으로 노인의 수염을 잡아당겼다. 눈꺼풀 하나가 겨우 열렸다. “다음 곡은 내 차례냐?”'
          ],
          choices: [
            { t: '우롱과 함께 노인의 의자를 통째로 끌어낸다', go: '@back', do: { flag: 'earthChair' } },
            { t: '내 짐끈을 그물에 꿰어 풀린 자리를 잇는다', need: { trait: { craft: 1 } }, go: '@back', do: { flag: 'earthNet', xp: 1 } },
            { t: '노인의 귀에 대고 노래가 시작됐다고 외친다', go: '@back', do: { flag: 'earthSong' } }
          ]
        }
      }
    },
    orbitDrift: {
      name: '위아래가 없는 식당', types: ['space', 'person'], start: 'meet',
      scenes: {
        meet: {
          title: '위아래가 없는 식당', checkpoint: true, on: { time: 60 },
          text: [
            '빈속에 고소한 참기름 냄새가 스며들었다. 식당에 들어서자 국그릇 하나가 내 눈높이를 지나갔다. 내 두 발도 천천히 바닥을 떠났다.',
            '“인공 중력이 나갔습니다. 잠시 후에 돌아옵니다.” 방송이 끝나자 천장에 등을 붙인 크리링이 나를 불렀다. “그럼 저것도 떨어진다는 소리지?”',
            '뜨거운 국물이 한 덩이로 뭉쳐 아이들 머리 위를 둥둥 떠다녔다. 옆에는 빈 냄비가, 내 손 닿는 곳에는 식탁보 끝이 걸려 있었다.'
          ],
          choices: [
            { t: '식탁보를 펴서 아이들 위에 지붕을 만든다', go: '@back', do: { flag: 'earthCloth' } },
            { t: '냄비를 낚아채 국물 덩어리를 감싼다', need: { trait: { agility: 1 } }, go: '@back', do: { flag: 'earthSoup', en: 1 } },
            { t: '크리링에게 냄비를 밀어 주고 아이들을 부른다', go: '@back', do: { flag: 'earthPot' } }
          ]
        }
      }
    },
    orbitCall: {
      name: '별 사이의 등불', types: ['space', 'wonder'], start: 'meet',
      scenes: {
        meet: {
          title: '별 사이의 등불', checkpoint: true, on: { time: 60 },
          text: [
            '별 하나가 자꾸만 우리를 따라왔다. 창에 이마를 붙이고 오래 들여다보니 작은 우주선이었다. 앞쪽에 매단 등이 짧게 두 번, 길게 한 번 깜박였다.',
            '“저 배, 길을 잃었나 봐요.” 오반이 내 옆에서 손바닥을 창에 붙였다. 맞은편 조그만 창에도 손바닥 하나가 붙었다.',
            '선반에는 신호용 손전등이 매달려 있었다. 복도 끝에서 항로표를 끼고 달려오는 트랭크스가 보였다.'
          ],
          choices: [
            { t: '손전등으로 같은 박자의 불빛을 돌려보낸다', go: '@back', do: { flag: 'earthLamp' } },
            { t: '트랭크스를 불러 작은 우주선의 위치를 짚어 준다', go: '@back', do: { flag: 'earthEscort' } },
            { t: '항로표를 창에 펴고 오반과 함께 가야 할 길을 짚어 준다', need: { trait: { sense: 1 } }, go: '@back', do: { flag: 'earthChart', xp: 1 } }
          ]
        }
      }
    },
    bellCrab: {
      name: '종을 멘 집게',
      types: ['water', 'road', 'beast'],
      weight: 2,
      start: 'meet',
      scenes: {
        meet: {
          title: '물속에서 울린 종',
          text: [{ art: 'bellCrab' }, '물에 잠긴 종을 건지려고 손을 뻗었다. 종 밑에서 집게발 하나가 나와 내 소매를 잡았다. 종 안쪽에 새긴 글자가 물결에 흔들렸다. "분실 시 종장이에게."'],
          choices: [
            { t: '종과 집게 사이로 무기를 밀어 넣는다', battle: { enemy: 'bellCrab', win: 'won', talked: 'peace', fled: 'escape', gone: 'gone' } },
            { t: '소매를 벗겨 내고 물러선다', do: { time: 30 }, go: '@back' }
          ]
        },
        won: { title: '물속에서 울린 종', text: ['모래 위에 물고기 모양의 자국이 남았다. 그 아래 작은 글씨가 있었다. "나루터 종방."'], choices: [{ t: '그 자리를 떠난다', go: '@back' }] },
        peace: { title: '물속에서 울린 종', text: ['청동 조각은 저 녀석의 집이었다. 종소리가 물밑으로 가라앉았다.'], choices: [{ t: '그 자리를 떠난다', go: '@back' }] },
        escape: { title: '물속에서 울린 종', text: ['집게가 모래를 더듬는 동안 물 밖으로 올라왔다.'], choices: [{ t: '그 자리를 떠난다', go: '@back' }] },
        gone: { title: '물속에서 울린 종', text: ['물 아래로 긴 거품 자국만 남았다.'], choices: [{ t: '그 자리를 떠난다', go: '@back' }] }
      }
    },
    inkMoth: {
      name: '글 먹는 나방',
      types: ['cave', 'forest', 'monster'],
      weight: 2,
      start: 'meet',
      scenes: {
        meet: {
          title: '한 글자씩 사라지는 길',
          text: [{ art: 'inkMoth' }, '이정표에서 마을 이름이 한 글자씩 지워지고 있었다. 마지막 글자를 삼킨 나방이 날개를 폈다. 내 짐에 적힌 글씨를 찾고 있었다.'],
          choices: [
            { t: '날개에 묻은 글씨를 털어 낸다', battle: { enemy: 'inkMoth', win: 'won', talked: 'peace', fled: 'escape', gone: 'gone' } },
            { t: '글씨를 가리고 지나간다', do: { time: 30 }, go: '@back' }
          ]
        },
        won: { title: '한 글자씩 사라지는 길', text: ['저 멀리서 누군가 흰 종이를 빨랫줄에 널고 있었다.'], choices: [{ t: '그 자리를 떠난다', go: '@back' }] },
        peace: { title: '한 글자씩 사라지는 길', text: ['나방이 이정표에 앉았다. 빈 나뭇결에 작은 획 하나가 돌아왔다.'], choices: [{ t: '그 자리를 떠난다', go: '@back' }] },
        escape: { title: '한 글자씩 사라지는 길', text: ['날갯짓이 멎은 뒤에야 눈을 떴다.'], choices: [{ t: '그 자리를 떠난다', go: '@back' }] },
        gone: { title: '한 글자씩 사라지는 길', text: ['이정표의 마지막 글자가 숲 너머로 날아갔다.'], choices: [{ t: '그 자리를 떠난다', go: '@back' }] }
      }
    },
    briarStag: {
      name: '가시관 수사슴',
      types: ['forest', 'field', 'beast'],
      weight: 2,
      start: 'meet',
      scenes: {
        meet: {
          title: '뿔에 걸린 봄',
          text: [{ art: 'briarStag' }, '뿔 두 개에 찔레가 얽혀 있었다. 가지가 당겨질 때마다 사슴의 눈꺼풀도 따라 올라갔다. 칼을 빼자 녀석이 이쪽으로 머리를 숙였다.'],
          choices: [
            { t: '돌진에 맞서 뿔의 덩굴을 벤다', battle: { enemy: 'briarStag', win: 'won', talked: 'peace', fled: 'escape', gone: 'gone' } },
            { t: '나무 뒤로 천천히 물러난다', do: { time: 30 }, go: '@back' }
          ]
        },
        won: { title: '뿔에 걸린 봄', text: ['손에 밴 열매 냄새가 잊고 있던 허기를 깨웠다.'], choices: [{ t: '그 자리를 떠난다', go: '@back' }] },
        peace: { title: '뿔에 걸린 봄', text: ['사슴이 고개를 들어 올렸다. 한쪽 눈이 온전히 감겼다 떴다.'], choices: [{ t: '그 자리를 떠난다', go: '@back' }] },
        escape: { title: '뿔에 걸린 봄', text: ['나무껍질에 깊은 홈 두 줄이 났다.'], choices: [{ t: '그 자리를 떠난다', go: '@back' }] },
        gone: { title: '뿔에 걸린 봄', text: ['부러진 찔레 가지가 한참 흔들렸다. 멀리서 발굽 소리가 끊겼다.'], choices: [{ t: '그 자리를 떠난다', go: '@back' }] }
      }
    },
    boneMedic: {
      name: '전장의 봉합사',
      types: ['road', 'field', 'person'],
      weight: 2,
      start: 'meet',
      scenes: {
        meet: {
          title: '상처를 사는 사람',
          text: [{ art: 'boneMedic' }, '"꿰맬 데가 없는데요." 내 대답을 듣고 사내가 바늘을 내려놓았다. 그러더니 짧은 칼을 집었다. "그럼 한 군데 만들면 되겠군."'],
          choices: [
            { t: '칼을 든 손을 노린다', battle: { enemy: 'boneMedic', win: 'won', talked: 'peace', fled: 'escape', gone: 'gone' } },
            { t: '천막 밖으로 달아난다', do: { time: 30 }, go: '@back' }
          ]
        },
        won: { title: '상처를 사는 사람', text: ['바늘집 안쪽에 쪽배와 실패가 수놓여 있었다.'], choices: [{ t: '그 자리를 떠난다', go: '@back' }] },
        peace: { title: '상처를 사는 사람', text: ['사내가 흰 천을 깔았다. 내가 없는 사이 다음 손님이 오기를 기다릴 모양이었다.'], choices: [{ t: '그 자리를 떠난다', go: '@back' }] },
        escape: { title: '상처를 사는 사람', text: ['흰 천이 보이지 않을 때까지 달렸다.'], choices: [{ t: '그 자리를 떠난다', go: '@back' }] },
        gone: { title: '상처를 사는 사람', text: ['천막 뒤로 발자국이 이어졌다. 흰 붕대 끝이 흙먼지 속으로 사라졌다.'], choices: [{ t: '그 자리를 떠난다', go: '@back' }] }
      }
    },
    iceChoir: {
      name: '얼어붙은 성가대',
      types: ['mountain', 'cave', 'monster'],
      weight: 2,
      start: 'meet',
      scenes: {
        meet: {
          title: '한 사람 모자란 합창',
          text: [{ art: 'iceChoir' }, '바위 틈에서 여럿이 노래했다. 입을 벌린 얼음 얼굴들 사이에 내 얼굴만 한 자리가 하나 비어 있었다. 내 숨이 그쪽으로 하얗게 빨려 들어갔다.'],
          choices: [
            { t: '화음의 중심에 선 얼음상을 깨뜨린다', battle: { enemy: 'iceChoir', win: 'won', talked: 'peace', fled: 'escape', gone: 'gone' } },
            { t: '귀를 막고 비탈을 내려간다', do: { time: 30 }, go: '@back' }
          ]
        },
        won: { title: '한 사람 모자란 합창', text: ['산 아래에서 대답하듯 작은 종 하나가 울렸다.'], choices: [{ t: '그 자리를 떠난다', go: '@back' }] },
        peace: { title: '한 사람 모자란 합창', text: ['마침내 노래가 끝났다. 빈자리에는 조용히 눈이 쌓였다.'], choices: [{ t: '그 자리를 떠난다', go: '@back' }] },
        escape: { title: '한 사람 모자란 합창', text: ['산 아래까지 한 음이 따라왔다.'], choices: [{ t: '그 자리를 떠난다', go: '@back' }] },
        gone: { title: '한 사람 모자란 합창', text: ['바위 틈에 귀를 대 봤다. 내 숨소리만 돌아왔다.'], choices: [{ t: '그 자리를 떠난다', go: '@back' }] }
      }
    },
    sewingBoat: {
      seeks: ['needleCase', 'silkreel'],
      name: '바늘배 재봉사',
      types: ['road', 'water', 'person'],
      start: 'stall',
      weight: 2,
      repeat: true,
      allyChoice: false,
      scenes: {
        stall: {
          title: '바늘배 재봉사',
          text: [
            { art: 'sewingBoat' },
            '길섶에 쪽배가 한 척 올라와 있었다. 돛에는 주머니가 한가득 달려 있었다. 재봉사가 노를 젓듯 발판을 밟자 바늘이 오르내렸다.',
            '"군의관에게 빌려준 바늘집을 찾고 있어. 돌려주면 덧주머니 하나 내주지. 안개 실타래로도 만들어 줄 수 있고."'
          ],
          choices: [
            { t: '물건을 살펴본다', shop: 'sewingBoat' },
            { t: '군의관의 바늘집을 돌려주고 덧주머니를 받는다', do: { item: { needleCase: -1, packPatch: 1 } }, go: 'returnCase' },
            { t: '안개 실타래 하나로 덧주머니를 주문한다', do: { time: 30, item: { silkreel: -1, packPatch: 1 } }, go: 'sew' },
            { t: '짐을 풀지 않고 바로 한 칸 덧대 달라고 한다 (두 닢)', do: { money: -2, bag: 1, time: 30 }, go: 'fit' },
            { t: '인사를 하고 떠난다', go: '@back' }
          ]
        },
        returnCase: {
          title: '돌아온 바늘',
          text: ['재봉사는 바늘 수를 세어 보더니 가장 안쪽에 아껴 둔 주머니를 떼어 주었다. "가방에 직접 묶어야 해. 매듭은 두 번."'],
          choices: [{ t: '다른 물건도 본다', go: 'stall' }, { t: '인사를 하고 떠난다', go: '@back' }]
        },
        sew: {
          title: '매듭 두 번',
          text: ['안개 실이 바늘귀를 지나자 희미한 솔기만 남았다. 가방에 묶을 끈까지 달린 덧주머니다.'],
          choices: [{ t: '다른 물건도 본다', go: 'stall' }, { t: '인사를 하고 떠난다', go: '@back' }]
        },
        fit: {
          title: '빈칸 하나',
          text: ['바늘이 멈췄다. 옆구리를 더듬자 손 하나가 쏙 들어갔다. 손끝에 새 가죽 냄새가 묻었다.'],
          choices: [{ t: '다른 물건도 본다', go: 'stall' }, { t: '인사를 하고 떠난다', go: '@back' }]
        }
      }
    },
    bellFoundry: {
      seeks: ['bellShard', 'frozenNote'],
      name: '나루터 종장이',
      types: ['mountain', 'water', 'road', 'person'],
      start: 'stall',
      weight: 2,
      repeat: true,
      allyChoice: false,
      scenes: {
        stall: {
          title: '나루터 종장이',
          text: [
            { art: 'bellFoundry' },
            '종마다 물고기 하나가 새겨져 있었다. 망치를 쥔 노인이 귀를 기울였다. "멀쩡한 건 소리가 금방 죽어. 깨진 게 오래 울지."',
            '"우리 종편을 가져오면 찬 쇠라도 두드려 펴 주겠네. 산에서 얼어붙은 음표를 들고 오면 새 물건도 꺼내 놓고."'
          ],
          choices: [
            { t: '물건을 살펴본다', shop: 'bellFoundry' },
            { t: '금 간 종편으로 착용 장비를 모두 수리한다', do: { item: { bellShard: -1 }, repair: true }, go: 'hammer' },
            {
              t: '얼어붙은 음표로 새 종을 주조한다 (한 번)',
              show: { not: 'rangNewBell' },
              do: { item: { frozenNote: -1 }, flag: 'rangNewBell', shop: { bellFoundry: { stock: { frostrod: 1 }, money: 2 } }, xp: 3 },
              go: 'tune'
            },
            { t: '인사를 하고 떠난다', go: '@back' }
          ]
        },
        hammer: {
          title: '쇠를 펴는 소리',
          text: ['종편이 얇아질 때마다 장비의 찌그러진 곳이 펴졌다. 노인은 남은 쇳조각을 모루 밑에 밀어 넣었다.'],
          choices: [{ t: '다른 물건도 본다', go: 'stall' }, { t: '인사를 하고 떠난다', go: '@back' }]
        },
        tune: {
          title: '첫 울림',
          text: ['종이 울리자 강 위에 얇은 얼음이 잡혔다. "이제 이걸 내놔도 되겠구먼." 노인이 서리 맺힌 약초 막대를 좌판에 걸었다.'],
          choices: [{ t: '다른 물건도 본다', go: 'stall' }, { t: '인사를 하고 떠난다', go: '@back' }]
        }
      }
    },
    leafKitchen: {
      seeks: ['briarFruit'],
      name: '잎사귀 국밥집',
      types: ['field', 'forest', 'road', 'person'],
      start: 'stall',
      weight: 2,
      repeat: true,
      allyChoice: false,
      scenes: {
        stall: {
          title: '잎사귀 국밥집',
          text: [{ art: 'leafKitchen' }, '넓은 잎을 국자에 씌우고 뜨거운 국을 부었다. 잎이 오므라들며 그릇이 됐다. 아이가 내 몫의 잎도 한 장 꺾었다.', '"뿔찔레 열매 있으면 여기서 끓여 줄까? 아니면 졸여서 싸 줄까?"'],
          choices: [
            { t: '물건을 살펴본다', shop: 'leafKitchen' },
            { t: '뿔찔레 열매를 끓여 먹는다 (체력과 기력 +2)', do: { item: { briarFruit: -1 }, hp: 2, en: 2 }, go: 'broth' },
            { t: '열매 하나를 과자로 졸여 간다', do: { item: { briarFruit: -1, candy: 1 }, time: 30 }, go: 'sweet' },
            { t: '장작을 패고 한 그릇 얻어먹는다 (한 번)', show: { not: 'splitKitchenWood' }, do: { time: 60, hp: 1, flag: 'splitKitchenWood' }, go: 'wood' },
            { t: '인사를 하고 떠난다', go: '@back' }
          ]
        },
        broth: {
          title: '마지막 한 모금',
          text: ['처음에는 시었다. 그릇을 기울일수록 단맛이 났다. 마지막에는 잎까지 씹어 먹었다.'],
          choices: [{ t: '다른 물건도 본다', go: 'stall' }, { t: '인사를 하고 떠난다', go: '@back' }]
        },
        sweet: {
          title: '잎에 싼 과자',
          text: ['아이가 식힌 열매를 잎으로 꼭꼭 싸 주었다. "하루 뒤가 제일 맛있어. 난 못 기다려 봤지만."'],
          choices: [{ t: '다른 물건도 본다', go: 'stall' }, { t: '인사를 하고 떠난다', go: '@back' }]
        },
        wood: {
          title: '나무 한 단',
          text: ['딱 한 단을 패고 나니 국이 알맞게 식었다. 아이가 숟가락을 돌려받을 때까지 앞에 앉아 기다렸다.'],
          choices: [{ t: '다른 물건도 본다', go: 'stall' }, { t: '인사를 하고 떠난다', go: '@back' }]
        }
      }
    },
    paperMarket: {
      seeks: ['inkWing'],
      name: '백지 장수',
      types: ['cave', 'forest', 'road', 'person'],
      start: 'stall',
      weight: 2,
      repeat: true,
      allyChoice: false,
      scenes: {
        stall: {
          title: '백지 장수',
          text: [{ art: 'paperMarket' }, '나무 사이에 마른 종이가 걸려 있었다. 바람이 불자 종이마다 다른 사람 목소리가 났다.', '"먹빛 날개 한 장이면 잃어버린 글을 읽어 줄게요. 들리는 대로 받아 적어도 좋고, 당신 얘기를 써도 좋아요."'],
          choices: [
            { t: '물건을 살펴본다', shop: 'paperMarket' },
            { t: '먹빛 날개에서 길 잃은 사람의 기록을 읽는다', do: { item: { inkWing: -1 }, xp: 3 }, go: 'read' },
            { t: '날개에 내 이야기를 적어 장수에게 판다 (두 닢)', do: { item: { inkWing: -1 }, money: 2 }, go: 'sell' },
            { t: '봉한 종이 한 장을 한 닢에 산다', do: { money: -1 }, chance: { p: 0.55, trait: 'sense', win: 'map', lose: 'receipt' } },
            { t: '인사를 하고 떠난다', go: '@back' }
          ]
        },
        read: {
          title: '돌아오는 길',
          text: ['같은 갈림길을 열두 번 지나친 사람의 기록이었다. 열세 번째 줄에는 집까지 가는 길이 한 획으로 그려져 있었다.'],
          choices: [{ t: '다른 물건도 본다', go: 'stall' }, { t: '인사를 하고 떠난다', go: '@back' }]
        },
        sell: {
          title: '처음 보는 글씨',
          text: ['내 얘기를 적은 종이가 팔렸다. 저 멀리서 내 목소리가 내 발음으로 흥정을 시작했다.'],
          choices: [{ t: '다른 물건도 본다', go: 'stall' }, { t: '인사를 하고 떠난다', go: '@back' }]
        },
        map: {
          title: '약초밭 지도',
          text: ['종이를 뒤집자 발밑의 돌이 그려져 있었다. 돌을 들추니 그 아래 약초 두 포기가 자라고 있었다.'],
          choices: [{ t: '다른 물건도 본다', go: 'stall' }, { t: '인사를 하고 떠난다', go: '@back' }],
          on: { item: { herb: 2 } }
        },
        receipt: {
          title: '영수증',
          text: ['"백지 한 장, 한 닢. 정히 받았음." 뒷면은 깨끗했다. 장수는 웃지도 않았다. "써 드린 대로잖아요."'],
          choices: [{ t: '다른 물건도 본다', go: 'stall' }, { t: '인사를 하고 떠난다', go: '@back' }]
        }
      }
    },
    // [추가 2026-11-25] 장비의 저주를 처음 만나는 인카운트. 걸치기 전의 단서(까마귀, 직감)가 있다.
    hangedCoat: {
      name: '나무에 걸린 외투',
      // [수정 2026-11-25] hangedCoat: types 에 'prologue' 추가 — 시작의 여정에서도 나오게(여정 인카운트가 '1장 도입 전용'처럼 느껴지지 않도록 섞는다, 작가 요청). 마을·여관과 무관하고 밤길에 어울리는 것만 골랐다
      types: ['forest', 'field', 'road', 'mountain', 'treasure', 'wonder', 'prologue'],
      weight: 2,
      start: 'coat',
      scenes: {
        coat: {
          title: '나무에 걸린 외투',
          text: [{ art: 'enc_hangedCoat' }, '가시 돋친 외투가 나뭇가지에 걸려 있었다. 솜씨 좋은 바느질, 흠 하나 없는 안감. 누가 두고 갔을까.', '그런데 이상했다. 까마귀들이 이 나무에만 {떨림:앉지 않았다}. 바람도 없는데 소매가 나를 향해 흔들린다. 안아 달라는 아이처럼.'],
          choices: [
            { t: '외투를 걷어 챙긴다', go: 'take' },
            { t: '나무 밑을 파 본다', twist: { quiet: '뿌리가 돌을 단단히 감싸고 있었다. 손톱 밑에 낀 흙만 털어 냈다.' }, do: { time: 30 }, go: 'dig' },
            { t: '소매 끝을 자세히 살핀다', need: { trait: { sense: 1 } }, go: 'look' },
            { t: '눈을 마주치지 않고 지나간다', go: '@back' }
          ]
        },
        take: {
          title: '나무에 걸린 외투',
          text: ['가지에서 벗기자 외투는 {속삭임:기다렸다는 듯} 품에 안겼다. 생각보다 따뜻했다. 사람이 방금 벗어 놓은 것처럼.'],
          choices: [
            {
              t: '개어서 넣는다',
              do: { weapon: { id: 'thorn', curse: 'beckoning' } },
              go: '@back'
            }
          ]
        },
        dig: {
          title: '나무 밑',
          text: ['얼마 파지 않아 단추가 나왔다. 그리고 {흐려짐:손}이. 뼈만 남은 손은 외투 쪽이 아니라, 외투에서 {천천히:달아나는 쪽}을 향해 뻗어 있었다. 곁에 떨어진 작은 병에는 물이 반쯤 남아 있다.'],
          choices: [
            { t: '흙을 덮어 주고 병을 챙긴다', do: { item: { holywater: 1 } }, go: '@back' }
          ]
        },
        look: {
          title: '소매 끝',
          text: ['실밥 사이에 머리카락이 함께 꿰매여 있었다. 한 사람의 것이 아니었다. 외투는 {떨림:입은 사람을 벗지 않는} 옷이었다. 나는 가지를 꺾어 외투를 더 높은 곳에 걸었다. 다음 사람이 손을 뻗지 못하게.'],
          choices: [
            { t: '손을 털고 떠난다', do: { trait: { fame: 1 } }, go: '@back' }
          ]
        }
      }
    },
    // [추가 2026-11-25] 떠돌이 대장장이. 마을 대장간보다 솜씨가 좋다(repair 5). 말로 설명하지 않는다.
    tinker: {
      followUp: 'cartPaid',
      name: '떠돌이 대장장이',
      types: ['road', 'field', 'mountain', 'person'],
      weight: 2,
      start: 'anvil',
      scenes: {
        cartPaid: {
          title: '거스름돈',
          text: ['"어쩐지. 바퀴를 갈면서 한 닢 더 놓고 가더군. 자길 밀어 준 사람한테 주라나." 난쟁이가 모루 위로 동전을 튕겼다.'],
          choices: [{ t: '다시 걸음을 옮긴다', go: '@back' }]
        },
        anvil: {
          title: '길 위의 모루',
          text: [
            { art: 'enc_tinker' },
            '등에 모루를 진 아이가 걸어왔다. 아이가 아니었다. 수염이 배꼽까지 내려와 있다. "{쿵:쿵.}" 모루를 내려놓자 길이 움푹 꺼졌다.',
            '"보여 봐." 난쟁이는 인사도 없이 내 짐을 가리켰다. 혀를 차는 소리가 노래처럼 길었다. "쯧쯧쯧. 누가 이걸 {천천히:고쳤다고} 했지?"',
            { if: { flag: 'pushedCart', not: 'cartPaid' }, t: '모루 옆에 진흙이 말라붙은 수레바퀴가 놓여 있었다. "잠깐. 자네가 그 수레 밀어 준 사람인가?"' }
          ],
          choices: [
            { t: '진창에 빠진 잡상인 이야기를 한다', show: { flag: 'pushedCart', not: 'cartPaid' }, do: { flag: 'cartPaid', money: 1 }, go: 'cartPaid' },
            { t: '모루 앞에 앉는다', shop: 'tinkerShop' },
            { t: '왜 떠도느냐고 묻는다', do: { time: 30 }, go: 'why' },
            { t: '가던 길을 간다', go: '@back' }
          ]
        },
        why: {
          title: '길 위의 모루',
          text: [
            '"한 성의 문을 만들어 준 적이 있어. 절대로 안 열리는 문을." 난쟁이는 망치 자루를 쓸었다. "그런데 그 성주라는 자가 그러더군. {서서히:잘 열리는 문으로} 바꿔 달라고. 올 사람이 있을지도 모른다고."',
            '"그런 주문은 처음이었어. 그래서 궁금해졌지. 세상에 또 어떤 문이 있나."'
          ],
          choices: [{ t: '모루 앞으로 돌아간다', go: 'anvil' }]
        }
      }
    },
    pickpocket: {
      name: '소매치기',
      types: ['town', 'alley', 'person'],
      weight: 3,
      start: 'bump',
      scenes: {
        bump: {
          title: '부딪친 아이',
          text: [{ art: 'enc_pickpocket' }, '누군가 옆구리를 세게 들이받았다. "미, 미안해요!" 넝마를 걸친 아이가 고개를 꾸벅 숙이고는 인파도 없는 골목으로 내달렸다.', '허리춤이 이상하게 가벼웠다. {빠르게:아차.}'],
          choices: [
            {
              t: '뒤쫓아 달린다',
              do: { en: -1 },
              chance: { p: 0.6, win: 'caught', lose: 'lost', trait: 'agility' }
            },
            // [수정 2026-11-26] 빵만이 아니라 식량(tag food)이면 무엇이든 — 작가 요청
            { t: '쫓지 않고 큰 소리로 말한다. "배고프면 따라와."', need: { food: 1 }, do: { food: -1 }, go: 'bread' },
            { t: '스쳐 간 손목을 되잡아 도로 빼낸다', need: { trait: { steal: 1 } }, go: 'taken' },
            { t: '내버려 둔다', go: 'lost' }
          ]
        },
        caught: {
          title: '막다른 골목',
          text: ['아이는 담을 넘으려다 미끄러졌다. 손에 쥔 것을 등 뒤로 감추고, 맞을 각오를 한 듯 눈을 질끈 감는다. 손목이 {떨림:나뭇가지처럼 가늘었다}.'],
          choices: [
            { t: '돌려받고 보내 준다', go: 'letgo' },
            { t: '그냥 가지라고 한다', do: { money: -1, flag: 'kidFriend' }, go: 'gift' },
            { t: '어디 사는지 묻는다', do: { time: 30 }, go: 'nest' }
          ]
        },
        letgo: {
          title: '막다른 골목',
          text: ['아이는 동전을 내려놓고 뒷걸음질 쳤다. 모퉁이를 돌기 전에 딱 한 번 돌아보았다. 이상한 사람을 보았다는 얼굴이었다.'],
          choices: [{ t: '가던 길을 간다', go: '@back' }]
        },
        gift: {
          title: '막다른 골목',
          text: ['아이는 동전과 나를 번갈아 보았다. "……바보야?" 그러더니 주머니를 뒤져 무언가를 내 손에 쥐여 주고 달아났다. 공깃돌만 한, 반짝이는 검은 단추였다.'],
          choices: [
            { t: '단추를 챙긴다', do: { item: { button: 1 } }, go: '@back' }
          ]
        },
        nest: {
          title: '버려진 빵 가마',
          text: [
            // [수정 2026-11-26] pickpocket/nest 숯 그림: '검은 성'을 빼고 빵 가마로 — 모자 쓴 여자와 성을 잇지 않는다(작가 답)
            '아이는 나를 식은 빵 가마로 데려갔다. 안에는 더 작은 아이 셋이 재를 덮고 웅크려 있었다. 벽에는 숯으로 그린 그림이 빼곡했다. 커다란 새, 김이 오르는 빵 가마, 빵을 나눠 주는 작은 모자의 여자.',
            '"저 누나는 안 훔쳐도 줘." 아이가 그림을 가리켰다. {속삭임:"총도 있는데 안 쏴."}'
          ],
          choices: [
            { t: '그림을 오래 들여다본다', do: { know: 'disguise', flag: 'kidFriend' }, go: '@back' }
          ]
        },
        lost: {
          title: '텅 빈 골목',
          on: { money: -1 },
          text: ['골목은 벌써 비어 있었다. 담장 위에서 고양이 한 마리가 하품을 했다.'],
          choices: [{ t: '혀를 차고 돌아선다', go: '@back' }]
        },
        bread: {
          title: '되돌아온 발소리',
          // [수정 2026-11-26] 결과 글: 빵 → 먹을 것(무엇을 건넸든 맞게)
          text: ['달리던 발소리가 뚝 멎었다. 한참 뒤, 골목 끝에서 얼굴이 반쪽만 나왔다.', '아이는 먹을 것을 받아 품에 넣고, 훔쳤던 것을 고스란히 내놓았다. 그러고는 진지하게 말했다. "이제 아저씨 건 안 훔칠게. 다른 애들한테도 말해 둘게."'],
          choices: [
            {
              t: '머리를 헝클어 준다',
              do: { flag: 'kidFriend', item: { button: 1 } },
              go: '@back'
            }
          ]
        },
        taken: {
          title: '부딪친 아이',
          text: ['아이가 세 걸음을 가다 멈췄다. 제 손이 비어 있었다. 내 손에는 내 것과, 아이의 공깃돌이 함께 놓여 있었다.', '"{떨림:어, 어떻게 했어?}" 무서움보다 존경이 앞선 눈이었다. 공깃돌을 돌려주자 아이는 {빛:평생의 스승}을 만난 얼굴이 되었다.'],
          choices: [
            { t: '손가락 쓰는 법을 하나 알려 준다', do: { flag: 'kidFriend' }, go: '@back' }
          ]
        }
      }
    },
    kidReturn: {
      name: '갚으러 온 아이',
      types: ['town', 'alley', 'person'],
      weight: 4,
      if: { flag: 'kidFriend' },
      start: 'here',
      scenes: {
        here: {
          title: '소매를 당기는 손',
          text: [{ art: 'enc_kidReturn' }, '누군가 소매를 당겼다. 빵 가마의 그 아이였다. 얼굴에 숯검정을 묻히고 의기양양하게 손을 내민다.', '"여관 주인 거야. 그 사람 나쁜 사람이니까 괜찮아." 손바닥 위에는 찌그러진 동전이 있었다.'],
          choices: [
            { t: '고맙게 받는다', do: { money: 1 }, go: '@back' },
            { t: '아이 손을 도로 오므려 준다', do: { trust: { destaf: 1 } }, go: 'no' }
          ]
        },
        no: {
          title: '소매를 당기는 손',
          text: ['아이는 입술을 삐죽이더니, 대신 품에서 지혈초 한 줌을 꺼내 억지로 쥐여 주었다. {빛:"이건 내가 캔 거야."}', '지붕 위에서 누군가 휘파람을 부는 소리가 났다. 올려다보니 작은 모자 끝이 막 사라지는 참이었다.'],
          choices: [
            { t: '풀을 받아 넣는다', do: { item: { herb: 1 } }, go: '@back' }
          ]
        }
      },
      luck: 'good'
    },
    thugs: {
      name: '불량배',
      types: ['town', 'alley', 'person'],
      weight: 2,
      start: 'block',
      scenes: {
        block: {
          title: '길을 막은 사내',
          text: [{ art: 'enc_thugs' }, '어깨가 문짝만 한 사내가 길 한가운데 버티고 섰다. 손에는 못이 박힌 몽둥이. 이가 두 개 빠진 입으로 씩 웃는다.', '"여기 지나가려면 통행세가 있거든." 그런데 말끝마다 자꾸 자기 발을 힐끔거렸다.'],
          choices: [
            { t: '동전 하나를 던져 준다', do: { money: -1 }, go: 'paid' },
            { t: '발을 본다. "그 발, 곪았군."', go: 'foot' },
            {
              t: '말없이 노려본다',
              need: { trait: { charisma: 1 } },
              chance: { p: 0.6, trait: 'charisma', win: 'stare', lose: 'fight' }
            },
            {
              t: '맞선다',
              battle: { enemy: 'thug', win: 'won', fled: '@back', talked: 'foot', gone: 'won' }
            }
          ]
        },
        fight: {
          title: '길을 막은 사내',
          text: ['"눈 깔아." 사내의 이마에 핏줄이 섰다. 몽둥이가 올라간다.'],
          choices: [
            {
              t: '맞선다',
              battle: { enemy: 'thug', win: 'won', fled: '@back', talked: 'foot', gone: 'won' }
            }
          ]
        },
        paid: {
          title: '통행세',
          text: ['사내는 동전을 깨물어 보더니 길을 비켰다. "좋은 하루 되쇼." 뜻밖에 공손한 인사였다.'],
          choices: [{ t: '지나간다', go: '@back' }]
        },
        stare: {
          title: '눈싸움',
          text: ['사내의 웃음이 천천히 가셨다. 시선을 피할 곳을 찾던 그는 결국 {떨림:제 발끝}을 내려다보았다. "……어디서 온 사람이오." 대답하지 않자 몽둥이를 내리고, 묻지도 않은 말을 했다. "오늘 밤엔 어디든 나가 있는 게 좋을 거요."'],
          choices: [
            { t: '고개를 끄덕이고 지나간다', do: { know: 'raid' }, go: '@back' }
          ]
        },
        foot: {
          title: '곪은 발',
          text: ['사내의 얼굴이 확 붉어졌다. 신발을 벗기자 발바닥에 녹슨 못이 박혀 있었다. 제 몽둥이에서 빠진 못이었다.', '"웃지 마." 사내가 으르렁거렸다. {떨림:"……아프단 말이야."}'],
          choices: [
            { t: '지혈초로 치료해 준다', do: { item: { herb: -1 }, time: 30 }, go: 'healed' },
            {
              t: '못만 뽑아 주고 간다',
              chance: { p: 0.7, win: 'pulled', lose: 'kicked' }
            },
            { t: '모른 척 지나간다', go: '@back' }
          ]
        },
        healed: {
          title: '곪은 발',
          text: ['사내는 치료받는 내내 하늘만 보았다. 붕대를 다 감자 콧물을 훌쩍이며 몽둥이를 통째로 내밀었다. "이거 가져. 난 이제 빵이나 구울래. 원래 빵장이였어."'],
          choices: [
            { t: '몽둥이를 받는다', do: { weapon: 'nailclub' }, go: '@back' }
          ]
        },
        pulled: {
          title: '곪은 발',
          text: ['쑥. 사내가 여자아이처럼 비명을 질렀다. 둘 다 잠시 그 소리를 못 들은 척했다. "통행세는…… 됐어."'],
          choices: [{ t: '웃음을 참으며 지나간다', go: '@back' }]
        },
        kicked: {
          title: '곪은 발',
          on: { hp: -1 },
          text: ['못이 빠지는 순간, 사내의 반대쪽 발이 {쿵:반사적으로} 날아와 턱을 걷어찼다. "미안! 진짜 미안!" 별이 보였다.'],
          choices: [{ t: '턱을 문지르며 지나간다', go: '@back' }]
        },
        won: {
          title: '조용해진 길',
          text: ['사내는 벽에 기대 앉아 헐떡였다. "알았어, 알았다고. 통행세 없어." 그러고는 벗겨진 신발을 슬그머니 끌어당겼다.'],
          choices: [{ t: '지나간다', go: '@back' }]
        }
      }
    },
    bard: {
      name: '음유시인',
      types: ['town', 'inn', 'road', 'person'],
      weight: 3,
      start: 'song',
      scenes: {
        song: {
          title: '줄이 세 개뿐인 류트',
          text: [{ art: 'enc_bard' }, '{물결:딩, 디링.} 줄이 세 개밖에 안 남은 류트를 안고 한 사람이 앉아 있다. 노래는 형편없었다. 그런데 이상하게 발이 떨어지지 않았다.', '"한 곡 하시겠소? 전쟁 노래, 사랑 노래, 아니면 {속삭임:아무도 안 믿는 노래}."'],
          choices: [
            { t: '전쟁 노래를 청한다', do: { time: 30 }, go: 'war' },
            { t: '사랑 노래를 청한다', do: { time: 30, en: 1 }, go: 'love' },
            { t: '아무도 안 믿는 노래를 청한다', do: { time: 30 }, go: 'strange' },
            { t: '내 이야기를 들려준다', do: { time: 30 }, go: 'mine' },
            { t: '한 곡 더 재미있게 지어내 들려준다', need: { trait: { lie: 1 } }, do: { time: 30, trait: { fame: 1 } }, go: 'tall' },
            { t: '그냥 지나간다', go: '@back' }
          ]
        },
        war: {
          title: '전쟁 노래',
          text: ['같은 하늘 아래 두 깃발이 있었고, 양쪽 다 상대가 먼저 불을 질렀다고 믿었다는 노래였다. 마지막 소절은 이랬다. 외눈의 대장은 오른쪽에서 온 아들의 칼을 보지 못했다네.', '시인은 류트를 내려놓았다. "이건 지어낸 게 아니오."'],
          choices: [
            { t: '말없이 듣고 일어선다', do: { know: 'boss' }, go: '@back' }
          ]
        },
        love: {
          title: '사랑 노래',
          text: ['음정은 엉망인데 가사는 다정했다. 누군가를 기다리며 머리 모양을 바꾸지 않는 사람의 노래. 다 듣고 나니 {빛:어깨가 조금 가벼웠다}.'],
          choices: [{ t: '박수를 치고 일어선다', go: '@back' }]
        },
        strange: {
          title: '아무도 안 믿는 노래',
          text: ['산 위 검은 성의 성주는 세상에서 제일 강한데, 빵에 잼 바르는 법을 모른다네. 꼬마 하나가 왕창 발라 주면 말없이 다 먹는다네.', '시인이 어깨를 으쓱했다. "작은 모자를 쓴 손님한테 들었소. 술도 안 마시고 하는 소리였지."'],
          choices: [
            { t: '어쩐지 웃음이 난다', do: { trust: { destaf: 1 } }, go: '@back' }
          ]
        },
        mine: {
          title: '나의 노래',
          text: ['도랑에서 깨어난 이야기를 했다. 시인은 눈을 감고 듣더니 즉석에서 한 소절을 붙였다. 이름도 짐도 없는 자가 이름 없는 마을에 왔네. 둘은 썩 잘 어울렸네.', '"값은 됐소. 내가 샀으니까." 시인이 동전 하나를 내 앞에 놓았다.'],
          choices: [
            { t: '동전을 집는다', do: { money: 1 }, go: '@back' }
          ]
        },
        tall: {
          title: '지어낸 노래',
          text: ['나는 용을 맨손으로 잡고, 공주 셋을 구했으며, 그중 둘에게 차였다. 시인은 배를 잡고 웃으며 전부 받아 적었다. "{물결:이건 팔리겠어.}" 며칠 뒤면 온 마을이 이 노래를 부를 것이다.'],
          choices: [{ t: '시치미를 떼고 일어선다', go: '@back' }]
        }
      },
      luck: 'good'
    },
    oldWoman: {
      name: '사람을 잘못 본 노파',
      types: ['town', 'person'],
      weight: 2,
      start: 'son',
      scenes: {
        son: {
          title: '눈이 흐린 노파',
          text: [{ art: 'enc_oldWoman' }, '"왔구나." 문간에 앉은 노파가 두 팔을 벌렸다. 눈동자가 {흐려짐:우유처럼 뿌옇다}. "전쟁이 끝났다더니 정말 왔어. 어서 들어와, 국 식는다."', '등 뒤에서 이웃 여자가 다급히 고개를 저었다. 그 아들은 오지 않는다.'],
          choices: [
            { t: '"다녀왔습니다." 하고 안긴다', do: { time: 60 }, go: 'home' },
            { t: '사람을 잘못 보았다고 말한다', go: 'truth' },
            { t: '부엌에 들어가 국을 다시 끓여 드린다', need: { trait: { cook: 1 } }, do: { time: 60 }, go: 'soup' },
            { t: '조용히 지나간다', go: '@back' }
          ]
        },
        home: {
          title: '낯선 집',
          text: [
            '국은 싱거웠고, 이부자리는 깨끗했다. 노파는 내 손등을 쓰다듬으며 옛날이야기를 했다. 나는 모르는 사람의 어린 시절을 하나하나 들었다.',
            '나설 때 노파가 귓가에 속삭였다. {속삭임:"고맙네, 젊은이. 우리 애는 왼손잡이였어."} 처음부터 알고 있었던 것이다. 손에는 따뜻한 빵이 쥐여 있었다.'
          ],
          choices: [
            { t: '고개 숙여 인사한다', do: { hp: 1, item: { bread: 1 } }, go: '@back' }
          ]
        },
        truth: {
          title: '눈이 흐린 노파',
          text: ['"그런가." 노파는 팔을 천천히 내렸다. 화내지도 울지도 않았다. "그럼 지나가는 길에, 혹시 왼손으로 밥 먹는 애를 보거든 국 있다고 전해 주게."'],
          choices: [{ t: '그러겠다고 한다', go: '@back' }]
        },
        soup: {
          title: '낯선 부엌',
          text: ['시든 무, 말라붙은 된장, 닭 뼈 한 줌. 그것만으로 충분했다. 한 숟갈을 뜬 노파의 손이 멎었다.', '"……이거, 우리 애가 좋아하던 맛이야." 노파는 {흐려짐:울면서} 두 그릇을 비웠다. 나설 때 이웃 여자가 말없이 동전을 쥐여 주었다.'],
          choices: [
            { t: '고개 숙여 인사한다', do: { hp: 1, money: 1 }, go: '@back' }
          ]
        }
      }
    },
    blackCat: {
      name: '거래하는 고양이',
      types: ['town', 'alley', 'inn', 'beast', 'wonder'],
      weight: 2,
      start: 'cat',
      scenes: {
        cat: {
          title: '담 위의 고양이',
          text: [{ art: 'enc_blackCat' }, '담 위의 검은 고양이가 무언가를 물고 있다가, 내 앞에 툭 떨어뜨렸다. 낡은 열쇠고리에 달린 유리구슬이었다. 그러고는 앞발로 구슬을 꾹 누른 채 나를 빤히 본다. {천천히:거래를 하자는 눈빛이었다.}'],
          choices: [
            // [수정 2026-11-26] 빵만이 아니라 식량(tag food)이면 무엇이든 — 작가 요청
            { t: '먹을 것을 떼어 준다', do: { food: -1 }, go: 'deal' },
            { t: '단추를 내민다', need: { item: { button: 1 } }, do: { item: { button: -1 } }, go: 'button' },
            {
              t: '턱을 긁어 준다',
              chance: { p: 0.5, win: 'purr', lose: 'scratch', trait: 'social' }
            },
            { t: '어둠 속에서 고양이의 길을 따라간다', need: { trait: { night: 1 } }, do: { time: 30, item: { marble: 1 } }, go: 'deal' },
            { t: '모른 척한다', go: '@back' }
          ]
        },
        deal: {
          title: '공정한 거래',
          text: ['고양이는 냄새를 맡고, 한 입 먹고, 발을 뗐다. 거래 성립. 구슬 속에서 작은 불꽃 같은 것이 일렁인다.'],
          choices: [
            { t: '구슬을 챙긴다', do: { item: { marble: 1 } }, go: '@back' }
          ]
        },
        button: {
          title: '후한 거래',
          text: ['고양이의 눈이 동그래졌다. 단추를 앞발로 굴려 보더니, 담 너머로 사라졌다가 다시 왔다. 이번에는 구슬 옆에 동전까지 놓여 있었다. 상도의를 아는 고양이였다.'],
          choices: [
            { t: '정중히 받는다', do: { item: { marble: 1 }, money: 1 }, go: '@back' }
          ]
        },
        purr: {
          title: '그르렁',
          text: ['고양이가 그르렁거리며 손에 머리를 비볐다. 한참을 그러다 보니 {빛:마음속 가시가 하나 빠진 듯했다}. 구슬은 도로 물고 갔다. 거래는 거래니까.'],
          choices: [
            { t: '손을 흔든다', do: { en: 1 }, go: '@back' }
          ]
        },
        scratch: {
          title: '아야',
          text: ['고양이는 만지는 것을 허락하지 않았다. 손등에 줄이 세 개 생겼고, 자존심에는 더 많이 생겼다. 다행히 깊지는 않았다.'],
          choices: [{ t: '손등을 핥으며 물러난다', go: '@back' }]
        }
      }
    },
    peddler: {
      name: '짐이 너무 많은 잡상인',
      types: ['town', 'road', 'field', 'person'],
      weight: 2,
      start: 'cart',
      scenes: {
        cart: {
          title: '기우뚱한 수레',
          text: [{ art: 'enc_peddler' }, '제 키보다 높이 쌓은 수레가 진창에 빠져 있었다. 잡상인이 바퀴를 밀며 욕을 하다가, 나를 보자 금세 장사꾼의 얼굴이 되었다. "때마침 손님이! 구경하고, 겸사겸사 밀어 주시고!"',
            { if: { with: '*' }, t: '"둘이시네! 그럼 밀기는 두 배로 수월하겠구먼." 잡상인이 {동행}에게도 손을 흔들었다.' }],
          choices: [
            { t: '물건을 구경한다', shop: 'cartShop' },
            {
              t: '수레를 밀어 준다',
              show: { not: 'pushedCart' },
              do: { en: -1, flag: 'pushedCart', shop: { cartShop: { money: 1 } } },
              go: 'push'
            },
            { t: '갈 길을 간다', go: '@back' }
          ]
        },
        push: {
          title: '기우뚱한 수레',
          text: ['하나, 둘, 셋! 수레가 {쿵:덜컹} 빠져나오며 짐 꼭대기의 단지 하나가 내 품으로 굴러떨어졌다. 상인이 셈을 하다가 손을 내저었다. "그건 품삯으로 치지."'],
          choices: [
            { t: '단지를 안고 다시 구경한다', do: { loot: [{ w: 3, item: { firepot: 1 } }, { w: 2, item: { sand: 1 } }, { w: 1, item: { tonic: 1 } }] }, go: 'cart' } // [수정 2026-11-28] 굴러떨어진 것은 그때그때 다르다
          ]
        }
      }
    },
    trappedWolf: {
      name: '덫에 걸린 늑대',
      // [수정 2026-11-25] trappedWolf: types 에 'prologue' 추가 — 시작의 여정에서도 나오게(여정 인카운트가 '1장 도입 전용'처럼 느껴지지 않도록 섞는다, 작가 요청). 마을·여관과 무관하고 밤길에 어울리는 것만 골랐다
      types: ['forest', 'field', 'mountain', 'beast', 'prologue'],
      weight: 3,
      start: 'trap',
      scenes: {
        trap: {
          title: '쇠 우는 소리',
          text: [{ art: 'enc_trappedWolf' }, '쩔그렁, 쩔그렁. 덤불을 헤치자 회색 늑대가 쇠덫에 앞발을 물린 채 누워 있었다. 털이 피에 엉겼다. 나를 보고 이를 드러냈지만, {떨림:귀는 뒤로 누워 있었다}. 무서운 것이다. 서로.'],
          choices: [
            {
              t: '엎드려 천천히 다가간다',
              do: { time: 30 },
              chance: { p: 0.75, win: 'near', lose: 'bite', trait: 'social' }
            },
            // [수정 2026-11-26] 빵만이 아니라 식량(tag food)이면 무엇이든 — 작가 요청
            { t: '먹을 것을 먼저 밀어 준다', do: { food: -1, time: 30 }, go: 'near' },
            { t: '고통을 끝내 준다', need: { weapon: true }, go: 'kill' },
            { t: '덫의 걸쇠만 손끝으로 풀어낸다', need: { trait: { craft: 1 } }, do: { time: 30 }, go: 'near' },
            { t: '돌아간다', go: '@back' }
          ]
        },
        near: {
          title: '덫',
          text: ['늑대의 숨이 손등에 닿았다. 뜨거웠다. 덫의 아가리를 양손으로 벌리는 동안 늑대는 {맥박:한 번도 움직이지 않았다}.', '철컥. 풀려난 늑대는 절뚝이며 세 걸음 물러나더니, 나를 오래 보았다. 그러고는 숲으로 사라졌다.'],
          choices: [
            { t: '뒷모습을 지켜본다', do: { flag: 'wolfFriend' }, go: '@back' }
          ]
        },
        bite: {
          title: '덫',
          on: { hp: -1 },
          hpDeath: 'dog',
          text: ['너무 빨랐다. 늑대의 이빨이 {붉게:팔뚝에 박혔다}. 비명을 삼키고 움직이지 않았다. 하나, 둘, 셋……. 턱에서 힘이 빠졌다. 늑대가 제가 낸 상처를 핥기 시작했다.', '그대로 다른 손을 뻗어 덫을 열었다.'],
          choices: [
            { t: '팔을 싸매며 보내 준다', do: { flag: 'wolfFriend' }, go: '@back' }
          ]
        },
        kill: {
          title: '덫',
          text: ['늑대는 눈을 감지 않았다. 끝까지 나를 보고 있었다. 송곳니를 거두면서도 {흐려짐:그 눈을 다시 볼 수가 없었다}.'],
          choices: [
            {
              t: '자리를 뜬다',
              do: { item: { fang: 2 }, flag: 'wolfSlain' },
              go: '@back'
            }
          ]
        }
      }
    },
    wolfReturn: {
      name: '늑대의 보답',
      types: ['forest', 'field', 'mountain', 'road', 'beast'],
      weight: 5,
      if: { flag: 'wolfFriend' },
      start: 'gift',
      scenes: {
        gift: {
          title: '회색 그림자',
          text: [{ art: 'enc_wolfReturn' }, '길 앞에 회색 늑대가 서 있었다. 앞발에 흉터가 선명하다. 늑대는 물고 있던 것을 내려놓았다. 가죽 주머니였다. 누군가 숲에서 잃어버린 것이리라.', '늑대가 {물결:길게 울었다}. 숲 저편에서 여러 울음이 대답했다.'],
          choices: [
            { t: '주머니를 연다', do: { loot: [{ w: 3, money: 1, item: { tonic: 1 } }, { w: 2, money: 2 }, { w: 1, item: { herb: 1, bread: 1 } }] }, go: '@back' } // [수정 2026-11-28] 무작위 보상
          ]
        }
      },
      luck: 'good'
    },
    boar: {
      name: '멧돼지',
      types: ['forest', 'field', 'beast'],
      weight: 2,
      start: 'grunt',
      scenes: {
        grunt: {
          title: '흙 파는 소리',
          text: [{ art: 'enc_boar' }, '꾸륵. 바위인 줄 알았던 것이 고개를 들었다. 엄니에 흙을 묻힌 멧돼지였다. 앞발로 땅을 한 번, 두 번 긁는다. 그 뒤에서 줄무늬 새끼 셋이 {빠르게:쪼르르} 나왔다.'],
          choices: [
            {
              t: '등을 보이지 않고 천천히 옆으로 비킨다',
              chance: { p: 0.7, win: 'calm', lose: 'charge', trait: 'sense' }
            },
            { t: '나무 위로 기어오른다', do: { en: -1, time: 60 }, go: 'tree' },
            { t: '엄니를 붙잡고 옆으로 메친다', need: { trait: { strength: 1 } }, go: 'thrown' },
            {
              t: '맞선다',
              battle: { enemy: 'boar', win: 'won', fled: '@back', talked: 'calm', gone: 'calm' }
            }
          ]
        },
        calm: {
          title: '지나가는 가족',
          text: ['멧돼지는 코를 한 번 킁 울리고 지나갔다. 새끼 하나가 내 신발 냄새를 맡고 재채기를 했다. 녀석들이 파헤친 자리에 투명한 풀이 드러나 있었다.'],
          choices: [
            { t: '풀을 뜯는다', do: { item: { crystal: 1 } }, go: '@back' }
          ]
        },
        charge: {
          title: '흙 파는 소리',
          on: { hp: -1 },
          text: ['나뭇가지가 {쿵:딱!} 밟혔다. 멧돼지가 바위처럼 굴러왔다. 허벅지를 들이받혀 덤불에 처박혔다. 다행히 녀석은 새끼들을 몰고 그대로 달려가 버렸다.'],
          choices: [{ t: '절뚝이며 일어난다', go: '@back' }]
        },
        tree: {
          title: '나무 위',
          text: ['한 시간을 나뭇가지에 매달려 있었다. 덕분에 숲을 내려다보았다. 산길 쪽으로, 줄지어 걷는 사내들이 보였다. 저마다 {붉게:횃불}을 메고 있다. 대낮부터.'],
          choices: [
            { t: '내려온다', do: { know: 'raid' }, go: '@back' }
          ]
        },
        won: {
          title: '조용해진 숲',
          text: ['멧돼지가 쓰러졌다. 새끼들은 덤불로 흩어졌다. 고기는 넉넉했지만 입맛이 없었다.'],
          choices: [
            { t: '고기를 조금 구워 먹고 떠난다', do: { time: 30, hp: 2 }, go: '@back' }
          ]
        },
        thrown: {
          title: '힘겨루기',
          text: ['발뒤꿈치가 땅에 두 줄을 그었다. {쿵:으랏차.} 멧돼지가 옆으로 벌러덩 넘어졌다. 어미도 나도 놀랐다. 새끼들은 감탄한 듯 꿀꿀거렸다.', '멧돼지는 일어나 먼지를 털고, 점잖게 길을 비켜 주었다.'],
          choices: [
            { t: '드러난 풀을 뜯어 지나간다', do: { item: { crystal: 1 } }, go: '@back' }
          ]
        }
      }
    },
    slime: {
      name: '말을 흉내 내는 슬라임',
      types: ['forest', 'cave', 'water', 'monster', 'wonder'],
      weight: 2,
      start: 'blob',
      scenes: {
        blob: {
          title: '투명한 웅덩이',
          text: [{ art: 'enc_slime' }, '웅덩이가 나를 따라 움직였다. 멈추면 멈추고, 걸으면 걸었다. "누구냐?" 하고 묻자 웅덩이가 볼록 솟더니 대답했다.', '{물결:"누구냐?"} 내 목소리였다.'],
          choices: [
            { t: '"안녕?" 하고 말해 본다', go: 'hello' },
            // [수정 2026-11-26] 빵만이 아니라 식량(tag food)이면 무엇이든 — 작가 요청
            { t: '먹을 것을 조금 떨어뜨려 준다', do: { food: -1 }, go: 'feed' },
            { t: '아무 말 없이 물러난다', go: '@back' }
          ]
        },
        hello: {
          title: '투명한 웅덩이',
          text: [
            '{물결:"안녕?"} 슬라임이 즐거운 듯 출렁였다. 그러더니 내 목소리가 아닌 다른 목소리를 흘려보내기 시작했다. 여기를 지나간 사람들의 말이었다.',
            '"……책은 앞 장을 찢어 버리면 아무도 못 쓰지. {속삭임:수정초 세 줌, 흑염석 반 숟갈.} 나만 알면 돼." 차갑고 잘난 척하는 여자의 목소리였다.'
          ],
          choices: [
            { t: '비율을 외워 둔다', do: { know: 'ratio' }, go: '@back' },
            { t: '흘러나온 목소리를 모두 외운다', need: { trait: { memory: 1 } }, do: { know: ['ratio', 'disguise'] }, go: '@back' }
          ]
        },
        feed: {
          title: '투명한 웅덩이',
          // [수정 2026-11-26] 결과 글: 빵 → 먹을 것(무엇을 건넸든 맞게)
          text: ['먹을 것이 슬라임 속에서 천천히 녹았다. 슬라임은 부르르 떨더니 몸의 한 조각을 똑 떼어 내 앞에 내려놓았다. 식사값인 모양이었다. {서리:얼음사탕처럼 맑다}.'],
          choices: [
            { t: '조각을 챙긴다', do: { item: { jelly: 1 } }, go: '@back' },
            { t: '조각에게도 인사한다', do: { item: { jelly: 1 } }, go: 'hello' }
          ]
        }
      }
    },
    chest: {
      name: '길가의 보물 상자',
      types: ['forest', 'field', 'cave', 'mountain', 'treasure', 'monster'],
      weight: 3,
      start: 'box',
      scenes: {
        box: {
          title: '너무 반듯한 상자',
          text: [{ art: 'enc_chest' }, '이끼 낀 바위 사이에 상자가 놓여 있다. 경첩은 반짝이고, 먼지 하나 없다. 누가 봐도 열어 달라는 모양새였다. 그런데 방금, {떨림:숨을 쉰 것 같았다}.'],
          choices: [
            {
              t: '냉큼 연다',
              chance: { p: 0.5, win: 'gold', lose: 'bite', trait: 'sense' }
            },
            { t: '똑똑, 두드려 본다', go: 'knock' },
            { t: '의심하며 지나친다', go: '@back' }
          ]
        },
        gold: {
          title: '상자 속',
          text: ['끼이익. 안에는 동전 두 닢과, 삐뚤빼뚤한 글씨의 쪽지가 들어 있었다. "비상금. 엄마한테 이르지 말 것." {빛:보물은 보물이었다.}'],
          choices: [
            { t: '챙긴다', do: { money: 2 }, go: '@back' }
          ]
        },
        bite: {
          title: '이빨',
          text: ['뚜껑 안쪽에 {번쩍:이빨이 줄지어 있었다}. 긴 혀가 채찍처럼 날아온다. 상자가 아니었다.'],
          choices: [
            {
              t: '맞선다',
              battle: { enemy: 'mimic', win: 'won', fled: '@back', talked: 'friend', gone: '@back' }
            }
          ]
        },
        knock: {
          title: '똑똑',
          text: ['"……." 상자가 {속삭임:"아무도 없어요."} 하고 말했다. 잠시 침묵. 상자도 자기가 실수한 걸 안 눈치였다.'],
          choices: [
            { t: '"배고프니?" 하고 묻는다', go: 'hungry' },
            { t: '"그럼 이만." 하고 간다', go: 'bye' },
            {
              t: '먼저 친다',
              battle: { enemy: 'mimic', win: 'won', fled: '@back', talked: 'friend', gone: '@back' }
            }
          ]
        },
        hungry: {
          title: '상자의 고백',
          text: ['"사흘 굶었어요." 뚜껑이 조금 열리고 동그란 눈 두 개가 나왔다. "무서운 척해야 먹고 사는데, 다들 안 와요. 너무 반듯하게 생겼대요."'],
          choices: [
            // [수정 2026-11-26] 빵만이 아니라 식량(tag food)이면 무엇이든 — 작가 요청
            { t: '먹을 것을 넣어 준다', do: { food: -1 }, go: 'friend' },
            { t: '먼지를 좀 묻히라고 조언한다', go: 'advice' }
          ]
        },
        advice: {
          title: '상자의 고백',
          text: ['우리는 함께 상자에 진흙을 발랐다. 경첩도 일부러 삐걱거리게 했다. 상자는 몹시 만족한 얼굴로(얼굴이 있다면) 예전에 삼킨 동전 하나를 뱉어 주었다.'],
          choices: [
            { t: '손을 씻고 떠난다', do: { money: 1, time: 30 }, go: '@back' }
          ]
        },
        friend: {
          title: '상자의 보답',
          // [수정 2026-11-26] 결과 글: 빵 → 먹을 것(무엇을 건넸든 맞게)
          text: ['상자는 그것을 통째로 삼키고 딸꾹질을 했다. "잠깐만요, 이거 드릴게요." 우웩. 안에서 나온 것은 침 범벅이 된 강장제 한 병과 돈이었다. {천천히:닦으면 쓸 만했다.}'],
          choices: [
            { t: '풀에 닦아서 챙긴다', do: { loot: [{ w: 3, money: 1, item: { tonic: 1 } }, { w: 2, item: { herb: 2 } }, { w: 1, money: 2 }] }, go: '@back' } // [수정 2026-11-28] 무작위 보상
          ]
        },
        won: {
          title: '부서진 상자',
          text: ['상자가 와르르 무너졌다. 안에는 지금껏 삼킨 것들이 고스란히 들어 있었다. 마지막에 작은 목소리가 {흐려짐:"배고팠을 뿐인데……."} 하고 중얼거린 것 같았다.'],
          choices: [{ t: '쓸 만한 것을 줍는다', go: '@back' }]
        },
        bye: {
          title: '똑똑',
          text: ['몇 걸음 걷는데 뒤에서 작은 목소리가 들렸다. "……안녕히 가세요." 예의 바른 상자였다.'],
          choices: [{ t: '손을 흔든다', go: '@back' }]
        }
      }
    },
    soldier: {
      name: '길가의 패잔병',
      // [수정 2026-11-26] soldier: types 에 'prologue' 추가 — 성 대사를 뺐으니 시작의 여정에도 섞는다(밤길에 어울리고 마을·여관과 무관)
      types: ['field', 'road', 'forest', 'person', 'prologue'],
      weight: 2,
      start: 'lying',
      scenes: {
        lying: {
          title: '뿔 달린 병사',
          text: [{ art: 'enc_soldier' }, '나무 밑동에 병사가 기대앉아 있었다. 낯선 문장이 새겨진 갑옷, 이마에는 부러진 뿔. 전쟁이 끝난 줄도 모르는 듯 검을 쥐려 했지만 손가락이 말을 듣지 않았다.', '"인간인가." 병사가 {붉게:쿨럭} 웃었다. "마침 잘됐군. 물 있나."'],
          choices: [
            { t: '지혈초를 붙여 준다', twist: { quiet: '옷자락을 들추자 피는 이미 멎어 있었다. 병사가 내 손을 밀었다. "아껴 둬." 지혈초를 도로 갈무리했다.' }, do: { item: { herb: -1 }, time: 30 }, go: 'saved' },
            { t: '옆에 앉아 이야기를 들어 준다', do: { time: 60 }, go: 'listen' },
            { t: '곁에 남은 병사처럼 명령을 내린다. "쉬어."', need: { trait: { lead: 1 } }, go: 'order' },
            { t: '검을 빼앗는다', go: 'rob' },
            { t: '못 본 척한다', go: '@back' }
          ]
        },
        saved: {
          title: '뿔 달린 병사',
          // [수정 2026-11-26] soldier/saved: "산 위의 성에 가거든 보여라" 삭제 — 성으로 가는 실마리를 두지 않는다(작가 답: 성에 닿는 일은 아껴 둔다)
          text: ['"왜." 병사는 정말로 모르겠다는 얼굴이었다. "난 네 마을을 태웠을지도 모르는데." 나도 대답을 몰랐다.', '병사는 일어서며 부러진 뿔 조각을 떼어 내 손에 쥐여 주었다. "갚을 게 이것뿐이다. {빛:우리 쪽에선 이게 목숨값이었지.}"'],
          choices: [
            { t: '뿔 조각을 받는다', do: { item: { horn: 1 } }, go: '@back' }
          ]
        },
        listen: {
          title: '마지막 이야기',
          text: [
            // [수정 2026-11-26] soldier/listen: '성주가 앞을 막아섰다' 회상을 지우고, 성·성주와 무관한 전쟁의 기억으로 — 작가 요청(성에 닿는 실마리를 두지 않는다)
            '병사는 전장 한복판에 서 있던 작은 아이 이야기를 했다. 무기도 없이, 길을 잃은 것처럼. 양쪽 다 활을 내렸다고 했다. 아무도 먼저 쏘지 않았고, 아이가 들판을 다 건너갈 때까지 {천천히:전쟁이 숨을 참았다}고.',
            '"그날 하루만은 다들 이기는 법을 잊었지." 병사는 웃는 얼굴로 {흐려짐:천천히 눈을 감았다}.'
          ],
          choices: [
            { t: '검을 무릎에 올려 주고 일어선다', do: { trust: { destaf: 1 } }, go: '@back' }
          ]
        },
        rob: {
          title: '뿔 달린 병사',
          text: ['손가락을 하나씩 펴고 검을 빼냈다. 병사는 저항하지 않았다. 다만 물었다. "그걸로, 뭘 지킬 거지?" 대답할 말이 없어 걸음을 재촉했다.'],
          choices: [
            { t: '검을 들고 떠난다', do: { weapon: 'hornblade' }, go: '@back' }
          ]
        },
        order: {
          title: '뿔 달린 병사',
          text: ['병사의 등이 반사적으로 곧게 펴졌다. 그리고, {천천히:아주 오랜만에} 어깨가 내려갔다. "……쉬어도 됩니까." "쉬어. 전쟁은 끝났다."', '병사는 아이처럼 울었다. 한참 뒤, 부러진 뿔 조각을 두 손으로 바쳤다.'],
          choices: [
            {
              t: '받아 든다',
              do: { item: { horn: 1 }, trust: { destaf: 1 } },
              go: '@back'
            }
          ]
        }
      }
    },
    crow: {
      name: '셈이 빠른 까마귀',
      types: ['field', 'road', 'forest', 'mountain', 'beast', 'wonder'],
      weight: 2,
      start: 'perch',
      scenes: {
        perch: {
          title: '까마귀 한 마리',
          text: [{ art: 'enc_crow' }, '까마귀가 어깨에 내려앉았다. 무게가 제법이다. 녀석은 내 귀에 대고 분명하게 말했다. "하나 주면 둘." 그러고는 시치미를 떼며 깃털을 다듬었다.'],
          choices: [
            { t: '동전을 하나 준다', do: { money: -1 }, chance: { p: 0.6, win: 'two', lose: 'gone' } },
            { t: '송곳니를 하나 준다', do: { item: { fang: -1 } }, go: 'shiny' },
            { t: '"먼저 둘을 줘." 하고 말한다', go: 'haggle' },
            { t: '이자와 원금에 대해 논리적으로 따진다', need: { trait: { eloquence: 1 } }, go: 'argue' },
            { t: '쫓아 버린다', go: '@back' }
          ]
        },
        two: {
          title: '정직한 까마귀',
          text: ['까마귀는 동전을 물고 날아가더니, 정말로 두 닢을 물고 돌아왔다. 어디서 가져왔는지는 {속삭임:묻지 않기로 했다}.'],
          choices: [
            { t: '손을 내민다', do: { money: 2 }, go: '@back' }
          ]
        },
        gone: {
          title: '까마귀',
          text: ['까마귀는 동전을 물고 날아갔다. 한참을 기다렸다. 해가 조금 움직였다. 멀리서 "깍깍깍" 하는 소리가, 어쩐지 웃음소리처럼 들렸다.'],
          choices: [
            { t: '하늘을 노려본다', do: { time: 30 }, go: '@back' }
          ]
        },
        shiny: {
          title: '마음에 든 까마귀',
          text: ['까마귀는 송곳니를 햇빛에 비춰 보고 만족스럽게 울었다. 그러고는 내 머리 위를 한 바퀴 돌아, 반짝이는 유리구슬을 떨어뜨렸다.'],
          choices: [
            { t: '받는다', do: { item: { marble: 1 } }, go: '@back' }
          ]
        },
        haggle: {
          title: '협상',
          text: ['까마귀가 고개를 갸웃했다. 생전 처음 듣는 제안인 모양이었다. 한참 고민하던 녀석은 깃털 사이에서 동전 하나를 꺼내 놓았다. "하나. 외상." 그러고는 날아갔다. {천천히:어쩌다 빚쟁이가 되었다.}'],
          choices: [
            { t: '얼떨결에 받는다', do: { money: 1, flag: 'crowDebt' }, go: '@back' }
          ]
        },
        argue: {
          title: '토론',
          text: ['반 시간에 걸친 토론이었다. 까마귀는 세 번 말문이 막혔고, 네 번째에 {빠르게:깍 하고} 항복했다. 놓고 간 동전 두 닢에는 부리 자국이 분하게 찍혀 있었다.'],
          choices: [
            { t: '승리를 챙긴다', do: { money: 2, time: 30 }, go: '@back' }
          ]
        }
      }
    },
    crowDebt: {
      name: '까마귀의 빚 독촉',
      types: ['town', 'field', 'road', 'forest', 'beast', 'wonder'],
      weight: 5,
      if: { flag: 'crowDebt' },
      start: 'pay',
      scenes: {
        pay: {
          title: '"외상."',
          text: [{ art: 'enc_crowDebt' }, '하늘이 잠깐 어두워졌다. 까마귀였다. 한 마리가 아니라 {쿵:서른 마리쯤}. 그중 가장 작은 녀석이 앞으로 나와 말했다. "외상. 이자. 둘."'],
          choices: [
            { t: '두 닢을 갚는다', do: { money: -2 }, go: 'paid' },
            // [수정 2026-11-26] 빵만이 아니라 식량(tag food)이면 무엇이든 — 작가 요청
            { t: '먹을 것으로 갚는다', do: { food: -1 }, go: 'paid' },
            { t: '달아난다', go: 'peck' }
          ]
        },
        paid: {
          title: '청산',
          text: ['까마귀들이 일제히 "깍!" 하고 울었다. 영수증인 듯했다. 작은 녀석은 {빛:윤기 나는 깃털 하나}를 내 주머니에 꽂아 주고 무리와 함께 떠났다.'],
          choices: [
            { t: '깃털을 만져 본다', do: { slots: { crowFeather: 1 } }, go: '@back' }
          ]
        },
        peck: {
          title: '쪼임',
          on: { hp: -1 },
          text: ['서른 마리를 당해 낼 수는 없었다. 머리, 귀, 엉덩이. {빠르게:특히 엉덩이.} 녀석들은 빚을 받아 낸 셈 치고 흩어졌다.'],
          choices: [{ t: '헝클어진 머리로 걷는다', go: '@back' }]
        }
      },
      luck: 'bad'
    },
    mushroom: {
      name: '버섯 고리',
      types: ['forest', 'cave', 'wonder'],
      weight: 2,
      start: 'ring',
      scenes: {
        ring: {
          title: '둥글게 난 버섯',
          text: [{ art: 'enc_mushroom' }, '버섯이 완벽한 원을 그리며 돋아 있었다. 안쪽에만 햇빛이 고였다. 어디선가 {물결:작은 방울 소리}가 들린다. 고리 안에 발을 들이면 안 된다고, 어릴 적 누군가 말했던 것 같다.'],
          choices: [
            { t: '방울 소리에 홀리지 않고 매듭을 살핀다', need: { trait: { focus: 1 } }, go: 'offer' },
            { t: '고리 안으로 들어간다', do: { time: 180 }, go: 'dance' },
            { t: '고리 밖에 과자를 놓아둔다', need: { item: { candy: 1 } }, do: { item: { candy: -1 } }, go: 'offer' },
            { t: '거추장스러운 버섯을 걷어찬다', twist: { quiet: '발끝이 닿기도 전에 버섯들이 일제히 땅속으로 쏙 들어갔다. 한참을 기다려도 다시 나오지 않았다.', lucky: '버섯이 반 바퀴를 돌며 바로 섰다. 작은 목소리가 외쳤다. "한 번 더!" 신발 끈에 수정초 한 줄기가 매달렸다.', reward: { item: { crystal: 1 } } }, go: 'kick' },
            { t: '버섯을 밟지 않게 돌아간다', twist: { quiet: '고리를 다 돌고 나서야 방울 소리가 내 허리춤에서 나는 걸 알았다. 풀씨가 버클에 끼어 있었다.' }, go: 'kind' }
          ]
        },
        dance: {
          title: '고리 안',
          text: ['방울 소리가 커지고, 손바닥만 한 그림자들이 손을 잡고 돌았다. 나도 돌았다. 웃었던 것 같다. 잠깐이었다고 생각했다.', '정신을 차리니 해가 한참 기울어 있었다. {빛:몸은 깃털처럼 가벼웠다.} 신발은 닳아서 구멍이 났다.'],
          choices: [
            { t: '어지러운 머리를 흔든다', do: { hp: 1, en: 5 }, go: '@back' }
          ]
        },
        offer: {
          title: '답례',
          text: ['눈을 한 번 깜빡이자 과자가 사라졌다. 또 한 번 깜빡이자 그 자리에 수정초 세 줌이 풀끈으로 묶여 있었다. 매듭이 {속삭임:아주 작고 야무졌다}.'],
          choices: [
            { t: '고맙다고 말한다', do: { item: { crystal: 3 } }, go: '@back' }
          ],
          on: { trait: { blessed: 1 } }
        },
        kind: {
          title: '돌아가는 길',
          text: ['조심조심 발을 옮겼다. 방울 소리가 나를 배웅하듯 잠시 따라왔다. 나중에 보니 {빛:옷에 묻은 진흙이 말끔히 털려 있었다}.'],
          choices: [
            { t: '고개를 갸웃하며 걷는다', do: { en: 1 }, go: '@back' }
          ]
        },
        kick: {
          title: '부서진 고리',
          on: { trait: { cursed: 1 } },
          text: ['버섯 갓이 {쿵:퍽} 터졌다. 방울 소리가 뚝 그쳤다. 그 대신 아주 작은 목소리들이 사방에서 {속삭임:똑같은 말}을 되풀이하기 시작했다. 뜻은 몰랐지만, 좋은 말이 아니라는 것은 알았다.', '돌아서는데 신발 끈이 저절로 풀렸다.'],
          choices: [{ t: '서둘러 자리를 뜬다', go: '@back' }]
        }
      },
      luck: 'good'
    },
    scarecrow: {
      name: '말하는 허수아비',
      // [수정 2026-11-25] scarecrow: types 에 'prologue' 추가 — 시작의 여정에서도 나오게(여정 인카운트가 '1장 도입 전용'처럼 느껴지지 않도록 섞는다, 작가 요청). 마을·여관과 무관하고 밤길에 어울리는 것만 골랐다
      types: ['field', 'road', 'wonder', 'prologue'],
      weight: 2,
      start: 'stick',
      scenes: {
        stick: {
          title: '허수아비',
          text: [{ art: 'enc_scarecrow' }, '빈 들판에 허수아비가 서 있다. 지나치려는데 뒤에서 목소리가 들렸다. "저기요. 등 좀 긁어 주시면 안 될까요. {천천히:이십 년째예요.}"'],
          choices: [{ t: '등을 긁어 준다', twist: { quiet: '"거기서 조금만 왼쪽. 아니, 다시 오른쪽." 짚을 한 움큼씩 다 뒤진 뒤에야 녀석이 말했다. "옆 밭 친구가 가려운 모양이에요."' }, go: 'scratch' }, { t: '왜 말을 하느냐고 묻는다', go: 'why' }, { t: '잘못 들은 셈 친다', go: '@back' }]
        },
        scratch: {
          title: '허수아비',
          text: ['"거기, 거기요. 아아……." 허수아비가 부르르 떨자 짚 속에서 무언가 툭 떨어졌다. 이십 년 동안 등을 찌르던 것의 정체였다. 낡은 낫이었다.', '"이제 까마귀랑 다시 싸울 수 있겠어요."'],
          choices: [
            { t: '낫을 줍는다', do: { weapon: 'sickle' }, go: '@back' }
          ]
        },
        why: {
          title: '허수아비',
          text: ['"글쎄요. 전쟁 때 어느 마법사가 심심하다고 걸어 두고 갔어요. 어린 여자애였는데 책장을 찢어서 코를 풀더라고요. {서리:무서운 애였죠.}" 허수아비는 소매에서 바랜 종잇장을 꺼냈다. "이거 그때 거예요."'],
          choices: [
            { t: '종이를 받는다', do: { item: { page: 1 } }, go: '@back' }
          ]
        }
      }
    },
    hunter: {
      name: '현상금 사냥꾼',
      types: ['town', 'alley', 'road', 'person'],
      weight: 4,
      if: { trait: { wanted: 1 } },
      luck: 'bad',
      start: 'poster',
      scenes: {
        poster: {
          title: '벽보를 든 사람',
          text: [{ art: 'enc_hunter' }, '한 사람이 벽보와 내 얼굴을 번갈아 보았다. 벽보, 얼굴, 벽보. 그림 속의 나는 {천천히:눈이 세 배쯤 크고} 뿔이 나 있었다.', '"저기, 실례지만." 사냥꾼이 정중하게 물었다. "혹시 이 사람이오?"'],
          choices: [
            { t: '"전혀 안 닮았는데요."', go: 'notme' },
            { t: '거짓으로 다른 곳을 가리킨다', need: { trait: { lie: 1 } }, go: 'away' },
            { t: '동전을 쥐여 준다', do: { money: -1 }, go: 'notme' },
            {
              t: '달아난다',
              chance: { p: 0.5, trait: 'agility', win: 'gone', lose: 'net' }
            }
          ]
        },
        notme: {
          title: '벽보를 든 사람',
          text: ['사냥꾼은 다시 벽보를 보았다. "하긴. 화가가 술을 마셨다더니." 그는 한숨을 쉬고 벽보를 구겨 버렸다. 주워서 펴 보니, 현상금이 {쿵:동전 한 닢}이었다. 조금 서운했다.'],
          choices: [{ t: '가던 길을 간다', go: '@back' }]
        },
        away: {
          title: '벽보를 든 사람',
          text: ['"그자라면 어제 들판 쪽으로 갔소. 뿔이 정말 나 있더군." 사냥꾼은 감격하며 내 손을 잡고 흔들었다. 정보료까지 쥐여 주고 들판으로 달려갔다. {흐려짐:조금 미안했다.}'],
          choices: [
            { t: '손을 흔들어 준다', do: { money: 1, trait: { wanted: -1 } }, go: '@back' }
          ]
        },
        gone: {
          title: '골목 끝',
          text: ['모퉁이 셋을 돌고 나서야 멈췄다. 저 멀리서 "잠깐, 확인만 하자니까!" 하는 소리가 작아졌다.'],
          choices: [{ t: '얼굴에 흙을 바른다', go: '@back' }]
        },
        net: {
          title: '그물',
          on: { hp: -1 },
          text: ['{번쩍:그물}이 머리 위로 떨어졌다. 한바탕 구른 끝에 찢고 나왔지만 온몸이 쓸렸다. 사냥꾼은 찢어진 그물을 붙들고 울상을 지었다. "이거 빌린 건데."'],
          choices: [{ t: '미안하다고 하고 달아난다', go: '@back' }]
        }
      }
    },
    admirer: {
      name: '소문을 들은 사람',
      types: ['town', 'inn', 'road', 'person'],
      weight: 4,
      if: { trait: { fame: 1 } },
      luck: 'good',
      start: 'hello',
      scenes: {
        hello: {
          title: '수줍은 사람',
          text: [{ art: 'enc_admirer' }, '"호, 혹시 그분이세요?" 앞치마를 두른 사람이 빨개진 얼굴로 바구니를 내밀었다. 소문 속의 나는 {빛:키가 두 뼘은 더 크고} 노래도 잘하는 모양이었다.'],
          choices: [
            { t: '바구니를 받고 인사한다', do: { item: { bread: 1 } }, go: '@back' },
            { t: '사실은 그렇지 않다고 털어놓는다', go: 'honest' },
            {
              t: '더 멋지게 꾸며 낸다',
              need: { trait: { lie: 1 } },
              do: { trait: { fame: 1 }, item: { bread: 1 } },
              go: '@back'
            }
          ]
        },
        honest: {
          title: '수줍은 사람',
          text: ['"……그래도요." 그 사람은 한참 생각하다 웃었다. "도랑에서 나와서 여기까지 걸어온 거잖아요." 바구니 밑에서 작은 종이 묶음을 꺼내 얹어 주었다. "적어 두세요. 잊지 않게."'],
          choices: [
            { t: '소중히 받는다', do: { item: { bread: 1, notebook: 1 } }, go: '@back' }
          ]
        }
      }
    },
    luckyCoin: {
      name: '하늘에서 떨어진 것',
      types: ['town', 'road', 'field', 'forest', 'treasure', 'wonder'],
      weight: 1,
      luck: 'good',
      start: 'fall',
      scenes: {
        fall: {
          title: '툭',
          text: [{ art: 'enc_luckyCoin' }, '머리에 무언가 {쿵:툭} 떨어졌다. 동전이었다. 올려다보니 하늘은 텅 비어 있고, 새 한 마리 없었다. 한참을 기다려 보았지만 더 떨어지지는 않았다.'],
          choices: [
            { t: '하늘에 대고 고맙다고 한다', do: { money: 1 }, go: '@back' },
            { t: '누군가 잃어버렸을지 모른다. 그 자리에 둔다', do: { trait: { fame: 1 } }, go: '@back' }
          ]
        }
      }
    },
    badDay: {
      name: '일진 사나운 날',
      types: ['town', 'alley', 'road', 'field', 'forest', 'wonder'],
      weight: 1,
      luck: 'bad',
      start: 'slip',
      scenes: {
        slip: {
          title: '하필이면',
          text: [{ art: 'enc_badDay' }, '신발 끈이 끊어졌다. 그걸 줍다가 바지가 찢어졌다. 그걸 가리다가 {빠르게:하필이면 거기 있던} 돌을 밟았다. 몸이 기울었다.'],
          choices: [
            {
              t: '어떻게든 버틴다',
              chance: { p: 0.5, trait: 'agility', win: 'stand', lose: 'fall' }
            },
            { t: '체념하고 예쁘게 넘어진다', go: 'grace' }
          ]
        },
        stand: {
          title: '하필이면',
          text: ['두 팔을 풍차처럼 휘저은 끝에 {천천히:겨우 섰다}. 지켜보던 개구리가 실망한 듯 물속으로 들어갔다.'],
          choices: [{ t: '아무 일 없었다는 듯 걷는다', go: '@back' }]
        },
        fall: { title: '하필이면', on: { hp: -1 }, text: ['{쿵:쿵.} 하필이면 그 밑에 또 돌이 있었다.'], choices: [{ t: '하늘을 원망하며 일어난다', go: '@back' }] },
        grace: {
          title: '하필이면',
          text: ['힘을 빼고 넘어지니 생각보다 아프지 않았다. 누운 김에 본 하늘이 {빛:썩 맑았다}. 손에 닿은 풀을 뜯어 보니 지혈초였다.'],
          choices: [
            { t: '털고 일어난다', do: { time: 30, loot: [{ w: 3, item: { herb: 1 } }, { w: 1, item: { bread: 1 } }, { w: 1, money: 1 }] }, go: '@back' } // [수정 2026-11-28] 무작위 보상
          ]
        }
      }
    },
    cairn: {
      name: '길가의 돌무더기',
      // [수정 2026-11-25] cairn: types 에 'prologue' 추가 — 시작의 여정에서도 나오게(여정 인카운트가 '1장 도입 전용'처럼 느껴지지 않도록 섞는다, 작가 요청). 마을·여관과 무관하고 밤길에 어울리는 것만 골랐다
      types: ['road', 'field', 'forest', 'mountain', 'wonder', 'prologue'],
      weight: 2,
      start: 'stones',
      scenes: {
        stones: {
          title: '돌무더기',
          text: [{ art: 'enc_cairn' }, '길모퉁이에 어른 키만 한 돌무더기가 있었다. 지나는 사람마다 하나씩 얹고 간 모양이다. 맨 밑의 돌에는 {서서히:닳아 버린 이름들}이 새겨져 있다. 이 근방에서는 보기 드문 것이었다.', '바람이 불자 돌 틈에서 {물결:낮은 콧노래}가 났다.'],
          choices: [
            {
              t: '돌 하나를 정성껏 얹는다',
              do: { time: 30 },
              chance: { p: 0.5, trait: 'craft', win: 'stand', lose: 'slide' }
            },
            { t: '동전을 바치고 나쁜 일을 털어놓는다', twist: { quiet: '첫마디를 꺼내자 동전이 돌 틈에서 굴러 나왔다. 다시 밀어 넣어도 마찬가지였다. 결국 도로 주머니에 넣었다.' }, do: { money: -1 }, go: 'pray' },
            { t: '돌 틈의 동전을 꺼내 간다', twist: { quiet: '두 손가락 사이로 동전이 미끄러졌다. 돌 밑에서 한참을 구르더니 조용해졌다.', lucky: '빼낸 동전 밑에 글씨가 있었다. "한 닢은 길손 몫." 나머지는 두고 한 닢만 챙겼다.', reward: { money: 1 } }, go: 'rob' },
            { t: '고개만 숙이고 지나간다', go: '@back' }
          ]
        },
        stand: {
          title: '돌무더기',
          on: { trait: { blessed: 1 } },
          text: ['돌은 {천천히:흔들리다가}, 섰다. 콧노래가 한 음 높아졌다. 어깨에 햇볕이 손처럼 얹혔다.'],
          choices: [{ t: '가벼운 걸음으로 떠난다', go: '@back' }]
        },
        slide: {
          title: '돌무더기',
          text: ['돌이 또르르 굴러떨어져 발등을 콩 찧었다. 어디선가 {속삭임:웃음을 참는 소리}가 났다. 화가 난 것 같지는 않았다.'],
          choices: [{ t: '머쓱하게 떠난다', go: '@back' }]
        },
        pray: {
          title: '돌무더기',
          on: { trait: { cursed: -1 } },
          text: ['동전이 돌 틈으로 사라졌다. 도랑 이야기, 끊어진 신발 끈 이야기, 자꾸만 베개 밑으로 돌아오는 것들의 이야기. 다 듣고 난 바람이 {빛:내 목덜미에서 무언가를} 걷어 갔다. 적어도 그런 기분이 들었다.'],
          choices: [
            { t: '눈을 뜨고 일어선다', do: { en: 1 }, go: '@back' }
          ]
        },
        rob: {
          title: '돌무더기',
          on: { money: 2, trait: { cursed: 1 } },
          text: ['동전 두 닢은 차가웠다. 손을 빼는 순간 {쿵:콧노래가 멎었다}. 그리고 내가 걷기 시작하자, 이번에는 {떨림:등 뒤에서} 들려왔다.'],
          choices: [{ t: '뒤돌아보지 않고 걷는다', go: '@back' }]
        }
      }
    },
    // [추가 2026-11-25] 목적: 외눈 패거리의 '털 집 표시'로 오늘 밤의 습격을 미리 보여 주고, 끌려 들어온 젊은 탈영병을 사람으로 만나게 한다.
    // 분기: 지켜보기(raid, 표시 지우기) / 빵 주기(교감) / 거짓말(외눈이 빼랬다, 실패하면 싸움) / 붙잡아 마을에 넘기기(실패하면 싸움) / 지나치기
    // 쓰는 플래그: runawaySpared(→ runawayReturn), runawayTied(넘김, 다음 장용), marksWiped. 읽는 것: keptName(nameWriter), period(저녁 전에만)
    markedDoors: {
      name: '숯 표시를 긋는 사내',
      types: ['town', 'alley', 'person'],
      weight: 3,
      if: { period: ['새벽', '낮', '점심'] },
      start: 'mark',
      scenes: {
        mark: {
          title: '문설주의 숯 자국',
          text: [
            { art: 'enc_markedDoors' },
            '사각, 사각. 숯이 나무를 긁는 소리가 골목 안쪽에서 났다. 남의 군복을 걸친 젊은 사내가 문설주마다 작은 가위표를 긋고 있었다. 턱수염이 아직 듬성듬성했다.',
            '다섯 번째 집 앞에서 손이 멎었다. 문턱에 작은 나막신 한 짝이 놓여 있었다. 사내는 {떨림:숯을 쥔 채 한참을 서 있었다}.',
            { if: { flag: 'keptName' }, t: '숯으로 제 이름을 쓰던 그 여자의 집 문설주에도 벌써 가위표가 그어져 있었다.' }
          ],
          choices: [
            { t: '그늘에 숨어 끝까지 지켜본다', do: { time: 30 }, go: 'watch' },
            // [수정 2026-11-26] 빵만이 아니라 식량(tag food)이면 무엇이든 — 작가 요청
            { t: '"배고파 보이는군." 하고 먹을 것을 내민다', do: { food: -1 }, go: 'fed' },
            {
              t: '"그 집은 빼라더군. 외눈이." 하고 둘러댄다',
              need: { trait: { lie: 1 } },
              chance: { p: 0.6, trait: 'lie', win: 'fooled', lose: 'caughtLie' }
            },
            {
              t: '뒷덜미를 붙잡고 마을 사람들을 부른다',
              chance: { p: 0.5, trait: 'strength', win: 'turned', lose: 'struggle' }
            },
            { t: '못 본 척 돌아선다', go: '@back' }
          ]
        },
        watch: {
          title: '문설주의 숯 자국',
          text: [
            '사내는 나막신 집을 건너뛰고 나머지 문에 가위표를 그었다. 그러고는 소매로 이마를 훔쳤다. 숯이 묻어 이마까지 검어졌다.',
            '골목 끝에서 휘파람이 짧게 두 번 울렸다. 사내가 {빠르게:그쪽으로 뛰어갔다}. 표시가 남은 문은 일곱. 오늘 밤 누군가 이 문들을 다시 찾으러 올 것이다.'
          ],
          choices: [
            {
              t: '표시를 소매로 문질러 지운다',
              do: { time: 30, know: 'raid', flag: 'marksWiped' },
              go: 'wiped'
            },
            { t: '표시한 집들을 눈에 담고 떠난다', do: { know: 'raid' }, go: '@back' }
          ]
        },
        wiped: {
          title: '회색 얼룩',
          text: [
            '숯은 생각보다 잘 지워지지 않았다. 침을 묻혀 문지르자 나뭇결 사이에 회색 얼룩만 남았다.',
            { if: { flag: 'keptName' }, t: '이름을 쓰던 여자의 집 문은 특히 오래 문질렀다. 그 여자는 이제 자기 이름을 안다.' },
            '마지막 집 창문이 빼꼼 열렸다가 {속삭임:소리 없이 닫혔다}. 누군가 보고 있었다. 고맙다는 말은 없었다. 이 마을에서는 그게 인사였다.'
          ],
          choices: [{ t: '손을 털고 간다', go: '@back' }]
        },
        fed: {
          title: '반으로 가른 빵',
          text: [
            // [수정 2026-11-26] 결과 글: 빵 → 먹을 것(무엇을 건넸든 맞게)
            '사내는 내민 것과 내 얼굴을 번갈아 보았다. 그러다 숯 묻은 손으로 받아 반으로 갈랐다. 큰 쪽은 먹고, 작은 쪽은 품에 넣었다.',
            '"외눈 밑에 붙어 있으면 굶지는 않는다길래." 사내가 웅얼거렸다. "오늘 밤이야. 표시한 집부터 턴대. {천천히:……나는 안 갈 거야.}"'
          ],
          choices: [
            {
              t: '"표시나 지우고 가." 하고 말한다',
              do: { time: 30, know: 'raid', flag: ['runawaySpared', 'marksWiped'] },
              go: 'together'
            },
            { t: '고개를 끄덕여 보낸다', do: { know: 'raid', flag: 'runawaySpared' }, go: '@back' }
          ]
        },
        together: {
          title: '회색 얼룩',
          text: ['둘이서 말없이 문을 문질렀다. 사내가 나보다 빨랐다. 그은 순서를 다 기억하고 있었다.', '마지막 문을 지우고 나서 사내는 군복 단추 하나를 뜯어 내 손에 쥐여 주었다. "외눈 밑에 있었다는 표시야. {속삭임:나한텐 이제 필요 없어.}"'],
          choices: [
            { t: '단추를 받는다', do: { item: { button: 1 } }, go: '@back' }
          ]
        },
        fooled: {
          title: '지워지는 가위표',
          text: ['사내의 어깨가 움찔했다. "대장이 그랬어?" 의심하는 눈치였지만, {빛:안도하는 쪽이 더 컸다}. 사내는 나막신 집의 표시를 소매로 지웠다.', '"……오늘 밤 다른 집도 빼라고 하진 않았어?" 사내가 지나가는 말처럼 물었다.'],
          choices: [
            {
              t: '"전부 빼랬어." 하고 한 번 더 속인다',
              chance: { p: 0.4, trait: 'lie', win: 'allWiped', lose: 'caughtLie' }
            },
            { t: '"그건 못 들었어." 하고 물러난다', do: { know: 'raid' }, go: '@back' }
          ]
        },
        allWiped: {
          title: '지워지는 가위표',
          text: ['사내가 웃었다. 처음 보는 웃음이었다. 일곱 개의 가위표가 모두 회색 얼룩이 되었다.', '"들키면 나도 끝이야." 그래도 사내는 숯을 도랑에 던져 버렸다. {천천히:"어차피 이 군복도 남의 거야."}'],
          choices: [
            {
              t: '모른 척 등을 돌려 준다',
              do: { know: 'raid', flag: ['marksWiped', 'runawaySpared'] },
              go: '@back'
            }
          ]
        },
        caughtLie: {
          title: '들킨 거짓말',
          text: ['"대장은 그런 말 안 해. 그 사람 {맥박:왼눈으로만 봐.} 오른쪽에서 하는 말은 듣지도 않아." 사내가 숯을 던지고 벽에 세워 둔 창을 집어 들었다.', '창끝이 떨리고 있었다. 찔러 본 적이 없는 손이었다. 그래도 창은 창이었다.'],
          choices: [
            {
              t: '맞선다',
              battle: { enemy: 'scout', win: 'beaten', fled: '@back', talked: 'talkedDown', gone: '@back' }
            },
            { t: '두 손을 들고 물러선다', do: { know: 'boss' }, go: '@back' }
          ]
        },
        turned: {
          title: '밧줄',
          text: [
            '사내는 생각보다 가벼웠다. 소리를 지르자 문들이 하나둘 열렸다. 그런데 마을 사람들은 사내를 때리지 않았다. {떨림:아무도 가까이 오지 않았다.}',
            '한참 만에 노인 하나가 밧줄을 들고 나왔다. "표시를 그었다는 건 오늘 밤이란 소리야. 마구간에 묶어 두세. 밤이 지나면…… 그때 생각하고." 사내는 끌려가며 한 번도 나를 돌아보지 않았다.'
          ],
          choices: [
            {
              t: '광장 쪽으로 걸음을 옮긴다',
              do: { know: 'raid', flag: 'runawayTied', trait: { fame: 1 } },
              go: '@back'
            }
          ]
        },
        struggle: {
          title: '빠져나간 손',
          text: ['사내가 몸을 비틀어 빠져나갔다. 벽에 세워 두었던 창을 낚아채 이쪽을 겨눈다. "{맥박:건드리지 마.}" 목소리가 갈라져 있었다.'],
          choices: [
            {
              t: '맞선다',
              battle: { enemy: 'scout', win: 'beaten', fled: '@back', talked: 'talkedDown', gone: '@back' }
            },
            { t: '두 손을 들고 물러선다', go: '@back' }
          ]
        },
        beaten: {
          title: '흙바닥',
          text: ['사내는 흙바닥에 주저앉아 숨을 몰아쉬었다. 창은 멀리 굴러가 있었다. "죽일 거면 빨리 해." 그러면서도 {떨림:눈을 감지 못했다}.'],
          choices: [
            { t: '"가." 하고 턱짓한다', do: { know: 'raid', flag: 'runawaySpared' }, go: '@back' },
            { t: '마을 사람들을 부른다', go: 'turned' }
          ]
        },
        talkedDown: {
          title: '내려간 창끝',
          text: ['창끝이 천천히 내려갔다. 사내는 창을 벽에 도로 세워 두고, 그 옆에 주저앉았다. "……나도 갈 데가 있었으면 안 왔어." 오늘 밤 외눈이 온다는 말은, 묻기도 전에 그가 먼저 했다.'],
          choices: [
            {
              t: '옆에 잠깐 앉았다 일어선다',
              do: { time: 30, know: 'raid', flag: 'runawaySpared' },
              go: '@back'
            }
          ]
        }
      }
    },
    // [추가 2026-11-25] 목적: markedDoors 에서 살려 보낸 사내가 떠나는 길에 다시 만난다(돌아오는 선택). 갈 곳 없는 사람에게 갈 곳을 건네는 장면.
    // 분기: 산 쪽은 어떠냐고 묻는다(검은 성을 두려워하는 말만 듣는다, 길은 없다) / 부러진 뿔 조각을 준다(horn 필요, soldier 인카운트) / 남아서 막자고 한다(raid 필요 → boss) / 아무 데나 가라고 한다
    // 읽는 플래그: runawaySpared(조건), marksWiped(글)
    // [수정 2026-11-25] runawayReturn: 사내가 검은 성으로 가는 길(플래그 runawayToCastle)을 닫았다 — 작가 답: 악마성에 가는 일은 아껴 두고, 보통 사람에게 성은 두려운 곳이다
    runawayReturn: {
      name: '군복을 벗은 사내',
      types: ['town', 'field', 'road', 'forest', 'person'],
      weight: 4,
      if: { flag: 'runawaySpared' },
      start: 'coat',
      scenes: {
        coat: {
          title: '덤불에 걸린 군복',
          text: [
            { art: 'enc_runawayReturn' },
            '길가 덤불에 군복 상의가 걸려 있었다. 단추가 하나도 없었다. 조금 더 가자 셔츠 차림의 사내가 바위에 앉아 신발 끈을 묶고 있었다. 이마에 아직 숯 자국이 남아 있었다.',
            { if: { flag: 'marksWiped' }, t: '"그 집들, 오늘 밤엔 아무도 못 찾을 거야." 사내가 묻지도 않은 말을 했다.' },
            '"또 보네. 떠나려고." 사내가 어색하게 웃었다. "근데 {천천히:어디로 가야 할지를 모르겠어}."'
          ],
          choices: [
            // [수정 2026-11-25] runawayReturn/coat: 성 이야기는 소문 없이 '묻기'로만, 뿔 조각도 성으로 보내지 않는다(runawayToCastle 플래그 삭제) — 작가 답
            { t: '"산 쪽은 어때?" 하고 묻는다', go: 'castle' },
            { t: '부러진 뿔 조각을 쥐여 준다', do: { item: { horn: -1 } }, go: 'horn' },
            { t: '"남아서 같이 막자." 하고 말한다', need: { know: 'raid' }, go: 'stay' },
            { t: '"아무 데나 가. 전쟁 없는 데로."', go: 'anywhere' }
          ]
        },
        castle: {
          title: '산 쪽으로',
          text: [
            // [수정 2026-11-25] runawayReturn/castle: 사내가 산(검은 성)으로 가던 장면을, 성을 두려워해 반대쪽으로 가는 장면으로 바꿨다 — 성은 보통 사람에게 두려운 곳(작가 답)
            '"산 위?" 사내의 얼굴이 하얘졌다. "거긴 검은 성이야. 올라간 사람 얘기는 들어 봤어도, {떨림:내려온 사람 얘기는 못 들어 봤어}." 그는 산등성이 쪽으로는 눈길도 주지 않았다.',
            '사내는 군복을 덤불에 그대로 둔 채 산과 반대쪽으로 걸었다. 얼마 뒤 돌아보니 길가 풀을 꺾어 {빛:이마의 숯 자국을 문지르고 있었다}.'
          ],
          choices: [{ t: '손을 흔든다', go: '@back' }]
        },
        horn: {
          title: '뿔 조각',
          text: [
            '사내는 뿔 조각을 오래 만지작거렸다. "이걸 왜 나한테 줘? 이거 저쪽 거잖아." 대답 대신 어깨를 으쓱했다. 저쪽 것이든 이쪽 것이든, 쥐고 있을 무언가는 있어야 했다.',
            '사내는 뿔 조각을 셔츠 안주머니에 넣고 꾹 눌렀다. 그러고는 허리에 찬 물통을 풀어 내밀었다. 물은 반쯤 남아 있었다. {빛:미지근했다.}'
          ],
          // [수정 2026-11-25] runawayReturn/horn: '산 쪽을 가리켰다'를 뺐다 — 성으로 보내는 길을 닫았으므로
          choices: [
            { t: '물을 마신다', do: { hp: 1 }, go: '@back' }
          ]
        },
        stay: {
          title: '신발 끈',
          text: ['"내가?" 사내는 웃지 않았다. 한참 신발 끈만 내려다보다가 고개를 들었다. "외눈은 오른쪽을 못 봐. {속삭임:그쪽에 서.}"', '사내는 일어서서 마을 반대쪽으로 걸어갔다. 남지는 않았다. 그래도 줄 수 있는 것은 다 주고 간 셈이었다.'],
          choices: [
            { t: '그 말을 곱씹는다', do: { know: 'boss' }, go: '@back' }
          ]
        },
        anywhere: {
          title: '전쟁 없는 데',
          text: ['"전쟁 없는 데라." 사내는 그 말을 입속에서 굴려 보았다. "그런 데가 있으면 좋겠다." 그는 손을 한 번 들어 보이고 들판 너머로 작아졌다. {흐려짐:끝까지 뒤돌아보지 않았다.}'],
          choices: [{ t: '가던 길을 간다', go: '@back' }]
        }
      },
      luck: 'good'
    },
    // [추가 2026-11-25] 목적: 붉은 눈의 검은 짐승(루마니아의 심부름꾼, 이름은 쓰지 않음)을 '무섭지만 실은 곤란한' 모습으로 만나게 한다. 1장의 beast 장면을 못 본 사람에게도 붉은 눈의 길을 열어 준다.
    // 분기: 눈높이 맞추기(beastTame) / 가시 풀어 주기(손재주 확률, 실패해도 다침 1 뒤 성공) / 무기를 겨눔(다침 1, 짐승은 달아남) / 물러나기
    // 쓰는 플래그: metBeast(1장 nightFled 의 붉은 눈 선택지), beastHelped(→ beastReturn), 지식 beastTame(1장 dusk 의 숲 선택지). 읽는 것: not metBeast(조건), wolfFriend(글)
    redEyes: {
      name: '가시덤불의 붉은 눈',
      types: ['forest', 'field', 'beast', 'wonder'],
      weight: 3,
      if: { not: 'metBeast' },
      start: 'thorn',
      scenes: {
        thorn: {
          title: '덤불 속의 불빛',
          text: [
            { art: 'enc_redEyes' },
            '덤불 속에서 {붉게:붉은 불빛 두 개}가 깜빡였다. 새소리가 뚝 끊겼다. 짐승의 숨소리가 낮게, 일정하게 들려왔다.',
            '그것은 다가오지도 물러나지도 않았다. 검은 털에 가시가 잔뜩 엉켜 있었다. 목에 묶인 작은 보따리가 덤불 가지에 걸려, 짐승이 몸을 틀 때마다 {떨림:가지만 휘청거렸다}.',
            { if: { flag: 'wolfFriend' }, t: '멀리서 늑대 울음이 한 번 들렸다. 붉은 눈이 그쪽을 힐끗 보았다가, 다시 나를 보았다.' }
          ],
          choices: [
            { t: '천천히 무릎을 굽혀 눈높이를 맞춘다', go: 'eye' },
            {
              t: '가시를 하나씩 풀어 준다',
              do: { time: 30 },
              chance: { p: 0.6, trait: 'craft', win: 'freed', lose: 'pricked' }
            },
            { t: '무기를 겨누고 다가간다', need: { weapon: true }, go: 'threat' },
            { t: '눈을 떼지 않고 뒷걸음질한다', do: { flag: 'metBeast' }, go: '@back' }
          ]
        },
        eye: {
          title: '같은 눈높이',
          on: { flag: 'metBeast', know: 'beastTame' },
          text: ['눈높이가 같아지자 붉은 빛이 조금 누그러졌다. 짐승이 코를 벌름거렸다. 아는 냄새인지 모르는 냄새인지 따져 보는 듯했다.', '그러더니 짐승은 {서서히:고개를 숙였다}. 보따리가 걸린 가지 쪽으로. 도와 달라는 뜻이었다.'],
          choices: [
            { t: '보따리를 가지에서 빼 준다', do: { time: 30 }, go: 'freed' },
            { t: '고개만 끄덕이고 물러난다', go: '@back' }
          ]
        },
        freed: {
          title: '풀려난 보따리',
          on: { flag: ['metBeast', 'beastHelped'], know: 'beastTame' },
          text: [
            '가지가 툭 부러지며 보따리가 풀려났다. 매듭 사이로 반짝이는 종이 끝이 비어져 나왔다. 이 근방에서는 본 적 없는 색이었다.',
            '짐승은 몸을 한 번 털고 나를 돌아보았다. {빛:꼬리가 딱 한 번 흔들렸다.} 그리고 숲 안쪽으로, 누군가에게 가는 길처럼 곧게 사라졌다.'
          ],
          choices: [{ t: '소매에 붙은 가시를 털어 낸다', go: '@back' }]
        },
        pricked: {
          title: '가시',
          on: { hp: -1, flag: ['metBeast', 'beastHelped'], know: 'beastTame' },
          text: ['손끝에 가시가 깊이 박혔다. 저도 모르게 소리를 지르자 짐승이 몸을 움찔했다. 다행히 그 바람에 가지가 부러졌다.', '짐승은 달아나려다 멈추고, 피가 맺힌 내 손가락을 {속삭임:한 번 핥았다}. 혀가 뜨거웠다. 그러고는 숲으로 사라졌다.'],
          choices: [{ t: '손가락을 입에 물고 일어선다', go: '@back' }]
        },
        threat: {
          title: '찢어진 보따리',
          on: { hp: -1, flag: ['metBeast', 'beastScared'] },
          hpDeath: 'beast',
          text: [
            '칼끝이 다가가자 짐승이 {번쩍:몸을 비틀었다}. 가지가 꺾이고, 보따리 찢어지는 소리. 가시덤불이 통째로 흔들리며 내 쪽으로 쓰러졌다.',
            '덤불을 헤치고 나왔을 때 짐승은 이미 없었다. 발치에 반짝이는 종잇조각 하나가 떨어져 있었다. 무언가를 싸 두었던 것 같은데, 속은 비어 있었다.'
          ],
          choices: [{ t: '종잇조각을 내려다보다 돌아선다', go: '@back' }]
        }
      }
    },
    // [추가 2026-11-25] 목적: redEyes 에서 보따리를 풀어 준 답례. 짐승은 끝까지 해치지 않는다.
    // 분기: 과자를 챙긴다 / 빵 가마 아이들 몫으로 남긴다(kidFriend 필요, pickpocket 인카운트) / 반을 쪼개 짐승에게 내민다(beastFriend)
    // 읽는 플래그: beastHelped(조건), kidFriend. 쓰는 플래그: beastFriend(다음 장용)
    beastReturn: {
      name: '반짝이는 종이 꾸러미',
      types: ['town', 'alley', 'forest', 'field', 'beast', 'wonder'],
      weight: 4,
      if: { flag: 'beastHelped' },
      start: 'gift',
      scenes: {
        gift: {
          title: '발끝의 꾸러미',
          text: [{ art: 'enc_beastReturn' }, '발끝에 무언가 걸렸다. 반짝이는 종이에 싼 작은 꾸러미였다. 고개를 들자 담 그늘에서 {붉게:붉은 눈 두 개}가 깜빡이고, 이내 사라졌다.', '종이를 벗기자 달콤한 냄새가 확 퍼졌다. 알록달록한, 이 세상 것 같지 않은 과자였다.'],
          choices: [
            { t: '고맙게 챙긴다', do: { item: { candy: 1 } }, go: '@back' },
            { t: '빵 가마의 아이들 몫으로 남겨 둔다', need: { flag: 'kidFriend' }, do: { time: 30 }, go: 'kids' },
            { t: '그늘을 향해 반을 쪼개 내민다', go: 'share' }
          ]
        },
        kids: {
          title: '식은 빵 가마',
          text: ['빵 가마 앞에 꾸러미를 내려놓자 안에서 눈 네 쌍이 반짝였다. 아이들은 과자를 손톱만 하게 쪼개 똑같이 나눴다. 한 조각이 남자 한참을 의논하더니, 그것을 내 손바닥에 올려놓았다.', '"이건 아저씨 몫." 가장 큰 아이가 말했다. {빛:달았다. 놀랄 만큼.}'],
          choices: [
            { t: '손바닥을 핥는다', do: { hp: 1 }, go: '@back' }
          ]
        },
        share: {
          title: '그늘 속',
          text: [
            '한참 아무 일도 없었다. 그러다 그늘이 꿈틀하더니 검은 코끝이 나왔다. 짐승은 과자 냄새를 맡고, {빠르게:에취,} 재채기를 했다. 너무 단 모양이었다.',
            '짐승은 코로 과자를 내 쪽으로 도로 밀었다. 그리고 내 손등에 이마를 한 번 비비고 갔다. 과자는 처음부터 내 몫이었던 모양이다.'
          ],
          choices: [
            {
              t: '과자를 챙긴다',
              do: { item: { candy: 1 }, flag: 'beastFriend', know: 'beastTame' },
              go: '@back'
            }
          ]
        }
      },
      luck: 'good'
    },
    // [추가 2026-11-25] 목적: 전쟁이 남긴 것(전하지 못한 편지)과 이름을 태우는 풍습을 들판에서 만나게 한다. oldWoman(왼손잡이 아들, 국)과 이어진다.
    // 분기: 한 통을 읽는다(→ 편지 챙기기) / 가방 바닥을 뒤진다(직감 확률: 동전 1 또는 전갈 다침 1) / 불태워 보낸다(burntSign) / 돌 하나 얹고 지나간다
    // 쓰는 플래그: letterKept + 아이템 letter(→ letterReturn), 지식 burntSign
    mailbag: {
      name: '전하지 못한 편지',
      // [수정 2026-11-25] mailbag: types 에 'prologue' 추가 — 시작의 여정에서도 나오게(여정 인카운트가 '1장 도입 전용'처럼 느껴지지 않도록 섞는다, 작가 요청). 마을·여관과 무관하고 밤길에 어울리는 것만 골랐다
      types: ['field', 'road', 'forest', 'treasure', 'wonder', 'prologue'],
      weight: 2,
      start: 'bag',
      scenes: {
        bag: {
          title: '전령의 가방',
          text: [
            { art: 'enc_mailbag' },
            '풀숲에 말 뼈가 누워 있었다. 안장은 썩었고, 가죽 가방 하나만 멀쩡했다. 가방에 찍힌 전령 문장은 어느 편의 것인지 {서서히:그을려 알아볼 수 없었다}.',
            '안에는 접힌 편지가 한 묶음. 받는 사람 칸은 모두 까맣게 타 있었다. 누군가 일부러 이름만 태운 것이다. 가방 바닥에서 바스락, 무언가 움직였다.'
          ],
          choices: [
            { t: '한 통을 펼쳐 읽는다', do: { time: 30 }, go: 'read' },
            {
              t: '가방 바닥을 뒤진다',
              chance: { p: 0.6, trait: 'sense', win: 'coin', lose: 'sting' }
            },
            { t: '가방째 불을 붙여, 이름 없는 채로 보낸다', do: { time: 30 }, go: 'burn' },
            { t: '말 뼈 곁에 돌 하나를 얹고 지나간다', go: '@back' }
          ]
        },
        read: {
          title: '삐뚤어진 글씨',
          text: ['"어머니, 저는 잘 먹고 있습니다." 글씨가 오른쪽으로 비스듬히 쏠려 있었다. 왼손으로 쓴 글씨였다. "전쟁이 끝나면 국 끓여 주세요. {천천히:싱겁게.}"', '날짜도, 보낸 사람의 이름도 없었다. 편지는 거기서 끝나 있었다.'],
          choices: [
            {
              t: '이 편지만 품에 넣는다',
              do: { item: { letter: 1 }, flag: 'letterKept' },
              go: '@back'
            },
            { t: '조심스레 접어 도로 넣는다', go: '@back' }
          ]
        },
        coin: {
          title: '전령의 여비',
          text: ['가방 바닥 솔기 사이에 동전 한 닢이 끼어 있었다. 전령의 여비였을 것이다. 바스락거린 것은 마른 잎이었다. {속삭임:미안하다고 말했다.} 누구에게인지는 몰랐다.'],
          choices: [
            { t: '동전을 챙긴다', do: { money: 1 }, go: '@back' }
          ]
        },
        sting: {
          title: '가방 속의 주인',
          on: { hp: -1 },
          text: ['손을 넣자마자 {번쩍:손등이 화끈했다}. 가방 속에 살던 전갈이 꼬리를 세운 채 풀숲으로 달아났다. 이 가방의 마지막 주인은 저 녀석이었던 모양이다.'],
          choices: [{ t: '손등을 감싸 쥐고 일어선다', go: '@back' }]
        },
        burn: {
          title: '곧은 연기',
          text: ['불은 금방 붙었다. 편지들이 한 장씩 오그라들었다. 연기가 곧게 올라가자 들판 저편에서 일하던 노인이 허리를 폈다.', '노인은 다가오지 않았다. 다만 멀리서 {천천히:모자를 벗어 가슴에 댔다}. 이 땅에서는 이름을 이렇게 보내는 모양이었다.'],
          choices: [
            { t: '재가 식을 때까지 기다린다', do: { know: 'burntSign' }, go: '@back' }
          ]
        }
      }
    },
    // [추가 2026-11-25] 목적: mailbag 에서 챙긴 왼손잡이의 편지를 눈이 흐린 노파에게 전한다(oldWoman 과 같은 사람으로 읽혀도, 처음 보는 사람으로 읽혀도 되게 썼다).
    // 분기: 소리 내어 읽어 드린다(체력 1) / 말없이 쥐여 드린다 / 곧 온다고 지어낸다(거짓말 필요, 노파는 알고 있다) / 그냥 지나간다(편지는 남는다)
    // 읽는 것: letterKept + 아이템 letter(조건). 편지를 건네면 letter 가 없어진다
    letterReturn: {
      name: '싱거운 국 냄새',
      types: ['town', 'person'],
      weight: 5,
      if: { flag: 'letterKept', item: { letter: 1 } },
      start: 'door',
      scenes: {
        door: {
          title: '문간의 노파',
          text: [{ art: 'enc_letterReturn' }, '어디선가 싱거운 국 냄새가 났다. 문간에 눈이 {흐려짐:우유처럼 뿌연} 노파가 앉아, 무릎 위의 숟가락을 왼손에서 오른손으로 옮겨 쥐고 있었다.', '품속의 편지가 갑자기 무거웠다. 오른쪽으로 쏠린 글씨. 싱겁게 끓여 달라던 국.'],
          choices: [
            { t: '편지를 소리 내어 읽어 드린다', do: { item: { letter: -1 }, time: 30 }, go: 'read' },
            { t: '편지를 손에 쥐여 드리고 말없이 간다', do: { item: { letter: -1 } }, go: 'give' },
            { t: '"아드님이 곧 온답니다." 하고 지어낸다', need: { trait: { lie: 1 } }, do: { item: { letter: -1 } }, go: 'lie' },
            { t: '그냥 지나간다', go: '@back' }
          ]
        },
        read: {
          title: '싱겁게',
          text: ['노파는 끝까지 듣고 고개를 끄덕였다. "싱겁게." 그 한마디를 몇 번이고 따라 했다. 울지는 않았다.', '"국 먹고 가게." 대접에 담긴 국은 정말로 싱거웠다. {빛:그래서 남김없이 먹었다.}'],
          choices: [
            { t: '빈 대접을 두 손으로 돌려 드린다', do: { hp: 1 }, go: '@back' }
          ]
        },
        give: {
          title: '손끝',
          text: ['노파의 손가락이 종이를 더듬었다. 글자를 읽을 수는 없었다. 그래도 손끝이 오른쪽으로 쏠린 획을 따라가다 멈췄다.', '{속삭임:"우리 애 글씨네."} 등 뒤로 그 말이 들렸다. 돌아보지 않았다.'],
          choices: [{ t: '걸음을 옮긴다', go: '@back' }]
        },
        lie: {
          title: '믿어 두는 말',
          text: [
            '"그래, 곧 오겠지." 노파는 웃으며 내 손등을 토닥였다. 편지는 펴 보지도 않고 무릎 위에 반듯이 올려 두었다.',
            '"그 애 소식을 들고 오는 사람은 다들 그렇게 말하더군. {천천히:고맙네. 그 말은 내가 계속 믿어 둠세.}" 노파는 빵 한 덩이를 쥐여 주었다.'
          ],
          choices: [
            { t: '빵을 받는다', do: { item: { bread: 1 } }, go: '@back' }
          ]
        }
      },
      luck: 'good'
    },
    // [추가 2026-11-25] 목적: 모자가 작은 여자를 '목격담'으로만 스치게 한다(이름 없음). 배고픈 사람에게 먹을 것을 주는 사람이라는 흔적.
    // 분기: 자루를 여자에게 안겨 준다(창밖의 초록 소매, 신뢰) / 주인에게 묻는다 / 망을 봐 준다(직감 필요, 신뢰) / 내가 챙긴다(소매치기 확률: 돈 1 또는 공이치기 소리 → disguise) / 지나치기
    // 쓰는 것: trust destaf(1장 endCastle 조건), 지식 disguise
    // [수정 2026-11-25] flourSack: 검은 성 소문(castleRumor)을 없앴다 — 작가 답: 데슈타프가 성의 보급을 한다는 소문은 나면 안 된다
    flourSack: {
      name: '여관 뒷문의 밀가루',
      types: ['town', 'inn', 'alley', 'person'],
      weight: 3,
      start: 'sack',
      scenes: {
        sack: {
          title: '반듯한 매듭',
          text: [{ art: 'enc_flourSack' }, '여관 뒷문에 밀가루 자루 세 개가 쌓여 있었다. 자루를 묶은 끈이 이상하게 반듯했다. 군대에서나 쓰는 매듭이었다.', '그 앞에서 깡마른 여자가 서성였다. 아기를 업은 끈이 어깨를 파고들어 있었다. 여자는 자루에 손을 댔다가 {떨림:데인 것처럼} 뗐다.'],
          choices: [
            { t: '자루 하나를 들어 여자에게 안겨 준다', go: 'give' },
            { t: '"주인한테 물어보자." 하고 뒷문을 두드린다', do: { time: 30 }, go: 'ask' },
            { t: '여자가 자루를 메고 갈 동안 망을 봐 준다', need: { trait: { sense: 1 } }, go: 'lookout' },
            {
              t: '여자보다 먼저 자루 하나를 들쳐 멘다',
              chance: { p: 0.5, trait: 'steal', win: 'stole', lose: 'click' }
            },
            { t: '못 본 척 지나간다', go: '@back' }
          ]
        },
        give: {
          title: '위층 창문',
          text: [
            '여자는 자루를 받아 들고 얼어붙었다. 그때 {쿵:위층 창문이 덜컥 열렸다}. 둘 다 숨을 멈췄다.',
            '창밖으로 초록 소매가 나왔다. 손은 자루 하나를 더 툭 떨어뜨리고, 손가락으로 여자를 가리킨 뒤 창을 닫았다. 창틀 너머로 작은 모자 끝이 잠깐 보였다.',
            '여자는 자루 둘을 끌어안고 몇 번이나 고개를 숙였다. 나한테인지, 창문한테인지 알 수 없었다.'
          ],
          choices: [
            { t: '닫힌 창문을 올려다본다', do: { trust: { destaf: 1 } }, go: '@back' }
          ]
        },
        ask: {
          title: '여관 주인',
          text: [
            // [수정 2026-11-25] flourSack/ask: '산 위 검은 성으로 짐을 나른다는 소문'을 뺐다 — 데슈타프는 그런 소문이 나지 않게 변장하고 다닌다(작가 답). 지식 castleRumor 도 없앴다
            '여관 주인이 나와 자루와 여자를 번갈아 보더니 혀를 찼다. "그건 내 게 아니오. 손님 물건이지. 모자가 작은 여자."',
            '"어디 쓰는지는 묻지 않았소. 이 마을에선 그런 걸 안 묻지." 주인은 대수롭지 않게 자루 하나를 여자에게 들려 보냈다. "그 손님이 봤으면 그러라고 했을 거요."'
          ],
          choices: [{ t: '고개를 끄덕인다', go: '@back' }]
        },
        lookout: {
          title: '빈 골목',
          text: [
            '골목 양쪽에 귀를 기울였다. 발소리 없음. 개 짖는 소리도 없음. 손짓하자 여자가 자루를 메고 {빠르게:종종걸음으로} 사라졌다.',
            '돌아서는데 등 뒤 지붕에서 휘파람 소리가 났다. 짧고, 어딘가 웃음이 섞인 소리였다. 올려다보았을 때 기왓장 위에는 아무도 없었다.'
          ],
          choices: [
            { t: '어깨를 으쓱한다', do: { trust: { destaf: 1 } }, go: '@back' }
          ]
        },
        stole: {
          title: '무거운 한 닢',
          text: ['자루는 무거웠다. 여자의 눈이 등에 박혀 있었다. 골목 모퉁이를 돌 때까지 그 눈을 떨칠 수 없었다.', '가게에 넘기니 동전 한 닢이었다. {천천히:그 한 닢이 묘하게 무거웠다.}'],
          choices: [
            { t: '동전을 주머니에 넣는다', do: { money: 1 }, go: '@back' }
          ]
        },
        click: {
          title: '철컥',
          text: [
            '자루에 손을 대는 순간, 머리 위에서 {맥박:철컥} 하는 소리가 났다. 공이치기를 당기는 소리였다. 고개를 들 수가 없었다.',
            '"그건 저 사람 거야. 네 건 아니고." 낮고 털털한 목소리였다. 다시 철컥, 공이치기를 되돌리는 소리. 돌아보았을 때 창문은 닫혀 있었고, 여자는 자루를 끌어안고 사라진 뒤였다.'
          ],
          choices: [
            { t: '손을 털고 물러난다', do: { know: 'disguise' }, go: '@back' }
          ]
        }
      }
    },
    // [추가 2026-11-25] 목적: 이름을 태운 마을의 상처. 숯으로 몰래 쓰는 이름이 남의 것이 아니라 '자기 이름'이라는 반전.
    // 분기: 묻는다(→ 외워 준다[기억력] / 귓속말로 불러 준다 / 잊는 게 낫다고 한다[burntSign] / 물러난다) / 등을 돌려 망을 봐 준다 / 지나친다
    // 쓰는 플래그: keptName(markedDoors 의 글이 바뀐다), 지식 burntSign
    nameWriter: {
      name: '숯으로 쓰는 이름',
      types: ['town', 'alley', 'person'],
      weight: 2,
      start: 'scratch',
      scenes: {
        scratch: {
          title: '판자 뒷면',
          text: [
            { art: 'enc_nameWriter' },
            '담 그늘에서 사각사각 소리가 났다. 한 여자가 무릎을 꿇고 판자 뒷면에 숯으로 무언가를 쓰고 있었다. 두 글자를 쓰고는 {떨림:손바닥으로 문질러 지웠다}. 다시 쓰고, 다시 지웠다.',
            '여자가 나를 보았다. 숯 묻은 손으로 판자를 끌어안았다. {속삭임:"안 썼어요. 아무것도."}'
          ],
          choices: [
            { t: '"누구 이름이에요?" 하고 묻는다', go: 'ask' },
            { t: '아무것도 못 봤다며 등을 돌려 서 준다', do: { time: 30 }, go: 'guard' },
            { t: '조용히 지나간다', go: '@back' }
          ]
        },
        ask: {
          title: '판자 뒷면',
          text: ['여자는 한참 망설이다 판자를 조금 기울여 보여 주었다. 지운 자국만 겹겹이 남아 있었다. "남의 이름이 아니에요."', '"{천천히:내 이름이에요.} 마을 이름을 태운 뒤로 아무도 안 불러요. 그랬더니 첫 글자가 자꾸 가물가물해요."'],
          choices: [
            { t: '대신 외워 두겠다고 한다', need: { trait: { memory: 1 } }, go: 'remember' },
            { t: '"한 번만 불러 볼게요." 하고 귀에 대고 속삭인다', go: 'whisper' },
            { t: '"다들 잊고 사는 게 낫대요." 하고 말한다', go: 'burnt' },
            { t: '고개를 숙이고 물러난다', go: '@back' }
          ]
        },
        remember: {
          title: '세 글자',
          text: ['여자가 내 귀에 대고 이름을 말했다. 세 글자였다. 두 번 따라 하고, 세 번째는 속으로만 했다.', '"잊어버리면 물어보러 갈게요." 여자가 처음으로 웃었다. {빛:판자는 아궁이에 넣었다.} 이제 쓸 필요가 없었으니까.'],
          choices: [
            { t: '고개를 끄덕인다', do: { flag: 'keptName' }, go: '@back' }
          ]
        },
        whisper: {
          title: '세 글자',
          text: [
            '여자가 판자 위의 글자를 손끝으로 짚어 주었다. 그것을 한 번, 아주 작게 불렀다. 여자의 어깨가 {떨림:크게 들썩였다}.',
            '건너편 집 덧창이 살짝 열렸다가 닫혔다. 누군가 들었다. 아무도 나오지 않았다. 여자는 판자를 품에 안고 "한 번이면 됐어요." 하고 말했다.'
          ],
          choices: [
            { t: '모른 척 걸음을 옮긴다', do: { flag: 'keptName' }, go: '@back' }
          ]
        },
        burnt: {
          title: '가는 연기',
          text: ['"그렇죠." 여자는 반박하지 않았다. 이 마을에서 그 말에 반박하는 사람은 없었다.', '여자는 판자를 들고 식은 빵 가마 쪽으로 걸어갔다. 잠시 뒤 굴뚝에서 {흐려짐:가는 연기가 올라왔다}.'],
          choices: [
            { t: '연기가 흩어질 때까지 본다', do: { know: 'burntSign' }, go: '@back' }
          ]
        },
        guard: {
          title: '등 뒤의 소리',
          text: ['등 뒤에서 숯 긁는 소리가 오래 이어졌다. 이번에는 문지르는 소리가 나지 않았다.', '"다 썼어요." 돌아보니 여자는 판자를 담벼락에 세워 두고 있었다. 글자 쪽이 벽을 향해 있었다. {속삭임:"이렇게 두면 나만 알아요."}'],
          choices: [
            { t: '판자를 한 번 보고 간다', do: { flag: 'keptName' }, go: '@back' }
          ]
        }
      }
    },
    // [추가 2026-11-25] 전투 인카운트 1/5. 외눈 패거리가 길목에 세워 두고 잊어버린 징수꾼. 배고프다. 여정(prologue)에서도 나온다.
    // 분기: 통행세(돈 1) / 빵(→ boss) / 어둠을 타고 둘러 가기(야간 시야 확률, 실패하면 화살 1) / 맞서기(bolter) / 물러나기
    // 전투: 느린 적. 시위를 감는 동안 치거나, 감은 다음엔 방어. 이기면 석궁(crossbow).
    tollBolt: {
      name: '석궁 든 징수꾼',
      types: ['prologue', 'road', 'field', 'person'],
      weight: 3,
      start: 'log',
      scenes: {
        log: {
          title: '길을 막은 통나무',
          text: [
            { art: 'enc_tollBolt' },
            '길 한가운데 통나무가 가로누워 있었다. 그 위에 사내 하나가 앉아 무릎에 석궁을 올려놓고 있었다. {멈춤}끼릭. 어둠 속에서 시위 감는 소리가 한 번 났다.',
            '"통행세. 외눈 대장 길이다." 목소리가 갈라져 있었다. 허리띠 구멍이 세 칸이나 남았다. 사내의 눈은 내 얼굴이 아니라 허리춤의 짐을 보고 있었다.'
          ],
          choices: [
            { t: '동전 하나를 던져 준다', do: { money: -1 }, go: 'paid' },
            // [수정 2026-11-26] 빵만이 아니라 식량(tag food)이면 무엇이든 — 작가 요청
            { t: '먹을 것을 반으로 갈라 내민다', do: { food: -1 }, go: 'fed' },
            {
              t: '어둠을 타고 길가 덤불로 둘러 간다',
              do: { time: 30 },
              chance: { p: 0.5, trait: 'night', win: 'sneak', lose: 'shot' }
            },
            {
              t: '맞선다',
              battle: { enemy: 'bolter', win: 'won', fled: 'away', talked: 'calm', gone: 'ran' }
            },
            { t: '두 손을 들어 보이고 물러난다', go: 'away' }
          ]
        },
        paid: {
          title: '통행세',
          text: ['사내는 동전을 깨물어 보고 한참 손바닥에 올려 두었다. "사흘 만이야. 지나간 사람." 그러고는 통나무에서 내려와 길을 비켰다. {속삭임:"대장한테는 둘 받았다고 할게."}'],
          choices: [{ t: '통나무를 넘어간다', go: '@back' }]
        },
        fed: {
          title: '반쪽 빵',
          text: [
            // [수정 2026-11-26] 결과 글: 빵 → 먹을 것(무엇을 건넸든 맞게)
            '사내는 그것을 받자마자 석궁을 내려놓았다. 씹는 소리만 한참 났다. 다 먹고 나서야 부끄러운 듯 입가를 훔쳤다.',
            '"외눈 대장은 오른쪽을 못 봐." 사내가 묻지도 않은 말을 했다. "{천천히:나를 여기 세워 둔 것도, 아마 못 본 쪽에 두고 잊은 거겠지.}"'
          ],
          choices: [
            { t: '고개를 끄덕이고 지나간다', do: { know: 'boss' }, go: '@back' }
          ]
        },
        sneak: {
          title: '덤불 속',
          text: ['가시덤불이 소매를 잡아당겼다. 숨을 죽이고 한 걸음씩 옮겼다. 통나무 쪽에서 끼릭 소리가 두 번 나다 멎었다. 사내는 이쪽을 보지 않았다. {빛:달을 보고 있었다.}'],
          choices: [{ t: '길로 돌아 나온다', go: '@back' }]
        },
        shot: {
          title: '탁',
          on: { hp: -1 },
          hpDeath: 'bolt',
          text: ['마른 가지가 발밑에서 부러졌다. {번쩍:탁.} 시위 풀리는 소리와 함께 허벅지가 뜨거워졌다. 살은 깊지 않았다. 사내도 쏘고 나서 놀란 얼굴이었다.', '"거, 거기 서!" 사내가 다시 시위를 감기 시작했다. 끼릭, 끼릭. 한 바퀴가 길었다.'],
          choices: [
            {
              t: '감는 동안 덤벼든다',
              battle: { enemy: 'bolter', win: 'won', fled: 'away', talked: 'calm', gone: 'ran' }
            },
            { t: '다리를 끌며 어둠 속으로 달린다', go: 'away' }
          ]
        },
        won: {
          title: '통나무 곁',
          text: ['사내는 통나무에 등을 기대고 주저앉았다. 소매에 꿰맨 외눈 패거리 표식이 반쯤 뜯어져 있었다. 스스로 뜯다 만 것처럼 보였다.'],
          choices: [{ t: '그대로 두고 지나간다', go: '@back' }]
        },
        calm: {
          title: '내려간 석궁',
          text: ['사내가 석궁을 통나무에 기대 세웠다. "가. 아무도 안 지나간 걸로 할게." 지나치는 등 뒤로, 사내가 소매의 표식을 뜯어 내는 소리가 들렸다.'],
          choices: [{ t: '돌아보지 않고 간다', go: '@back' }]
        },
        ran: {
          title: '빈 통나무',
          text: ['통나무 위에는 먹다 만 풀뿌리 한 줌만 남아 있었다. 멀리서 사내가 넘어지는 소리가 났다. 그리고 다시 일어나 뛰는 소리.'],
          choices: [{ t: '통나무를 넘어간다', go: '@back' }]
        },
        away: {
          title: '돌아가는 길',
          text: ['길을 버리고 들판으로 한참 돌아갔다. 끼릭 소리가 등 뒤에서 작아졌다. 신발이 이슬에 흠뻑 젖었다.'],
          choices: [
            { t: '젖은 발로 걷는다', do: { time: 30 }, go: '@back' }
          ]
        }
      }
    },
    // [추가 2026-11-25] 전투 인카운트 2/5. 죽은 주인을 지키는 군견. 배고프고, 외롭다. 여정(prologue)에서도 나온다.
    // 분기: 빵 / 멀찍이 앉아 기다리기(사교성 확률 → 주인 묻어 주기) / 맞서기(wardog) / 멀리 돌아가기
    // 전투: 빠른 적. '몸을 낮추면' 다음에 2. 찌르기라 흉갑·조끼가 잘 받는다. 쓰는 플래그: dogMourned(다음 장용)
    warDog: {
      name: '목줄 끊긴 군견',
      types: ['prologue', 'road', 'field', 'forest', 'beast'],
      weight: 3,
      start: 'guard',
      scenes: {
        guard: {
          title: '길가의 군복',
          text: [
            { art: 'enc_warDog' },
            '길가 풀숲에 군복 입은 사람이 엎어져 있었다. 며칠은 된 듯했다. 그 등 위에 개 한 마리가 턱을 괴고 엎드려 있었다. 가시 박힌 목줄이 끊긴 채 덜렁거렸다.',
            '개가 고개를 들었다. 짖지 않았다. 갈비뼈가 셀 수 있을 만큼 드러나 있었다. 주인의 손 곁에 {떨림:앞발을 꼭 붙이고} 있었다.',
            { if: { with: '*' }, t: '{동행:은} 개를 오래 보았다. 그러고는 아무 말 없이 모자를 고쳐 썼다.' }
          ],
          choices: [
            // [수정 2026-11-26] 빵만이 아니라 식량(tag food)이면 무엇이든 — 작가 요청
            { t: '먹을 것을 던져 준다', do: { food: -1 }, go: 'bread' },
            {
              t: '멀찍이 앉아 기다린다',
              do: { time: 60 },
              chance: { p: 0.5, trait: 'social', win: 'near', lose: 'lunge' }
            },
            {
              t: '맞선다',
              battle: { enemy: 'wardog', win: 'won', fled: '@back', talked: 'near', gone: 'gone' }
            },
            { t: '길을 벗어나 멀리 돌아간다', do: { time: 30 }, go: '@back' }
          ]
        },
        bread: {
          title: '앞발 사이의 빵',
          // [수정 2026-11-26] 결과 글: 빵 → 먹을 것(무엇을 건넸든 맞게)
          text: ['개는 그것을 물고 주인 곁으로 돌아갔다. 먹지 않았다. 주인의 손 곁에 내려놓고, 다시 턱을 괴었다. {천천히:먼저 먹으라는 것이었다.}'],
          choices: [{ t: '조용히 지나간다', go: '@back' }]
        },
        near: {
          title: '킁',
          text: ['한참 만에 개가 일어나 다가왔다. 내 손등 냄새를 맡고, 다시 주인에게로 갔다가, 또 왔다. 몇 번을 그렇게 오갔다. 무언가를 부탁하는 걸음이었다.', '주인의 눈은 아직 뜨여 있었다.'],
          // [수정 2026-11-25] 경고 뒤에는 싸우는 길을 두지 않는다 — 여정 첫 장면에서 죽는 일이 잦아서(check.js 무작위 판에서 '죽음:wardog' 이 많았다)
          choices: [
            { t: '길가에 얕게 묻어 준다', do: { time: 90, flag: 'dogMourned' }, go: 'buried' },
            { t: '눈만 감겨 주고 일어선다', do: { flag: 'dogMourned' }, go: 'eyes' }
          ]
        },
        buried: {
          title: '흙무덤',
          text: ['손에 쥔 것으로 흙을 긁었다. 깊지는 못했다. 개는 내가 흙을 덮는 내내 곁에 앉아 있다가, 다 끝나자 무덤 위에 길게 엎드렸다.', '한참 걸어가다 돌아보았을 때도 개는 그 자리에 있었다. 이번에는 {빛:눈을 감고 자고 있었다}.'],
          choices: [{ t: '흙 묻은 손을 털고 간다', go: '@back' }]
        },
        eyes: {
          title: '감긴 눈',
          text: ['손바닥으로 쓸어내리자 눈이 감겼다. 개가 낑, 하고 한 번 울었다. 처음 낸 소리였다. 그러고는 주인의 어깨에 이마를 기대고 움직이지 않았다.'],
          choices: [{ t: '일어선다', go: '@back' }]
        },
        lunge: {
          title: '송곳니',
          on: { hp: -1 },
          hpDeath: 'wardog',
          text: ['너무 일찍 몸을 일으켰다. 개가 {붉게:팔뚝을 물고} 한 번 흔든 뒤 놓았다. 더 물지는 않았다. 주인 곁으로 돌아가 다시 엎드렸다. 경고였다.'],
          choices: [{ t: '팔을 감싸 쥐고 물러난다', go: '@back' }]
        },
        won: {
          title: '길가의 군복',
          text: ['개는 주인 곁에 쓰러져 있었다. 마지막까지 그쪽으로 기어간 자국이 풀숲에 남았다. 바람이 불었고, {흐려짐:둘 다 움직이지 않았다}.'],
          choices: [{ t: '오래 서 있다가 걷는다', go: '@back' }]
        },
        gone: {
          title: '길가의 군복',
          text: ['개는 절뚝이며 주인 곁에 엎드렸다. 더는 덤비지 않았다. 다만 내가 시야에서 사라질 때까지 눈을 떼지 않았다.'],
          choices: [{ t: '걸음을 옮긴다', go: '@back' }]
        }
      }
    },
    // [추가 2026-11-25] 전투 인카운트 3/5(가장 셈). 전쟁의 불길에 그을린 곰. 아프다. 단서: 탄 냄새, 덴 앞발, 일어서기.
    // 분기: 지혈초를 덴 발 쪽에 던지기 / 빵을 멀리 던지기 / 바람을 읽고 물러나기(직감 필요) / 등을 보이고 달리기(민첩 확률, 실패하면 체력 -1) / 맞서기(bear → 털가죽)
    scorchedBear: {
      name: '그을린 곰',
      // [수정 2026-11-25] scorchedBear: types 에 'prologue' 추가 — 시작의 여정에서도 나오게(여정 인카운트가 '1장 도입 전용'처럼 느껴지지 않도록 섞는다, 작가 요청). 마을·여관과 무관하고 밤길에 어울리는 것만 골랐다
      types: ['forest', 'mountain', 'cave', 'water', 'beast', 'prologue'],
      weight: 2,
      start: 'smoke',
      scenes: {
        smoke: {
          title: '탄 털 냄새',
          text: [
            { art: 'enc_scorchedBear' },
            '개울가에서 탄 털 냄새가 났다. 곰 한 마리가 물에 앞발을 담그고 있었다. 왼쪽 옆구리의 털이 타서 맨살이 번들거렸다. 개울 건너 숲은 지난 전쟁 때 탄 채 아직 검었다.',
            '곰이 고개를 들었다. 앞발을 물에서 빼 들고, {맥박:낮게, 길게} 울었다. 아파서 화가 난 소리였다. 저 덩치가 뒷발로 일어선다면, 그다음은 생각하고 싶지 않았다.'
          ],
          choices: [
            { t: '덴 발 쪽으로 지혈초를 던진다', do: { item: { herb: -1 } }, go: 'herb' },
            // [수정 2026-11-26] 빵만이 아니라 식량(tag food)이면 무엇이든 — 작가 요청
            { t: '먹을 것을 개울 하류로 멀리 던진다', do: { food: -1 }, go: 'bread' },
            { t: '바람을 등지지 않게, 눈을 내리깔고 물러난다', need: { trait: { sense: 1 } }, go: 'wind' },
            {
              t: '등을 보이고 달린다',
              chance: { p: 0.5, trait: 'agility', win: 'outrun', lose: 'swipe' }
            },
            {
              t: '맞선다',
              battle: { enemy: 'bear', win: 'won', fled: '@back', talked: 'eased', gone: 'eased' }
            }
          ]
        },
        herb: {
          title: '풀 냄새',
          text: ['지혈초 뭉치가 곰의 발치에 떨어졌다. 곰은 한참 냄새를 맡더니, 덴 발로 그것을 꾹 짓눌렀다. 으르렁거림이 끙끙거림으로 바뀌었다.', '곰은 나를 한 번 보고, 개울을 건너 탄 숲으로 들어갔다. {빛:절뚝임이 조금 덜했다.}'],
          choices: [{ t: '숨을 내쉰다', go: '@back' }]
        },
        bread: {
          title: '하류',
          // [수정 2026-11-26] 결과 글: 빵 → 먹을 것(무엇을 건넸든 맞게)
          text: ['던진 것이 물살을 타고 떠내려갔다. 곰이 그쪽으로 몸을 돌렸다. 나는 이제 관심 밖이었다. 그 틈에 개울을 건넜다. 등 뒤에서 첨벙거리는 소리가 오래 들렸다.'],
          choices: [{ t: '젖은 바지를 짜며 걷는다', go: '@back' }]
        },
        wind: {
          title: '바람',
          text: ['바람이 곰 쪽에서 불어오고 있었다. 내 냄새는 가지 않는다. 눈을 내리깔고 한 걸음씩 뒤로 물러났다. 곰은 다시 앞발을 물에 담갔다. {천천히:나를 잊어 주었다.}'],
          choices: [
            { t: '숲을 크게 돌아간다', do: { time: 30 }, go: '@back' }
          ]
        },
        outrun: {
          title: '숨',
          text: ['곰은 쫓아오지 않았다. 몇 걸음 따라오다 덴 발을 딛고는 멈춰 섰다. 숨이 목구멍을 긁을 때까지 달리고 나서야 그걸 알았다.'],
          choices: [{ t: '무릎을 짚고 숨을 고른다', go: '@back' }]
        },
        swipe: {
          title: '발톱',
          on: { hp: -1 },
          hpDeath: 'bear',
          text: ['등을 보인 게 잘못이었다. {붉게:발톱이 등을 긁고 지나갔다}. 넘어지며 돌아보니 곰은 덴 발을 들고 비틀거리고 있었다. 저도 그 한 번에 온 힘을 쓴 것이다.'],
          choices: [
            {
              t: '맞선다',
              battle: { enemy: 'bear', win: 'won', fled: '@back', talked: 'eased', gone: 'eased' }
            },
            { t: '기어서라도 물러난다', go: '@back' }
          ]
        },
        eased: {
          title: '개울',
          text: ['곰은 절뚝이며 개울을 건너갔다. 탄 숲 가장자리에서 한 번 멈추어 덴 발을 핥고는, 검은 나무들 사이로 사라졌다.'],
          choices: [{ t: '떨리는 손을 개울물에 담근다', go: '@back' }]
        },
        won: {
          title: '개울',
          text: ['곰이 옆으로 쓰러졌다. 덴 쪽이 위로 왔다. 끝까지 그쪽을 땅에 대지 않으려 했던 것이다. 개울물이 털 사이로 붉게 흘렀다.'],
          choices: [{ t: '등을 돌린다', go: '@back' }]
        }
      }
    },
    // [추가 2026-11-25] 전투 인카운트 4/5. 지난 전장에서 죽은 이들의 갑옷을 벗기는 사내. 외롭다. 죽은 이들에게 이름을 붙여 부른다(이름 없는 마을과 대비).
    // 분기: 물건을 산다(looterShop) / 함께 묻어 준다(가죽 조끼) / 그만두라고 말린다(웅변 확률, 실패하면 싸움) / 맞서기(looter → 사슬 셔츠) / 지나간다
    graveLooter: {
      name: '갑옷 벗기는 사내',
      // [수정 2026-11-25] graveLooter: types 에 'prologue' 추가 — 시작의 여정에서도 나오게(여정 인카운트가 '1장 도입 전용'처럼 느껴지지 않도록 섞는다, 작가 요청). 마을·여관과 무관하고 밤길에 어울리는 것만 골랐다
      types: ['field', 'road', 'cave', 'person', 'prologue'],
      weight: 2,
      start: 'dig',
      scenes: {
        dig: {
          title: '지난해의 전장',
          text: [
            { art: 'enc_graveLooter' },
            '풀이 무릎까지 자란 들판에 녹슨 투구가 띄엄띄엄 박혀 있었다. 그 사이에서 한 사내가 삽으로 흙을 헤집으며 콧노래를 불렀다. 겹쳐 입은 사슬 셔츠가 걸을 때마다 철렁거렸다.',
            '"자네는 이제 \'세 번째 단추\'야." 사내가 뼈만 남은 이에게 말을 걸었다. 그러고는 나를 보고 반갑게 손을 흔들었다. "산 사람이네! {빛:살 거 있어?}"'
          ],
          choices: [
            { t: '사내가 펼쳐 놓은 물건을 본다', shop: 'looterShop' },
            { t: '삽을 하나 더 빌려 함께 묻어 준다', twist: { quiet: '삽자루를 건네받자마자 금이 갔다. 사내는 부러진 자루를 들여다보다가 제 삽으로 다시 땅을 파기 시작했다.' }, do: { time: 60 }, go: 'bury' },
            {
              t: '"죽은 사람 것은 두고 가." 하고 말린다',
              chance: { p: 0.5, trait: 'eloquence', win: 'stop', lose: 'angry' }
            },
            {
              t: '맞선다',
              battle: { enemy: 'looter', win: 'won', fled: '@back', talked: 'talk', gone: '@back' }
            },
            { t: '지나간다', go: '@back' }
          ]
        },
        bury: {
          title: '이름 붙인 무덤',
          text: [
            '사내는 무덤 하나를 덮을 때마다 이름을 불렀다. 세 번째 단추, 왼손 장갑, 웃는 이빨. "진짜 이름은 몰라. 그래도 아무것도 없는 것보다 낫잖아."',
            '마지막 무덤을 덮고 나서 사내가 가죽 조끼 하나를 내밀었다. "이 친구 거야. 자네한테 맞을 거래." {천천히:누가 그랬느냐고는 묻지 않았다.}'
          ],
          choices: [
            { t: '조끼를 받는다', do: { item: { vest: 1 } }, go: '@back' }
          ]
        },
        stop: {
          title: '삽자루',
          text: ['사내의 손이 멈췄다. 한참 삽자루만 내려다보다가, 벗겨 놓은 투구를 하나씩 도로 제자리에 얹었다. "……나 말고는 아무도 안 와서. 말 걸 사람이 이 친구들뿐이라서."', '사내는 겹쳐 입은 사슬 셔츠를 한 벌만 남기고 벗어 무덤 위에 덮었다.'],
          choices: [{ t: '고개를 숙이고 지나간다', go: '@back' }]
        },
        angry: {
          title: '삽자루',
          text: ['"누가 보든 말든!" 사내가 삽을 치켜들었다. 겹친 사슬이 철렁 울렸다. "얘들은 이제 아무것도 필요 없어. 필요한 건 나야!"'],
          choices: [
            {
              t: '맞선다',
              battle: { enemy: 'looter', win: 'won', fled: '@back', talked: 'talk', gone: '@back' }
            },
            { t: '뒷걸음질로 물러난다', go: '@back' }
          ]
        },
        talk: {
          title: '세 번째 단추',
          text: ['삽이 내려갔다. 사내는 시체 하나하나를 가리키며 이야기했다. 누가 웃는 이빨이고, 누가 왼손 장갑인지. 다 듣고 일어서자 사내가 등 뒤에서 말했다. "또 와. {속삭임:자네 이름도 하나 지어 둘게.}"'],
          choices: [{ t: '손을 들어 보이고 간다', go: '@back' }]
        },
        won: {
          title: '지난해의 전장',
          text: ['사내는 시체들 사이에 주저앉아 숨을 몰아쉬었다. "나도 이름 하나 붙여 주게." 대답하지 않자 사내는 스스로 웃었다. 사슬 셔츠 한 벌이 흙 위에 벗겨져 있었다.'],
          choices: [{ t: '들판을 가로질러 간다', go: '@back' }]
        }
      }
    },
    // [추가 2026-11-25] 전투 인카운트 5/5. 주인 없이 마지막 명령만 지키는 빈 갑옷(전쟁이 남긴 것). 외롭다. 아주 느리다.
    // 분기: 길을 비킨다 / "전쟁은 끝났다"(통솔력 필요 → 사슬 셔츠) / 발을 맞춰 함께 걷는다(→ 돈 1) / 맞서기(hollow, 칼이 부러지면 무너진다)
    hollowArmor: {
      name: '혼자 행군하는 갑옷',
      // [수정 2026-11-25] hollowArmor: types 에 'prologue' 추가 — 시작의 여정에서도 나오게(여정 인카운트가 '1장 도입 전용'처럼 느껴지지 않도록 섞는다, 작가 요청). 마을·여관과 무관하고 밤길에 어울리는 것만 골랐다
      types: ['road', 'field', 'mountain', 'monster', 'wonder', 'prologue'],
      weight: 2,
      start: 'march',
      scenes: {
        march: {
          title: '철컥, 철컥',
          text: [{ art: 'enc_hollowArmor' }, '철컥, 철컥. 박자가 너무 정확한 발소리였다. 길 저편에서 갑옷 한 벌이 혼자 걸어왔다. 투구의 눈구멍 안은 {서서히:비어 있었다}.', '갑옷이 내 앞에서 멈췄다. "……암호." 녹슨 목소리였다. 칼자루에 얹은 손가락이 아주 느리게 오므라들었다.'],
          choices: [
            { t: '길가로 비켜서서 지나가게 한다', go: 'pass' },
            { t: '"전쟁은 끝났다. 쉬어." 하고 명령한다', need: { trait: { lead: 1 } }, go: 'rest' },
            { t: '옆에 서서 발을 맞춰 함께 걷는다', do: { time: 60 }, go: 'walk' },
            {
              t: '맞선다',
              battle: { enemy: 'hollow', win: 'won', fled: '@back', talked: 'pass', gone: 'fell' }
            }
          ]
        },
        pass: {
          title: '철컥, 철컥',
          text: ['갑옷은 나를 지나쳐 다시 걷기 시작했다. 박자는 조금도 흐트러지지 않았다. 발소리가 들리지 않을 때까지, {천천히:그 등은 한 번도 굽지 않았다}.'],
          choices: [{ t: '가던 길을 간다', go: '@back' }]
        },
        rest: {
          title: '쉬어',
          text: [
            '갑옷이 멈췄다. 한참 그대로 서 있다가, 칼을 칼집에 넣었다. 철컥. 그리고 처음으로 차렷 자세를 풀었다.',
            '이음매가 하나씩 풀리며 갑옷이 길 위에 내려앉았다. 투구가 마지막으로 굴러와 발치에 멎었다. 가슴판 안쪽에서 아직 쓸 만한 사슬 셔츠가 나왔다. {빛:쉬라는 말을, 누군가 오래 기다린 모양이었다.}'
          ],
          choices: [
            { t: '사슬 셔츠를 챙긴다', do: { item: { chain: 1 } }, go: '@back' }
          ]
        },
        walk: {
          title: '행군',
          text: [
            '발을 맞추자 갑옷은 칼에서 손을 뗐다. 한 시간을 함께 걸었다. 갑옷은 갈림길에서 꺾어 언덕 위 무너진 망루 앞에 섰다. 그리고 거기서 다시는 움직이지 않았다.',
            '망루 아래 돌 틈에 동전 한 닢이 끼어 있었다. 녹슨 군대 동전이었다. 여기가 마지막으로 지키라던 곳이었던 모양이다.'
          ],
          choices: [
            { t: '동전을 집고 경례 비슷한 것을 한다', do: { money: 1 }, go: '@back' }
          ]
        },
        fell: {
          title: '무릎 꿇은 갑옷',
          text: ['칼이 부러지자 갑옷은 그 자리에 무릎을 꿇었다. 지킬 것이 없어진 것이다. 이음매가 하나씩 풀리며 조용해졌다. {흐려짐:끝까지 암호를 묻지 않았다.}'],
          choices: [{ t: '부러진 칼끝을 길가로 치운다', go: '@back' }]
        },
        won: {
          title: '흩어진 갑옷',
          text: ['갑옷은 산산이 흩어졌다. 투구가 굴러와 발치에 멎었다. 안에는 정말로 아무도 없었다. 그래도 어쩐지 고개를 숙이게 되었다.'],
          choices: [{ t: '투구를 길가에 똑바로 세워 둔다', go: '@back' }]
        }
      }
    },
    // [추가 2026-11-25] 여정(prologue) 인카운트 1/2([수정 2026-11-25] 이제 평소 길에서도 나온다). 마을 반대쪽으로 떠나는 피란민의 모닥불. 앞으로 갈 마을의 그림자를 미리 비춘다(여관 주인을 조심하라는 암시).
    // 분기: 불 곁에 앉는다(체력 +1) / 길을 묻는다(여관 암시) / 몰래 짐을 뒤진다(소매치기 필요, 반전) / 지나친다. 주인공의 과거는 정하지 않는다.
    refugeeFire: {
      followUp: 'fordShared',
      name: '모닥불의 피란민',
      // [수정 2026-11-25] refugeeFire: types 에 road·field 추가 — 여정 전용이 아니라 평소 길에서도 만나게(작가 요청)
      types: ['prologue', 'road', 'field', 'person'],
      weight: 3,
      start: 'fire',
      scenes: {
        fordShared: {
          title: '돌 세 개',
          text: ['아이가 내 그림 위에 돌 세 개를 놓았다. "이렇게요?" 고개를 끄덕이자 여자가 내 몫의 국을 가득 떠 주었다.'],
          choices: [{ t: '다시 걸음을 옮긴다', go: '@back' }]
        },
        fire: {
          title: '길가의 모닥불',
          text: [{ art: 'enc_refugeeFire' }, '길에서 조금 비켜난 곳에 모닥불이 있었다. 여자 하나와 노인 하나, 담요를 뒤집어쓴 아이 둘. 수레에는 솥과 이불뿐이었다. 다들 내가 걸어온 쪽으로 가는 길이었다.', '여자가 나를 보더니 냄비를 조금 끌어당겼다. 그러다 다시, {천천히:조금 밀어 주었다}.',
            { if: { flag: 'fordPass', not: 'fordShared' }, t: '아이 하나가 나뭇가지로 흙바닥에 다리를 그렸다. 노인이 한숨을 쉬며 가운데를 지웠다.' }
          ],
          choices: [
            { t: '나뭇가지를 빌려 여울의 위치를 그려 준다', show: { flag: 'fordPass', not: 'fordShared' }, do: { flag: 'fordShared', hp: 1 }, go: 'fordShared' },
            { t: '불 곁에 앉는다', twist: { quiet: '냄비 바닥에서 국자가 달그락거렸다. 여자가 미안한 얼굴로 웃었다. 나도 웃고는 자리를 비켜 주었다.' }, do: { time: 60 }, go: 'sit' },
            { t: '이 길 끝에 무엇이 있느냐고 묻는다', go: 'ask' },
            { t: '다들 조는 틈에 수레를 뒤진다', twist: { quiet: '아이가 뒤척였다. 손을 빼고 기다렸다. 이번에는 노인이 눈을 떴다.', lucky: '솥 밑에서 가느다란 연기가 났다. 이불에 옮겨붙기 전에 불씨를 비벼 껐다. 놀라 일어난 여자가 내 손에 빵을 쥐여 주었다.', reward: { item: { bread: 1 } } }, need: { trait: { steal: 1 } }, go: 'cart' },
            { t: '목례만 하고 지나친다', go: '@back' }
          ]
        },
        sit: {
          title: '길가의 모닥불',
          text: [
            '멀건 국 한 국자를 얻어먹었다. 아이 하나가 어디서 왔느냐고 물었다. "멀리서." 그 말밖에 할 수 없었다. 아이는 그걸로 충분하다는 듯 고개를 끄덕였다.',
            '"우리도 이제 멀리서 온 사람이 될 거야." 노인이 불씨를 뒤적이며 말했다. {빛:몸이 조금 데워졌다.}'
          ],
          choices: [
            { t: '고맙다고 하고 일어선다', do: { hp: 1 }, go: '@back' }
          ]
        },
        ask: {
          title: '길가의 모닥불',
          text: [
            // [수정 2026-11-25] refugeeFire/ask: 여관 주인을 암시하던 경고("주인이 친절하거든요. 너무.")를 뺐다 — 플레이어가 추측하는 재미를 지키려고(작가 요청). 마을을 이미 지나온 뒤에 만나면 말이 조금 달라진다(roadDone)
            { if: { not: 'roadDone' }, t: '"이름 없는 마을." 노인이 대답했다. "거기선 이름을 묻지 말게. 누구한테도." 왜냐고 묻기도 전에 여자가 노인의 소매를 당겼다.' },
            { if: { flag: 'roadDone' }, t: '"자네가 온 쪽엔 이름 없는 마을이 있었지." 노인이 말했다. "거기선 이름을 묻지 말게. 누구한테도." 왜냐고 묻기도 전에 여자가 노인의 소매를 당겼다.' },
            '"우린 더 멀리 가요. 바다가 보이는 데까지." 여자가 불을 보며 덧붙였다. {속삭임:"바다는 아직 아무도 안 태웠대요."}'
          ],
          choices: [{ t: '그 말을 새겨 두고 일어선다', go: '@back' }]
        },
        cart: {
          title: '수레',
          text: [
            '수레 바닥을 더듬었다. 솥, 이불, 바늘 한 쌈. 맨 밑에 천으로 싼 것이 있어 펼쳐 보니, 타다 남은 판자 조각이었다. 숯이 된 글자 두 개만 겨우 남아 있었다.',
            '{멈춤}뒤에서 아이 하나가 눈을 뜨고 나를 보고 있었다. 아무 말도 하지 않았다. 판자를 도로 싸서 제자리에 넣었다. 아이가 다시 눈을 감았다.'
          ],
          choices: [{ t: '빈손으로 길에 돌아온다', go: '@back' }]
        }
      }
    },
    // [추가 2026-11-25] 여정(prologue) 인카운트 2/2([수정 2026-11-25] 이제 평소 길에서도 나온다). 끊어진 다리와 밤의 개울. 지쳐 가는 몸, 도랑으로 이어지는 '젖은 발'의 복선.
    // 분기: 뛰어 건넌다(민첩 확률, 실패하면 체력 -1) / 남은 밧줄을 타고 건넌다(근력 필요) / 여울을 찾는다(직감 필요) / 하류로 돌아간다(기력 -1)
    brokenBridge: {
      followUp: 'fordPass',
      name: '끊어진 다리',
      // [수정 2026-11-25] brokenBridge: types 에 road 추가 — 여정 전용이 아니라 평소 길에서도 만나게(작가 요청)
      types: ['prologue', 'road', 'water', 'wonder'],
      weight: 3,
      start: 'bridge',
      scenes: {
        fordPass: {
          title: '약속한 여울',
          text: ['얕은 물을 건너 맞은편 기슭에도 돌 세 개를 놓았다. 이쪽에서 오는 사람도 알아볼 수 있도록.'],
          choices: [{ t: '다시 걸음을 옮긴다', go: '@back' }]
        },
        bridge: {
          title: '끊어진 다리',
          text: [
            { art: 'enc_brokenBridge' },
            '물소리가 커졌다. 다리는 가운데가 없었다. 양쪽 끝만 남아 서로를 향해 손을 뻗고 있었다. 불에 탄 자국이 난간까지 올라가 있었다.',
            '건너편 기둥에 밧줄 한 가닥이 매여 물속으로 늘어져 있었다. 누군가 건너다 놓은 것인지, 건너다 놓친 것인지는 알 수 없었다.',
            { if: { flag: 'heardFord', not: 'fordPass' }, t: '하류 쪽에 돌 세 개가 나란히 놓여 있었다. 불을 빌리러 왔던 나그네가 그려 준 그대로였다.' }
          ],
          choices: [
            { t: '돌 세 개를 지나 여울로 내려간다', show: { flag: 'heardFord', not: 'fordPass' }, do: { flag: 'fordPass', time: 15 }, go: 'fordPass' },
            {
              t: '도움닫기를 해서 뛰어 건넌다',
              chance: { p: 0.6, trait: 'agility', win: 'jump', lose: 'fall' }
            },
            { t: '밧줄을 끌어당겨 매달려 건넌다', need: { trait: { strength: 1 } }, go: 'rope' },
            { t: '물소리가 얕아지는 곳을 찾는다', need: { trait: { sense: 1 } }, do: { time: 30 }, go: 'ford' },
            { t: '하류로 한참 돌아간다', do: { time: 90, en: -1 }, go: 'around' }
          ]
        },
        jump: {
          title: '건너편',
          text: ['발끝이 건너편 판자에 걸렸다. 판자가 끼익 울었지만 버텨 주었다. 돌아보니 내가 디뎠던 쪽 판자가 {쿵:개울로 떨어졌다}. 이제 이 길로 돌아갈 수는 없다.'],
          choices: [{ t: '앞만 보고 걷는다', go: '@back' }]
        },
        fall: {
          title: '개울',
          on: { hp: -1 },
          text: ['발끝이 판자에 닿았다가 미끄러졌다. 차가운 물이 {떨림:목까지 차올랐다}. 돌에 무릎을 찧었다. 허우적거리며 기어 나오니 건너편이었다. 운이 좋았다고 해야 할지.'],
          choices: [{ t: '물을 뚝뚝 흘리며 걷는다', go: '@back' }]
        },
        rope: {
          title: '밧줄',
          text: ['밧줄은 젖어서 손바닥을 태웠다. 그래도 놓지 않았다. 건너편 기둥을 붙잡고 올라서자, 밧줄 끝에 작은 매듭이 여러 개 지어져 있는 게 보였다. 건너간 사람 수만큼인 것 같았다.'],
          choices: [{ t: '매듭을 하나 더 짓고 간다', go: '@back' }]
        },
        ford: {
          title: '여울',
          text: ['조금 내려가자 물소리가 낮아졌다. 돌이 징검다리처럼 놓여 있었다. 사람이 놓은 돌이었다. {빛:발이 젖지 않았다.}'],
          choices: [{ t: '돌을 밟고 건넌다', go: '@back' }]
        },
        around: {
          title: '하류',
          text: ['한참을 걸어 물이 넓어지는 곳에서 바지를 걷고 건넜다. 발이 얼어붙는 것 같았다. 다리는 무겁고, 길은 아직 남아 있었다.'],
          choices: [{ t: '젖은 발로 걷는다', go: '@back' }]
        }
      }
    },
    // ── [추가 2026-11-26] 잘 고르면 크게 얻는 인카운트 (작가 요청 t16: "선택지를 잘 고르면 큰 이득") ──
    // 이 다섯은 '보상은 작게' 원칙의 예외다(작가가 큰 이득을 원함). 단서가 먼저 나오고, 욕심·성급함에는 손해나 함정. 즉사 없음.
    // 1/5 세 그릇 사당: 받침돌의 글("씻은 손으로, 가장 가벼운 것을")을 읽고 그대로 하면 사당지기의 칼(복스러운) + 체력.
    shrineBowls: {
      once: true, // [수정 2026-11-26] 큰 이득 인카운트는 한 판에 한 번(빼면 길이 한 바퀴 돌 때 다시 나온다)
      name: '세 그릇 사당',
      types: ['road', 'mountain', 'forest', 'treasure', 'wonder', 'prologue'],
      weight: 2,
      start: 'shrine',
      scenes: {
        shrine: {
          title: '세 그릇 사당',
          text: [
            { art: 'enc_shrineBowls' },
            '길가 바위를 파고 앉힌 작은 사당이 있었다. 이끼 낀 석상이 두 손을 앞으로 모아 내밀고 있었다. 그 손 아래 그릇이 셋. 하나엔 동전이 넘치도록 쌓였고, 하나는 비었고, 하나엔 맑은 물이 고여 있었다.',
            '동전 그릇 앞의 이끼만 {떨림:짓뭉개져} 있었다. 손톱으로 긁은 자국이 길게 났다. 물 그릇 곁에는 바가지 하나가 엎어져 있었는데, 바가지 밑은 바싹 말라 있었다. {속삭임:아무도 저걸 쓴 적이 없다.}'
          ],
          choices: [
            { t: '동전을 한 줌 쥔다', twist: { quiet: '돌손이 내려오기 직전 손을 뺐다. 주먹을 펴니 손금에 푸른 녹만 묻어 있었다.', lucky: '손가락 틈으로 동전이 모두 빠져나갔다. 마지막 한 닢만은 석상이 내 손바닥에 꾹 눌러 주었다.', reward: { money: 1 } }, go: 'grab' },
            { t: '석상 받침의 이끼를 걷고 글을 읽는다', do: { time: 15 }, go: 'read' },
            { t: '석상에 고개를 숙이고 지나간다', go: '@back' }
          ]
        },
        read: {
          title: '받침돌의 글',
          text: ['받침돌의 글은 반쯤 이끼에 덮여 있었다. 손톱으로 긁어내니 이렇게 읽혔다. {천천히:"씻은 손으로, 가장 가벼운 것을."}', '그 아래 더 작은 글씨가 있었다. {속삭임:"쥐는 손은 돌이 쥔다."}'],
          choices: [
            { t: '바가지로 물을 떠 손을 씻는다', go: 'wash' },
            { t: '손은 그대로 두고 빈 그릇에 동전 한 닢을 놓는다', do: { money: -1 }, go: 'dirty' },
            { t: '물러난다', go: '@back' }
          ]
        },
        wash: {
          title: '씻은 손',
          text: ['물은 차갑지 않았다. 손을 담그자 손금 사이로 {빛:희미한 빛}이 번졌다. 석상의 눈가에서 이끼가 한 꺼풀 떨어졌다. 무언가를 기다리는 얼굴이었다.'],
          choices: [
            { t: '빈 그릇에 동전 한 닢을 놓는다', do: { money: -1 }, go: 'gift' },
            { t: '빈 그릇에 먹을 것을 놓는다', do: { food: -1 }, go: 'heavy' },
            { t: '동전 그릇에서 한 닢을 집어 빈 그릇으로 옮긴다', go: 'grab' },
            { t: '아무것도 놓지 않고 손만 모은다', go: 'nothing' }
          ]
        },
        gift: {
          title: '맑은 소리',
          on: { hp: 2, weapon: { id: 'shrineblade', affix: 'lucky' } },
          text: [
            '동전이 그릇 바닥에 닿자 {물결:땡,} 맑은 소리가 길게 울렸다. 석상의 두 손이 천천히 벌어졌다. 모은 손바닥 사이 이끼 속에 칼 한 자루가 누워 있었다. 한 번도 녹슨 적이 없는 날이었다.',
            '칼자루를 쥐자 다친 데가 {빛:덜 아팠다}. 동전 그릇의 동전들이 바스락 소리를 내며 이끼로 돌아갔다.'
          ],
          choices: [{ t: '석상에 절하고 떠난다', go: '@back' }]
        },
        grab: {
          title: '돌의 손',
          on: { hp: -1, en: -2 },
          text: ['손가락이 동전에 닿는 순간 석상의 두 손이 {쿵:내려앉았다}. 돌 손바닥이 손등을 짓눌렀다. 한참을 비틀고서야 빠져나왔다. 쥐었던 동전은 동전이 아니라 {흐려짐:뭉친 이끼}였다. 손끝에서 부스러졌다.'],
          choices: [{ t: '손등을 감싸 쥐고 떠난다', go: '@back' }]
        },
        heavy: {
          title: '돌려주지 않는 그릇',
          text: ['그릇은 받은 것을 돌려주지 않았다. 석상은 꼼짝도 하지 않았다. {흐려짐:너무 무거웠던 걸까.}'],
          choices: [{ t: '빈손으로 떠난다', go: '@back' }]
        },
        dirty: {
          title: '엎어진 물',
          text: ['동전이 그릇에 닿기도 전에 물 그릇이 {쿵:엎어졌다}. 젖은 이끼가 동전을 삼켰다. 석상은 아무것도 내주지 않았다.'],
          choices: [{ t: '젖은 소매를 털고 떠난다', go: '@back' }]
        },
        nothing: {
          title: '모은 손',
          on: { en: 1 },
          text: ['한참 손을 모으고 서 있었다. 석상도 손을 모으고 있었다. 둘 다 아무것도 내려놓지 않았다. 그래도 {빛:숨이 조금 고르게 되었다}.'],
          choices: [{ t: '고개를 숙이고 떠난다', go: '@back' }]
        }
      }
    },
    // [추가 2026-11-26] 2/5 다리를 저는 나그네: 피는 왼쪽 무릎, 감싸 쥐는 건 오른쪽 무릎, 흙 없는 신발. 붕대를 갈아 주겠다고 하면 거짓이 드러나고,
    // 놓아주면 도적 떼의 은닉처(돈 +4, 질긴 사슬 셔츠, 기름 단지, 지혈초). 따라가면 털리고, 둘 다 가지려 하면 싸움.
    limpingMan: {
      once: true, // [수정 2026-11-26] 큰 이득 인카운트는 한 판에 한 번(빼면 길이 한 바퀴 돌 때 다시 나온다)
      name: '다리를 저는 나그네',
      types: ['road', 'field', 'forest', 'person', 'prologue'],
      weight: 2,
      start: 'call',
      scenes: {
        call: {
          title: '길가의 부름',
          text: [
            { art: 'enc_limpingMan' },
            '"거기, 이보시오!" 길가 바위에 사내가 주저앉아 있었다. 바지를 찢어 감은 붕대에 피가 배어 있었다. "도적 떼에 당했소. 저 언덕 너머에 내 수레가 있소. 부축만 해 주면 사례하리다. {빛:넉넉히.}"',
            '피는 {떨림:왼쪽} 무릎에 배어 있었다. 사내가 일어서려다 주저앉으며 감싸 쥔 것은 {천천히:오른쪽} 무릎이었다. 신발에는 흙 한 점 묻어 있지 않았다.'
          ],
          choices: [
            { t: '어깨를 내주고 언덕 너머로 간다', do: { time: 30 }, go: 'hill' },
            { t: '붕대부터 새로 감아 주겠다고 한다', go: 'bandage' },
            { t: '돌아보지 않고 지나간다', go: '@back' }
          ]
        },
        hill: {
          title: '언덕 너머',
          text: ['언덕 너머에 수레는 없었다. 덤불 둘이 일어섰다. 사내가 내 어깨에서 팔을 풀고 {빠르게:멀쩡한 두 다리로} 물러났다. "미안하게 됐소. 짐만 두고 가시오."'],
          choices: [
            { t: '가진 돈을 내려놓는다', go: 'robbed' },
            {
              t: '맞선다',
              battle: { enemy: 'thug', win: 'beat', fled: 'run', talked: 'calm', gone: 'beat' }
            },
            { t: '뒤돌아 언덕을 뛰어 내려간다', go: 'run' }
          ]
        },
        bandage: {
          title: '풀리지 않는 붕대',
          text: ['"아니, 괜찮소, 괜찮아." 사내가 무릎을 끌어안았다. 붕대 끝을 잡자 사내의 손이 {떨림:허리춤}으로 갔다. 칼이 아니라 호루라기였다. 눈이 언덕 쪽을 힐끔 보았다.'],
          choices: [
            { t: '호루라기를 낚아채고 낮게 묻는다. "몇 명이지?"', go: 'confess' },
            { t: '모른 척 붕대를 감아 주고 일어선다', go: '@back' },
            { t: '호루라기를 빼앗아 불어 버린다', go: 'whistle' }
          ]
        },
        confess: {
          title: '미끼',
          text: [
            '"둘이오. 아니, 셋. 하나는 늘 자고 있으니 둘이오." 사내의 어깨가 내려갔다. "난 미끼요. 다리도 멀쩡하고." 사내가 붕대를 풀어 던졌다. 묻은 것은 {붉게:닭 피}였다.',
            '"놈들이 지난달 상단 하나를 털었소. 몫은 늘 내 차례에서 끊기지. 놓아주면 은닉처를 알려 주겠소. 언덕 말고, {속삭임:개울가 버드나무 밑.}"'
          ],
          choices: [
            { t: '놓아준다. 버드나무로 간다', do: { time: 30 }, go: 'stash' },
            { t: '은닉처도 알았으니, 사내도 묶어서 끌고 간다', go: 'greedy' },
            { t: '그냥 보내고 가던 길을 간다', go: '@back' }
          ]
        },
        stash: {
          title: '버드나무 밑',
          on: { money: 4, item: { firepot: 1, herb: 2 }, weapon: { id: 'chain', affix: 'sturdy' } },
          text: ['버드나무 뿌리 사이, 흙을 덮은 거적 밑에 상자 하나가 있었다. 동전 주머니, 기름 단지, 약초 묶음, 그리고 기름 먹인 천에 싼 사슬 셔츠. 고리 하나 녹슬지 않았다. {빛:상단 사람의 솜씨였다.}'],
          choices: [{ t: '상자를 비우고 떠난다', go: '@back' }]
        },
        greedy: {
          title: '비명',
          text: ['밧줄을 감자마자 사내가 {번쩍:비명}을 질렀다. 언덕 너머에서 덤불 둘이 일어섰다. 사내가 밧줄을 끌고 그쪽으로 굴렀다.'],
          choices: [
            {
              t: '맞선다',
              battle: { enemy: 'thug', win: 'beat', fled: 'run', talked: 'calm', gone: 'beat' }
            },
            { t: '사내를 놓고 달아난다', go: 'run' }
          ]
        },
        whistle: {
          title: '호루라기',
          text: ['{번쩍:삐이익.} 소리가 언덕을 넘어갔다. 사내가 얼굴을 감싸 쥐었다. "왜 그걸 부시오!" 언덕 너머에서 덤불 둘이 일어섰다.'],
          choices: [
            {
              t: '맞선다',
              battle: { enemy: 'thug', win: 'beat', fled: 'run', talked: 'calm', gone: 'beat' }
            },
            { t: '달아난다', go: 'run' }
          ]
        },
        robbed: {
          title: '털린 주머니',
          on: { money: -3 },
          text: ['주머니를 내려놓았다. 덤불들이 동전을 털어 가고 빈 주머니만 발치에 던졌다. 사내가 붕대를 내게 던졌다. "{흐려짐:이건 공짜요.}"'],
          choices: [{ t: '빈 주머니로 걷는다', go: '@back' }]
        },
        beat: {
          title: '흩어진 도적',
          on: { money: 1 },
          text: ['놈들은 언덕 너머로 흩어졌다. 버려진 자루에 동전 한 닢이 남아 있었다. 미끼 사내도 보이지 않았다. 은닉처는 끝내 알 수 없었다.'],
          choices: [{ t: '숨을 고르고 간다', go: '@back' }]
        },
        calm: {
          title: '내려간 몽둥이',
          text: ['몽둥이가 내려갔다. "됐어, 가." 놈들은 미끼 사내의 뒷덜미를 잡아 끌고 언덕 너머로 사라졌다.'],
          choices: [{ t: '돌아보지 않고 간다', go: '@back' }]
        },
        run: {
          title: '달아난 길',
          on: { en: -1 },
          text: ['한참을 달려서야 멈췄다. 뒤에서 웃음소리가 작아졌다. 숨이 턱까지 찼다.'],
          choices: [{ t: '숨을 고르고 간다', go: '@back' }]
        }
      }
    },
    // [추가 2026-11-26] 3/5 여우 가면의 행상: "거짓말은 안 하지만 한 번만 답한다." 가장 '값진' 것(묵직: 물빛 돌, 값 3)과
    // '해치지 않는' 것(따뜻: 경험 +10 → 바로 특성 고르기)을 가려 묻게 한다. 몰래 하나 더 집으면 저주받음 +1.
    maskTrader: {
      once: true, // [수정 2026-11-26] 큰 이득 인카운트는 한 판에 한 번(빼면 길이 한 바퀴 돌 때 다시 나온다)
      name: '여우 가면의 행상',
      types: ['road', 'field', 'forest', 'person', 'wonder'],
      weight: 2,
      start: 'stall',
      scenes: {
        stall: {
          title: '안개 속 좌판',
          text: [
            { art: 'enc_maskTrader' },
            '안개 낀 길모퉁이에 좌판이 펼쳐져 있었다. 장사꾼은 여우 가면을 쓰고 있었다. 좌판엔 천으로 싼 꾸러미 셋뿐. "고르시오. 값은 하나에 둘." 가면 속 목소리가 웃었다. "나는 거짓말을 하지 않소. 대신 묻는 말에는 {천천히:한 번만} 답하지."',
            '꾸러미 하나는 {쿵:묵직}했고, 하나는 흔들면 {물결:찰랑} 소리가 났고, 하나는 손도 대지 않았는데 {빛:따뜻해} 보였다. 가면의 눈구멍 안쪽은 비어 있었다.'
          ],
          choices: [
            { t: '"가장 값진 건 어느 것이오?"', go: 'askBest' },
            { t: '"어느 것이 나를 해치지 않소?"', go: 'askSafe' },
            { t: '말없이 따뜻한 꾸러미를 산다', do: { money: -2 }, go: 'warm' },
            { t: '여우가 셈하는 틈에 꾸러미 하나를 소매에 넣는다', twist: { quiet: '소매 끝으로 들어온 꾸러미가 반대편 소매로 빠져나가 제자리에 놓였다. 여우는 여전히 셈을 하고 있었다.', lucky: '"그건 덤이오." 여우가 웃었다. 소매 안의 천을 풀어 보니 지혈초 한 줌이 들어 있었다.', reward: { item: { herb: 1 } } }, go: 'steal' },
            { t: '안개 속으로 지나간다', go: '@back' }
          ]
        },
        askBest: {
          title: '값진 것',
          text: ['"묵직한 것." 여우가 곧바로 답했다. 그리고 덧붙였다. {속삭임:"값진 것이 이로운 것은 아니지만. 이건 대답이 아니오, 혼잣말이지."}'],
          choices: [
            { t: '묵직한 꾸러미를 산다', do: { money: -2 }, go: 'heavy' },
            { t: '찰랑이는 꾸러미를 산다', do: { money: -2 }, go: 'slosh' },
            { t: '따뜻한 꾸러미를 산다', do: { money: -2 }, go: 'warm' },
            { t: '사지 않고 떠난다', go: '@back' }
          ]
        },
        askSafe: {
          title: '해치지 않는 것',
          text: ['"따뜻한 것은 당신을 해치지 않소. 찰랑이는 것도." 여우가 고개를 기울였다. "묵직한 것은, {천천히:당신이 들 수 있다면.}"'],
          choices: [
            { t: '묵직한 꾸러미를 산다', do: { money: -2 }, go: 'heavy' },
            { t: '찰랑이는 꾸러미를 산다', do: { money: -2 }, go: 'slosh' },
            { t: '따뜻한 꾸러미를 산다', do: { money: -2 }, go: 'warm' },
            { t: '사지 않고 떠난다', go: '@back' }
          ]
        },
        warm: {
          title: '불 없는 등잔',
          on: { xp: 10, hp: 1 },
          text: [
            '천을 풀자 작은 등잔이 나왔다. 불은 없는데 따뜻했다. 손바닥에 올리자 {서서히:낯선 사람의 기억}이 스며들었다. 수많은 길, 수많은 싸움, 넘어지고 일어선 무릎.',
            '등잔이 식었을 때, 몸은 그것을 {빛:배워 두었다}. 고개를 드니 좌판도 여우도 안개뿐이었다.'
          ],
          choices: [{ t: '빈 등잔을 내려놓고 간다', go: '@back' }]
        },
        heavy: {
          title: '물빛 돌',
          on: { item: { gem: 1 }, en: -1 },
          text: ['천 속에는 주먹만 한 돌이 들어 있었다. 안쪽에서 {물결:물빛}이 일렁였다. 어디서 팔아도 값을 쳐줄 물건이었다. 다만 무거웠다. 들쳐 메자 어깨가 내려앉았다.'],
          choices: [{ t: '돌을 메고 간다', go: '@back' }]
        },
        slosh: {
          title: '찰랑이는 병들',
          on: { item: { tonic: 2, herb: 1 } },
          text: ['쓴 강장제 두 병과 마른 지혈초 한 묶음. 병마개에 여우 발자국이 찍혀 있었다. {빛:손해는 아니었다.}'],
          choices: [{ t: '병을 챙겨 간다', go: '@back' }]
        },
        steal: {
          title: '돌아본 가면',
          on: { trait: { cursed: 1 } },
          text: [
            '꾸러미가 소매에 들어가는 순간 가면이 {번쩍:돌아보았다}. 눈구멍 안쪽은 여전히 비어 있었다. "나는 거짓말을 하지 않소." 여우가 말했다. {떨림:"그러니 이건 저주요."}',
            '소매 속 꾸러미가 재로 바스러졌다. 안개가 걷혔을 때 좌판은 없었다. 등 뒤가 {흐려짐:서늘했다}.'
          ],
          choices: [{ t: '재를 털고 간다', go: '@back' }]
        }
      }
    },
    // [추가 2026-11-26] 4/5 다리 밑의 거인: 달빛이 등에 닿으면 깬다(구름을 기다릴 것). 반짝이는 것은 실에 매인 미끼.
    // 실이 없는 두 가지(무딘 칼 = 억센 / 이끼 망토 = 재빠른) 중 하나만 가져가면 큰 이득. 미끼나 둘 다를 집으면 깨어나 다치고 빈손.
    trollBridge: {
      once: true, // [수정 2026-11-26] 큰 이득 인카운트는 한 판에 한 번(빼면 길이 한 바퀴 돌 때 다시 나온다)
      name: '다리 밑의 거인',
      types: ['water', 'forest', 'mountain', 'cave', 'monster', 'treasure'],
      weight: 2,
      start: 'under',
      scenes: {
        under: {
          title: '다리 밑',
          text: [
            { art: 'enc_trollBridge' },
            '물소리 아래로 {물결:코 고는 소리}가 났다. 돌다리 밑에, 바위인 줄 알았던 것이 숨을 쉬고 있었다. 이끼 덮인 거대한 등. 그 곁에 반짝이는 것들이 쌓여 있었다. 왕관, 은잔, 칼, 그리고 회색 망토 한 벌.',
            '구름이 달을 가릴 때마다 코 고는 소리가 깊어졌다. 달빛이 바위 같은 등에 닿으면 {떨림:소리가 멎었다}. 은잔 몇 개에서 가는 실이 뻗어 나가 거인의 손가락에 감겨 있었다.'
          ],
          choices: [
            { t: '달빛 아래 곧장 다가간다', twist: { quiet: '거인이 돌아누웠다. 커다란 발바닥에 길이 막혔다. 숨소리가 다시 고르게 될 때까지 뒷걸음질쳤다.', lucky: '달빛에 가느다란 실이 반짝였다. 그 끝을 따라가니 풀숲에 떨어진 동전 한 닢이 보였다. 거인은 코만 골았다.', reward: { money: 1 } }, go: 'woke' },
            { t: '구름이 달을 가릴 때를 기다렸다가 다가간다', do: { time: 30 }, go: 'near' },
            { t: '물러난다', go: '@back' }
          ]
        },
        near: {
          title: '무더기 곁',
          text: ['그림자를 타고 무더기 곁에 닿았다. 가까이서 보니 반짝이는 것은 대개 {흐려짐:실에 매인 미끼}였다. 왕관에도, 은잔에도 실이 감겨 있었다. 실이 매이지 않은 것은 두 가지뿐이었다. 날이 무딘 칼 한 자루와, 먼지 앉은 회색 망토.'],
          choices: [
            { t: '왕관을 든다', twist: { quiet: '금칠한 나무껍질이 손안에서 부스러졌다. 은잔이 흔들리다 멎었다. 거인은 깨지 않았다.', lucky: '왕관 안에 끼어 있던 동전 하나가 손바닥에 떨어졌다. 왕관은 살며시 내려놓았다.', reward: { money: 1 } }, go: 'woke' },
            { t: '무딘 칼을 든다', go: 'blade' },
            { t: '회색 망토를 든다', go: 'cloak' },
            { t: '칼과 망토를 둘 다 안아 든다', twist: { quiet: '망토 자락에 칼이 걸렸다. 서로 당기던 두 가닥 실이 팽팽해졌다. 그대로 내려놓고 조용히 물러섰다.', lucky: '망토에서 떨어진 빵을 받아 냈다. 거인이 잠결에 칼과 망토를 끌어안았다. 빵은 내 손에 남았다.', reward: { item: { bread: 1 } } }, go: 'woke' },
            { t: '아무것도 들지 않고 물러난다', go: '@back' }
          ]
        },
        blade: {
          title: '무딘 칼',
          on: { weapon: { id: 'trollblade', affix: 'strong' } },
          text: ['칼은 생각보다 가벼웠다. 날은 무뎠지만 쥔 팔에 {빛:힘이 돌았다}. 거인의 코 고는 소리는 끊기지 않았다. 구름이 다시 걷히기 전에 다리를 벗어났다.'],
          choices: [{ t: '칼을 메고 간다', go: '@back' }]
        },
        cloak: {
          title: '회색 망토',
          on: { weapon: { id: 'mosscloak', affix: 'swift' } },
          text: ['망토를 걷어 드는 데 소리 하나 나지 않았다. 걸치자 발걸음이 {빛:깃털처럼} 가벼워졌다. 거인의 코 고는 소리를 뒤로 하고 다리를 벗어났다.'],
          choices: [{ t: '망토 자락을 여미고 간다', go: '@back' }]
        },
        woke: {
          title: '깨어난 거인',
          on: { hp: -1, en: -2 },
          text: [
            '{쿵:딸랑.} 실이 당겨지며 은잔들이 일제히 울었다. 바위 같은 등이 일어섰다. 거인의 눈이 열리는 소리가 들렸다. 손에 든 것을 내던지고 물로 뛰어들었다.',
            '물살이 나를 한참 떠밀었다. 뭍으로 기어 나왔을 때, 다리 쪽에서는 다시 {흐려짐:코 고는 소리}가 났다.'
          ],
          choices: [{ t: '젖은 몸으로 걷는다', go: '@back' }]
        }
      }
    },
    // [추가 2026-11-26] 5/5 그림자 없는 사범: 전투의 규칙(치켜들면 막기 / 이길 수 없으면 거리 / 손을 든 상대는 치지 않되 다가가지도 않기)을 묻는다.
    // 셋 다 맞히면 근력 +1, 민첩성 +1, 경험 +3. 하나 틀리면 근력 +1. 틀릴 때마다 기력 -1, 마지막에 다가가거나 치면 체력 -1.
    oldMaster: {
      once: true, // [수정 2026-11-26] 큰 이득 인카운트는 한 판에 한 번(빼면 길이 한 바퀴 돌 때 다시 나온다)
      name: '그림자 없는 사범',
      types: ['road', 'field', 'mountain', 'person', 'wonder', 'prologue'],
      weight: 2,
      start: 'meet',
      scenes: {
        meet: {
          title: '이정표 아래',
          text: [{ art: 'enc_oldMaster' }, '갈림길 이정표 아래 늙은 사내가 막대기를 짚고 서 있었다. 달빛 아래인데 발밑에 {흐려짐:그림자가 없었다}.', '"싸울 줄 아는 걸음이로군." 사내가 막대기로 땅을 두드렸다. "세 번 묻겠다. 다 맞히면 내 것을 주지. 틀리면 {붉게:아프게} 가르쳐 주고."'],
          choices: [
            { t: '배우겠다고 한다', go: 'q1' },
            { t: '그림자 없는 사람과는 말을 섞지 않는다', go: '@back' }
          ]
        },
        q1: {
          title: '첫째',
          text: ['사내가 막대기를 머리 위로 {천천히:높이} 치켜들었다. 막대기 끝이 떨렸다. 숨을 한껏 들이쉬는 소리가 났다. "자, 어떻게 하겠나."'],
          choices: [{ t: '막는다', go: 'q2' }, { t: '치켜든 틈에 먼저 친다', go: 'w1' }, { t: '옆으로 굴러 피한다', go: 'w1' }]
        },
        w1: {
          title: '정수리',
          on: { en: -1 },
          text: ['막대기가 정수리에 떨어졌다. 눈앞에 별이 돌았다. "치켜든 것 앞에서는 막는 거다. 다 모은 힘은 피하는 사람보다 빠르다." 사내가 혀를 찼다.'],
          choices: [{ t: '머리를 감싸고 다시 선다', go: 'q2m' }]
        },
        q2: {
          title: '둘째',
          text: ['사내가 막대기를 버리고 바위를 하나 들어 올렸다. 사람 몸통만 한 바위였다. 팔 하나 떨리지 않았다. "이번엔?"'],
          choices: [{ t: '막는다', go: 'w2' }, { t: '바위를 들고 있는 동안 덤벼든다', go: 'w2' }, { t: '물러나 거리를 벌린다', go: 'q3' }]
        },
        q2m: {
          title: '둘째',
          text: ['사내가 막대기를 버리고 바위를 하나 들어 올렸다. 사람 몸통만 한 바위였다. 팔 하나 떨리지 않았다. "이번엔?"'],
          choices: [{ t: '막는다', go: 'w2' }, { t: '바위를 들고 있는 동안 덤벼든다', go: 'w2' }, { t: '물러나 거리를 벌린다', go: 'q3m' }]
        },
        w2: {
          title: '바위',
          on: { en: -1 },
          text: ['바위가 발 앞에 {쿵:떨어졌다}. 흙이 얼굴에 튀었다. "막을 수 없는 건 막는 게 아니야. 살아남는 쪽이 이기는 거다." 사내가 손을 털었다.'],
          choices: [{ t: '흙을 털고 다시 선다', go: 'q3m' }]
        },
        q3: {
          title: '셋째',
          text: ['사내가 무릎을 꿇었다. 두 손을 들었다. "졌다. 살려 주게." 그 소매 끝에서 무언가가 {흐려짐:반짝}였다.'],
          choices: [
            { t: '마지막으로 친다', go: 'bad3' },
            { t: '다가가 손을 잡아 일으킨다', go: 'bad3' },
            { t: '칼을 거두되, 한 걸음 물러서서 지켜본다', go: 'full' }
          ]
        },
        q3m: {
          title: '셋째',
          text: ['사내가 무릎을 꿇었다. 두 손을 들었다. "졌다. 살려 주게." 그 소매 끝에서 무언가가 {흐려짐:반짝}였다.'],
          choices: [
            { t: '마지막으로 친다', go: 'bad3m' },
            { t: '다가가 손을 잡아 일으킨다', go: 'bad3m' },
            { t: '칼을 거두되, 한 걸음 물러서서 지켜본다', go: 'half' }
          ]
        },
        full: {
          title: '사범의 것',
          on: { trait: { strength: 1, agility: 1 }, xp: 3 },
          text: [
            '사내가 소매에서 단검을 꺼내 땅에 꽂았다. "손을 든 놈은 치지 않는다. 그렇다고 다가가지도 않는다." 처음으로 웃었다. "셋 다 맞혔군."',
            '사내가 막대기로 내 어깨를 한 번, 무릎을 한 번 짚었다. 그 자리에 {빛:오래 익힌 몸의 기억}이 남았다. 고개를 들었을 때 이정표 아래에는 막대기 하나만 꽂혀 있었다.'
          ],
          choices: [{ t: '막대기에 고개를 숙이고 간다', go: '@back' }]
        },
        half: {
          title: '사범의 것',
          on: { trait: { strength: 1 } },
          text: ['사내가 소매에서 단검을 꺼내 땅에 꽂았다. "셋 중 둘이면, 반은 주지." 막대기가 내 어깨를 한 번 짚었다. {빛:팔에 힘이 남았다.} 돌아보니 사내는 없었다.'],
          choices: [{ t: '어깨를 주무르며 간다', go: '@back' }]
        },
        bad3: {
          title: '소매 속 단검',
          on: { hp: -1, xp: 3 },
          text: ['소매 속 단검이 팔뚝을 긋고 지나갔다. "손을 든 놈은 치지 않는다. 그렇다고 다가가지도 않는다." 사내는 아쉬운 얼굴이었다. "둘은 맞혔으니, 그만큼은 몸이 기억하겠지." 사내는 안개처럼 흩어졌다.'],
          choices: [{ t: '팔을 싸매고 간다', go: '@back' }]
        },
        bad3m: {
          title: '소매 속 단검',
          on: { hp: -1 },
          text: ['소매 속 단검이 팔뚝을 긋고 지나갔다. "손을 든 놈은 치지 않는다. 그렇다고 다가가지도 않는다." 사내는 고개를 저으며 안개처럼 흩어졌다.'],
          choices: [{ t: '팔을 싸매고 간다', go: '@back' }]
        }
      }
    },
    // [추가 2026-11-27] 피할 수 없는 습격(ambush: true) — 작가 요청: "전투 전에 우회할 길이 많아 긴장감이 없다".
    // 첫 장면의 선택지는 전투 하나뿐이다. 도망·회유는 전투 창 안에서만. 동행의 샛길 선택지(js/companion.js)도 붙지 않는다.
    // 도망치면 그냥 돌아가지 않는다: 무언가를 흘리거나 시간을 잃는다.
    nightWolves: {
      followUp: 'wolfPass',
      name: '어둠 속의 눈',
      types: ['road', 'field', 'forest', 'mountain', 'beast'],
      allyChoice: false,
      repeat: true,
      weight: 2,
      if: { period: ['저녁', '새벽'] },
      start: 'eyes',
      scenes: {
        wolfPass: {
          title: '앞발의 흉터',
          text: ['코끝이 손바닥에 닿았다. 늑대가 돌아서자 양옆의 눈들이 하나씩 숲으로 물러났다. 맨 마지막 눈 두 개는 내가 고개를 넘을 때까지 거기 있었다.'],
          choices: [{ t: '다시 걸음을 옮긴다', go: '@back' }]
        },
        eyes: {
          title: '어둠 속의 눈',
          text: [
            { art: 'enc_nightWolves' },
            '풀벌레 소리가 한꺼번에 멎었다. 멎은 자리에 내 발소리만 남았다. {천천히:바스락, 바스락.} 그런데 발을 멈춰도 바스락 소리는 한 번 더 났다.',
            '길 양옆에서 눈이 켜졌다. 둘, 넷, 여섯. 돌아보니 뒤에도 있었다. 앞으로 나오는 것은 한 마리뿐이었다. {떨림:나머지는 기다렸다.} 먼저 나간 놈이 어떻게 되는지를.',
            { if: { with: '*' }, t: '{동행:이} 말없이 내 등에 등을 맞댔다. 둘이서 원의 안쪽을 보고 섰다.' },
            { if: { flag: 'wolfFriend', not: 'wolfPass' }, t: '앞에 선 놈이 왼발을 살짝 들었다. 덫의 이빨 자국이 털 사이로 희끗했다.' }
          ],
          choices: [
            { t: '덫을 벌려 주던 때처럼 손바닥을 펴 보인다', show: { flag: 'wolfFriend', not: 'wolfPass' }, do: { flag: 'wolfPass' }, go: 'wolfPass' },
            { t: '등을 보이지 않고 마주 선다', battle: { enemy: 'hillwolf', win: 'won', fled: 'fled', talked: 'fed', gone: 'won' } }]
        },
        won: {
          title: '꺼지는 눈',
          text: ['앞에 나섰던 놈이 쓰러지자 눈들이 하나씩 꺼졌다. 무리는 시체를 거두러 오지 않았다. {천천히:어둠은 다시 풀벌레 소리로 차올랐다.}', '손이 한참 동안 떨렸다. 추워서는 아니었다.'],
          choices: [{ t: '불빛이 있는 쪽으로 걷는다', go: '@back' }]
        },
        fed: {
          title: '물고 간 것',
          text: ['늑대가 던져 준 것을 물고 무리에게로 돌아갔다. 눈들이 그것을 둘러싸고 낮게 으르렁거렸다. 나는 그 소리가 멀어질 때까지 뒷걸음질로 걸었다.'],
          choices: [{ t: '등을 돌린다. 이제야', go: '@back' }]
        },
        fled: {
          title: '뒤엉킨 걸음',
          on: { time: 60 },
          text: ['어디로 뛰었는지 모른다. 가시덤불을 몇 번이나 뚫었다. 숨이 끊어질 것 같아 멈췄을 때, 뒤에서 쫓아오는 소리는 없었다.', '길도 없었다. {흐려짐:한참을 헤맨 뒤에야} 아는 길로 나왔다.'],
          choices: [{ t: '숨을 고르고 걷는다', go: '@back' }]
        }
      }
    },
    spearInBrush: {
      name: '덤불 속 창',
      types: ['road', 'forest', 'field', 'person'],
      ambush: true,
      weight: 2,
      start: 'spear',
      scenes: {
        spear: {
          title: '덤불 속 창',
          text: [
            { art: 'enc_spearInBrush' },
            '길가 덤불이 바람도 없이 흔들렸다. 돌아볼 틈도 없었다. {쿵:창끝이 먼저 나왔다.} 옷자락이 찢어지는 소리가 났다.',
            '"짐 내려놔!" 군복 단추가 하나도 없는 사내였다. 창을 쥔 손이 떨렸다. 떨리는 손으로도 창은 찌를 수 있다. {떨림:창끝이 다시 뒤로 당겨졌다.}',
            { if: { with: '*' }, t: '{동행:이} 한 발 늦게 몸을 틀었다. 창끝은 처음부터 나만 노리고 있었다.' }
          ],
          choices: [{ t: '창 자루를 붙잡으려 달려든다', battle: { enemy: 'ragdeserter', win: 'won', fled: 'dropped', talked: 'talked', gone: 'gone' } }]
        },
        won: {
          title: '단추 없는 군복',
          text: ['사내가 주저앉았다. 품에서 굴러나온 것은 딱딱하게 굳은 빵 반 조각과, 아이 손바닥만 한 나무 인형이었다. 인형에는 이름이 새겨져 있었다. 사내의 이름은 아니었다.'],
          choices: [{ t: '인형은 사내의 손에 쥐여 주고 간다', go: '@back' }]
        },
        talked: {
          title: '내려간 창끝',
          text: ['창끝이 땅에 닿았다. 사내는 그대로 서서 울지도 않고 웃지도 않았다. 내가 덤불을 지나칠 때까지 사내는 창을 다시 들지 않았다.'],
          choices: [{ t: '돌아보지 않고 간다', go: '@back' }]
        },
        gone: {
          title: '벗겨진 군화',
          text: ['사내가 덤불 속으로 뛰어들었다. 군화 한 짝이 길 위에 남았다. 밑창이 다 닳아 발가락 자리에 구멍이 나 있었다.'],
          choices: [{ t: '숨을 고르고 걷는다', go: '@back' }]
        },
        dropped: {
          title: '떨어뜨린 것',
          on: { money: -1 },
          text: ['뛰는 동안 허리춤이 가벼워졌다. 돌아보니 사내가 길에 떨어진 주머니를 줍고 있었다. 쫓아오지는 않았다. {흐려짐:그것으로 충분하다는 듯이.}'],
          choices: [{ t: '빈 허리춤을 쥐고 걷는다', go: '@back' }]
        }
      }
    },
    fogLine: {
      name: '안개 속의 줄',
      types: ['forest', 'cave', 'water', 'mountain', 'monster'],
      ambush: true,
      repeat: true,
      weight: 1,
      start: 'line',
      scenes: {
        line: {
          title: '안개 속의 줄',
          text: [
            { art: 'enc_fogLine' },
            '안개가 발목까지 차올랐다. 한 걸음 내딛자 무언가 정강이에 감겼다. 실이었다. 떼어 내려 하자 손바닥에도 붙었다. {천천히:실은 위로 이어져 있었다.}',
            '머리 위에서 나뭇가지가 휘었다. 바람 없이. {떨림:줄 끝의 것이 내려오고 있었다.} 발은 이미 줄에 묶여 있었다.',
            { if: { with: '*' }, t: '돌아보니 {동행}의 발목에도 실이 감겨 있었다. 둘 다 그 자리에서 움직일 수 없었다.' }
          ],
          choices: [{ t: '묶인 발로 버티고 서서 맞는다', battle: { enemy: 'fogspider', win: 'won', fled: 'torn', talked: 'still', gone: 'won' } }]
        },
        won: {
          title: '걷힌 안개',
          text: ['거미가 굴러떨어지자 줄이 한 가닥씩 끊어졌다. 안개가 조금 걷혔다. 걷힌 자리 나뭇가지마다 둘둘 말린 것들이 매달려 있었다. {흐려짐:크기가 제각각이었다.} 개만 한 것도, 사람만 한 것도.'],
          choices: [{ t: '보지 않으려 애쓰며 지나간다', go: '@back' }]
        },
        still: {
          title: '멎은 떨림',
          text: ['숨을 멈추자 줄의 떨림도 멎었다. 거미가 한참 내 위에 매달려 있다가 다리를 거두었다. 나는 날이 밝은 것처럼 느껴질 만큼 오래 서 있었다.'],
          choices: [{ t: '실을 한 올씩 떼어 내고 간다', do: { time: 30 }, go: '@back' }]
        },
        torn: {
          title: '찢긴 소매',
          on: { hp: -1 },
          hpDeath: 'web',
          text: ['소매와 살갗을 같이 찢으며 줄을 뜯어냈다. 정강이에 감긴 실이 끝까지 따라왔다. 안개 밖으로 굴러나와서야 실이 끊겼다.'],
          choices: [{ t: '피가 밴 소매를 감싸고 간다', go: '@back' }]
        }
      }
    },
    starvedPack: {
      followUp: 'dogPass',
      name: '굶은 들개들',
      types: ['road', 'field', 'beast'],
      allyChoice: false,
      repeat: true,
      weight: 2,
      start: 'pack',
      scenes: {
        dogPass: {
          title: '등을 맞댄 채',
          text: ['내가 한 걸음 물러서면 개도 한 걸음 물러섰다. 마지막 들개가 풀 속으로 사라지자 등이 서늘해졌다. 돌아보니 군견은 벌써 저만치서 제 주인에게 돌아가고 있었다.'],
          choices: [{ t: '다시 걸음을 옮긴다', go: '@back' }]
        },
        pack: {
          title: '굶은 들개들',
          text: [
            { art: 'enc_starvedPack' },
            '마른 들판 한가운데였다. 숨을 데가 없다는 걸 깨달은 건 개들이 먼저였다. 낮은 풀 사이로 등뼈들이 오르내렸다. 짖는 놈은 없었다.',
            '맨 앞의 한 마리가 혀를 늘어뜨린 채 다가왔다. 갈비뼈 사이로 숨이 드나드는 게 보였다. {떨림:굶은 짐승은 겁을 먹지 않는다.}',
            { if: { with: '*' }, t: '{동행:와} 나는 서로 등을 맞대고 섰다. 들판 한가운데, 숨을 데는 없었다.' },
            { if: { flag: 'dogMourned', not: 'dogPass' }, t: '등 뒤에서 쇠붙이가 잘게 부딪쳤다. 끊어진 목줄을 단 군견이 내 발치에 와 있었다.' }
          ],
          choices: [
            { t: '군견에게 등을 맡기고 천천히 물러난다', show: { flag: 'dogMourned', not: 'dogPass' }, do: { flag: 'dogPass' }, go: 'dogPass' },
            { t: '무릎을 낮추고 먼저 온 놈을 노려본다', battle: { enemy: 'dog', win: 'won', fled: 'bitten', talked: 'fed', gone: 'won' } }]
        },
        won: {
          title: '흩어진 무리',
          text: ['앞의 놈이 깨갱 하고 나뒹굴자 무리가 흩어졌다. 멀리서 다시 모여 이쪽을 보았지만, 오지는 않았다. 이번에는.'],
          choices: [{ t: '등 뒤를 몇 번이나 돌아보며 간다', go: '@back' }]
        },
        fed: {
          title: '던진 것',
          text: ['개들이 던진 것에 한꺼번에 달려들었다. 서로 물고 뜯는 소리를 뒤로하고 걸었다. {천천히:뛰지는 않았다. 뛰면 쫓아온다.}'],
          choices: [{ t: '천천히 멀어진다', go: '@back' }]
        },
        bitten: {
          title: '종아리',
          on: { hp: -1 },
          hpDeath: 'dog',
          text: ['뛰는 순간 종아리에 이빨이 박혔다. 걷어차고 또 뛰었다. 들판이 끝나는 돌담을 넘고서야 무리가 멈췄다. 담 너머에서 한참을 짖었다.'],
          choices: [{ t: '절뚝이며 걷는다', go: '@back' }]
        }
      }
    },
    looterFirst: {
      name: '먼저 본 사내',
      types: ['road', 'field', 'person'],
      ambush: true,
      weight: 1,
      start: 'saw',
      scenes: {
        saw: {
          title: '먼저 본 사내',
          text: [
            { art: 'enc_looterFirst' },
            '전장이었던 자리를 지나고 있었다. 녹슨 투구들 사이에서 누군가 일어섰다. 쓰러진 병사의 갑옷 끈을 풀던 손이었다.',
            '사내는 나를 보고도 놀라지 않았다. 손에 든 단검을 갑옷에 문질러 닦았다. "그쪽 신발, 아직 쓸 만하네." {떨림:그러고는 걸어왔다.}',
            { if: { with: '*' }, t: '사내의 눈이 {동행}에게 한 번 갔다가 다시 내게 돌아왔다. "둘이면 신발도 두 켤레군."' }
          ],
          choices: [{ t: '단검을 쥔 손목만 본다', battle: { enemy: 'looter', win: 'won', fled: 'shoes', talked: 'talked', gone: 'won' } }]
        },
        won: {
          title: '녹슨 투구들',
          text: ['사내가 투구들 사이에 쓰러졌다. 쓰러진 자리가 잘 어울렸다. 그 생각을 한 게 싫어서, 나는 서둘러 그 들판을 벗어났다.'],
          choices: [{ t: '들판을 벗어난다', go: '@back' }]
        },
        talked: {
          title: '다른 시체',
          text: ['"됐어, 됐어." 사내가 단검을 집어넣었다. "산 사람은 벗기기 귀찮아." 그는 다시 쓰러진 병사 곁에 쪼그려 앉았다. 내 쪽은 보지도 않았다.'],
          choices: [{ t: '지나간다', go: '@back' }]
        },
        shoes: {
          title: '쫓아오지 않는 이유',
          on: { time: 60 },
          text: ['한참을 뛰었다. 사내는 쫓아오지 않았다. 돌아보니 다시 시체 곁에 앉아 있었다. 산 사람보다 죽은 사람이 덜 귀찮다는 듯이.'],
          choices: [{ t: '멀리 돌아서 길로 나온다', go: '@back' }]
        }
      }
    },
    boarRush: {
      name: '덤불을 가르는 소리',
      types: ['forest', 'field', 'mountain', 'beast'],
      ambush: true,
      repeat: true,
      weight: 1,
      start: 'rush',
      scenes: {
        rush: {
          title: '덤불을 가르는 소리',
          text: [
            { art: 'enc_boarRush' },
            '덤불 저편에서 나뭇가지가 연달아 부러졌다. 무언가 큰 것이 곧장 이쪽으로 오고 있었다. 피할 쪽을 고를 틈이 없었다. {쿵:덤불이 터졌다.}',
            '멧돼지였다. 어깨에 부러진 화살대가 박혀 있었다. 누군가 사냥에 실패했고, {떨림:그 값은 내가 치르게 생겼다.}',
            { if: { with: '*' }, t: '"비켜!" {동행}의 외침이 들렸을 때는 이미 늦었다.' }
          ],
          choices: [{ t: '나무를 등지고 버틴다', battle: { enemy: 'boar', win: 'won', fled: 'thrown', talked: 'calm', gone: 'calm' } }]
        },
        won: {
          title: '부러진 화살대',
          text: ['멧돼지가 옆으로 쓰러지며 땅이 울렸다. 어깨의 화살대를 뽑아 보았다. 깃에 사냥꾼의 표식이 칠해져 있었다. 이 짐승을 쫓던 사람은 끝내 오지 않았다.'],
          choices: [{ t: '화살대를 내려놓고 간다', go: '@back' }]
        },
        calm: {
          title: '돌아서는 등',
          text: ['멧돼지가 콧김을 뿜으며 멈춰 섰다. 한참을 노려보더니, 어깨를 비틀며 덤불 속으로 돌아갔다. 부러진 가지들이 그 길을 따라 다시 일어섰다.'],
          choices: [{ t: '나무에 기댄 채 숨을 고른다', go: '@back' }]
        },
        thrown: {
          title: '나동그라짐',
          on: { hp: -1 },
          text: ['몸을 날렸지만 엄니가 허벅지를 스쳤다. 덤불에 처박혔다가 기어 나왔을 때, 멧돼지는 이미 저만치 가고 있었다. 나를 노린 게 아니었다. 길에 서 있었을 뿐이다.'],
          choices: [{ t: '다리를 끌며 걷는다', go: '@back' }]
        }
      }
    },
    // [추가 2026-11-27] 최대 체력·기력을 늘리는 물건을 파는 상인 둘(작가: "마법 상점이나 고급 상점에서는 팔게"). 값이 3이라 돈 대부분이 든다.
    silkCarriage: {
      name: '비단 덮인 마차',
      types: ['road', 'field', 'town', 'person'],
      repeat: true,
      weight: 1,
      start: 'carriage',
      scenes: {
        carriage: {
          title: '비단 덮인 마차',
          text: [
            { art: 'enc_silkCarriage' },
            '길가에 검은 말 두 마리가 끄는 마차가 서 있었다. 바퀴에 진흙 한 점 묻지 않았다. 마부는 보이지 않았고, 비단 휘장 너머에서 향 냄새가 났다.',
            '휘장이 반 뼘쯤 걷혔다. 반지를 여러 개 낀 손가락이 나를 위아래로 훑고는, {천천히:까딱, 하고 불렀다.} "주머니가 가벼워 보이는군. 그래도 보는 건 공짜지."'
          ],
          choices: [
            { t: '휘장 안을 들여다본다', shop: 'silkShop' },
            { t: '고개를 숙이고 지나간다', go: '@back' }
          ]
        }
      }
    },
    bottleWitch: {
      name: '병을 매단 노파',
      types: ['forest', 'water', 'mountain', 'person', 'wonder'],
      repeat: true,
      weight: 1,
      start: 'bottles',
      scenes: {
        bottles: {
          title: '병을 매단 노파',
          text: [
            { art: 'enc_bottleWitch' },
            '나뭇가지마다 작은 병이 매달려 있었다. 바람이 불 때마다 병끼리 부딪쳐 맑은 소리가 났다. 그 아래 그루터기에 노파 하나가 앉아 뜨개질을 하고 있었다.',
            '노파는 고개도 들지 않았다. "{속삭임:살 게 있으면 사고, 없으면 병은 건드리지 말고.}" 병 하나 속에서 작은 빛이 천천히 가라앉았다가, 다시 떠올랐다.'
          ],
          choices: [
            { t: '병들을 둘러본다', shop: 'witchShop' },
            { t: '병 소리를 뒤로하고 간다', go: '@back' }
          ]
        }
      }
    },
    // [추가 2026-11-28] 밤길에서 만나는 여관(작가: 중간에 여관을 발견해서 돈을 내고 안전하게 잘 수도). 아무 일 없이 푹 잔다
    roadsideInn: {
      name: '길가의 불빛',
      allyChoice: false, // [추가 2026-11-28] 동행의 '맡기기' 선택지를 붙이지 않는다
      types: ['road', 'field', 'person'],
      repeat: true,
      weight: 3,
      if: { period: '저녁' },
      start: 'light',
      scenes: {
        light: {
          title: '길가의 불빛',
          text: [
            { art: 'enc_roadsideInn' },
            '어둠 저편에 불빛 하나가 흔들렸다. 다가가 보니 낮은 지붕 아래 등불이 걸린 여관이었다. 처마 밑에 지친 말 한 마리가 서서 졸고 있었다.',
            '문을 열자 장작 냄새가 훅 끼쳤다. 주인이 장부에서 눈을 들었다. "방은 하나 남았소. 동전 한 닢. 문은 안에서 잠가요."',
            { if: { with: '*' }, t: '주인의 눈이 {동행}에게로 옮겨 갔다. "둘이면 좀 좁을 거요. 값은 같고."' }
          ],
          choices: [
            { t: '동전을 내고 방을 잡는다', do: { money: -1, rest: true, timeTo: '07:00' }, go: 'slept' },
            { t: '고개를 젓고 다시 길로 나간다', go: '@back' }
          ]
        },
        slept: {
          title: '잠긴 문',
          on: { hp: 3, en: 5 },
          text: ['빗장을 지르고 누웠다. 벽 너머에서 누군가 코를 골았다. 그 소리가 이상하게 마음을 놓이게 했다. {천천히:눈을 감자마자 아침이었다.}',
            { if: { with: '*' }, t: '눈을 떴을 때 {동행:은} 문 옆에 등을 기대고 앉아 있었다. 밤새 그 자세였는지는 묻지 않았다.' }],
          choices: [{ t: '개운한 몸으로 길을 나선다', go: '@back' }]
        }
      }
    },
    // [추가 2026-11-28] 야영 중에만 나오는 일(장소 camp: 길의 nightVisit 가 이것만 고른다). 작가: 야영에서 자면 도적·야생동물 같은 전투가 날 확률을 더 높게.
    campBandits: {
      name: '모닥불 너머의 그림자',
      types: ['camp', 'person'],
      ambush: true,
      repeat: true,
      weight: 3,
      start: 'shadows',
      scenes: {
        shadows: {
          title: '모닥불 너머의 그림자',
          text: [
            { art: 'enc_campBandits' },
            '눈을 떴을 때 불 건너편에 누군가 앉아 있었다. 얼굴에 숯칠을 한 사내가 내 짐을 무릎에 올려놓고 끈을 풀고 있었다.',
            '눈이 마주쳤다. 사내는 서두르지 않았다. 짐을 내려놓고, 발치의 몽둥이를 집어 들었다. {떨림:"깨지 말지 그랬어."}'
          ],
          choices: [{ t: '불붙은 가지를 쥐고 일어선다', battle: { enemy: 'roadbandit', win: 'won', fled: 'robbed', talked: 'shared', gone: 'won' } }]
        },
        won: {
          title: '꺼져 가는 불',
          text: ['사내가 쓰러지며 숯불이 흩어졌다. 짐은 끈만 풀린 채 그대로였다. 남은 밤 내내 나는 불 앞에 앉아 어둠 쪽을 보았다.'],
          choices: [{ t: '날이 밝기를 기다린다', go: '@back' }]
        },
        shared: {
          title: '불가의 두 사람',
          text: ['사내가 몽둥이를 내려놓고 불 앞에 쪼그려 앉았다. 둘 다 아무 말도 하지 않았다. 동이 트기 전, 사내는 인사도 없이 어둠 속으로 사라졌다. 짐은 무사했다.'],
          choices: [{ t: '재를 덮는다', go: '@back' }]
        },
        robbed: {
          title: '빈 자리',
          on: { food: -1, money: -1 },
          text: ['짐을 버려두고 어둠 속으로 뛰었다. 한참 뒤 돌아왔을 때 불은 꺼져 있었고, 짐 꾸러미는 반쯤 비어 있었다.'],
          choices: [{ t: '남은 것을 챙긴다', go: '@back' }]
        }
      }
    },
    campWolves: {
      name: '불빛 바깥의 눈',
      types: ['camp', 'beast'],
      ambush: true,
      repeat: true,
      weight: 3,
      start: 'ring',
      scenes: {
        ring: {
          title: '불빛 바깥의 눈',
          text: [
            { art: 'enc_campWolves' },
            '모닥불이 작아질수록 원이 좁혀졌다. 불빛이 닿는 끝자락에서 눈들이 깜빡였다. 하나가 앞으로 나왔다. 불이 꺼지기를 기다리지 않기로 한 것이다.'
          ],
          choices: [{ t: '불을 등지고 막아선다', battle: { enemy: 'hillwolf', win: 'won', fled: 'scattered', talked: 'fed', gone: 'won' } }]
        },
        won: {
          title: '물러난 원',
          text: ['앞의 늑대가 쓰러지자 원이 넓어졌다. 나는 마른 가지를 있는 대로 불에 던져 넣었다. 날이 밝을 때까지 불은 꺼지지 않았다.'],
          choices: [{ t: '아침을 맞는다', go: '@back' }]
        },
        fed: {
          title: '물고 간 것',
          text: ['던져 준 것을 물고 늑대들이 어둠 속으로 흩어졌다. 그날 밤 나는 다시 눕지 않았다.'],
          choices: [{ t: '아침을 맞는다', go: '@back' }]
        },
        scattered: {
          title: '버려진 불',
          on: { hp: -1, food: -1 },
          hpDeath: 'wolfpack',
          text: ['불을 버리고 달렸다. 무언가 종아리를 물었다가 놓았다. 날이 밝아 돌아왔을 때, 짐 꾸러미의 먹을 것은 남아 있지 않았다.'],
          choices: [{ t: '절뚝이며 짐을 챙긴다', go: '@back' }]
        }
      }
    },
    campBoar: {
      name: '먹을 것 냄새',
      types: ['camp', 'beast'],
      repeat: true,
      weight: 2,
      start: 'snout',
      scenes: {
        snout: {
          title: '먹을 것 냄새',
          text: [{ art: 'enc_campBoar' }, '킁, 킁. 짐 꾸러미 쪽에서 소리가 났다. 멧돼지 한 마리가 주둥이로 꾸러미를 뒤집고 있었다. 먹을 것 냄새를 맡은 것이다. 불빛에 엄니가 번들거렸다.'],
          choices: [
            { t: '먹을 것 하나를 멀리 던진다', do: { food: -1 }, go: 'gone' },
            { t: '숨을 죽이고 꼼짝하지 않는다', chance: { p: 0.5, trait: 'sense', win: 'gone', lose: 'charge' } },
            { t: '불붙은 가지로 쫓아낸다', battle: { enemy: 'boar', win: 'won', fled: 'charge', talked: 'gone', gone: 'gone' } }
          ]
        },
        gone: {
          title: '멀어지는 발소리',
          text: ['멧돼지는 한참 더 킁킁거리다가 덤불 속으로 사라졌다. 꾸러미는 엉망이 되었지만, 찢어지지는 않았다.'],
          choices: [{ t: '꾸러미를 다시 묶는다', go: '@back' }]
        },
        charge: {
          title: '엄니',
          on: { hp: -1 },
          text: ['멧돼지가 고개를 들더니 곧장 달려들었다. 몸을 굴렸지만 엄니가 옆구리를 긁고 지나갔다. 멧돼지는 그대로 덤불을 뚫고 사라졌다.'],
          choices: [{ t: '옆구리를 감싸 쥔다', go: '@back' }]
        },
        won: {
          title: '쓰러진 멧돼지',
          text: ['멧돼지가 불가에 쓰러졌다. 남은 밤은 고기 굽는 냄새 속에서 지나갔다.'],
          choices: [{ t: '아침을 맞는다', go: '@back' }]
        }
      }
    },
    campTraveler: {
      name: '불을 빌리러 온 사람',
      types: ['camp', 'person'],
      repeat: true,
      weight: 1,
      start: 'knock',
      scenes: {
        knock: {
          title: '불을 빌리러 온 사람',
          text: [{ art: 'enc_campTraveler' }, '"불 좀 같이 씁시다." 어둠 속에서 손을 펴 보이며 나그네 하나가 다가왔다. 빈손이었다. 지팡이도, 짐도 없었다. 그게 오히려 이상했다.'],
          choices: [
            { t: '먹을 것을 나누어 준다', do: { food: -1, xp: 2, flag: 'heardFord' }, go: 'stories' },
            { t: '불가에 앉게 하고 눈을 붙인다', chance: { p: 0.5, trait: 'sense', win: 'watched', lose: 'stolen' } },
            { t: '"다른 데로 가쇼." 하고 돌려보낸다', go: 'sent' }
          ]
        },
        stories: {
          title: '나그네의 이야기',
          text: ['나그네는 먹을 것을 받아 들고 오래 씹었다. 그러고는 밤새 길 이야기를 했다. 어느 다리가 무너졌는지, 어느 마을이 문을 닫았는지. 동이 트자 그가 흙바닥에 돌 세 개를 나란히 놓았다. "불탄 다리가 나오거든 하류에서 이 표식을 찾아요. 거기가 여울이오."'],
          choices: [{ t: '재를 덮는다', go: '@back' }]
        },
        watched: {
          title: '감지 않은 눈',
          text: ['잠든 척 눈을 가늘게 뜨고 있었다. 한밤중, 나그네의 손이 내 꾸러미 쪽으로 슬며시 뻗어 왔다. 내가 몸을 뒤척이자 손이 멈췄다. 새벽에 일어나 보니 나그네는 없었다. 꾸러미는 그대로였다.'],
          choices: [{ t: '꾸러미를 챙긴다', go: '@back' }]
        },
        stolen: {
          title: '가벼워진 꾸러미',
          on: { money: -1 },
          text: ['푹 잤다. 너무 푹. 눈을 뜨니 불은 꺼져 있었고 나그네도 없었다. 꾸러미를 들어 보니 가벼웠다.'],
          choices: [{ t: '혀를 차고 일어난다', go: '@back' }]
        },
        sent: {
          title: '멀어지는 발소리',
          text: ['나그네는 어깨를 으쓱하고 어둠 속으로 돌아갔다. 한동안 그 발소리가 불 주위를 맴도는 것 같았다. 나는 잠들지 못했다.'],
          choices: [{ t: '날이 밝기를 기다린다', go: '@back' }]
        }
      }
    },
    campFox: {
      name: '짐 속의 꼬리',
      types: ['camp', 'beast'],
      repeat: true,
      weight: 1,
      start: 'tail',
      scenes: {
        tail: {
          title: '짐 속의 꼬리',
          text: [{ art: 'enc_campFox' }, '바스락 소리에 눈을 떴다. 짐 꾸러미 입구로 붉은 꼬리 하나가 삐져나와 흔들리고 있었다. 여우였다. 머리는 꾸러미 깊숙이 들어가 있었다.'],
          choices: [
            { t: '꼬리를 잡아챈다', chance: { p: 0.5, trait: 'agility', win: 'caught', lose: 'took' } },
            { t: '먹을 것 하나쯤은 내버려 둔다', go: 'took' }
          ]
        },
        caught: {
          title: '놓친 여우',
          text: ['꼬리를 움켜쥐자 여우가 비명을 지르며 꾸러미에서 튀어나왔다. 입에 물고 있던 것을 떨어뜨리고, 어둠 속으로 사라졌다.'],
          choices: [{ t: '꾸러미를 묶어 베고 눕는다', go: '@back' }]
        },
        took: {
          title: '물려 간 것',
          on: { food: -1 },
          text: ['여우는 무언가를 입에 물고 유유히 어둠 속으로 사라졌다. 꾸러미를 확인해 보니, 하필 제일 맛있는 것이었다.'],
          choices: [{ t: '꾸러미를 묶어 베고 눕는다', go: '@back' }]
        }
      }
    },
    campRain: {
      name: '한밤의 비',
      types: ['camp', 'wonder'],
      repeat: true,
      weight: 1,
      start: 'rain',
      scenes: {
        rain: {
          title: '한밤의 비',
          text: [{ art: 'enc_campRain' }, '이마에 차가운 것이 떨어졌다. 하나, 둘, 그리고 한꺼번에. 모닥불이 치익 소리를 내며 연기만 남겼다.'],
          choices: [
            { t: '나무 밑으로 짐을 끌고 간다', twist: { quiet: '짐을 다 옮기자 거짓말처럼 비가 그쳤다. 젖은 것도 마른 것도 없었다.', lucky: '뿌리 사이가 몸 하나 누일 만큼 움푹했다. 빗소리가 멀어졌다. 눈을 떴을 때는 어깨가 한결 가벼웠다.', reward: { en: 1 } }, go: 'tree' },
            { t: '가지를 엮어 불 위에 지붕을 얹는다', need: { trait: { craft: 1 } }, go: 'roof' }
          ]
        },
        tree: {
          title: '젖은 밤',
          on: { en: -1 },
          text: ['나무 밑도 비를 다 막아 주지는 못했다. 젖은 옷이 살갗에 들러붙었다. 이를 딱딱 부딪치며 날이 밝기를 기다렸다.'],
          choices: [{ t: '젖은 몸을 일으킨다', go: '@back' }]
        },
        roof: {
          title: '가지 지붕',
          text: ['손에 잡히는 가지를 엮어 불 위에 비스듬히 얹었다. 연기가 지붕 밑으로 빠져나가고, 불은 꺼지지 않았다. 빗소리를 들으며 다시 잠들었다.'],
          choices: [{ t: '아침을 맞는다', go: '@back' }]
        }
      }
    },
    // [추가 2026-11-28] 밤길의 여관 둘 더. 문 앞에서는 roadsideInn 과 똑같이 반갑다(작가: 여관 주인이 사실은 살인마일 수도 — 특성으로 파훼).
    quietInn: {
      name: '등불 하나 켜진 여관',
      allyChoice: false,
      types: ['road', 'field', 'person'],
      repeat: true,
      weight: 1,
      if: { period: '저녁' },
      start: 'door',
      scenes: {
        door: {
          title: '길가의 불빛',
          text: [
            { art: 'enc_quietInn' },
            '어둠 저편에 불빛 하나가 흔들렸다. 다가가 보니 등불 하나가 걸린 여관이었다. 마당은 깨끗이 쓸려 있었고, 마구간은 비어 있었다.',
            '주인은 웃는 얼굴이었다. 두툼한 장부를 펼쳐 내밀며 이름을 적으라고 했다. "방은 다 비었소. 동전 한 닢. 손님이 오랜만이라." 앞 장에 이름들이 빼곡했다.',
            { if: { with: '*' }, t: '{동행:은} 장부를 내려다본 채 한동안 움직이지 않았다. 그러고는 아주 작게, 나만 보이게 고개를 저었다.' }
          ],
          choices: [
            { t: '동전을 내고 방을 잡는다', do: { money: -1 }, go: 'room' },
            { t: '장부의 이름들을 다시 본다', need: { trait: { sense: 1 } }, go: 'ledger' },
            { t: '{동행}의 눈길을 따라 장부를 본다', show: { with: '*' }, go: 'ledger' }, // [추가 2026-11-28] 동행 문단
            { t: '고개를 젓고 다시 길로 나간다', go: '@back' }
          ]
        },
        ledger: {
          title: '같은 필체',
          text: ['이름이 모두 달랐다. 그런데 획을 긋는 버릇은 하나였다. 삐침마다 똑같이 끝이 말려 올라갔다. 손님이 직접 쓴 이름이 아니었다. 고개를 들자 주인이 웃는 얼굴 그대로 나를 보고 있었다.'],
          choices: [
            { t: '아무것도 못 본 척 문을 나선다', go: '@back' },
            { t: '"이 이름들, 다 당신 글씨군." 하고 말한다', battle: { enemy: 'innkeeper', win: 'dawn', fled: 'barefoot', talked: 'spared', gone: 'empty' } }
          ]
        },
        room: {
          title: '빗장',
          text: ['방은 깨끗했다. 너무 깨끗했다. 빗장을 지르려다 손이 멈췄다. 걸쇠가 문 바깥쪽에도 하나 더 달려 있었다.'],
          choices: [
            { t: '피곤하다. 그대로 잠든다', go: 'wake' },
            { t: '바깥 걸쇠를 비틀어 못 쓰게 해 둔다', need: { trait: { craft: 1 } }, go: 'jammed' },
            { t: '등불을 끄고 문 옆 어둠에 숨어 기다린다', need: { trait: { night: 1 } }, battle: { enemy: 'innkeeper', win: 'dawn', fled: 'barefoot', talked: 'spared', gone: 'empty' } },
            { t: '{동행}에게 불침번을 부탁하고 눈을 붙인다', show: { with: '*' }, go: 'warned' } // [추가 2026-11-28] 동행 문단
          ]
        },
        warned: {
          title: '흔드는 손',
          text: ['누군가 어깨를 흔들었다. 눈을 뜨자 {동행:이} 손가락을 입술에 대고 있었다. 문고리가 소리 없이 돌고 있었다. 바깥 걸쇠가 걸리는 소리가 났다.'],
          choices: [{ t: '{동행:와} 함께 문이 열리기를 기다린다', battle: { enemy: 'innkeeper', win: 'dawn', fled: 'barefoot', talked: 'spared', gone: 'empty' } }]
        },
        wake: {
          title: '삐걱',
          on: { hp: -1 },
          hpDeath: 'innkeeper',
          text: ['삐걱. 눈을 떴을 때 칼날은 이미 내려오고 있었다. 몸을 굴렸다. 칼끝이 어깨를 가르고 베개에 박혔다. 등불을 든 주인이 칼을 뽑으며 웃었다. "깨면 아프다니까."'],
          choices: [{ t: '침대에서 굴러 떨어지며 맞선다', battle: { enemy: 'innkeeper', win: 'dawn', fled: 'barefoot', talked: 'spared', gone: 'empty' } }]
        },
        jammed: {
          title: '돌아가지 않는 걸쇠',
          text: ['한밤중, 문고리가 소리 없이 돌았다. 걸쇠가 덜컥 걸렸다. 다시, 또 한 번. 이윽고 발소리가 멀어졌다. 나는 동이 트기 전에 창문으로 빠져나왔다. 얕게나마 잠은 잤다.'],
          on: { rest: true, en: 2 },
          choices: [{ t: '뒤돌아보지 않고 걷는다', go: '@back' }]
        },
        dawn: {
          title: '지하실 문',
          text: ['주인이 쓰러진 뒤 여관은 조용했다. 부엌 바닥에 지하실 문이 있었다. 열지 않았다. 열지 않아도 알 수 있었다. 장부의 이름들이 거기 있었다.'],
          choices: [{ t: '등불을 끄고 떠난다', go: '@back' }]
        },
        spared: {
          title: '내려간 칼',
          text: ['칼끝이 내려갔다. 주인은 웃는 얼굴로 뒷걸음질 쳐 부엌 쪽 어둠으로 사라졌다. 나는 짐을 끌어안고 날이 밝을 때까지 마당 한복판에 서 있었다.'],
          choices: [{ t: '여관을 등진다', go: '@back' }]
        },
        empty: {
          title: '빈 여관',
          text: ['주인은 뒷문으로 달아났다. 여관에는 나 혼자 남았다. 그 집에서 다시 잠들 수는 없었다.'],
          choices: [{ t: '밤길로 나선다', go: '@back' }]
        },
        barefoot: {
          title: '맨발',
          on: { time: 60 },
          text: ['신발도 못 신고 창문으로 뛰어내렸다. 발바닥이 돌에 찢기는 것도 몰랐다. 등 뒤의 등불은 끝내 쫓아오지 않았다.'],
          choices: [{ t: '발을 끌며 걷는다', go: '@back' }]
        }
      }
    },
    crowdedInn: {
      name: '북적이는 주막',
      allyChoice: false,
      types: ['road', 'field', 'person'],
      repeat: true,
      weight: 2,
      if: { period: '저녁' },
      start: 'hall',
      scenes: {
        hall: {
          title: '북적이는 주막',
          text: [
            { art: 'enc_crowdedInn' },
            '불빛을 따라가 보니 주막이었다. 문을 열자 노랫소리와 술 냄새가 한꺼번에 쏟아졌다. 늦은 밤인데도 탁자마다 사람이었다.',
            '주인이 손가락 하나를 들어 보였다. "합방이오, 동전 한 닢. 짐은 각자 알아서 챙기고."',
            { if: { with: '*' }, t: '{동행:은} 술 냄새에 얼굴을 찌푸렸다. 그래도 밖보다는 따뜻했다.' }
          ],
          choices: [
            { t: '동전을 내고 짐을 베고 잔다', do: { money: -1, rest: true, timeTo: '07:00' }, go: 'uneasy' },
            { t: '동전을 내고 짐을 발치에 두고 편히 잔다', do: { money: -1, rest: true, timeTo: '07:00' }, chance: { p: 0.5, trait: 'sense', win: 'deep', lose: 'lifted' } },
            { t: '{동행:와} 짐을 사이에 두고 번갈아 잔다', show: { with: '*' }, do: { money: -1, rest: true, timeTo: '07:00' }, go: 'deep' }, // [추가 2026-11-28] 동행 문단
            { t: '술꾼들 틈에 끼어 한잔 얻어 마신다', need: { trait: { social: 1 } }, do: { rest: true, timeTo: '07:00', xp: 2 }, go: 'drunk' },
            { t: '시끄러워서 다시 길로 나간다', go: '@back' }
          ]
        },
        uneasy: {
          title: '짐 베개',
          on: { hp: 2, en: 3 },
          text: ['짐 꾸러미를 베고 누웠다. 목이 뻐근했고 코 고는 소리가 사방에서 들렸다. 그래도 아침까지 아무도 내 짐에 손대지 못했다.'],
          choices: [{ t: '목을 주무르며 길을 나선다', go: '@back' }]
        },
        deep: {
          title: '푹 잔 밤',
          on: { hp: 3, en: 4 },
          text: ['한밤중 누군가 발치를 더듬는 기척에 눈을 떴다. 손이 슬그머니 거두어졌다. 그 뒤로는 아침까지 푹 잤다.'],
          choices: [{ t: '개운한 몸으로 길을 나선다', go: '@back' }]
        },
        lifted: {
          title: '가벼워진 꾸러미',
          on: { hp: 3, en: 4, money: -1 },
          text: ['오랜만에 푹 잤다. 그런데 아침에 꾸러미를 들어 보니 이상하게 가벼웠다. 합방한 손님들은 이미 다 떠나고 없었다.'],
          choices: [{ t: '혀를 차고 길을 나선다', go: '@back' }]
        },
        drunk: {
          title: '술꾼들의 노래',
          on: { hp: 1, en: 1 },
          text: ['술꾼들은 나를 금세 받아들였다. 잔이 돌고 노래가 돌았다. 그 사이로 이런저런 소문이 오갔다. 날이 밝을 무렵에야 탁자에 엎드려 잠들었다. 머리가 깨질 것 같았지만, 들은 것은 남았다.'],
          choices: [{ t: '무거운 머리로 길을 나선다', go: '@back' }]
        }
      }
    },
    // [추가 2026-11-28] 가죽 상인: 천·가죽 방어구와 음식 주머니를 판다. 먹을 것 하나와 동전 하나면 가방을 한 칸 늘려 준다(시간이 흐르고, 그 뒤엔 헤어진다)
    leatherworker: {
      name: '가죽 상인',
      types: ['road', 'field', 'town', 'person'],
      repeat: true,
      weight: 2,
      start: 'stall',
      scenes: {
        stall: {
          title: '가죽 냄새',
          text: [
            { art: 'enc_leatherworker' },
            '길가 나무 사이에 줄을 매고 무두질한 가죽을 널어 둔 사람이 있었다. 시큼한 냄새가 바람을 타고 왔다. 사내는 바늘을 입에 물고 무언가를 꿰매다가, 내 짐 꾸러미를 보고 혀를 찼다.',
            '"그 꾸러미, 터지기 직전이구먼. 먹을 것 하나에 동전 하나면 한 칸 덧대 주지. 그게 아니면 구경이나 하고."'
          ],
          choices: [
            { t: '널어 둔 물건을 구경한다', shop: 'leatherShop' },
            { t: '가방을 손봐 달라고 한다', do: { food: -1, money: -1, bag: 1, time: 120 }, go: 'sewn' },
            { t: '갈 길을 간다', go: '@back' }
          ]
        },
        sewn: {
          title: '덧댄 가죽',
          text: ['사내는 먹을 것을 입에 문 채 바늘을 놀렸다. 해가 한 뼘쯤 기울었을 때, 꾸러미 옆구리에 새 가죽 한 장이 단단히 붙어 있었다. "됐어. 이제 가. 나도 갈 데가 있어서." 사내는 가죽을 둘둘 말아 등에 지고 먼저 떠났다.'],
          choices: [{ t: '든든해진 꾸러미를 메고 걷는다', go: '@back' }]
        }
      }
    }
  },
  enemies: {
    bellCrab: {
      name: '종을 멘 집게',
      art: 'bellCrab',
      desc: '깨진 종을 등딱지 삼아 옆으로 걷는다. 종이 기울면 집게가 나온다.',
      hp: 4,
      en: 3,
      speed: 2,
      grade: 5,
      weak: ['blunt'],
      death: 'bellCrab',
      xp: 2,
      remains: { bellShard: 1 },
      intro: '종 안에서 집게가 부딪친다.',
      actions: [
        { name: '집게질', type: 'body', dmg: 1, w: 3, say: '손가락 굵기의 집게가 발등을 문다.' },
        { name: '종 속으로', type: 'guard', w: 2, say: '다리 열 개가 종 안으로 쏙 들어간다.' },
        { name: '종 들어 올리기', type: 'charge', w: 3, say: '종 밑으로 하얀 배가 보인다.' },
        { name: '낙종', type: 'body', dmg: 3, w: 1, say: '종이 통째로 쏟아진다. 물기둥이 치솟는다.', charged: true }
      ],
      talk: [{ t: '소매를 물에 담가 힘을 뺀다', trait: 'sense', p: 0.6, yes: '집게가 느슨해졌다. 녀석은 빈 소매를 몇 번 만지다 놓았다.', no: '집게가 손목까지 기어 올라왔다.' }],
      fall: '빈 종이 길게 울었다. 속에 박힌 청동 조각 하나가 물가로 굴러 나왔다.'
    },
    inkMoth: {
      name: '글 먹는 나방',
      art: 'inkMoth',
      desc: '날개 양쪽에 서로 다른 필체가 비친다. 마력을 다 쓰면 날아간다.',
      hp: 2,
      en: 2,
      speed: 5,
      grade: 4,
      weak: ['fire'],
      death: 'inkMoth',
      xp: 2,
      remains: { inkWing: 1 },
      intro: '날개 양쪽에 서로 다른 필체가 비친다. 마력을 다 쓰면 날아간다.',
      actions: [
        { name: '먹물 번짐', type: 'magic', dmg: 1, w: 4, say: '검은 얼룩이 눈앞을 덮는다.', en: 1, elem: 'dark' },
        { name: '비늘 털기', type: 'guard', w: 1, say: '마른 종이 부딪치는 소리가 난다.' },
        { name: '책갈피 사이로', type: 'flee', w: 8, say: '모퉁이를 접듯 날개를 접더니 사라진다.', hpBelow: 1 }
      ],
      talk: [{ t: '흙바닥에 길게 글씨를 쓴다', trait: 'focus', p: 0.65, yes: '한 획을 다 먹기도 전에 다음 획으로 옮겨 간다.', no: '더 진한 먹 냄새를 찾고 있다.' }],
      fall: '날개에서 글자들이 후드득 떨어졌다. 한 자만이 날개에 붙은 채 남았다.'
    },
    briarStag: {
      name: '가시관 수사슴',
      art: 'briarStag',
      desc: '뿔에 얽힌 찔레가 눈을 찌른다. 땅을 긁은 뒤 직선으로 달려든다.',
      hp: 4,
      en: 4,
      speed: 3,
      grade: 6,
      weak: ['slash'],
      death: 'briarStag',
      xp: 3,
      remains: { briarFruit: 1 },
      intro: '뿔에 얽힌 찔레가 눈을 찌른다. 땅을 긁은 뒤 직선으로 달려든다.',
      actions: [
        { name: '앞발굽', type: 'body', dmg: 1, w: 3, say: '앞발이 어깨를 내리찍는다.' },
        { name: '땅 긁기', type: 'charge', w: 2, say: '발굽 아래 검은 흙이 패인다.' },
        { name: '가시뿔 돌진', type: 'body', dmg: 3, w: 1, say: '가시관이 허리 높이로 파고든다.', charged: true, elem: 'pierce' },
        { name: '덤불로', type: 'flee', w: 5, say: '사슴이 덤불을 헤치고 달아난다.', hpBelow: 1 }
      ],
      talk: [{ t: '움직이지 않고 뿔에 걸린 가지를 풀어 준다', trait: 'craft', p: 0.55, yes: '가시가 하나씩 빠졌다. 사슴이 이마를 손바닥에 비볐다.', no: '가지가 팽팽해지며 사슴이 몸을 틀었다.' }],
      fall: '덤불에 걸린 뿔 끝에서 붉은 열매 한 송이가 떨어졌다.'
    },
    boneMedic: {
      name: '전장의 봉합사',
      art: 'boneMedic',
      desc: '제 상처부터 꿰매고 돌아오는 떠돌이 군의관. 한 번 쓸 약초가 남아 있다.',
      hp: 4,
      en: 2,
      speed: 3,
      grade: 6,
      weak: ['fire'],
      death: 'boneMedic',
      xp: 3,
      remains: { needleCase: 1 },
      weapon: 'sabre',
      dur: 3,
      items: { herb: 1 },
      intro: '제 상처부터 꿰매고 돌아오는 떠돌이 군의관. 한 번 쓸 약초가 남아 있다.',
      actions: [
        { name: '칼끝', type: 'weapon', dmg: 1, w: 4, say: '작은 칼이 옷솔기를 가른다.' },
        { name: '응급 처치', type: 'item', w: 5, say: '사내가 지혈초를 씹어 제 상처에 붙인다.', item: 'herb' },
        { name: '팔꿈치', type: 'body', dmg: 1, w: 1, say: '팔꿈치로 턱을 밀친다.' },
        { name: '천막 걷기', type: 'flee', w: 3, say: '흰 천이 시야를 가렸다. 사내가 사라졌다.', hpBelow: 1 }
      ],
      talk: [{ t: '진료비 한 닢을 내고 영수증을 요구한다', trait: 'social', p: 0.85, yes: '사내가 영수증을 쓰는 동안 칼은 탁자에 있었다.', no: '"왕진료가 빠졌잖소."', do: { money: -1 } }],
      fall: '천막 뒤로 줄지어 걸린 붕대가 바람에 풀렸다. 가죽 바늘집 하나를 챙겼다.'
    },
    iceChoir: {
      name: '얼어붙은 성가대',
      art: 'iceChoir',
      desc: '여러 목소리가 한곳에 모이면 냉기가 폭발한다. 목소리가 마르면 얼음 손을 뻗는다.',
      hp: 5,
      en: 4,
      speed: 2,
      grade: 7,
      weak: ['fire'],
      death: 'iceChoir',
      xp: 3,
      remains: { frozenNote: 1 },
      intro: '여러 목소리가 한곳에 모이면 냉기가 폭발한다. 목소리가 마르면 얼음 손을 뻗는다.',
      actions: [
        { name: '서리 숨결', type: 'magic', dmg: 1, w: 2, say: '찬 숨이 목구멍을 긁는다.', en: 1, elem: 'ice' },
        { name: '들숨', type: 'charge', w: 4, say: '모든 얼굴이 동시에 숨을 들이켠다.' },
        { name: '겨울 화음', type: 'magic', dmg: 3, w: 1, say: '긴 화음이 뼛속까지 얼린다.', charged: true, en: 2, elem: 'ice' },
        { name: '얼음 손', type: 'body', dmg: 1, w: 2, say: '얼음 손이 멱살을 잡는다.' },
        { name: '침묵', type: 'flee', w: 4, say: '얼음 얼굴이 바위 속으로 가라앉는다.', hpBelow: 1 }
      ],
      talk: [{ t: '빠진 마지막 음을 낮게 흥얼거린다', trait: 'focus', p: 0.5, yes: '빈자리가 내 목소리로 채워졌다.', no: '음이 맞지 않았다. 얼음 사이에 금이 갔다.' }],
      fall: '마지막 음이 깨져 손바닥 위에 떨어졌다. 귀에 대 보니 아직도 가늘게 울렸다.'
    },
    // [추가 2026-11-28] 야영지의 도적(campBandits) · 여관 주인(quietInn). 등급은 js/rules.js GRADE 눈대중
    roadbandit: {
      art: 'roadbandit',
      name: '숯칠한 도적',
      desc: '얼굴에 숯을 칠해 눈만 하얗다. 남의 모닥불에 익숙한 사람이다.',
      hp: 3,
      en: 3,
      speed: 3,
      weak: ['pierce'],
      grade: 4,
      weapon: 'club',
      dur: 3,
      money: 2,
      death: 'campfire',
      remains: { tinderbox: 1 },
      intro: '사내가 몽둥이를 한 손에 늘어뜨리고 불을 돌아 다가온다. 발이 숯불을 밟아도 신경 쓰지 않는다.',
      actions: [
        { name: '몽둥이질', type: 'weapon', dmg: 1, w: 3, say: ['몽둥이가 어깨를 내리친다.', '몽둥이 끝이 갈비뼈를 찌른다.'] },
        { name: '숯불 걷어차기', type: 'body', elem: 'fire', dmg: 1, w: 2, say: '사내가 모닥불을 걷어찬다. 불똥이 얼굴로 쏟아진다.' },
        { name: '몽둥이 치켜들기', type: 'charge', w: 2, say: '사내가 몽둥이를 두 손으로 머리 위까지 치켜든다.' },
        { name: '내리찍기', type: 'weapon', dmg: 2, charged: true, w: 1, say: '몽둥이가 정수리를 향해 떨어진다.' },
        { name: '달아나기', type: 'flee', hpBelow: 1, w: 4, say: '사내가 어둠 속으로 몸을 던진다. 숯 묻은 발자국만 남았다.' }
      ],
      talk: [
        { t: '먹을 것을 불 건너로 던져 준다', do: { food: -1 }, p: 0.6, yes: '사내가 그것을 받아 들고 냄새를 맡는다. 몽둥이가 내려간다.', no: '"그것만으론 안 되지."' },
        { t: '"불은 같이 쓰면 되잖아." 하고 말한다', trait: 'social', p: 0.45, yes: '사내가 잠깐 웃는다. 숯칠 사이로 이가 하얗다.', no: '"내 불이야. 네 짐도."' }
      ],
      fall: '사내가 모닥불 옆에 고꾸라진다. 숯칠한 얼굴 위로 불빛이 흔들렸다.'
    },
    innkeeper: {
      art: 'innkeeper',
      name: '웃는 여관 주인',
      desc: '웃는 얼굴이 한 번도 바뀌지 않는다. 앞치마에 밴 얼룩은 포도주가 아니다.',
      hp: 4,
      en: 3,
      speed: 2,
      weak: ['blunt'],
      grade: 5,
      weapon: 'cleaver',
      dur: 4,
      money: 3,
      death: 'innkeeper',
      remains: { keyring: 1 },
      intro: '주인이 등불을 문틀에 건다. 웃는 얼굴 그대로, 고기 써는 칼을 앞치마에 닦는다. "손님들은 다들 그렇게 놀라더군."',
      actions: [
        { name: '칼질', type: 'weapon', dmg: 1, w: 3, say: ['칼날이 팔뚝을 긋는다.', '칼끝이 옆구리를 스친다.'] },
        { name: '등불 끄기', type: 'guard', w: 2, say: '주인이 등불을 불어 끈다. 어둠 속에서 웃음소리만 들린다.' },
        { name: '칼 높이 들기', type: 'charge', w: 2, say: '주인이 칼을 머리 위로 천천히 들어 올린다. 늘 하던 일처럼.' },
        { name: '내려찍기', type: 'weapon', dmg: 2, charged: true, w: 1, say: '칼이 도마를 내리치듯 떨어진다.' },
        { name: '뒷문으로', type: 'flee', hpBelow: 1, w: 3, say: '주인이 웃는 얼굴 그대로 뒷걸음쳐 부엌 뒷문으로 사라진다.' }
      ],
      talk: [
        { t: '"장부에 내 이름은 안 적혔어." 하고 말한다', trait: 'sense', p: 0.4, yes: '주인의 웃음이 처음으로 멈춘다. 칼끝이 조금 내려간다.', no: '"이제 적으면 되지."' },
        { t: '돈주머니를 통째로 던진다', do: { money: -2 }, p: 0.5, yes: '주인이 주머니를 받아 무게를 가늠한다. "이번 손님은 일찍 가는군."', no: '"돈은 어차피 내 거요."' }
      ],
      fall: '주인이 쓰러진다. 얼굴은 끝까지 웃고 있었다.'
    },
    // [수정 2026-11-26] thug: 체력 4→3(보통 사람). 남기는 것: 빠진 금니(값 2) — 몽둥이가 부러져도 빈손이 되지 않게. 경험 1 — 작가 요청: 이긴 전투에 보상이 없으면 안 되고, 적 체력은 보스도 최대 5
    thug: {
      art: 'thug',
      name: '이 빠진 불량배',
      desc: '자꾸 한쪽 발을 들고 선다.',
      hp: 3,
      en: 3,
      speed: 2,
      weak: ['pierce'], // [추가 2026-11-27] 약점: 준비 동작 중에 맞으면 큰 공격이 끊긴다
      grade: 3, // [추가 2026-11-27] 등급(1~20): 강함의 척도, 게임에는 안 보임(js/rules.js GRADE)
      weapon: 'nailclub',
      dur: 4,
      money: 1,
      death: 'wounds',
      remains: { thugtooth: 1 },
      intro: '사내가 못 박힌 몽둥이를 어깨에 걸친다. 한쪽 발을 디딜 때마다 얼굴을 찡그린다.',
      actions: [
        {
          name: '휘두르기',
          type: 'weapon',
          dmg: 1,
          w: 4,
          say: ['몽둥이가 붕 소리를 내며 어깨를 때린다.', '못 끝이 팔을 긁고 지나간다.']
        },
        { name: '힘 모으기', type: 'charge', w: 2, say: '사내가 두 손으로 몽둥이를 고쳐 쥐고 뒤로 젖힌다.' },
        { name: '내리치기', type: 'weapon', dmg: 2, charged: true, w: 1, say: '몽둥이가 머리를 향해 떨어진다.' },
        { name: '발 감싸쥐기', type: 'guard', w: 2, say: '사내가 아픈 발을 감싸쥐고 깡충거린다. 빈틈인데 어쩐지 때리기 미안하다.' }
      ],
      talk: [
        { t: '"발부터 보자." 하고 말한다', p: 0.6, yes: '사내의 몽둥이가 슬그머니 내려간다.', no: '"내 발은 멀쩡해!" 멀쩡하지 않았다.' }
      ],
      fall: '사내가 벌렁 나자빠진다. "졌다, 졌어." 신발 한 짝이 저만치 굴러간다.'
    },
    // [수정 2026-11-26] boar: 체력 4→3(야생 짐승). 남기는 것: 멧돼지 엄니(값 1). 경험 1 — 작가 요청: 이긴 전투에 보상이 없으면 안 되고, 적 체력은 보스도 최대 5
    boar: {
      art: 'boar',
      name: '어미 멧돼지',
      desc: '새끼들 앞을 막아섰다.',
      hp: 3,
      en: 5,
      speed: 3,
      weak: ['pierce'], // [추가 2026-11-27] 약점: 준비 동작 중에 맞으면 큰 공격이 끊긴다
      grade: 5, // [추가 2026-11-27] 등급(1~20): 강함의 척도, 게임에는 안 보임(js/rules.js GRADE)
      death: 'wounds',
      remains: { tusk: 1 },
      intro: '멧돼지가 콧김을 뿜는다. 등 뒤의 새끼들이 꽥꽥거린다.',
      actions: [
        {
          name: '엄니로 치받기',
          type: 'body',
          dmg: 1,
          w: 4,
          say: ['엄니가 허벅지를 치받는다.', '콧등으로 들이받아 나를 밀어낸다.']
        },
        { name: '땅 긁기', type: 'charge', w: 3, say: '멧돼지가 앞발로 땅을 깊게 긁는다. 달려올 셈이다.' },
        { name: '돌진', type: 'body', dmg: 2, charged: true, w: 1, say: '바위가 굴러오듯 멧돼지가 돌진한다.' },
        { name: '새끼들과 떠나기', type: 'flee', hpBelow: 1, w: 4, say: '멧돼지가 새끼들을 몰고 덤불로 사라진다.' }
      ],
      talk: [
        { t: '무기를 내리고 뒷걸음질 친다', p: 0.5, yes: '멧돼지는 새끼들을 돌아보고 콧김을 거둔다.', no: '멧돼지는 믿지 않는다.' }
      ],
      fall: '멧돼지의 무릎이 꺾인다. 새끼들의 울음이 덤불 속으로 흩어진다.'
    },
    // [수정 2026-11-26] mimic: 체력 4→3. 남기는 것: 반짝이는 경첩(값 1). 경험 1 — 작가 요청: 이긴 전투에 보상이 없으면 안 되고, 적 체력은 보스도 최대 5
    mimic: {
      art: 'mimic',
      bodyElem: 'pierce',
      name: '상자',
      desc: '반듯하게 생겼다. 이빨도 반듯하다.',
      hp: 3,
      en: 4,
      speed: 2,
      weak: ['blunt'], // [추가 2026-11-27] 약점: 준비 동작 중에 맞으면 큰 공격이 끊긴다
      grade: 4, // [추가 2026-11-27] 등급(1~20): 강함의 척도, 게임에는 안 보임(js/rules.js GRADE)
      money: 2,
      items: { tonic: 1 },
      death: 'wounds',
      remains: { hinge: 1 },
      intro: '상자가 뚜껑을 딱딱거린다. 혀가 바닥을 쓸고 지나간다.',
      actions: [
        {
          name: '깨물기',
          type: 'body',
          dmg: 1,
          w: 3,
          say: ['뚜껑이 손가락을 덥석 문다.', '상자가 폴짝 뛰어 무릎을 깨문다.']
        },
        { name: '입 크게 벌리기', type: 'charge', w: 2, say: '상자가 경첩이 찢어져라 입을 벌린다.' },
        { name: '통째로 삼키기', type: 'body', dmg: 3, charged: true, w: 1, say: '눈앞이 캄캄해진다. 머리가 상자 속에 들어갔다.' },
        { name: '뚜껑 닫기', type: 'guard', w: 3, say: '상자가 뚜껑을 꼭 닫고 평범한 상자인 척한다.' }
      ],
      talk: [
        // [수정 2026-11-26] 빵만이 아니라 식량(tag food)이면 무엇이든 — 작가 요청
        { t: '먹을 것을 넣어 준다', do: { food: -1 }, p: 0.9, yes: '상자가 우물거리다 딸꾹질을 한다.', no: '상자는 그것보다 손가락을 원한다.' }
      ],
      fall: '경첩이 떨어져 나가고, 상자가 조용히 열린다.'
    },
    // [추가 2026-11-25] tollBolt 의 적. 느리고, 석궁을 감는 동안(준비 동작)이 빈틈이다. 감은 다음 차례에 큰 한 발. 석궁은 세 발이면 부서진다.
    // [수정 2026-11-26] bolter: 체력 3 그대로. 남기는 것: 쇠 화살촉 꾸러미(값 1) — 석궁이 닳아 없어져도 남게. 경험 1 — 작가 요청: 이긴 전투에 보상이 없으면 안 되고, 적 체력은 보스도 최대 5
    bolter: {
      art: 'bolter',
      name: '석궁 든 징수꾼',
      desc: '허리띠 구멍이 세 칸이나 남는다. 외눈 패거리의 표식을 소매에 꿰맸다.',
      hp: 3,
      en: 2,
      speed: 2,
      weak: ['slash'], // [추가 2026-11-27] 약점: 준비 동작 중에 맞으면 큰 공격이 끊긴다
      grade: 5, // [추가 2026-11-27] 등급(1~20): 강함의 척도, 게임에는 안 보임(js/rules.js GRADE)
      weapon: 'crossbow',
      dur: 3,
      money: 1,
      death: 'bolt',
      remains: { arrowheads: 1 },
      intro: '사내가 통나무에서 일어선다. 끼릭. 석궁 감는 소리가 한 번 났다. 저것은 감는 데 시간이 걸리는 물건이다.',
      actions: [
        {
          name: '시위 감기',
          type: 'charge',
          w: 3,
          say: ['끼릭, 끼릭. 사내가 발로 석궁을 누르고 시위를 감는다. 화살촉이 내 가슴을 찾는다.', '사내가 이를 악물고 크랭크를 돌린다. 손이 떨려 한 바퀴가 길다.']
        },
        {
          name: '쏘기',
          type: 'weapon',
          dmg: 2,
          charged: true,
          w: 1,
          say: ['탁. 시위가 풀리는 소리가 먼저 왔다.', '어둠 속에서 짧은 쇠가 날아든다.']
        },
        {
          name: '개머리로 치기',
          type: 'body',
          dmg: 1,
          w: 2,
          say: ['사내가 석궁 개머리로 어깨를 후려친다.', '가까이 붙자 사내가 개머리를 휘두른다.']
        },
        { name: '통나무 뒤로', type: 'guard', w: 1, say: '사내가 통나무 뒤로 몸을 던진다. 머리만 반쯤 보인다.' },
        { name: '달아나기', type: 'flee', hpBelow: 1, w: 4, say: '사내가 석궁을 끌어안고 어둠 속으로 뛴다. "대장한테 이를 거야!" 이를 대장은 없을 것 같았다.' }
      ],
      talk: [
        // [수정 2026-11-26] 빵만이 아니라 식량(tag food)이면 무엇이든 — 작가 요청
        { t: '먹을 것을 내민다', do: { food: -1 }, p: 0.85, yes: '사내가 석궁을 내려놓고 두 손으로 받는다. 씹는 소리만 한참 났다.', no: '"독 탔지?" 사내가 그것을 걷어찬다.' },
        { t: '통행세를 던져 준다', do: { money: -1 }, p: 0.7, yes: '동전을 깨물어 본 사내가 길을 비킨다. "……가."', no: '"하나로는 안 돼. 대장 몫이 있어."' },
        {
          t: '"외눈은 너를 잊었어." 하고 말한다',
          need: { trait: { eloquence: 1 } },
          trait: 'eloquence',
          p: 0.5,
          yes: '사내의 어깨가 내려앉는다. 석궁 끝이 땅을 향한다. 오래 생각해 온 말을 들은 얼굴이었다.',
          no: '"닥쳐. 대장은 와."'
        }
      ],
      fall: '사내가 무릎을 꿇는다. "사흘을 기다렸어." 누구에게 하는 말인지 몰랐다.'
    },
    // [추가 2026-11-25] warDog 의 적. 빠르다(차례를 두 번씩 가져간다). 몸을 낮추면 다음에 목을 노린다. 송곳니는 찌르기라 흉갑·가죽 조끼가 잘 받는다.
    // [수정 2026-11-26] wardog: 체력 3→2(야생 짐승). 남기는 것: 군견 인식표(값 2). 경험 1 — 작가 요청: 이긴 전투에 보상이 없으면 안 되고, 적 체력은 보스도 최대 5
    wardog: {
      art: 'wardog',
      name: '목줄 끊긴 군견',
      desc: '가시 박힌 군용 목줄이 끊긴 채 덜렁거린다. 갈비뼈가 드러났는데도 주인 곁을 떠나지 않았다.',
      hp: 2,
      en: 3,
      speed: 4,
      weak: ['pierce'], // [추가 2026-11-27] 약점: 준비 동작 중에 맞으면 큰 공격이 끊긴다
      grade: 4, // [추가 2026-11-27] 등급(1~20): 강함의 척도, 게임에는 안 보임(js/rules.js GRADE)
      bodyElem: 'pierce',
      death: 'wardog',
      remains: { dogtag: 1 },
      intro: '군견이 쓰러진 사람의 몸을 넘어 앞으로 나온다. 짖지 않는다. 짖지 않는 개가 더 무섭다는 걸 몸이 먼저 알았다.',
      actions: [
        {
          name: '물기',
          type: 'body',
          dmg: 1,
          w: 3,
          say: ['군견이 낮게 파고들어 종아리를 문다.', '이빨이 팔뚝을 스친다. 훈련받은 입이다.']
        },
        { name: '맴돌기', type: 'guard', w: 2, say: ['군견이 주인의 몸을 등지고 반원을 그린다. 등을 보이지 않는다.'] },
        { name: '몸 낮추기', type: 'charge', w: 2, say: ['군견이 배를 땅에 붙인다. 뒷다리가 접힌다. 목을 보고 있다.'] },
        { name: '목 노리기', type: 'body', dmg: 2, charged: true, w: 1, say: ['군견이 소리 없이 뛰어오른다. 뜨거운 숨이 목에 닿는다.'] },
        { name: '물러나기', type: 'flee', hpBelow: 1, w: 4, say: '군견이 절뚝이며 주인 곁으로 물러나 엎드린다. 그 이상은 오지 않는다.' }
      ],
      talk: [
        // [수정 2026-11-26] 빵만이 아니라 식량(tag food)이면 무엇이든 — 작가 요청
        { t: '먹을 것을 던져 준다', do: { food: -1 }, p: 0.8, yes: '군견이 그것을 물고 주인 곁으로 돌아가 엎드린다. 먹지 않고, 앞발 사이에 놓아둔다.', no: '군견은 그쪽을 보지도 않는다.' },
        { t: '무릎을 꿇고 손바닥을 보인다', trait: 'social', p: 0.4, yes: '군견의 귀가 한쪽만 선다. 이윽고 킁, 하고 내 손 냄새를 맡는다.', no: '으르렁거림이 한 단계 낮아진다. 더 나쁜 신호였다.' }
      ],
      fall: '군견이 주인 곁에 쓰러진다. 끝까지 그쪽으로 기어갔다.'
    },
    // [추가 2026-11-25] scorchedBear 의 적. 이 장에서 가장 센 짐승. 뒷발로 일어서면(준비 동작) 다음에 3을 내리친다 — 막거나, 사슬 셔츠·털가죽처럼 베기를 막는 옷이면 견딘다.
    // 덴 발을 핥는 동안(방어)은 때려도 잘 들어가지 않는다(guard 2).
    // [수정 2026-11-26] bear: 체력 5→4(강한 존재 4~5). 남기는 것: 그을린 털가죽(값 1, 원래). 경험 2 — 작가 요청: 이긴 전투에 보상이 없으면 안 되고, 적 체력은 보스도 최대 5
    bear: {
      art: 'bear',
      name: '그을린 곰',
      desc: '왼쪽 옆구리 털이 타서 맨살이 번들거린다. 앞발 하나를 땅에 제대로 딛지 못한다.',
      hp: 4,
      en: 3,
      speed: 3,
      weak: ['fire'], // [추가 2026-11-27] 약점: 준비 동작 중에 맞으면 큰 공격이 끊긴다
      grade: 7, // [추가 2026-11-27] 등급(1~20): 강함의 척도, 게임에는 안 보임(js/rules.js GRADE)
      guard: 2,
      bodyElem: 'slash',
      death: 'bear',
      xp: 2,
      remains: { furcloak: 1 },
      intro: '탄 털 냄새가 먼저 왔다. 곰이 고개를 들었다. 한쪽 앞발을 들고 선 채, 낮게, 길게 울었다. 아파서 화가 난 소리였다.',
      actions: [
        {
          name: '앞발 후리기',
          type: 'body',
          dmg: 1,
          w: 3,
          say: ['성한 앞발이 옆구리를 후린다. 발톱이 옷을 찢는다.', '곰이 몸을 돌리며 앞발을 휘두른다.']
        },
        { name: '일어서기', type: 'charge', w: 2, say: ['곰이 뒷발로 일어선다. 하늘이 반쯤 가려진다.'] },
        { name: '내리덮치기', type: 'body', dmg: 3, charged: true, w: 1, say: ['곰의 온 무게가 떨어진다.'] },
        {
          name: '덴 발 핥기',
          type: 'guard',
          w: 2,
          say: ['곰이 웅크려 덴 발을 핥는다. 털이 곤두서 있다. 지금은 건드려도 들어가지 않을 것 같다.']
        },
        { name: '물러나기', type: 'flee', hpBelow: 1, w: 4, say: '곰이 절뚝이며 개울을 건너 사라진다. 돌아보지 않는다.' }
      ],
      talk: [
        // [수정 2026-11-26] 빵만이 아니라 식량(tag food)이면 무엇이든 — 작가 요청
        { t: '먹을 것을 멀리 던진다', do: { food: -1 }, p: 0.7, yes: '곰이 그쪽으로 몸을 돌린다. 나는 이제 관심 밖이었다.', no: '던진 것은 개울에 빠졌다. 곰은 그쪽을 보지도 않았다.' },
        {
          t: '덴 발 쪽으로 지혈초를 던진다',
          do: { item: { herb: -1 } },
          p: 0.6,
          yes: '곰이 풀 냄새를 맡더니, 덴 발로 그것을 짓누른다. 으르렁거림이 끙끙거림이 된다.',
          no: '풀은 곰의 콧잔등에 맞고 떨어졌다. 곰이 더 크게 울었다.'
        }
      ],
      fall: '곰이 옆으로 쓰러진다. 덴 쪽이 위로 왔다. 끝까지 그쪽을 땅에 대지 않았다.'
    },
    // [추가 2026-11-25] graveLooter 의 적. 사슬 셔츠를 입어서 방어할 때 잘 버틴다(guard 2). 흙을 쥐면(준비 동작) 다음에 크게 내리친다. 지혈초를 한 번 쓴다.
    // [수정 2026-11-26] looter: 체력 5→3(보통 사람). 남기는 것: 사슬 셔츠(값 2, 원래). 경험 1 — 작가 요청: 이긴 전투에 보상이 없으면 안 되고, 적 체력은 보스도 최대 5
    looter: {
      art: 'looter',
      name: '갑옷 벗기는 사내',
      desc: '죽은 이들의 사슬 셔츠를 세 벌 겹쳐 입었다. 죽은 이들에게 하나씩 이름을 붙여 부른다.',
      hp: 3,
      en: 3,
      speed: 3,
      weak: ['slash'], // [추가 2026-11-27] 약점: 준비 동작 중에 맞으면 큰 공격이 끊긴다
      grade: 4, // [추가 2026-11-27] 등급(1~20): 강함의 척도, 게임에는 안 보임(js/rules.js GRADE)
      guard: 2,
      weapon: 'shovel',
      dur: 5,
      money: 1,
      items: { herb: 1 },
      death: 'looter',
      remains: { chain: 1 },
      intro: '사내가 삽을 고쳐 쥔다. 겹쳐 입은 사슬이 철렁 울렸다. "자네도 벗겨 줄까. 무거워 보이는데."',
      actions: [
        { name: '삽 휘두르기', type: 'weapon', dmg: 1, w: 4, say: ['삽날이 옆구리를 친다.', '삽자루가 정강이를 후린다.'] },
        { name: '흙 쥐기', type: 'charge', w: 2, say: ['사내가 허리를 숙여 흙을 한 움큼 쥔다. 삽은 다른 손에.'] },
        { name: '흙 뿌리고 내려치기', type: 'weapon', dmg: 2, charged: true, w: 1, say: ['흙이 눈으로 날아들고, 그 뒤로 삽날이 떨어진다.'] },
        { name: '사슬 뒤로 웅크리기', type: 'guard', w: 2, say: '사내가 어깨를 웅크린다. 겹친 사슬이 갑각처럼 둥글게 말린다.' },
        { name: '지혈초 쓰기', type: 'item', item: 'herb', w: 2, say: '사내가 죽은 이의 주머니에서 꺼낸 지혈초를 씹는다. "고맙네, 세 번째 단추."' }
      ],
      talk: [
        { t: '"그 사람들 이야기를 해 줘." 하고 말한다', trait: 'social', p: 0.5, yes: '삽이 내려간다. "……이 친구는 말이지." 사내는 한참을 이야기했다.', no: '"이야기는 무슨. 다 죽었는데."' },
        { t: '동전을 던져 준다', do: { money: -1 }, p: 0.5, yes: '"산 사람 돈은 오랜만이군." 사내가 비켜선다.', no: '"죽은 사람 주머니가 더 두둑해."' }
      ],
      fall: '사내가 시체들 사이에 주저앉는다. "나도 이름 하나 붙여 주게." 그러고는 눈을 감았다. 숨은 쉬고 있었다.'
    },
    // [추가 2026-11-25] hollowArmor 의 적. 느리다(속도 2). 칼을 치켜들면 다음에 3. 방패를 세우면 피해를 2 줄인다(guard 2) — 그때는 치지 말고 기다릴 것.
    // 기력이 없어 칼(내구도 5)이 부러지면 멈춘다(달아남 = 무너짐). 마법·불 단지처럼 한 번에 큰 피해가 잘 듣는다.
    // [수정 2026-11-26] hollow: 체력 5→4(강한 존재). 남기는 것: 녹슨 부대 휘장(값 2) — 군도와 따로 늘 남게. 경험 2 — 작가 요청: 이긴 전투에 보상이 없으면 안 되고, 적 체력은 보스도 최대 5
    hollow: {
      art: 'hollow',
      name: '혼자 행군하는 갑옷',
      desc: '투구 안은 비어 있다. 어깨의 문장은 긁혀 지워졌다. 마지막으로 받은 명령만 남았다.',
      hp: 4,
      en: 0,
      speed: 2,
      weak: ['blunt', 'holy'], // [수정 2026-11-28] 망자라 신성에도 약하다
      grade: 6, // [추가 2026-11-27] 등급(1~20): 강함의 척도, 게임에는 안 보임(js/rules.js GRADE)
      guard: 2,
      weapon: 'sabre',
      dur: 5,
      death: 'hollow',
      remains: { insignia: 1 },
      xp: 2,
      intro: '철컥, 철컥. 빈 갑옷이 걸음을 멈추고 이쪽으로 돌아선다. "……암호." 대답이 없자 칼이 칼집에서 나왔다. 아주, 아주 느리게.',
      actions: [
        {
          name: '방패 세우기',
          type: 'guard',
          w: 3,
          say: ['갑옷이 방패를 세운다. 그 뒤가 텅 비어 있다는 걸 알아도, 방패는 방패다.']
        },
        {
          name: '칼 치켜들기',
          type: 'charge',
          w: 2,
          say: ['갑옷이 칼을 머리 위로 들어 올린다. 녹슨 팔꿈치가 끼익 운다. 내려오기까지 한참 걸릴 것이다.']
        },
        { name: '내려베기', type: 'weapon', dmg: 3, charged: true, w: 1, say: ['칼이 떨어진다. 느렸지만, 무거웠다.'] },
        { name: '방패로 밀기', type: 'weapon', elem: 'blunt', dmg: 1, w: 2, say: ['방패 테두리가 가슴을 민다. 숨이 막힌다.'] },
        { name: '무너지기', type: 'flee', hpBelow: 0, w: 9, say: '칼이 부러지자 갑옷이 그 자리에 무릎을 꿇는다. 명령을 지킬 것이 없어진 것이다. 이음매가 하나씩 풀리며, 조용해졌다.' }
      ],
      talk: [
        {
          t: '"전쟁은 끝났다. 쉬어." 하고 명령한다',
          need: { trait: { lead: 1 } },
          trait: 'lead',
          p: 0.7,
          yes: '갑옷이 칼을 칼집에 넣는다. 철컥. 그리고 처음으로, 차렷 자세를 푼다.',
          no: '"……암호." 명령은 암호가 아니었다.'
        },
        { t: '아무 말이나 암호라고 댄다', trait: 'lie', p: 0.3, yes: '투구가 한참 나를 본다. 그러고는 옆으로 한 걸음 비켜선다.', no: '"틀렸다." 칼끝이 다시 올라간다.' }
      ],
      fall: '갑옷이 산산이 흩어진다. 투구가 굴러와 발치에 멎었다. 안에는 정말로 아무도 없었다.'
    },
    // [추가 2026-11-26] 2장 '목적지가 없는 길'의 적(작가 요청: 체력 5 이하, 이기면 팔 것을 남김, 싸우지 않는 길도 있음). 장면에서 battle 로 부른다
    hillwolf: {
      art: 'hillwolf',
      name: '산비탈의 늑대',
      desc: '갈비뼈가 털 위로 드러났다. 무리의 맨 뒤에서 오는 놈이 제일 굶었다.',
      hp: 3,
      en: 3,
      speed: 4,
      weak: ['fire'], // [추가 2026-11-27] 약점: 준비 동작 중에 맞으면 큰 공격이 끊긴다
      grade: 5, // [추가 2026-11-27] 등급(1~20): 강함의 척도, 게임에는 안 보임(js/rules.js GRADE)
      bodyElem: 'pierce',
      death: 'wolfpack',
      remains: { wolfpelt: 1 },
      intro: '바위 그늘에서 눈 두 개가 켜졌다. 이어서 넷, 여섯. 앞으로 나오는 것은 한 마리뿐이었다. 나머지는 기다린다. 먼저 나온 놈이 어떻게 되는지를.',
      actions: [
        {
          name: '물기',
          type: 'body',
          dmg: 1,
          w: 3,
          say: ['늑대가 낮게 파고들어 발목을 문다.', '이빨이 소매를 찢고 지나간다.']
        },
        { name: '맴돌기', type: 'guard', w: 2, say: '늑대가 반원을 그리며 돈다. 뒤쪽 바위에서 다른 눈들이 따라 움직인다.' },
        { name: '웅크리기', type: 'charge', w: 2, say: '늑대가 뒷다리를 접는다. 목덜미 털이 곤두섰다.' },
        { name: '덮치기', type: 'body', dmg: 2, charged: true, w: 1, say: '늑대가 소리 없이 뛰어오른다. 무게가 가슴을 친다.' },
        { name: '물러나기', type: 'flee', hpBelow: 1, w: 4, say: '늑대가 꼬리를 말고 바위 그늘로 물러난다. 다른 눈들도 하나씩 꺼졌다.' }
      ],
      talk: [
        { t: '먹을 것을 멀리 던져 준다', do: { food: -1 }, p: 0.8, yes: '늑대가 그쪽으로 달려가 물고, 무리에게로 돌아간다. 뒤돌아보지 않는다.', no: '늑대는 던진 것보다 던진 손을 본다.' },
        { t: '불붙은 가지를 휘두르며 크게 소리친다', trait: 'strength', p: 0.5, yes: '불똥이 튀자 늑대가 귀를 눕히고 물러선다.', no: '늑대가 불빛 밖에서 기다린다. 가지는 금방 탄다.' }
      ],
      fall: '늑대가 옆으로 쓰러진다. 바위 그늘의 눈들이 한참 이쪽을 보다가, 하나씩 꺼졌다.'
    },
    ragdeserter: {
      art: 'ragdeserter',
      name: '누더기 탈영병',
      desc: '군복 단추가 하나도 없다. 하나씩 떼어 빵과 바꿨을 것이다.',
      hp: 3,
      en: 2,
      speed: 3,
      weak: ['blunt'], // [추가 2026-11-27] 약점: 준비 동작 중에 맞으면 큰 공격이 끊긴다
      grade: 4, // [추가 2026-11-27] 등급(1~20): 강함의 척도, 게임에는 안 보임(js/rules.js GRADE)
      weapon: 'spear',
      dur: 3,
      money: 1,
      death: 'ambush',
      remains: { scrip: 1 },
      intro: '덤불이 갈라지고 창끝이 먼저 나왔다. 창을 쥔 손이 떨렸다. 추위 때문인지 배고픔 때문인지는 알 수 없었다.',
      actions: [
        {
          name: '찌르기',
          type: 'weapon',
          dmg: 1,
          w: 3,
          say: ['창끝이 옆구리를 스친다.', '사내가 소리를 지르며 창을 내지른다. 소리가 창보다 크다.']
        },
        { name: '창 고쳐 쥐기', type: 'charge', w: 2, say: '사내가 창을 두 손으로 고쳐 쥔다. 이번에는 제대로 겨눈다.' },
        { name: '힘껏 찌르기', type: 'weapon', dmg: 2, charged: true, w: 1, say: '창이 똑바로 날아든다. 한때는 이걸로 먹고살았던 손이다.' },
        { name: '나무 뒤로', type: 'guard', w: 1, say: '사내가 나무 뒤로 몸을 숨긴다. 숨소리가 거칠다.' },
        { name: '달아나기', type: 'flee', hpBelow: 1, w: 4, say: '사내가 창을 버리고 덤불 속으로 뛴다. 군화 한 짝이 벗겨졌다.' }
      ],
      talk: [
        { t: '먹을 것을 내민다', do: { food: -1 }, p: 0.85, yes: '창끝이 내려간다. 사내는 받은 것을 품에 넣는다. 먹지 않고, 누군가에게 가져갈 것처럼.', no: '"독이지?" 사내가 그것을 쳐낸다.' },
        { t: '"전쟁은 끝났어." 하고 말한다', trait: 'eloquence', p: 0.5, yes: '사내가 창을 내려다본다. 자기 손에 그게 왜 있는지 모르겠다는 얼굴이었다.', no: '"누가 그래? 나한텐 아무도 안 그랬어."' }
      ],
      fall: '사내가 주저앉는다. "집이 어느 쪽이었는지 모르겠어." 누구에게 하는 말도 아니었다.'
    },
    fogspider: {
      art: 'fogspider',
      name: '안개 거미',
      desc: '몸통이 물동이만 하다. 다리 끝이 안개에 녹아 몇 개인지 셀 수가 없다.',
      hp: 4,
      en: 3,
      speed: 2,
      weak: ['fire'], // [추가 2026-11-27] 약점: 준비 동작 중에 맞으면 큰 공격이 끊긴다
      grade: 6, // [추가 2026-11-27] 등급(1~20): 강함의 척도, 게임에는 안 보임(js/rules.js GRADE)
      death: 'web',
      remains: { silkreel: 1 },
      intro: '안개가 한 곳에서만 움직이지 않았다. 그것이 안개가 아니라 거미줄이라는 걸 알았을 때, 줄 위의 것도 나를 알아보았다.',
      actions: [
        {
          name: '물기',
          type: 'body',
          dmg: 1,
          w: 3,
          say: ['차가운 턱이 팔을 문다. 문 자리가 금세 저려 온다.', '다리 하나가 안개 속에서 튀어나와 어깨를 찍는다.']
        },
        { name: '줄 감기', type: 'charge', w: 2, say: '거미가 줄을 감는다. 발밑의 안개가 끈적하게 조여 온다.' },
        { name: '끌어당기기', type: 'body', dmg: 2, charged: true, w: 1, say: '감긴 줄이 한꺼번에 당겨진다. 몸이 거미 쪽으로 끌려간다.' },
        { name: '안개 속으로', type: 'guard', w: 2, say: '거미가 안개 속으로 녹아든다. 어디를 쳐야 할지 모르겠다.' },
        { name: '물러나기', type: 'flee', hpBelow: 1, w: 3, say: '거미가 줄을 타고 위로 사라진다. 끊긴 줄 끝만 흔들린다.' }
      ],
      talk: [
        { t: '움직이지 않고 숨을 죽인다', trait: 'sense', p: 0.55, yes: '줄의 떨림이 멎자 거미가 흥미를 잃는다. 다리 하나가 천천히 거두어진다.', no: '심장 소리가 줄을 타고 올라갔다.' },
        { t: '먹을 것을 줄 위에 올려 둔다', do: { food: -1 }, p: 0.7, yes: '거미가 그것을 실로 둘둘 만다. 나보다 그쪽이 더 마음에 드는 모양이다.', no: '거미는 살아 있는 쪽을 좋아한다.' }
      ],
      fall: '거미가 다리를 접고 굴러떨어진다. 줄이 한 가닥씩 끊어지며 안개가 조금 걷혔다.'
    }
  },
  items: {
    bellShard: { name: '금 간 종편', desc: '종편 안쪽에 작은 물고기 모양의 압인이 있다.', price: 1, shop: false },
    inkWing: { name: '먹빛 날개', desc: '빛에 비추면 종이 한 장 분량의 글씨가 떠오른다.', price: 1, shop: false },
    briarFruit: { name: '뿔찔레 열매', desc: '짐승의 뿔에 뿌리를 내린 찔레의 열매. 끓이면 단내가 난다.', price: 1, shop: false },
    needleCase: { name: '군의관의 바늘집', desc: '가죽을 뚫는 굽은 바늘이 들어 있다. 안쪽에 재봉사의 주소가 적혀 있다.', price: 1, shop: false },
    frozenNote: { name: '얼어붙은 음표', desc: '얼음 속에 갇힌 마지막 음. 손에 올려도 녹지 않는다.', price: 1, shop: false },
    packPatch: { name: '가방 덧주머니', desc: '끈 두 개를 가방 옆 고리에 묶는다. 전투 중에는 사용할 수 없다.', effect: '사용 시 이번 모험 동안 소지품 +1칸', price: 2, use: { bag: 1 } },
    button: {
      name: '검은 단추',
      shop: false, // [추가 2026-11-28] 무작위 상인이 들여놓지 않는다(이야기에 쓰이거나 단 하나뿐인 물건)
      desc: '작은 문장이 새겨져 있다. 누구의 옷에서 떨어졌을까.',
      price: 1
    },
    marble: {
      name: '불꽃 구슬',
      desc: '던지면 깨지며 불꽃이 튄다.',
      effect: '피해 1 · 상대 차례 늦춤',
      throw: { dmg: 1, delay: 1 },
      price: 2
    },
    jelly: {
      name: '슬라임 조각',
      desc: '가끔 "안녕?" 하고 말한다.',
      effect: '체력 +1 · 기력(마력) +1',
      use: { hp: 1, en: 1 },
      price: 1,
      tag: 'food'
    },
    horn: {
      name: '부러진 뿔 조각',
      // [수정 2026-11-26] horn: 설명에서 성을 뺐다(soldier/saved 대사와 맞춤)
      desc: '길가의 패잔병이 목숨값이라며 쥐여 주었다.'
    },
    nailclub: {
      name: '못 박힌 몽둥이',
      desc: '못이 하나 비었다.',
      equip: 'weapon',
      dmg: 1,
      dur: 5,
      price: 1
    },
    hornblade: {
      name: '뿔 병사의 검',
      desc: '그걸로 뭘 지킬 거냐고 물었다.',
      equip: 'weapon',
      dmg: 2,
      dur: 3,
      price: 2
    },
    // [추가 2026-11-25] mailbag 에서 얻고 letterReturn 에서 건넨다. 값이 없어 팔 수 없다.
    letter: {
      name: '부치지 못한 편지',
      desc: '받는 사람의 이름이 타 버렸다. 글씨가 오른쪽으로 비스듬히 쏠려 있다.'
    },
    // [추가 2026-11-25] bolter 를 이기면 얻는 석궁. 세게 쏘지만 금방 상한다. 원거리(사격술이 듣는다).
    crossbow: {
      name: '징수꾼의 석궁',
      desc: '감는 데 한참 걸린다. 시위가 이미 한 번 끊어졌다 이어졌다.',
      equip: 'weapon',
      elem: 'pierce',
      ranged: true,
      dmg: 2,
      dur: 3,
      price: 2
    },
    // [추가 2026-11-25] looter 의 무기. 이기면 얻는다. looterShop 에서도 판다.
    shovel: {
      name: '날 빠진 삽',
      desc: '땅을 판 날보다 사람을 친 날이 많다.',
      equip: 'weapon',
      elem: 'blunt',
      dmg: 1,
      dur: 4,
      price: 1
    },
    // [추가 2026-11-25] bear 가 남기는 방어구. 발톱(베기)을 한 번 더 막는다. 사슬 셔츠보다 싸고 빨리 해진다.
    furcloak: {
      material: 'leather', // [추가 2026-11-28]
      name: '그을린 털가죽',
      desc: '한쪽이 타서 뻣뻣하다. 탄 냄새가 빠지지 않는다.',
      equip: 'armor',
      armor: 1,
      dur: 3,
      price: 1,
      fx: { resist: { slash: 1 } }
    },
    // [수정 2026-11-26] 적이 늘 남기는 팔 수 있는 것(작가 요청: 이긴 전투에 보상이 없으면 안 된다)
    thugtooth: {
      name: '빠진 금니',
      desc: '불량배가 주머니에 넣고 다니던 제 이. 금은 금이다.',
      price: 2
    },
    tusk: {
      name: '멧돼지 엄니',
      desc: '흙이 박혀 있다. 칼자루 장식으로 잘 팔린다.',
      price: 1
    },
    hinge: {
      name: '반짝이는 경첩',
      desc: '상자의 것이었다. 손에 쥐면 혼자 삐걱거린다.',
      price: 1
    },
    arrowheads: {
      name: '쇠 화살촉 꾸러미',
      desc: '징수꾼이 아껴 쓰던 것. 쇠는 어디서든 값이 나간다.',
      price: 1
    },
    dogtag: {
      name: '군견 인식표',
      desc: '놋쇠 판에 이름 하나와 번호. 개의 이름인지 주인의 이름인지는 모르겠다.',
      price: 2
    },
    insignia: {
      name: '녹슨 부대 휘장',
      desc: '빈 갑옷 가슴에 달려 있던 것. 어느 부대인지는 이제 아무도 모른다.',
      price: 2
    },
    // [추가 2026-11-26] 큰 이득 인카운트의 보상(작가 요청: 잘 고르면 크게). 장비는 이야기에서 추가 효과가 정해져 나온다
    shrineblade: {
      name: '사당지기의 칼',
      shop: false, // [추가 2026-11-28] 무작위 상인이 들여놓지 않는다(이야기에 쓰이거나 단 하나뿐인 물건)
      desc: '석상의 손바닥에서 나온 칼. 한 번도 녹슨 적이 없다.',
      equip: 'weapon',
      elem: 'holy', // [추가 2026-11-28] 신성
      dmg: 2,
      dur: 8,
      price: 3
    },
    trollblade: {
      name: '다리 밑의 무딘 칼',
      shop: false, // [추가 2026-11-28] 무작위 상인이 들여놓지 않는다(이야기에 쓰이거나 단 하나뿐인 물건)
      elem: 'blunt',
      desc: '날은 무디지만 거인이 이빨 쑤시개로 쓰던 만큼 단단하다.',
      equip: 'weapon',
      dmg: 2,
      dur: 9,
      price: 3
    },
    mosscloak: {
      name: '이끼 망토',
      material: 'cloth', // [추가 2026-11-28]
      shop: false, // [추가 2026-11-28] 무작위 상인이 들여놓지 않는다(이야기에 쓰이거나 단 하나뿐인 물건)
      desc: '먼지 앉은 회색 망토. 걸치면 발소리가 사라진다.',
      equip: 'armor',
      armor: 1,
      dur: 8,
      price: 3
    },
    gem: {
      name: '물빛 돌',
      shop: false, // [추가 2026-11-28] 무작위 상인이 들여놓지 않는다(이야기에 쓰이거나 단 하나뿐인 물건)
      desc: '주먹만 한 돌 안쪽에서 물빛이 일렁인다. 어디서 팔아도 값을 쳐준다.',
      price: 3
    },
    // [추가 2026-11-26] 2장 '목적지가 없는 길'의 전리품(이기면 팔 수 있게)
    wolfpelt: {
      name: '늑대 가죽',
      desc: '털이 성기다. 그래도 밤에는 이것만 한 것이 없다.',
      price: 1
    },
    scrip: {
      name: '녹슨 군표',
      desc: '이제는 없는 부대의 배급표. 쇠값은 쳐준다.',
      price: 1
    },
    silkreel: {
      name: '안개 실타래',
      desc: '거미줄을 감아 둔 것. 젖지도 끊어지지도 않는다.',
      price: 1
    },
    // [추가 2026-11-27] 최대치를 늘리는 물건(쓰면 사라진다). 마법·고급 상인만 판다
    // [추가 2026-11-28] 도적·여관 주인이 남기는 것
    tinderbox: { name: '부싯깃 통', desc: '남의 모닥불을 여러 번 훔쳐 온 통. 아직 따뜻하다.', price: 1 },
    keyring: { name: '열쇠 꾸러미', desc: '방마다 하나씩. 열쇠가 방보다 많다.', price: 1 },
    // [추가 2026-11-28] 여관 주인의 칼
    cleaver: {
      name: '고기 써는 칼',
      desc: '날이 넓고 무겁다. 손잡이에 손때가 까맣게 앉았다.',
      equip: 'weapon',
      elem: 'slash',
      dmg: 1,
      dur: 4,
      price: 2
    },
    // [추가 2026-11-28] 음식 주머니: 먹을 것(tag food)만 담는다. 담긴 것은 칸을 차지하지 않는다(소지품에서 먹을 것을 주머니로 끌어 넣는다)
    foodpouch: { name: '음식 주머니', desc: '기름 먹인 가죽 주머니. 빵 냄새가 배어 나오지 않는다.', holds: { tag: 'food', n: 3 }, stack: 1, price: 2 },
    bigpouch: { name: '큰 음식 주머니', desc: '이중으로 꿰맨 가죽 주머니. 사흘 치는 들어간다.', holds: { tag: 'food', n: 5 }, stack: 1, price: 3 },
    heartseed: {
      name: '두근대는 씨앗',
      desc: '손바닥 위에서 혼자 뛴다. 삼키면 가슴 어딘가에 자리를 잡는다고 한다.',
      tag: 'magic',
      price: 3,
      use: { maxHp: 1 }
    },
    starwater: {
      name: '별을 녹인 물',
      desc: '병을 흔들어도 바닥의 빛이 흩어지지 않는다. 마시면 오래 잠이 오지 않는다고 한다.',
      tag: 'magic',
      price: 3,
      use: { maxEn: 1 }
    }
  },
  knowledge: {},
  deaths: {
    bellCrab: { name: '물에 잠긴 종소리', hint: '종을 들어 올릴 때 타격으로 끊거나 다음 차례를 막아 보자.' },
    inkMoth: { name: '지워진 발자국', hint: '빠르지만 마력이 적다. 방어하며 버티거나 눈가루로 차례를 늦춰 보자.' },
    briarStag: { name: '붉은 두 갈래', hint: '발굽이 흙을 파기 시작하면 베기로 덩굴을 노리자.' },
    boneMedic: { name: '마지막 한 땀', hint: '지혈초가 하나 있다. 약을 쓰기 전에 연속으로 공격하거나 진료비를 내자.' },
    iceChoir: { name: '비어 있던 자리', hint: '화음이 모일 때 불을 쓰자. 마력이 떨어지면 큰 마법은 더 나오지 않는다.' },
    // [추가 2026-11-28] 야영지·여관의 죽음
    campfire: { name: '꺼진 모닥불', hint: '불가에서는 등을 지키며 잘 것. 숯칠한 얼굴은 먹을 것과 말에 약하다.' },
    innkeeper: { name: '안에서 잠긴 문', hint: '장부의 이름이 모두 같은 필체라면 그 여관에서 자지 말 것. 칼을 치켜들면 막을 것.' },
    // [추가 2026-11-25] 새 전투 인카운트의 죽음. hint 는 다음 판의 단서가 된다.
    bolt: {
      name: '통나무 앞',
      hint: '석궁은 감는 데 오래 걸린다. 감는 동안 다가가거나, 감은 다음에는 막을 것.'
    },
    wardog: {
      name: '주인 곁',
      hint: '배를 땅에 붙인 개는 목을 노린다. 주인을 지키는 개는 먹을 것과 기다림에 약하다.'
    },
    // [수정 2026-11-25] deaths/bear: 이기는 것만 답이 아니라는 힌트(아이템·달아나기)를 덧붙였다 — 작가 답: 곰의 3 피해는 그대로 두고, 불리하면 도망치는 것도 길
    bear: {
      name: '그을린 발톱',
      hint: '곰이 일어서면 반드시 막을 것. 아픈 짐승에게는 풀 한 줌이 칼보다 낫다. 이길 수 없으면 달아나도 된다.'
    },
    looter: {
      name: '이름 붙은 무덤',
      hint: '흙을 쥔 다음에는 삽이 떨어진다. 웅크린 사슬은 때려 봐야 소용없다.'
    },
    hollow: {
      name: '암호를 모르는 사람',
      hint: '칼을 치켜든 갑옷 앞에서는 막을 것. 방패를 세웠을 때 치지 말 것.'
    },
    // [추가 2026-11-26] 2장 적의 죽음
    wolfpack: {
      name: '바위 그늘',
      hint: '웅크린 늑대는 덮친다. 굶은 무리에게는 먹을 것과 불이 칼보다 낫다.'
    },
    ambush: {
      name: '덤불 속 창',
      hint: '창을 고쳐 쥐면 막을 것. 떨리는 손은 먹을 것과 말에 약하다.'
    },
    web: {
      name: '줄 위의 것',
      hint: '줄을 감으면 당겨진다. 숨을 죽이면 거미는 흥미를 잃는다.'
    }
  },
  art: {
    bellCrab: { glyph: '🦀', alt: '종을 멘 집게' },
    bellShard: { glyph: '🔔', alt: '금 간 종편' },
    inkMoth: { glyph: '🦋', alt: '글 먹는 나방' },
    inkWing: { glyph: '🪶', alt: '먹빛 날개' },
    briarStag: { glyph: '🦌', alt: '가시관 수사슴' },
    briarFruit: { glyph: '🍒', alt: '뿔찔레 열매' },
    boneMedic: { glyph: '🪡', alt: '전장의 봉합사' },
    needleCase: { glyph: '🧷', alt: '군의관의 바늘집' },
    iceChoir: { glyph: '🧊', alt: '얼어붙은 성가대' },
    frozenNote: { glyph: '❄️', alt: '얼어붙은 음표' },
    packPatch: { glyph: '👝', alt: '가방 덧주머니' },
    sewingBoat: { glyph: '🧵', alt: '바늘배 재봉사' },
    bellFoundry: { glyph: '🔨', alt: '나루터 종장이' },
    leafKitchen: { glyph: '🍲', alt: '잎사귀 국밥집' },
    paperMarket: { glyph: '📜', alt: '백지 장수' },
    thug: { glyph: '👊', alt: '이 빠진 불량배' },
    boar: { glyph: '🐗', alt: '어미 멧돼지' },
    mimic: { glyph: '🧰', alt: '이빨 난 상자' },
    button: { glyph: '⚫' },
    marble: { glyph: '🔮' },
    jelly: { glyph: '🫧' },
    horn: { glyph: '📯' },
    nailclub: { glyph: '🏏' },
    hornblade: { glyph: '🗡️' },
    // [추가 2026-11-25] 편지 그림
    letter: { glyph: '✉️', alt: '부치지 못한 편지' },
    // [추가 2026-11-25] 새 적과 아이템의 임시 그림
    bolter: { glyph: '🏹', alt: '석궁 든 징수꾼' },
    wardog: { glyph: '🐕', alt: '목줄 끊긴 군견' },
    bear: { glyph: '🐻', alt: '그을린 곰' },
    looter: { glyph: '⛏️', alt: '갑옷 벗기는 사내' },
    hollow: { glyph: '🛡️', alt: '혼자 행군하는 갑옷' },
    crossbow: { glyph: '🏹' },
    shovel: { glyph: '🪏' },
    furcloak: { glyph: '🐾' },
    // [수정 2026-11-26] 새 전리품 그림
    thugtooth: { glyph: '🦷' },
    tusk: { glyph: '🐗' },
    hinge: { glyph: '🔩' },
    arrowheads: { glyph: '🔺' },
    dogtag: { glyph: '🏷️' },
    insignia: { glyph: '🎖️' },
    // [추가 2026-11-26] 큰 이득 인카운트 보상 그림
    shrineblade: { glyph: '⚔️', alt: '사당지기의 칼' },
    trollblade: { glyph: '🔨', alt: '다리 밑의 무딘 칼' },
    mosscloak: { glyph: '🧥', alt: '이끼 망토' },
    gem: { glyph: '💎', alt: '물빛 돌' },
    // [추가 2026-11-26] 2장 적·전리품 그림
    hillwolf: { glyph: '🐺', alt: '산비탈의 늑대' },
    ragdeserter: { glyph: '🪖', alt: '누더기 탈영병' },
    fogspider: { glyph: '🕷️', alt: '안개 거미' },
    wolfpelt: { glyph: '🧶' },
    scrip: { glyph: '🎫' },
    silkreel: { glyph: '🧵' },
    heartseed: { glyph: '🫀' },
    foodpouch: { glyph: '👝' },
    bigpouch: { glyph: '🎒' },
    roadbandit: { glyph: '🥷', alt: '숯칠한 도적' },
    innkeeper: { glyph: '🔪', alt: '웃는 여관 주인' },
    cleaver: { glyph: '🔪' },
    tinderbox: { glyph: '🔥' },
    keyring: { glyph: '🗝️' },
    starwater: { glyph: '✨' }
  },
  shops: {
    sewingBoat: { name: '바늘배 재봉사', kind: 'leather', hello: '"짐은 늘고 어깨는 두 개지. 옆에 하나 더 달아 봐."', money: 4, stock: { packPatch: 2, foodpouch: 1 }, random: 1 },
    bellFoundry: { name: '나루터 종장이', kind: 'smith', hello: '"이 빠진 칼은 소리가 먼저 알아."', money: 4, stock: { club: 1, spear: 1 }, repair: 3, random: 1 },
    leafKitchen: { name: '잎사귀 국밥집', kind: 'food', hello: '"그릇은 먹어도 돼. 숟가락은 두고 가."', money: 4, stock: { bread: 3, candy: 1 } },
    paperMarket: { name: '백지 장수', kind: 'magic', hello: '"읽기 전까지는 어느 쪽이 앞면인지 몰라요."', money: 4, stock: { tonic: 2, sand: 2 }, random: 1 },
    // [추가 2026-11-28] 가죽 상인: 음식 주머니 하나는 늘, 나머지 둘은 천·가죽 방어구·주머니 중 무작위
    leatherShop: {
      name: '널어 둔 가죽',
      kind: 'leather',
      hello: '"만져 봐. 손에 붙으면 좋은 가죽이야."',
      money: 3,
      stock: { foodpouch: 1, packPatch: 1 },
      random: 2
    },
    tinkerShop: {
      name: '길 위의 모루',
      kind: 'smith',
      repair: 5,
      hello: '"줘 봐. 말은 쇠가 해."',
      money: 4,
      random: 3 // [수정 2026-11-28] 판마다 무기·방어구 중 무작위 3가지(예전: 성수·잿빛 로브·판금)
    },
    cartShop: {
      name: '기우뚱한 수레',
      kind: 'peddler',
      hello: '"없는 것 빼고 다 있소!"',
      money: 2,
      random: 5 // [수정 2026-11-28] 판마다 값 1~2 의 잡동사니 무작위 5가지
    },
    // [추가 2026-11-25] graveLooter 의 사내가 펼쳐 놓은 것. 죽은 이들의 물건이라 싸다.
    looterShop: {
      name: '흙 묻은 좌판',
      kind: 'peddler',
      hello: '"다 쓸 만해. 원래 주인들도 그렇게 말했어."',
      money: 2,
      random: 3 // [수정 2026-11-28] 죽은 이들의 잡동사니 무작위 3가지
    },
    // [추가 2026-11-27] 최대치를 늘리는 물건을 파는 두 곳
    silkShop: {
      name: '비단 휘장 안',
      kind: 'luxury',
      hello: '"값은 묻지 마. 물건이 먼저 말하니까."',
      money: 5,
      random: 3 // [수정 2026-11-28] 값 2~3 의 좋은 물건 무작위 3가지
    },
    witchShop: {
      name: '나뭇가지의 병들',
      kind: 'magic',
      hello: '"병째로 가져가. 빛은 덤이야."',
      money: 3,
      random: 3 // [수정 2026-11-28] 마법 물건(tag magic) 무작위 3가지
    }
  }
});
