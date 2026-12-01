// 모든 그림의 목록. 본문 삽화 · 아이템 · 적이 전부 여기 이름(id)으로 그림을 부른다.
//   src   : 그림 파일 (예: 'art/square.webp'). 있으면 이것을 쓰고, 못 불러오면 아래 임시 그림으로 대신한다.
//   svg   : 임시 그림 (SVG 안쪽 내용, 320×140)
//   glyph : 임시 아이콘
//   alt   : 그림 설명 / ratio : 가로세로비 (기본 16 / 7)
// 본문에 넣기: 장면 text 배열에 { art: 'id' } — 위치 { place: 'left' | 'right' | 'full' }, 설명글 { caption }, 조건 { if } 가능
(function (R) {
  const hills = '<path d="M0 100 Q70 70 150 95 T320 85 V140 H0Z" fill="#20242b"/>';
  const house = (x, y) => `<path d="M${x} ${y}l22-18 22 18v26h-44z" fill="#2c313a"/><rect x="${x + 17}" y="${y + 8}" width="9" height="9" fill="#cfa955" opacity=".55"/>`;
  const tree = (x, h) => `<path d="M${x} 140V${140 - h}m0 0l-16 30h32zm0 18l-20 34h40z" fill="#1f2a24" stroke="#1f2a24" stroke-width="5"/>`;
  R.ART = {
    // 본문 삽화
    // [추가 2026-11-28] 1장 삽화 src — 도트 160x70 (도트생성 pixelgen, 작가가 art/candidates/pick.html 에서 고름)
    village: { src: 'art/ch1_village.png', alt: '어스름 속의 낮은 지붕들과 글자가 탄 표지판', svg: hills + house(120, 78) + house(180, 70) + house(235, 80) + '<path d="M50 130V80" stroke="#4a3c2e" stroke-width="6"/><rect x="26" y="58" width="50" height="26" fill="#4a3c2e"/><path d="M32 72q8-10 16 0t22-3v8q-14 6-38 2z" fill="#0d0e10"/>' },
    beast: { src: 'art/ch1_beast.png', alt: '어두운 숲에 앉은 검은 짐승, 붉은 두 눈', svg: tree(40, 110) + tree(95, 90) + tree(240, 95) + tree(290, 120) + '<path d="M140 140q-4-40 14-52l-4-14 12 8h12l12-8-4 14q18 12 14 52z" fill="#08090b"/><circle cx="162" cy="94" r="3" fill="#d0564c"/><circle cx="176" cy="94" r="3" fill="#d0564c"/><path d="M186 104l16-6 4 14-16 6z" fill="#cfa955"/>' },
    night: { src: 'art/ch1_night.png', alt: '밤의 광장을 둘러싼 횃불과 대검을 멘 사내', svg: hills + [30, 70, 110, 220, 260, 300].map(x => `<path d="M${x} 120V92" stroke="#4a3c2e" stroke-width="3"/><circle cx="${x}" cy="86" r="14" fill="#cf7a3a" opacity=".18"/><path d="M${x} 78q7 9 0 14q-7-5 0-14" fill="#e0a04a"/>`).join('') + '<path d="M150 140l4-46q12-10 24 0l4 46z" fill="#08090b"/><circle cx="166" cy="82" r="10" fill="#08090b"/><path d="M176 108l34-70 8 4-34 70z" fill="#8a919c"/>' },
    dawnRoad: { src: 'art/ch1_dawnRoad.png', alt: '새벽 산 위로 보이는 검은 성의 윤곽', svg: '<rect width="320" height="140" fill="#2a2830"/><path d="M0 140L110 60l50 30 70-60 90 80v30z" fill="#1b1d24"/><path d="M206 52V26l5 6 5-14 6 14 6-20 6 20 5-12 5 10v24z" fill="#0b0c0f"/><path d="M120 140q20-30 60-45t30-35" fill="none" stroke="#6d6458" stroke-width="3"/>' },
    // [추가 2026-11-28] 인카운트 삽화 — 도트 160x70, 작가가 pick.html 에서 고름(원본: art/candidates/enc_<id>_<번호>.png). 첫 장면 글 맨 앞에 붙음
    enc_hangedCoat: { src: 'art/enc_hangedCoat.png', alt: '나무에 걸린 외투' },
    enc_tinker: { src: 'art/enc_tinker.png', alt: '떠돌이 대장장이' },
    enc_pickpocket: { src: 'art/enc_pickpocket.png', alt: '소매치기' },
    enc_kidReturn: { src: 'art/enc_kidReturn.png', alt: '갚으러 온 아이' },
    enc_thugs: { src: 'art/enc_thugs.png', alt: '불량배' },
    enc_wolfReturn: { src: 'art/enc_wolfReturn.png', alt: '늑대의 보답' },
    enc_chest: { src: 'art/enc_chest.png', alt: '길가의 보물 상자' },
    enc_mushroom: { src: 'art/enc_mushroom.png', alt: '버섯 고리' },
    enc_scarecrow: { src: 'art/enc_scarecrow.png', alt: '말하는 허수아비' },
    enc_hunter: { src: 'art/enc_hunter.png', alt: '현상금 사냥꾼' },
    enc_badDay: { src: 'art/enc_badDay.png', alt: '일진 사나운 날' },
    enc_cairn: { src: 'art/enc_cairn.png', alt: '길가의 돌무더기' },
    enc_mailbag: { src: 'art/enc_mailbag.png', alt: '전하지 못한 편지' },
    enc_scorchedBear: { src: 'art/enc_scorchedBear.png', alt: '그을린 곰' },
    enc_graveLooter: { src: 'art/enc_graveLooter.png', alt: '갑옷 벗기는 사내' },
    enc_hollowArmor: { src: 'art/enc_hollowArmor.png', alt: '혼자 행군하는 갑옷' },
    enc_shrineBowls: { src: 'art/enc_shrineBowls.png', alt: '세 그릇 사당' },
    enc_limpingMan: { src: 'art/enc_limpingMan.png', alt: '다리를 저는 나그네' },
    enc_trollBridge: { src: 'art/enc_trollBridge.png', alt: '다리 밑의 거인' },
    enc_nightWolves: { src: 'art/enc_nightWolves.png', alt: '어둠 속의 눈' },
    enc_oldMaster: { src: 'art/enc_oldMaster.png', alt: '그림자 없는 사범' },
    enc_spearInBrush: { src: 'art/enc_spearInBrush.png', alt: '덤불 속 창' },
    enc_fogLine: { src: 'art/enc_fogLine.png', alt: '안개 속의 줄' },
    enc_boarRush: { src: 'art/enc_boarRush.png', alt: '덤불을 가르는 소리' },
    enc_bottleWitch: { src: 'art/enc_bottleWitch.png', alt: '병을 매단 노파' },
    // [추가 2026-11-29] 인카운트 삽화 2차 — 같은 방식(작가가 pick.html 에서 고름)
    enc_bard: { src: 'art/enc_bard.png', alt: '음유시인' },
    enc_blackCat: { src: 'art/enc_blackCat.png', alt: '거래하는 고양이' },
    enc_trappedWolf: { src: 'art/enc_trappedWolf.png', alt: '덫에 걸린 늑대' },
    enc_boar: { src: 'art/enc_boar.png', alt: '멧돼지' },
    enc_slime: { src: 'art/enc_slime.png', alt: '말을 흉내 내는 슬라임' },
    enc_soldier: { src: 'art/enc_soldier.png', alt: '길가의 패잔병' },
    enc_crow: { src: 'art/enc_crow.png', alt: '셈이 빠른 까마귀' },
    enc_admirer: { src: 'art/enc_admirer.png', alt: '소문을 들은 사람' },
    enc_luckyCoin: { src: 'art/enc_luckyCoin.png', alt: '하늘에서 떨어진 것' },
    enc_redEyes: { src: 'art/enc_redEyes.png', alt: '가시덤불의 붉은 눈' },
    enc_beastReturn: { src: 'art/enc_beastReturn.png', alt: '반짝이는 종이 꾸러미' },
    enc_letterReturn: { src: 'art/enc_letterReturn.png', alt: '싱거운 국 냄새' },
    enc_tollBolt: { src: 'art/enc_tollBolt.png', alt: '석궁 든 징수꾼' },
    enc_brokenBridge: { src: 'art/enc_brokenBridge.png', alt: '끊어진 다리' },
    enc_maskTrader: { src: 'art/enc_maskTrader.png', alt: '여우 가면의 행상' },
    enc_starvedPack: { src: 'art/enc_starvedPack.png', alt: '굶은 들개들' },
    enc_campBandits: { src: 'art/enc_campBandits.png', alt: '모닥불 너머의 그림자' },
    enc_campWolves: { src: 'art/enc_campWolves.png', alt: '불빛 바깥의 눈' },
    enc_campRain: { src: 'art/enc_campRain.png', alt: '한밤의 비' },
    // [추가 2026-11-29] 인카운트 삽화 3차
    enc_peddler: { src: 'art/enc_peddler.png', alt: '짐이 너무 많은 잡상인' },
    enc_crowDebt: { src: 'art/enc_crowDebt.png', alt: '까마귀의 빚 독촉' },
    enc_nameWriter: { src: 'art/enc_nameWriter.png', alt: '숯으로 쓰는 이름' },
    enc_warDog: { src: 'art/enc_warDog.png', alt: '목줄 끊긴 군견' },
    enc_campBoar: { src: 'art/enc_campBoar.png', alt: '먹을 것 냄새' },
    enc_roadsideInn: { src: 'art/enc_roadsideInn.png', alt: '길가의 불빛' },
    enc_campTraveler: { src: 'art/enc_campTraveler.png', alt: '불을 빌리러 온 사람' },
    enc_crowdedInn: { src: 'art/enc_crowdedInn.png', alt: '북적이는 주막' },
    enc_leatherworker: { src: 'art/enc_leatherworker.png', alt: '가죽 상인' },
    // [추가 2026-11-29] 인카운트 삽화 4차
    enc_markedDoors: { src: 'art/enc_markedDoors.png', alt: '숯 표시를 긋는 사내' },
    enc_flourSack: { src: 'art/enc_flourSack.png', alt: '여관 뒷문의 밀가루' },
    enc_refugeeFire: { src: 'art/enc_refugeeFire.png', alt: '모닥불의 피란민' },
    enc_looterFirst: { src: 'art/enc_looterFirst.png', alt: '먼저 본 사내' },
    enc_silkCarriage: { src: 'art/enc_silkCarriage.png', alt: '비단 덮인 마차' },
    enc_campFox: { src: 'art/enc_campFox.png', alt: '짐 속의 꼬리' },
    enc_quietInn: { src: 'art/enc_quietInn.png', alt: '등불 하나 켜진 여관' },
    enc_runawayReturn: { src: 'art/enc_runawayReturn.png', alt: '군복을 벗은 사내' },
    // [추가 2026-11-29] 인카운트 삽화 마지막 — 인물 대신 집 안의 국 냄비(작가 결정)
    enc_oldWoman: { src: 'art/enc_oldWoman.png', alt: '사람을 잘못 본 노파' },
    // 적
    dog: { glyph: '🐕', alt: '굶주린 들개' },
    scout: { glyph: '🪖', alt: '탈영병 척후' },
    hagen: { glyph: '👁️', alt: '외눈' },
    // 아이템
    sabre: { glyph: '🗡️' }, sickle: { glyph: '🌾' }, club: { glyph: '🪵' }, spear: { glyph: '🔱' }, greatsword: { glyph: '⚔️' },
    sling: { glyph: '🪢' }, staff: { glyph: '🪄' }, frostrod: { glyph: '🥢' }, bluethread: { glyph: '🪡' }, /* [추가 2026-11-28] */ notebook: { glyph: '📝' }, bread: { glyph: '🍞' }, herb: { glyph: '🌿' }, tonic: { glyph: '🧪' }, sand: { glyph: '💨' }, firepot: { glyph: '🏺' },
    crystal: { glyph: '💎' }, blackflame: { glyph: '🌑' }, page: { glyph: '📜' }, candy: { glyph: '🍬' }, fang: { glyph: '🦷' }, ring: { glyph: '💍' }
  };
})(globalThis.RPG = globalThis.RPG || {});
