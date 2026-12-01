// [추가 2026-11-26] 모험의 '길' 장면. 모든 모험은 여기서 시작하고, 이야기 팩(data/storypacks.js)은 길을 걷다 확률로 시작된다.
// 장면 이름은 'wander:이름' 이 된다(js/wander.js). enc.step: true 인 선택지가 '한 걸음' — 걸을 때마다 켠 팩이 들어갈 확률을 굴린다.
// [수정 2026-11-26] 작가 요청(t17): 떠돌이 모드를 따로 두지 않고 하나의 모험으로. 마을에 기대는 인카운트 목록(exclude)은 팩의 encounters 로 옮겼다.
RPG.addWander({
  name: '떠돌이',
  start: 'start',
  hub: 'road', // 돌아갈 곳을 잃었을 때 오는 장면
  after: 'after', // 이야기 팩을 마치고 돌아오는 장면(팩에 returnTo 가 없을 때)
  startTime: '20:00',
  places: ['road', 'field', 'forest', 'mountain', 'cave', 'water'],
  chain: 2, // [수정 2026-11-27] 길에서 만난 일이 끝나면 갈림길 없이 이어 걷는 횟수(한 걸음에 만남이 최대 1+chain 번). 0 이면 예전처럼 매번 갈림길
  scenes: {
    start: {
      title: '떠돌이',
      checkpoint: true,
      text: [
        '이름도, 가야 할 곳도 없었다. 있는 것은 허리에 맨 짐 꾸러미와 발밑의 길 한 줄기뿐이었다.',
        '해가 진 지 오래였다. {서서히:길은 어디로든 이어져 있었다.} 어디서 무엇을 만날지는 걸어 봐야 알 일이었다.'
      ],
      choices: [{ t: '길을 나선다', do: { time: 30 }, go: 'road', enc: { p: 1, types: ['road', 'field'], force: true, step: true } }]
    },
    // [수정 2026-11-28] 작가: 샛길이 어디로 가는지 알려 주지 말 것 / 밤이 되면 계속 걸을지 야영할지 고른다.
    // 낮: 계속 간다 · 샛길. 밤(저녁): 밤길을 계속 간다 · 샛길 · 야영한다. 밤을 새우면(잠 없이 새벽 4시를 넘기면) 기력 -1, 없으면 체력 -1(js/wander.js).
    // 길에서 만나는 길가 여관(data/encounters.js roadsideInn)에서는 돈을 내고 안전하게 잔다.
    road: {
      title: '길 위',
      text: [
        { if: { period: '저녁' }, t: '어두운 길이 앞으로 뻗어 있었다. 풀벌레 소리 사이로 {속삭임:무언가 지나가는 소리}가 났다가 멎었다.' },
        { if: { period: '새벽' }, t: '하늘 끝이 푸르스름해졌다. 이슬에 젖은 길이 앞으로 뻗어 있었다.' },
        { if: { period: ['낮', '점심'] }, t: '해가 길을 하얗게 달궜다. 먼지가 발목에 감겼다. 길은 언덕을 넘어 계속 이어졌다.' },
        '길가 덤불 사이로 좁은 샛길 하나가 꺾여 들어갔다. 어디로 이어지는지는 보이지 않았다.'
      ],
      choices: [
        { t: '길을 따라 계속 간다', show: { period: ['새벽', '낮', '점심'] }, do: { time: 60 }, go: 'fork', enc: { p: 0.85, types: ['road', 'field'], force: true, step: true } },
        { t: '밤길을 계속 간다', show: { period: '저녁' }, do: { time: 60 }, go: 'fork', enc: { p: 0.9, types: ['road', 'field'], force: true, step: true } },
        { t: '샛길로 들어선다', do: { time: 90 }, go: 'fork', enc: { p: 1, types: ['forest', 'mountain', 'cave', 'water'], force: true, step: true } },
        { t: '길에서 비켜나 야영한다', show: { period: '저녁' }, go: 'camp' }
      ]
    },
    fork: {
      title: '갈림길',
      text: [
        { if: { period: '저녁' }, t: '갈림길 이정표가 어둠 속에 기울어 서 있었다. 글자는 지워져 읽을 수 없었다.' },
        { if: { period: '새벽' }, t: '갈림길에 닿았다. 이정표 위에 앉은 새가 먼저 한쪽 길로 날아갔다.' },
        { if: { period: ['낮', '점심'] }, t: '갈림길 그늘에서 잠깐 숨을 돌렸다. 두 길 모두 아지랑이 속으로 사라졌다.' },
        '어느 쪽이든 길이었다.'
      ],
      choices: [
        { t: '넓은 길로 간다', show: { period: ['새벽', '낮', '점심'] }, do: { time: 60 }, go: 'road', enc: { p: 0.85, types: ['road', 'field'], force: true, step: true } },
        { t: '어두운 넓은 길로 간다', show: { period: '저녁' }, do: { time: 60 }, go: 'road', enc: { p: 0.9, types: ['road', 'field'], force: true, step: true } },
        { t: '좁은 길로 간다', do: { time: 90 }, go: 'road', enc: { p: 1, types: ['forest', 'mountain', 'cave', 'water'], force: true, step: true } },
        { t: '길에서 비켜나 야영한다', show: { period: '저녁' }, go: 'camp' }
      ]
    },
    camp: {
      title: '모닥불',
      checkpoint: true,
      text: ['길에서 조금 비켜난 곳에 마른 가지를 모아 불을 피웠다. {빛:불꽃이 손바닥을 데웠다.} 불빛이 닿지 않는 데서 무언가가 이쪽을 보고 있는 것 같기도 했다.'],
      choices: [
        // 잘 잤으면(아무 일 없이) 회복은 아침(morning·morningCold)에서. 밤에 무언가 오면 nightVisit → 인카운트 → roughMorning
        { t: '먹을 것을 데워 먹고 잠든다', do: { food: -1, rest: true, timeTo: '06:00' }, chance: { p: 0.6, win: 'morning', lose: 'nightVisit' } }, // [수정 2026-11-28] 75→60%: 야영은 위험하다(작가)
        { t: '그대로 눈을 붙인다', do: { rest: true, timeTo: '06:00' }, chance: { p: 0.5, win: 'morningCold', lose: 'nightVisit' } }, // [수정 2026-11-28] 65→50%
        { t: '불을 끄고 다시 길로 나선다', go: 'road' }
      ]
    },
    nightVisit: {
      title: '잠결',
      text: ['얼마나 잤을까. 모닥불이 사그라든 어둠 속에서 {속삭임:마른 가지 밟히는 소리}가 났다. 한 번, 그리고 조금 더 가까이서 한 번.'],
      choices: [{ t: '눈을 뜬다', go: 'roughMorning', enc: { p: 1, types: ['camp'], force: true } }] // [수정 2026-11-28] 야영지 인카운트에서만(도적·늑대·멧돼지가 많다)
    },
    // [추가 2026-11-28] 이야기 팩을 마치고 길로 돌아온 자리(R.leavePack)
    after: {
      title: '다시 길 위',
      checkpoint: true,
      text: ['한 이야기가 등 뒤로 멀어졌다. 돌아보지 않으려 해도 몇 번은 돌아보게 되었다.', '{서서히:길은 여전히 어디로든 이어져 있었다.} 짐 꾸러미를 고쳐 맸다.'],
      choices: [
        { t: '길을 따라 계속 간다', show: { period: ['새벽', '낮', '점심'] }, do: { time: 60 }, go: 'fork', enc: { p: 0.85, types: ['road', 'field'], force: true, step: true } },
        { t: '밤길을 계속 간다', show: { period: '저녁' }, do: { time: 60 }, go: 'fork', enc: { p: 0.9, types: ['road', 'field'], force: true, step: true } },
        { t: '샛길로 들어선다', do: { time: 90 }, go: 'fork', enc: { p: 1, types: ['forest', 'mountain', 'cave', 'water'], force: true, step: true } },
        { t: '길에서 비켜나 야영한다', show: { period: '저녁' }, go: 'camp' }
      ]
    },
    morning: {
      title: '꺼진 불',
      on: { hp: 2, en: 3, rest: true },
      text: ['눈을 뜨니 불은 재가 되어 있었다. 배 속이 따뜻했다. 몸 여기저기가 뻐근했지만, {빛:어제보다는 나았다}.'],
      choices: [{ t: '재를 덮고 길을 나선다', go: 'road' }]
    },
    morningCold: {
      title: '식은 재',
      on: { hp: 1, en: 2, rest: true },
      text: ['추위에 몇 번이나 깼다. 그래도 아침은 왔다. 언 손가락을 입김으로 녹이며 일어났다.'],
      choices: [{ t: '재를 덮고 길을 나선다', go: 'road' }]
    },
    roughMorning: {
      title: '설친 잠',
      on: { en: 1, rest: true },
      text: ['그 뒤로는 제대로 잠들지 못했다. 눈을 감을 때마다 어둠 속의 소리가 되살아났다. 날이 밝았을 때 몸은 누운 자리처럼 딱딱했다.'],
      choices: [{ t: '무거운 몸을 일으켜 길을 나선다', go: 'road' }]
    }
  }
});
