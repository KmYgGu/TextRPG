// node tools/check.js — 데이터 검사 + 전투 모의실험 + 무작위 완주
const path = require('path'), assert = require('assert');
['js/rules.js', 'js/time.js', 'data/art.js', 'data/common.js', 'data/gear.js', 'js/shop.js', 'js/chapter.js', 'js/encounter.js', 'data/encounters.js', 'data/A1.js', 'data/A2.js', 'data/A3.js', 'data/B1.js', 'data/B2.js', 'js/inventory.js', 'js/gear.js', 'js/traits.js', 'js/state.js', 'js/battle.js', 'js/reach.js', 'js/validate.js', 'js/codex.js', 'data/origins.js', 'js/text-fx.js', 'js/sim.js', 'js/wander.js', 'data/wander.js', 'data/storypacks.js', 'js/companion.js', 'data/companions.js'].forEach(f => require(path.join(__dirname, '..', f)));
const R = globalThis.RPG, errs = [], E = (m) => errs.push(m);

// ── 데이터 검사 ──
R.validate().forEach(x => E((x.scene ? x.scene + ': ' : '') + x.msg));

// 자동 시험은 결과 화면을 바로 넘긴다
const raw = { act: R.act, startBattle: R.startBattle };
R.act = (s, ...a) => { const v = raw.act(s, ...a); R.leaveBattle(s); return v; };
R.startBattle = (s, ...a) => { raw.startBattle(s, ...a); R.leaveBattle(s); };
// 시험용 주인공
const PRE = { soldier: { weapon: 'sabre' }, herbalist: { weapon: 'sickle', agility: 1 }, mage: { weapon: 'staff' } };
const NG = (k) => { const p = PRE[k]; return p ? R.newGame({ weapon: p.weapon, traits: p.agility ? { agility: 1 } : {} }) : R.newGame(); };

// 후속 선택은 선행 사건을 겪은 뒤 한 번만 열린다.
{
  for (const [id, flag] of Object.entries({ nightWolves: 'wolfFriend', starvedPack: 'dogMourned', tinker: 'pushedCart', brokenBridge: 'heardFord', refugeeFire: 'fordPass' })) {
    const s = R.newAdventure({ packs: [] }), e = R.ENCOUNTERS[id], key = R.encKey(id, e.start);
    s.detour = 'wander:road';
    R.enter(s, key);
    const follow = () => R.choices(s).find(x => x.c.go === R.encKey(id, e.followUp));
    assert(!follow());
    s.flags[flag] = true;
    assert(R.choose(s, follow().i) && s.flags[e.followUp]);
    R.enter(s, key);
    assert(!follow());
  }
  const s = R.newAdventure({ packs: [] });
  R.choose(s, 0, () => 0.5);
  assert(R.encOf(s.scene));
  R.enter(s, 'enc:tinker/cartPaid');
  const camp = R.choices(s).find(x => x.c.go === 'wander:camp');
  assert(camp);
  const copy = R.copy(s);
  R.choose(copy, camp.i);
  assert(copy.scene === 'wander:camp' && !copy.detour);
  const time = s.time;
  R.choose(s, 0, () => 0.5);
  assert(R.encOf(s.scene) && s.time === time + 60 && s.adv.steps === 2);
}

// 뜻밖의 결과는 선택 비용과 도착 장면의 효과를 모두 대체한다.
{
  const play = (key, target, roll) => {
    const s = R.newGame({ weapon: 'sabre', traits: {} });
    if (R.encOf(key)) s.detour = 'square';
    else {
      s.adv = R.packAdv('aimlessRoad');
      s.flags.arWithHer = true;
      s.decks.deshTest = ['ar_t07'];
    }
    R.enter(s, key);
    const x = R.choices(s).find(x => x.c.go === target && !x.blocked);
    assert(x && R.choose(s, x.i, () => roll), key);
    return s;
  };
  const grab = n => play('enc:shrineBowls/shrine', 'enc:shrineBowls/grab', n);
  const { hp, money, en } = R.RULES.START;
  for (const n of [0, 0.099, 0.10, 0.299, 0.30, 0.99]) {
    const s = grab(n);
    assert.deepStrictEqual([s.hp, s.en, s.money], [hp - (n >= 0.30 ? 1 : 0), en - (n >= 0.30 ? 2 : 0), money + (n < 0.10 ? 1 : 0)]);
    assert.strictEqual(s.scene, n < 0.30 ? 'square' : 'enc:shrineBowls/grab');
  }
  for (const n of [0, 0.049, 0.05, 0.99]) {
    const s = play('enc:cairn/stones', 'enc:cairn/pray', n);
    assert.strictEqual(s.money, money - (n >= 0.05 ? 1 : 0));
  }
  for (const n of [0, 0.15, 0.5]) {
    const s = play('ar_t01', 'ar_t01b', n);
    assert.strictEqual(s.trust.deshTest || 0, n === 0 ? 1 : n === 0.15 ? 0 : -1);
    assert.strictEqual(s.money, n < 0.3 ? money : money + 2);
    assert.strictEqual(s.scene, 'ar_t01b');
    if (n < 0.3) {
      const story = R.SCENES.ar_t01.trialTwist;
      assert.deepStrictEqual(s.log.at(-1).text, [R.say(s, n === 0 ? story.lucky : story.quiet)]);
    }
    assert.strictEqual(s.decks.deshTest.length, 1);
  }
  assert.strictEqual(play('ar_t01', 'ar_t01a', 0.01).trust.deshTest, undefined);
  for (const id of R.DECKS.deshTest.cards) {
    const sc = R.SCENES[id];
    assert(sc.trialTwist.quiet);
    if (sc.choices.some(c => c.go && c.do?.trust?.deshTest < 0)) assert(sc.trialTwist.lucky);
  }
}

// 길 위 상인, 전리품 교환, 가방 확장과 저장
{
  const visit = id => {
    const s = NG('soldier');
    s.detour = 'square';
    R.enter(s, R.encKey(id, 'stall'));
    return s;
  };
  const choose = (s, to) => {
    const x = R.choices(s).find(x => x.c.go === R.encKey(R.encOf(s.scene), to));
    assert(x && R.choose(s, x.i, () => 0.5), to);
  };
  for (const id of ['sewingBoat', 'bellFoundry', 'leafKitchen', 'paperMarket']) {
    const s = visit(id);
    assert(R.choose(s, 0) && s.mode === 'shop' && s.shop === id);
    assert(R.shopGoods(s, id).length);
    R.closeShop(s);
    assert.strictEqual(s.scene, R.encKey(id, 'stall'));
  }
  const s = visit('sewingBoat'), cap = R.bagCap(s);
  R.choose(s, 0);
  assert(R.buy(s, 'packPatch'));
  R.closeShop(s);
  assert.strictEqual(R.bagCap(s), cap);
  assert(R.useItem(s, 'packPatch') && !R.count(s, 'packPatch'));
  assert.strictEqual(R.bagCap(R.migrate(JSON.parse(JSON.stringify(s)))), cap + 1);
  R.give(s, 'needleCase', 1);
  choose(s, 'returnCase');
  assert(!R.count(s, 'needleCase') && R.useItem(s, 'packPatch') && R.bagCap(s) === cap + 2);
  R.give(s, 'packPatch', 1);
  s.slotBonus.test = R.RULES.BAG.max - R.bagCap(s);
  assert(!R.useItem(s, 'packPatch') && R.count(s, 'packPatch') === 1);
  s.money = 5;
  R.openShop(s, 'sewingBoat');
  assert(!R.buy(s, 'packPatch') && s.money === 5);
  R.closeShop(s);
  choose(s, 'stall');
  assert(R.choices(s).find(x => x.c.do?.bag).blocked);
  const full = visit('sewingBoat');
  R.give(full, 'bread', (cap - full.bag.length) * R.RULES.BAG.stack);
  assert.strictEqual(full.bag.length, cap);
  choose(full, 'fit');
  assert.strictEqual(R.bagCap(full), cap + 1);
  for (const [foe, merchant, to] of [['bellCrab','bellFoundry','hammer'], ['iceChoir','bellFoundry','tune'], ['inkMoth','paperMarket','read'], ['briarStag','leafKitchen','sweet'], ['boneMedic','sewingBoat','returnCase']]) {
    const g = visit(merchant), loot = Object.keys(R.ENEMIES[foe].remains)[0];
    assert(R.encPool(g, R.WANDER.places).includes(foe));
    const road = R.newAdventure({ packs: [] });
    R.give(road, loot, 1);
    const key = R.rollEncounter(road, { p: 1, step: true, force: true, types: R.WANDER.places }, () => 0);
    assert.strictEqual(R.encOf(key), merchant);
    R.give(g, loot, 1);
    choose(g, to);
    assert(!R.count(g, loot));
    if (to === 'tune') assert.strictEqual(g.shops.bellFoundry.stock.frostrod, 1);
    if (to === 'sweet') assert.strictEqual(R.count(g, 'candy'), 1);
    const b = NG('soldier');
    R.give(b, 'packPatch', 1);
    b.hp = 5;
    R.enter(b, R.encKey(foe, 'meet'));
    assert(R.choose(b, 0, () => 0.5) && b.battle.id === foe);
    assert(!R.playerActions(b).some(a => a.id === 'item:packPatch'));
    assert(R.foeFacts(foe).length && R.TRAITS[R.ENEMIES[foe].talk[0].trait]);
    b.battle.hp = 1;
    b.battle.guard = false;
    assert(R.act(b, 'weapon', () => 0.5));
    assert.strictEqual(b.scene, R.encKey(foe, 'won'));
    assert.strictEqual(R.count(b, loot), 1);
  }
}

// 무기 없이 방어만 가능한 상대와 모의 전투가 교착되지 않는다.
{
  const s = NG('soldier');
  R.startBattle(s, { enemy: 'ragdeserter', win: 'square', talked: 'square', fled: 'square', gone: 'square' });
  Object.assign(s.battle, { guard: true, weapon: null, hp: 2, en: 2 });
  s.en = 0;
  assert(R.simSmart(s).startsWith('talk:'));
  s.battle.tried = { 0: true, 1: true };
  assert.strictEqual(R.simSmart(s), 'flee');
  assert(R.act(s, 'flee', () => 0) && s.scene === 'square');
}

// 테스트에만 있는 독립 연작. 실제 장면·해금 기록에는 남기지 않는다.
{
  const B = 'testB1', A = 'village', A2 = 'aimlessRoad', A3 = 'castleDoor';
  const start = (packs, r = 0.9) => R.newAdventure({ packs, weapon: 'sabre', traits: {} }, () => r);
  const finish = (s, id, end, r = 0.9) => {
    const C = R.CHAPTERS[R.STORYPACKS[id].chapter];
    R.enter(s, Object.keys(C.scenes).find(k => C.scenes[k].end === end));
    assert(R.leavePack(s, () => r));
  };
  R.addChapter({ title: '시험 B', start: 'testBStart', scenes: {
    testBStart: { title: '첫 장면', text: ['다른 곳'], choices: [{ t: '마친다', go: 'testBEnd' }] },
    testBEnd: { title: '마지막', text: ['끝'], end: 'testBEnding' }
  }, ends: { testBEnding: { name: '시험 끝', desc: '끝' } } });
  R.addStoryPack({ id: B, series: 'testB', name: '시험 B', chapter: R.CHAPTERS.length - 1,
    difficulty: 'early', entry: 'testBStart', opening: 0.2, chance: { base: 0.2, ramp: 0.15 },
    follows: { village: ['road', 'castle'], aimlessRoad: ['gateTwo', 'gateAlone'] } });
  try {
    assert.deepStrictEqual(R.validate(), []);
    const cleared = { cleared: { village: 1, aimlessRoad: 1 } };
    const cards = R.storyCards(cleared);
    const aria = cards.find(c => c.id === 'blackCastle');
    assert.strictEqual(aria.name, '잔영 데일리 아리아');
    assert.deepStrictEqual(aria.available, [A, A2, A3]);
    assert.strictEqual(cards.filter(c => c.id === 'blackCastle').length, 1);
    const off = R.newSeriesAdventure(['testB'], {}, () => 0.85);
    assert.deepStrictEqual(Object.keys(off.adv.packs), [B]);
    assert.deepStrictEqual(R.adoptUnlocked(off, {}, cleared), []);
    assert.deepStrictEqual(R.newSeriesAdventure([], cleared).adv.packs, {});
    const on = R.newSeriesAdventure(['blackCastle'], {}, () => 0.85);
    assert.deepStrictEqual(on.adv.packs, { village: 'wait' });
    assert.deepStrictEqual(R.adoptUnlocked(on, {}, { cleared: { village: 1 } }), [A2]);
    assert.deepStrictEqual(Object.keys(R.newSeriesAdventure(['blackCastle'], cleared).adv.packs), [A, A2, A3]);
    const s = start([B, A, A2, A3], 0);
    assert.strictEqual(s.scene, 'testBStart');
    assert.strictEqual(s.log.length, 1);
    assert.strictEqual(R.retry(s).adv.cur, B);
    assert.strictEqual(R.rollPack(s, () => 0), null);
    finish(s, B, 'testBEnding', 0);
    assert.strictEqual(s.adv.cur, A);
    assert(s.flags.end_testB1_testBEnding && s.adv.packs[B] === 'done');
    const t = start([A, B, A2], 0);
    assert.strictEqual(t.adv.cur, A);
    finish(t, A, 'road');
    assert(t.adv.cur === B && t.adv.packs[A2] === 'wait' && t.flags.end_village_road);
    assert.strictEqual(R.retry(t).scene, 'testBStart');
    const u = R.migrate(JSON.parse(JSON.stringify(t)));
    u.adv.encs = 20; u.adv.levels = 1;
    finish(u, B, 'testBEnding', 0);
    assert.strictEqual(u.adv.cur, A2);
    for (const end of ['gateTwo', 'gateAlone']) {
      const v = start([B, A3, A2, A]);
      assert.strictEqual(v.scene, 'wander:start');
      assert.deepStrictEqual(v.adv.tries, {});
      R.enterPack(v, A); v.flags.metWoman = true;
      finish(v, A, 'castle', 0);
      assert.strictEqual(v.adv.cur, A2);
      finish(v, A2, end, 0);
      assert.strictEqual(v.adv.cur, A3);
      assert.strictEqual(v.adv.packs[B], 'wait');
      assert.strictEqual(v.adv.steps, 0);
    }
    const w = start([A, B]);
    const seq = [0, 0, 0.99];
    assert.strictEqual(R.rollPack(w, () => seq.shift()), B);
    assert.deepStrictEqual(w.adv.tries, { village: 1, testB1: 1 });
    const z = start([A, B], 0);
    finish(z, A, 'forest', 0);
    assert.strictEqual(z.adv.cur, B);
  } finally {
    delete R.STORYPACKS[B]; R.CHAPTERS.pop();
    delete R.SCENES.testBStart; delete R.SCENES.testBEnd; delete R.ENDS.testBEnding;
  }
}


// Deleted chapters must not appear in the game or prevent old saves from loading.
{
  assert.strictEqual(R.CHAPTERS.length, 5);
  assert.deepStrictEqual(Object.keys(R.STORYPACKS), ['village', 'aimlessRoad', 'castleDoor', 'earthSpring', 'earthKingdom']);
  assert.deepStrictEqual(R.storyCards({}).map(c => c.id), ['blackCastle', 'earthVoyage']);
  assert(!R.SCENES.nt_start && !R.SCENES.b1_start && !R.ITEMS.ntSeal && !R.ITEMS.b1Pass);
  assert.deepStrictEqual(R.packLinks('village', 'castle'), ['aimlessRoad']);
  assert.deepStrictEqual(R.packLinks('aimlessRoad', 'gateTwo'), ['castleDoor']);
  assert.deepStrictEqual(R.packLinks('village', 'road'), ['earthSpring']);
  const s = R.newAdventure({packs:['village'], traits:{}, weapon:'club'}, () => 0.99);
  const unchanged = R.copy(s);
  assert.deepStrictEqual(R.migrate(unchanged), R.copy(s));
  for (const [id, series, scene, item] of [
    ['lastPlatform', 'nightTransit', 'nt_start', 'ntSeal'],
    ['superSaiyan1', 'superSaiyan', 'b1_start', 'b1Pass']
  ]) {
    const old = R.copy(s);
    old.adv.packs[id] = 'in'; old.adv.cur = id; old.adv.tries[id] = 1;
    old.adv.series = ['blackCastle', series];
    old.adv.outsideTime = old.time; old.adv.seriesDeadline = old.time + 720;
    old.adv.memoryKey = 'series:' + series;
    old.adv.memories = {home:{know:{raid:true},forgot:{},recorded:{},memSeq:0}};
    old.scene = scene; old.bag.push({uid:999,id:item,n:1});
    old.equip.weapon = 999; old.xp = 4; old.hp = 1;
    old.checkpoint = R.copy({...old, checkpoint:null});
    const loaded = R.migrate(old);
    assert.strictEqual(loaded.scene, 'wander:homecoming');
    assert.strictEqual(loaded.adv.cur, null);
    assert.deepStrictEqual(loaded.adv.packs, {village:'wait'});
    assert.deepStrictEqual(loaded.adv.series, ['blackCastle']);
    assert(loaded.know.raid && loaded.xp === 4 && R.count(loaded,'club') === 1);
    assert(!loaded.bag.some(x=>x.id===item) && !loaded.equip.weapon);
    assert.strictEqual(loaded.hp, R.maxOf(loaded,'hp'));
    assert.strictEqual(loaded.checkpoint.scene, 'wander:homecoming');
    assert(R.bagCap(loaded) > 0 && R.choices(loaded).length);
  }
  const completed = R.copy(s);
  completed.adv.packs.superSaiyan1 = 'done';
  completed.bag.push({uid:999,id:'b1Pass',n:1});
  completed.checkpoint.bag.push({uid:999,id:'ntSeal',n:1});
  const loaded = R.migrate(completed);
  assert.strictEqual(loaded.scene, s.scene);
  assert.deepStrictEqual(loaded.bag,s.bag);
  assert(!loaded.checkpoint.bag.some(x => x.id === 'ntSeal'));
  assert(!('superSaiyan1' in loaded.adv.packs));
}

// B1의 선택 경로와 저장 복원
{
  const play = (...targets) => {
    let s = R.newSeriesAdventure(['earthVoyage'], {}, () => 0);
    assert.strictEqual(s.scene, 'earthPicnic');
    for (const target of targets) {
      const choice = R.choices(s).find(x => !x.blocked && (typeof target === 'function' ? target(x.c) : x.c.go === target));
      assert(choice && R.choose(s, choice.i, () => 0.5), target);
      s = R.migrate(JSON.parse(JSON.stringify(s)));
      if (target === 'earthTouch') {
        assert(['orbitIce','orbitDrift','orbitCall'].includes(R.encOf(s.scene)));
        assert.strictEqual(s.detour, target);
        const back = R.choices(s).find(x => !x.blocked && x.c.go === '@back');
        assert(back && R.choose(s, back.i, () => 0.5));
        s = R.migrate(JSON.parse(JSON.stringify(s)));
        assert.strictEqual(s.scene, target);
        assert.deepStrictEqual(R.nextPacks(s), ['earthKingdom']);
        const before = s.time;
        assert(R.leavePack(s));
        s = R.migrate(R.copy(s));
        assert.strictEqual(s.scene, 'earthLand');
        assert.strictEqual(s.adv.cur, 'earthKingdom');
        assert.strictEqual(s.time, before);
      }
    }
    return s;
  };
  const market = play('earthStall');
  const pick = (s, test) => {
    const x = R.choices(s).find(x => !x.blocked && test(x.c));
    assert(x && R.choose(s, x.i, () => 0.5), s.scene);
  };
  assert.strictEqual(R.count(market, 'willowDango'), 1);
  pick(market,c => c.shop === 'willowCart');
  assert(R.buy(market,'willowBun'));
  R.closeShop(market);
  pick(market,c => c.go === 'earthSon');
  assert(market.money === 3 && market.en === 2);
  assert(R.useItem(market,'willowDango') && market.en === 4);
  for (const target of ['earthLanding','earthSpeech']) pick(market,c => c.go === target);
  pick(market,c => c.shop === 'bulmaCase');
  const storage = R.copy(market), cap = R.bagCap(storage);
  assert(R.buy(storage,'ccCase'));
  R.closeShop(storage);
  assert(R.useItem(storage,'ccCase') && R.bagCap(storage) === cap + 2);
  assert(R.buy(market,'ccScout'));
  R.closeShop(market);
  pick(market,c => c.do?.flag === 'earthZoom');
  for (const target of ['earthBoard','earthCabin','earthTouch','@back']) pick(market,c => c.go === target);
  assert(R.leavePack(market));
  pick(market,c => c.go === 'earthMine');
  const meal = R.migrate(R.copy(market));
  pick(meal,c => c.do?.flag === 'earthSharedBun');
  assert(!R.count(meal,'willowBun') && meal.flags.earthFreed);
  pick(market,c => c.do?.flag === 'earthFoundPair');
  assert(market.flags.earthFreed && R.count(market,'ccScout') === 1);
  const accept = play('earthLunch','earthInterview','earthPark','earthLanding');
  assert(accept.flags.earthPromise && accept.know.earthGoku);
  const interview = play('earthLunch','earthInterview');
  for (const roll of [0.01,0.99]) {
    const s = R.copy(interview);
    assert(R.choose(s, R.choices(s).find(x=>x.c.go==='earthParkRoute').i, ()=>roll));
    assert.strictEqual(R.encOf(s.scene), roll < 0.5 ? 'willowBus' : 'willowBoat');
    for (const x of R.choices(s).filter(x=>!x.blocked)) {
      const n = R.migrate(R.copy(s));
      assert(R.choose(n,x.i,()=>roll));
      if (x.c.do.flag === 'earthParkBound') assert.strictEqual(n.scene, 'earthPark');
      else {
        assert.strictEqual(n.end,'earthMiss');
        assert.deepStrictEqual(R.nextPacks(n),[]);
        assert(R.leavePack(n));
        assert.strictEqual(n.adv.packs.earthKingdom,'lost');
      }
    }
  }
  const royal = ['earthSon','earthLanding','earthSpeech','earthBoard','earthCabin','earthTouch','earthYard'];
  const landing = play('earthSon', 'earthLanding');
  assert(landing.know.earthRefugees && landing.know.earthPrince);
  const clerk = play('earthSon','earthLanding','earthRamp','earthSpeech','earthBoard','earthCabin','earthTouch','earthGate','earthReturn');
  assert(clerk.flags.earthClerk && clerk.flags.earthOpen);
  const family = play('earthRadio','earthLanding','earthBroadcast', c => c.do?.flag === 'earthShared',
    'earthBoard','earthCabin','earthTouch','earthYard','earthSupper','earthFeast','earthWatch', c => c.do?.flag === 'earthFamily','earthDawn','earthWatchEnd');
  assert(family.flags.earthFamily && family.end === 'earthWatch' && !R.count(family,'earthReel'));
  const prince = play(...royal,'earthSupper','earthFeast','earthNight','earthDawn','earthRoyalEnd');
  assert.strictEqual(prince.end, 'earthRoyal');
  assert(prince.know.earthBroly && prince.know.earthAlias && prince.know.earthStar);
  for (const [id, period] of [['earthFeast','저녁'], ['earthNight','저녁'], ['earthDawn','새벽']]) {
    const entry = prince.log.find(x => x.title === R.SCENES[id].title);
    assert.strictEqual(R.period({time: entry.at.at(-1)}).name, period);
  }
  const flight = play(...royal);
  assert(flight.know.earthBroly && !flight.know.earthAlias);
  const joined = play(...royal,'earthSupper');
  assert(joined.know.earthAlias && !joined.flags.earthMineDone);
  assert.strictEqual(play('earthLunch','earthChild','earthLanding','earthSpeech','earthBoard','earthStay').end, 'earthRemain');
  const advised = play('earthSon','earthLanding','earthSpeech','earthBoard','earthPiccolo','earthCabin',
    'earthTouch','earthGate','earthReturn','earthMine','earthBreak','earthRescue');
  assert.strictEqual(advised.end, 'earthEvacuated');
  const advice = ['죽지는 않을 거다','물러설 줄도','후회할 선택'];
  [{}, {strength:3}, {strength:5, agility:3}].forEach((traits, i) => {
    const s = R.newAdventure({packs:['earthSpring'], traits, weapon:null}, () => 0.1);
    R.enter(s, 'earthPiccolo');
    const lines = s.log.at(-1).text.map(line => line.t || line).join(' ');
    assert.deepStrictEqual(advice.filter(t => lines.includes(t)), [advice[i]]);
  });
  const cabin = play('earthSon','earthLanding','earthSpeech','earthBoard','earthCabin');
  const seen = new Set();
  for (const roll of [0.01, 0.5, 0.99]) {
    const s = R.copy(cabin);
    s.encWait = 3;
    assert(R.choose(s, R.choices(s).find(x => !x.blocked).i, () => roll));
    seen.add(R.encOf(s.scene));
    assert.strictEqual(R.retry(s).scene, s.scene);
    for (const x of R.choices(s).filter(x => !x.blocked)) {
      const next = R.copy(s);
      assert(R.choose(next, x.i, () => roll));
      assert.strictEqual(next.scene, 'earthTouch');
      assert.strictEqual(next.time - cabin.time, 480);
    }
  }
  assert.deepStrictEqual(seen, new Set(['orbitIce','orbitDrift','orbitCall']));
  assert.deepStrictEqual(R.encPool(R.newAdventure({packs:[]}), ['space']), []);
  const shortcut = play('earthSon','earthLanding','earthSpeech','earthPhotos','earthBoard','earthCabin',
    'earthTouch','earthYard', c => c.show?.know === 'earthMap');
  assert(shortcut.know.earthMap && shortcut.flags.earthTitle);
  assert.strictEqual(shortcut.scene, 'earthTrack');
  const previous = play('earthLunch','earthChild');
  assert(previous.know.earthGoku && !previous.know.earthAlias);
  previous.adv.packRevision = 3;
  assert.strictEqual(R.migrate(previous).scene, 'earthPicnic');
  assert(!previous.know.earthGoku && !previous.flags.earthMetGoku);
  const recorded = ['earthRadio','earthLanding','earthSpeech','earthBoard','earthCabin','earthTouch'];
  const tape = play(...recorded,'earthMine','earthBreak','earthSupper','earthFeast','earthWatch', c => c.do?.flag === 'earthEvidence','earthDawn', c => c.do?.flag === 'earthPlayProof');
  assert(tape.flags.earthPlayProof && tape.flags.earthPlayed && tape.flags.earthFreed && tape.end === 'earthWatch');
  R.leavePack(tape);
  assert(!tape.know.earthVoice && R.count(tape, 'earthReel') === 1);
  const deal = play('earthRadio','earthLanding','earthBroadcast', c => c.do?.flag === 'earthShared',
    'earthBoard','earthJob','earthCabin','earthTouch','earthYard','earthSupper','earthFeast','earthFatherRoom','earthNight', c => c.do?.flag === 'earthSweep','earthAgentEnd');
  assert(deal.end === 'earthAgent' && !R.count(deal, 'earthReel'));
  const flower = play(...royal,'earthSupper', c => c.do?.flag === 'earthNear','earthBrolyRoom','earthNight', c => c.do?.flag === 'earthWaitSon','earthFlowerEnd');
  assert(flower.flags.earthNear && flower.flags.earthSplinter && flower.end === 'earthFlower' && flower.know.earthBroly);
  const rescue = play(...recorded,'earthYard','earthTrack','earthReturn','earthMine','earthBreak','earthRescue');
  assert.strictEqual(rescue.end,'earthEvacuated');
  const visited = play(...royal,'earthPost','earthReturn');
  assert.strictEqual(visited.scene,'earthYard');
  assert(!R.choices(visited).some(x => x.c.go === 'earthPost'));
  visited.time = visited.adv.seriesDeadline - 110;
  R.enter(visited,'earthReturn');
  assert.strictEqual(visited.scene,'earthSupper');
  const fight = play(...royal,'earthMine');
  const attack = R.choices(fight).find(x => x.c.battle);
  assert(attack && R.choose(fight, attack.i, () => 0.5));
  assert.strictEqual(fight.battle.id,'earthWarden');
  R.die(fight,'wounds');
  assert(fight.scene === 'wander:homecoming' && fight.adv.packs.earthKingdom === 'lost');
}
// ── 전투 규칙 ──
const start = (bg, enemy, rnd) => { const s = NG(bg); R.startBattle(s, { enemy, win: 'nightWin', fled: 'endForest', talked: 'nightTalked', gone: 'nightTalked' }, rnd || (() => 0)); return s; };
{ // 빠른 쪽이 먼저, 느린 상대에게는 연달아
  const s = start('herbalist', 'hagen'); R.ENEMIES.slow = { speed: 2 }; s.battle.id = 'slow'; s.battle.pT = 12; s.battle.eT = 30; assert.deepStrictEqual(R.turnOrder(s, 5), ['p', 'p', 'e', 'p', 'p']); delete R.ENEMIES.slow;
}
{ // 내구도가 다하면 부러지고, 그때 맨손·도망이 열린다
  const s = start('soldier', 'hagen'); s.hp = 5; R.equipped(s, 'weapon').dur = 1; s.skills = [];
  assert(!R.playerActions(s).some(a => a.id === 'fist')); assert(R.playerActions(s).some(a => a.id === 'flee'));
  R.act(s, 'weapon', () => 0.99); assert.strictEqual(s.bag.length, 0); assert.strictEqual(R.equipped(s, 'weapon'), null);
  assert(R.playerActions(s).some(a => a.id === 'fist') && R.playerActions(s).some(a => a.id === 'flee'));
}
{ // 마법은 기력으로 피해를 주고, 내구도 1인 지팡이도 부러뜨리지 않는다
  const s = R.newGame({ traits: {}, weapon: 'staff' });
  R.startBattle(s, { enemy: 'hagen', win: 'nightWin' }, () => 0);
  const w = R.equipped(s, 'weapon'); w.dur = 1;
  s.battle.eT = s.battle.pT + 100;
  const en = s.en, hp = s.battle.hp;
  assert(!R.playerActions(s).find(a => a.id === 'skill:ember').info.includes('내구도'));
  assert(R.playerActions(s).find(a => a.id === 'skill:smash').info.includes('내구도'));
  assert(R.act(s, 'skill:ember', () => 0.99));
  assert.strictEqual(s.en, en - R.SKILLS.ember.en);
  assert.strictEqual(s.battle.hp, hp - R.SKILLS.ember.dmg);
  assert.strictEqual(R.equipped(s, 'weapon').dur, 1);
}
{ // 기력 없는 맨손은 체력을 깎고, 체력 1이면 죽는다
  const s = start('soldier', 'hagen'); s.bag = []; s.en = 0; s.hp = 1; R.act(s, 'fist', () => 0); assert.strictEqual(s.death, 'exhaust');
}
{ // 마력이 없으면 마법이 막힌다
  const s = start('mage', 'hagen'); s.en = 0; assert(R.playerActions(s).find(a => a.id === 'skill:ember').blocked);
}
{ // 이기면 남은 것을 전부 가진다(돈은 최대 5)
  const s = start('soldier', 'hagen'); s.money = 4; s.battle.hp = 1; s.battle.weapon.dur = 2; R.act(s, 'weapon');
  assert.strictEqual(s.money, 5); assert(s.bag.some(w => w.id === 'greatsword' && w.dur === 2)); assert.strictEqual(R.count(s, 'tonic'), 1);
}
{ // 방어는 피해를 1 줄인다
  const s = start('soldier', 'hagen', () => 0); const hp = s.hp; R.act(s, 'guard', () => 0); assert.strictEqual(hp - s.hp, 1);
}

{ // 칸이 차면 바닥에, 떠나면 사라진다. 같은 이름의 칸 보너스는 한 번만
  const s = NG('soldier'); R.give(s, 'herb', 21); assert.strictEqual(s.bag.length, 8);
  assert.strictEqual(R.give(s, 'herb', 1), 1); assert(!R.pickUp(s, s.ground[0].uid));
  R.apply(s, { slots: { pocket: 2 } }); R.apply(s, { slots: { pocket: 2 } }); assert.strictEqual(R.bagCap(s), 10);
  assert(R.pickUp(s, s.ground[0].uid)); assert.strictEqual(R.count(s, 'herb'), 22);
  assert(R.drop(s, s.bag[8].uid)); R.choose(s, 0); assert.strictEqual(s.ground.length, 0);
}
{ // 칸을 늘려 주는 물건을 빼서 넘치게 되면 막는다
  R.ITEMS.tbag = { name: '시험 가방', slots: 2 }; const s = NG('soldier'); R.give(s, 'tbag', 1); R.give(s, 'herb', 24);
  assert.strictEqual(s.bag.length, 10); assert(!R.drop(s, s.bag.find(x => x.id === 'tbag').uid)); assert.strictEqual(s.bag.length, 10); delete R.ITEMS.tbag;
}
{ // 전투 중 장착·해제는 차례를 쓰지 않는다
  const s = start('soldier', 'hagen'), w = s.bag[0].uid, T = s.battle.pT, E0 = s.battle.eT; R.toggleEquip(s, w);
  assert(!R.playerActions(s).some(a => a.id === 'weapon')); R.toggleEquip(s, w); assert(R.playerActions(s).some(a => a.id === 'weapon'));
  assert(s.battle.pT === T && s.battle.eT === E0 && s.mode === 'battle');
}
{ // 장착해야 칸이 느는 가방(새 부위). 벗어서 넘치면 막는다
  R.ITEMS.tback = { name: '시험 배낭', equip: 'back', equipSlots: 4 }; const s = NG('soldier'); R.give(s, 'tback', 1);
  assert.strictEqual(R.bagCap(s), 12); R.give(s, 'herb', 30); assert(!R.toggleEquip(s, s.equip.back)); assert.strictEqual(R.bagCap(s), 12); delete R.ITEMS.tback;
}
{ // 걸린 시간만큼만 흐르고, 시간대는 시각으로 정해진다
  const s = NG('soldier'), at = (h) => { s.time = R.clock(h); return R.period(s).name; };
  assert.deepStrictEqual(['03:59', '04:00', '07:59', '08:00', '11:59', '12:00', '17:59', '18:00', '23:59'].map(at), ['저녁', '새벽', '새벽', '낮', '낮', '점심', '점심', '저녁', '저녁']);
  s.time = R.clock('08:00'); R.apply(s, { time: 60 }); assert.strictEqual(R.period(s).name, '낮'); R.apply(s, { time: 180 }); assert.strictEqual(R.period(s).name, '점심');
  s.time = R.clock('23:00'); R.passTo(s, '05:00'); assert.strictEqual(s.time, R.clock('05:00', 2)); assert(R.between(s, '22:00', '06:00'));
  s.time = R.clock('17:59'); R.enter(s, 'square'); assert.strictEqual(s.scene, 'square'); s.time = R.clock('18:00'); R.enter(s, 'square'); assert.strictEqual(s.scene, 'dusk');
}

{ // 차례 줄: 맨 앞이 실제 다음 차례이고, 차례를 마친 말은 맨 뒤로 간다
  for (const bg in PRE) for (const en in R.ENEMIES) {
    const s = start(bg, en); s.hp = 99; s.battle.hp = 99; s.en = 5; let guard = 0;
    while (s.mode === 'battle' && guard++ < 12) {
      const L = s.battle.log.length, q0 = R.turnQueue(s); assert.strictEqual(q0[0][0], R.turnOrder(s, 1)[0]); assert.strictEqual(q0.map(k => k[0]).join(), R.turnOrder(s, q0.length).join());
      R.act(s, 'guard'); if (s.mode !== 'battle') break;
      const own = s.battle.log.slice(L).find(l => l.n === s.battle.log[L].n); assert.strictEqual(own.q.join(), q0.slice(1).concat(q0[0]).join());
    }
  }
}

{ // 상인: 종류별 매입가
  const v = (kind, id, x) => { R.SHOPS.tt = { kind, money: 9, stock: {} }; return R.sellPrice('tt', Object.assign({ id }, x)); };
  assert.deepStrictEqual(['peddler', 'village', 'weapon', 'food', 'luxury'].map(k => v(k, 'herb')), [1, 1, 0, 0, 0]);       // 값 1
  assert.deepStrictEqual(['peddler', 'village', 'weapon', 'food', 'luxury'].map(k => v(k, 'spear')), [1, 1, 2, 1, 2]);      // 값 2 무기
  assert.deepStrictEqual(['peddler', 'village', 'weapon', 'food', 'luxury'].map(k => v(k, 'greatsword')), [2, 2, 3, 2, 4]); // 값 3 무기
  assert.deepStrictEqual(['peddler', 'village', 'weapon', 'food', 'luxury'].map(k => v(k, 'candy')), [2, 2, 2, 3, 4]);      // 값 3 식량
  assert.strictEqual(v('village', 'page'), 0); assert.strictEqual(v('luxury', 'candy', { noSell: true }), 0);
}
{ // 거래하면 양쪽 돈이 오가고, 상인 돈이 모자라거나 값이 0이면 못 판다
  R.SHOPS.tt = { kind: 'village', money: 0, stock: { herb: 1 }, events: [{ if: { flag: 'x' }, money: 2 }] };
  const s = NG('soldier'); s.money = 3; R.openShop(s, 'tt');
  const sabre = s.bag[0]; assert.strictEqual(R.sellBlock(s, sabre), '사 줄 형편이 아님');
  assert(R.buy(s, 'herb')); assert(!R.buy(s, 'herb')); assert.deepStrictEqual([s.money, s.shops.tt.money], [2, 1]);
  assert(R.sell(s, sabre.uid)); assert.deepStrictEqual([s.money, s.shops.tt.money], [3, 0]); assert.strictEqual(R.equipped(s, 'weapon'), null);
  R.give(s, 'page', 1); assert.strictEqual(R.sellBlock(s, s.bag.find(x => x.id === 'page')), '값이 안 됨');
  s.flags.x = true; R.closeShop(s); R.openShop(s, 'tt'); R.openShop(s, 'tt'); assert.strictEqual(s.shops.tt.money, 2); // 형편 변화는 한 번만
  R.apply(s, { shop: { tt: { money: -5 } } }); assert.strictEqual(s.shops.tt.money, 0); assert.strictEqual(s.notes.length, 0); // 숨김
}
{ // 고급 상인에게서 산 값 3짜리는 되팔 수 없고, 원래 가진 것과 섞이지 않는다
  R.SHOPS.tt = { kind: 'luxury', money: 9, stock: { candy: null } }; const s = NG('soldier'); s.money = 3; R.give(s, 'candy', 1); R.openShop(s, 'tt'); assert(R.buy(s, 'candy'));
  const c = s.bag.filter(x => x.id === 'candy'); assert.strictEqual(c.length, 2); assert.strictEqual(R.sellBlock(s, c.find(x => x.noSell)), '되팔 수 없음');
  assert(R.sell(s, c.find(x => !x.noSell).uid)); assert.strictEqual(s.money, 4); s.money = 5; R.give(s, 'herb', 1);
  R.SHOPS.tt = { kind: 'village', money: 9, stock: {} }; assert.strictEqual(R.sellBlock(s, s.bag.find(x => x.id === 'herb')), '돈주머니가 가득'); delete R.SHOPS.tt;
}
{ // 잠긴 선택지: 이 장에서 구할 수 있으면 보이고, 없으면 숨는다
  const see = (s, scene, word) => { s.mode = 'scene'; s.scene = scene; const x = R.choices(s).find(x => x.c.t.includes(word)); return x ? (x.blocked ? '잠김' : '열림') : '숨김'; };
  let s = NG('soldier');
  assert.strictEqual(see(s, 'shop', '배합을 묻는다'), '잠김');            // 책장은 뒷골목에서 얻을 수 있다
  assert.strictEqual(see(s, 'shop', '눈대중'), '잠김');                  // 수정초 1+2, 흑염석 구입 가능
  assert.strictEqual(see(s, 'inn', '건더기'), '숨김');                   // 출신은 바꿀 수 없다
  assert.strictEqual(see(s, 'inn', '귀띔'), '숨김');                     // 아직 여자를 못 만남(흐름 조건)
  s.flags.metWoman = true; assert.strictEqual(see(s, 'inn', '귀띔'), '잠김');
  s.flags.alleyDone = true; assert.strictEqual(see(s, 'inn', '귀띔'), '숨김');            // 뒷골목을 지나쳐 이제 알 길이 없다
  assert.strictEqual(see(s, 'shop', '배합을 묻는다'), '숨김');
  s = NG('soldier'); s.flags.wellDone = true; s.flags.forestDone = true; assert.strictEqual(see(s, 'shop', '눈대중'), '숨김'); // 수정초를 구할 곳이 없다
  s = NG('soldier'); s.flags.wellDone = true; R.give(s, 'page', 1); assert.strictEqual(see(s, 'shop', '눈대중'), '숨김');   // 숲에서는 많아야 2줌
}

{ // 글 연출 표시
  const P = (x, fx) => R.parseText(x, fx).map(x => (x.pause ? '|' : (x.fx || '-') + ':' + x.text)).join('/');
  assert.strictEqual(P('가{떨림:나 다}라{멈춤}마'), '-:가/떨림:나 다/-:라/|/-:마'); assert.strictEqual(P('가{없는것:나}{괄호}'), '-:가{없는것:나}{괄호}');
  assert.strictEqual(P('가{쿵:나}', '물결'), '물결:가/쿵:나'); assert.strictEqual(P('{constructor:나}'), '-:{constructor:나}'); assert.strictEqual(R.plainText('가{떨림:나}{멈춤}다'), '가나다');
}
{ // 결과 글의 긍정·부정
  // [수정 2026-11-25] 시작이 여정(00:30)으로 바뀌어, 때가 바뀌는 알림을 보려면 예전 시작 시각 06:30 에 맞춘다
  const s = NG('soldier'); s.time = R.clock('06:30'); s.hp = 3; s.notes = []; R.apply(s, { hp: -1, money: 1, item: { herb: 1, bread: 1 }, time: 120 }); R.apply(s, { item: { herb: -1 } });
  assert.deepStrictEqual(s.notes.map(n => n.k), ['bad', 'good', 'good', 'good', '', 'bad']);
}
{ // [추가 2026-11-26] 선택의 결과는 고른 선택지 기록에(그 순간의 상태와 함께), 장면에 들어온 효과는 그 장면 기록에 — 다음 장면에 넘어가지 않는다(작가 요청 t-10)
  R.SCENES.tmpA = { title: 'A', text: ['a'], choices: [{ t: '줍는다', do: { money: 1, time: 30 }, go: 'tmpB' }] };
  R.SCENES.tmpB = { title: 'B', text: ['b'], on: { hp: -1 }, choices: [{ t: '돌아간다', go: 'tmpA' }] };
  const s = NG('soldier'); s.money = 2; s.hp = 4; R.enter(s, 'tmpA'); R.choose(s, 0);
  const [pick, sc] = s.log.slice(-2);
  assert.deepStrictEqual([pick.pick, pick.notes.map(n => n.t), pick.at[4], pick.at[0]], ['줍는다', ['돈 +1'], 3, 4]);
  assert.deepStrictEqual([sc.title, sc.notes.map(n => n.t), sc.at[0], s.money, s.hp, s.notes.length], ['B', ['체력 -1'], 3, 3, 3, 0]);
  delete R.SCENES.tmpA; delete R.SCENES.tmpB;
}

{ // [추가 2026-11-26] 식량 조건·효과(food): 빵이 없어도 다른 식량으로 되고, 값싼 것부터 나간다
  const s = R.newGame({ traits: {}, weapon: null }); assert.strictEqual(R.blockReason(s, { food: 1 }), '먹을 것 필요');
  R.give(s, 'candy', 1); R.give(s, 'jelly', 1); assert.strictEqual(R.foodCount(s), 2); assert.deepStrictEqual(R.costNeed({ food: -1 }), { food: 1 });
  R.apply(s, { food: -1 }); assert.deepStrictEqual([R.count(s, 'jelly'), R.count(s, 'candy')], [0, 1]); // 슬라임 조각(값 1)이 과자(값 3)보다 먼저
  R.give(s, 'bread', 1); R.apply(s, { food: -1 }); assert.deepStrictEqual([R.count(s, 'bread'), R.count(s, 'candy')], [0, 1]);
}
{ // [추가 2026-11-26] 레벨업: 이긴 전투만 경험, 10이면 셋 중 하나, 이미 있는 특성은 한 단계 오름, 최대치는 늘 10, 넘친 경험은 이어짐, 예전 저장 옮기기
  const X = R.RULES.XP; assert.strictEqual(X.max, 10);
  const s = R.newGame({ traits: { cook: 1 }, weapon: null }); assert.strictEqual(s.xp, 0);
  R.gainXp(s, 9, () => 0); assert.strictEqual(s.xp, 9); assert(!s.lvOffer);
  R.gainXp(s, 3, () => 0); assert.strictEqual(s.xp, 2); assert.strictEqual(s.lvPending, 1); assert.strictEqual(s.lvOffer.length, 3);
  assert(s.lvOffer.every(id => R.TRAITS[id].grow !== false)); assert(!s.lvOffer.some(id => ['fame', 'wanted', 'blessed', 'cursed'].includes(id)));
  s.lvOffer = ['cook', 'night', 'lie']; assert(R.pickLevel(s, 'cook')); assert.strictEqual(R.baseLv(s, 'cook'), 2); assert.strictEqual(s.lvOffer, null); assert.strictEqual(s.lvPending, 0);
  R.gainXp(s, 8, () => 0); assert.strictEqual(s.xp, 0); assert.strictEqual(s.lvPending, 1); assert.strictEqual(X.max, 10); // 두 번째도 10에서
  const nw = s.lvOffer.find(id => !s.traits[id]); R.pickLevel(s, nw); assert.strictEqual(R.baseLv(s, nw), 1);
  R.gainXp(s, 25, () => 0); assert.strictEqual(s.xp, 5); assert.strictEqual(s.lvPending, 2); R.pickLevel(s, s.lvOffer[0]); assert.strictEqual(s.lvPending, 1); assert.strictEqual(s.lvOffer.length, 3);
  // 전투: 이기면 적의 경험(들개 1, 외눈 3), 도망은 0
  const fight = (enemy, flee) => {
    const g = R.newGame({ traits: {}, weapon: 'sabre' }); raw.startBattle(g, { enemy, win: 'square', fled: 'square', talked: 'square', gone: 'square' }, () => 0.5); let k = 0;
    while (g.mode === 'battle' && k++ < 80) { g.hp = 5; g.en = 5; if (!flee) g.battle.hp = Math.min(g.battle.hp, 1); raw.act(g, flee ? 'flee' : 'weapon', () => (flee ? 0 : 0.99)); }
    return g;
  };
  { const g = fight('dog'); assert.strictEqual(g.battle.result.kind, 'win'); assert.strictEqual(g.xp, 1); }
  { const g = fight('hagen'); assert.strictEqual(g.battle.result.kind, 'win'); assert.strictEqual(g.xp, 3); }
  { const g = fight('dog', true); assert.notStrictEqual(g.battle.result.kind, 'win'); assert.strictEqual(g.xp, 0); }
  for (const id in R.ENEMIES) assert(Object.keys(R.ENEMIES[id].remains || {}).some(i => R.ITEMS[i].price > 0), '이겨도 팔 것이 없다: ' + id); // 이긴 전투는 늘 팔 것을 남긴다
  for (const id in R.ENEMIES) assert(R.ENEMIES[id].hp <= 5, '적 체력 5 초과: ' + id);
  // [수정 2026-11-26] 저장: 옮기기 없음 — 버전이 같으면 그대로, 다르면 버린다
  { const cur = R.newGame(); assert.strictEqual(R.migrate(cur), cur); const old = R.copy(cur); old.v = R.RULES.SAVE_VERSION - 1; assert.strictEqual(R.migrate(old), null); }
  assert.strictEqual(R.migrate({ v: 3 }), null); assert.strictEqual(R.migrate(null), null);
}
{ // 인카운트: 확률·타입·한 번만·돌아가기
  const s = NG('soldier'); s.mode = 'scene';
  assert.strictEqual(R.rollEncounter(s, { p: 0, types: ['town'] }, () => 0.5), null);
  R.travel(s, 'square', { p: 1, types: ['town', 'beast'] }, () => 0); assert.strictEqual(R.encOf(s.scene), 'blackCat'); assert.strictEqual(s.detour, 'square'); // 마을 + 야생동물
  R.enter(s, '@back'); assert.deepStrictEqual([s.scene, s.detour], ['square', null]);
  assert.strictEqual(R.rollEncounter(s, { p: 1, types: ['town'] }, () => 0), null); // 바로 이어서는 안 나온다
  assert(!R.encPool(s, ['town']).includes('blackCat')); assert(!R.encPool(s, ['town']).includes('kidReturn')); s.flags.kidFriend = true; assert(R.encPool(s, ['town']).includes('kidReturn'));
  assert(R.encPool(s, ['forest']).every(id => R.ENCOUNTERS[id].types.includes('forest'))); assert(R.encPool(s, ['forest', 'field']).length > R.encPool(s, ['forest']).length);
  for (const id in R.ENCOUNTERS) for (let i = 0; i < 30; i++) { // 모든 인카운트가 끝까지 이어진다
    const g = NG(['soldier', 'herbalist', 'mage'][i % 3]); g.money = 3; R.give(g, 'bread', 1); g.detour = 'square'; R.enter(g, R.encKey(id, R.ENCOUNTERS[id].start)); let k = 0;
    while (g.mode !== 'dead' && R.encOf(g.scene) && k++ < 120) { if (g.mode === 'battle') { const A = R.playerActions(g).filter(a => !a.blocked); R.act(g, A[Math.random() * A.length | 0].id); continue; } if (g.mode === 'shop') { R.closeShop(g); continue; } const c = R.choices(g).filter(x => !x.blocked); assert(c.length, id + ' ' + g.scene); R.choose(g, c[Math.random() * c.length | 0].i); }
    assert(g.mode === 'dead' || g.scene === 'square', id + ' ' + g.scene + ' ' + g.mode);
  }
}

{ // [수정 2026-11-26] 여정: '이름 모를 마을' 팩은 journey(밤길)에서 시작해 강제 인카운트 없이 06:30 에 도랑(ditch)에 닿는다(그 앞의 길은 모험의 길이 맡는다)
  for (let i = 0; i < 50; i++) {
    const s = R.newGame(); assert.strictEqual(s.scene, 'journey'); assert.strictEqual(s.adv.cur, 'village'); let k = 0;
    while (s.mode !== 'dead' && s.scene !== 'ditch' && k++ < 50) { const c = R.choices(s).filter(x => !x.blocked); assert(c.length, '여정 ' + s.scene); R.choose(s, c[Math.random() * c.length | 0].i); }
    assert.strictEqual(s.scene, 'ditch'); assert.strictEqual(s.time, R.clock('06:30')); assert.strictEqual(Object.keys(s.met).length, 0);
  }
  // [수정 2026-11-26] 도랑: 일부만 털린다 — 돈 5 → 1, 장착 안 한 지혈초 4 → 2(무작위 절반), 장착한 무기는 남는다
  { const s = R.newGame({ weapon: 'sabre' }); s.money = 5; R.give(s, 'herb', 4); const w = R.gearOn(s).map(x => x.id);
    assert.deepStrictEqual(w, ['sabre']); let k = 0;
    while (s.scene !== 'ditch' && k++ < 20) R.choose(s, R.choices(s).find(c => !c.blocked).i);
    assert.strictEqual(s.money, 1); assert.strictEqual(R.count(s, 'herb'), 2); assert.deepStrictEqual(R.gearOn(s).map(x => x.id), w); }
}
{ // 특성 뽑기: 2개, 서로 다르고, 반대끼리는 안 나온다. 무기는 후보 중 하나
  const seenT = new Set(), seenW = new Set();
  for (let i = 0; i < 3000; i++) {
    const s = R.newGame(), k = Object.keys(s.traits); assert.strictEqual(k.length, 2); k.forEach(x => seenT.add(x)); seenW.add(s.bag[0].id);
    R.TRAIT_PAIRS.forEach(p => assert(!p.every(x => k.includes(x)))); assert.deepStrictEqual([s.hp, s.en, s.money], [3, 3, 3]);
  }
  assert.strictEqual(seenT.size, 20); assert.strictEqual(seenW.size, R.RULES.START_WEAPONS.length);
}
{ // [수정 2026-11-28] 기술은 장착한 무기가 준다: 지팡이를 들면 내려치기+불씨, 벗으면 기술 없음(지니고 있으면 이름은 마력), 잃으면 기력
  const s = R.newGame({ traits: {}, weapon: 'staff' }); assert.strictEqual(R.energyName(s), '마력'); assert.deepStrictEqual(R.skillsOf(s), ['smash', 'ember']);
  R.toggleEquip(s, s.bag[0].uid); assert.strictEqual(R.skillsOf(s).length, 0); assert.strictEqual(R.energyName(s), '마력');
  R.remove(s, s.bag[0]); assert.strictEqual(R.energyName(s), '기력');
  assert.deepStrictEqual(R.skillsOf(R.newGame({ traits: {}, weapon: 'spear' })), ['thrust']);
}
{ // 기억: 칸을 넘으면 예전 것 하나를 잊고, 오래된 것일수록 잘 잊으며, 적은 것은 잊지 않는다
  const K = Array.from({ length: 12 }, (_, i) => 'tk' + i); K.forEach(k => { R.KNOWLEDGE[k] = k; });
  const lost = {}; for (let n = 0; n < 4000; n++) { const s = R.newGame({ traits: {}, weapon: null }); for (let i = 0; i < 6; i++) assert.strictEqual(R.learn(s, K[i], Math.random), null); const l = R.learn(s, K[6], Math.random); assert(l && l !== K[6] && !s.know[l]); lost[l] = (lost[l] || 0) + 1; }
  assert(lost.tk0 > lost.tk2 && lost.tk2 > lost.tk5 && lost.tk5 > 0);
  const s = R.newGame({ traits: { memory: 2 }, weapon: null }); assert.strictEqual(R.memCap(s), 10);
  R.give(s, 'notebook', 1); R.learn(s, 'tk0', Math.random); assert(R.recordFact(s, 'tk0', 'item:notebook')); assert.strictEqual(R.count(s, 'notebook'), 0); assert(!R.recordFact(s, 'tk0', 'item:notebook'));
  for (let i = 1; i < 12; i++) R.learn(s, K[i], () => 0); assert(s.know.tk0 && !s.know.tk1); assert.strictEqual(R.memList(s).length, 10);
  R.give(s, 'bluethread', 1); s.en = 2; assert(R.recordFact(s, 'tk5', 'item:bluethread')); assert.strictEqual(s.en, 0); assert.strictEqual(R.count(s, 'bluethread'), 1); assert(R.recordWays(s).find(w => w.key === 'item:bluethread').block); // [수정 2026-11-28] 기억 각인 → 푸른 실 바늘
  R.RULES.MEMORY.on = false; const u = R.newGame({ traits: {}, weapon: null }); K.forEach(k => R.learn(u, k, Math.random)); assert.strictEqual(Object.keys(u.know).length, 12); R.RULES.MEMORY.on = true;
  K.forEach(k => { delete R.KNOWLEDGE[k]; });
}
{ // 특성의 효과와 성장
  const s = R.newGame({ traits: { agility: 1, blessed: 2, cook: 1 }, weapon: 'sabre' }); assert.strictEqual(s.speed, 4); assert(Math.abs(R.chanceOf(s, { p: 0.5 }) - 0.6) < 1e-9);
  assert.strictEqual(R.useOf(s, 'bread').hp, 2); assert.strictEqual(R.useOf(s, 'herb').hp, 2);
  const g = R.newGame({ traits: { strength: 1 }, weapon: null }); R.useTrait(g, 'strength', 'a'); R.useTrait(g, 'strength', 'a'); assert.strictEqual(R.lv(g, 'strength'), 1); R.useTrait(g, 'strength', 'b'); assert.strictEqual(R.lv(g, 'strength'), 2); R.useTrait(g, 'lie', 'c'); assert.strictEqual(R.lv(g, 'lie'), 0);
  R.apply(g, { trait: { wanted: 1 } }); assert.strictEqual(g.notes.slice(-1)[0].k, 'bad'); R.apply(g, { trait: { wanted: -3 } }); assert.strictEqual(R.lv(g, 'wanted'), 0);
}
{ // 명성이 오르면 수배가 그만큼 줄고, 축복과 저주는 서로를 지운다
  const s = R.newGame({ traits: { wanted: 3 }, weapon: null }); R.apply(s, { trait: { fame: 2 } }); assert.deepStrictEqual([R.lv(s, 'fame'), R.lv(s, 'wanted')], [2, 1]); assert.deepStrictEqual(s.notes.slice(-2).map(n => n.k), ['good', 'good']);
  R.apply(s, { trait: { fame: 2 } }); assert.deepStrictEqual([R.lv(s, 'fame'), R.lv(s, 'wanted')], [4, 0]); assert(!('wanted' in s.traits));
  const u = R.newGame({ traits: { cursed: 1 }, weapon: null }); R.apply(u, { trait: { blessed: 2 } }); assert.deepStrictEqual([R.lv(u, 'blessed'), R.lv(u, 'cursed')], [1, 0]); R.apply(u, { trait: { cursed: 1 } }); assert.deepStrictEqual([R.lv(u, 'blessed'), R.lv(u, 'cursed')], [0, 0]);
}
{ // 거래를 마치고 나가도 수배가 오르지 않는다(들켰을 때만)
  const src = require('fs').readFileSync(path.join(__dirname, '../js/view-shop.js'), 'utf8'); assert(!/나가기', false, leave\)/.test(src));
}
{ // 훔치기
  R.SHOPS.tt = { kind: 'village', money: 1, stock: { herb: 1 } }; const s = R.newGame({ traits: { steal: 1 }, weapon: null }); R.openShop(s, 'tt');
  assert.strictEqual(R.steal(s, 'herb', () => 0.99), false); assert.strictEqual(R.lv(s, 'wanted'), 1); assert.strictEqual(R.shopClosed(s, 'tt'), '문전박대'); assert.strictEqual(R.steal(s, 'herb', () => 0), null);
  const u = R.newGame({ traits: { steal: 1 }, weapon: null }); R.openShop(u, 'tt'); assert.strictEqual(R.steal(u, 'herb', () => 0), true); assert.strictEqual(R.count(u, 'herb'), 1); delete R.SHOPS.tt;
}

{ // 전투가 끝나면 결과 화면에서 멈추고, 넘겨야 이야기로 간다. 적 도감
  const B = { enemy: 'dog', win: 'dogWin', fled: 'dogFled', talked: 'dogTalked', gone: 'dogTalked' }, book = {};
  const s = R.newGame({ traits: {}, weapon: 'sabre' }); raw.startBattle(s, B, () => 0.99); R.noteFoe(book, s); R.noteFoe(book, s); assert.deepStrictEqual([book.dog.seen, book.dog.kills, book.dog.info], [1, 0, 1]);
  s.battle.hp = 1; s.battle.guard = false; raw.act(s, 'weapon', () => 0.99); assert.strictEqual(s.mode, 'result'); assert.strictEqual(s.battle.result.kind, 'win'); assert(s.battle.log.some(l => l.t.includes('송곳니'))); assert.strictEqual(R.count(s, 'fang'), 1);
  R.noteFoe(book, s); R.noteFoe(book, s); assert.deepStrictEqual([book.dog.kills, book.dog.info], [1, 4]); assert(R.foeFacts('dog').length > 4);
  assert(!raw.act(s, 'weapon')); assert(R.leaveBattle(s)); assert.deepStrictEqual([s.mode, s.scene, s.battle], ['scene', 'dogWin', null]);
  const u = R.newGame({ traits: {}, weapon: null }); u.hp = 1; raw.startBattle(u, B, () => 0.5); u.hp = 1; u.en = 0; if (u.mode === 'battle') raw.act(u, 'fist', () => 0.5); assert.strictEqual(u.battle.result.kind, 'lose'); assert.strictEqual(u.mode, 'result'); R.leaveBattle(u); assert.strictEqual(u.mode, 'dead'); assert(u.death);
  { // [수정 2026-11-26] 편집기 '전투 시험': 설정대로 상태가 만들어지고, 진짜 엔진으로 끝까지 싸우며, 최대값을 되돌린다
    const cfg = { enemy: 'dog', hp: 3, en: 1, maxHp: 7, maxEn: 6, money: 2, traits: { strength: 2, nope: 3 }, gear: [{ id: 'sabre', dur: 2, affix: 'strong', curse: 'heavy' }, { id: 'vest', dur: 3 }], items: { herb: 2, bread: 1 } };
    R.withTestMax(cfg, () => {
      const t = R.battleTestState(cfg);
      assert.deepStrictEqual([t.hp, t.en, t.money, t.traits.strength, t.traits.nope], [3, 1, 2, 2, undefined]);
      const w = R.equipped(t, 'weapon'), a = R.equipped(t, 'armor');
      assert.deepStrictEqual([w.id, w.dur, w.affix, w.curse, a.id, a.dur, R.count(t, 'herb'), R.count(t, 'bread')], ['sabre', 2, 'strong', 'heavy', 'vest', 3, 2, 1]);
      const b = R.startBattleTest(Object.assign({}, cfg, { hp: 7 }), () => 0.5); assert(b.battle && b.hp > 4 && b.hp <= 7); // 최대 7까지 채워진 채 시작(상대가 먼저 칠 수 있다)
    });
    assert.strictEqual(R.RULES.MAX.hp, 5);
    const o = R.simBattle(cfg, 20); assert.strictEqual(o.win + o.lose + o.fled + o.talked + o.gone, 20); assert.strictEqual(R.RULES.MAX.hp, 5);
  }  { // [수정 2026-11-26] 큰 이득 인카운트: 단서대로 고르면 크게 얻고, 욕심을 내면 잃는다
    const at = (id, sc) => { const s = R.newGame({ traits: {}, weapon: 'sabre' }); s.detour = R.START_SCENE; s.money = 5; R.give(s, 'bread', 1); R.enter(s, R.encKey(id, sc)); return s; };
    const go = (s, ...ts) => ts.forEach(t => { const x = R.choices(s).find(x => x.c.t.includes(t)); assert(x && !x.blocked, `${s.scene}: '${t}' 없음`); R.choose(s, x.i, () => 0.5); });
    const has = (s, id, affix) => s.bag.some(x => x.id === id && (!affix || x.affix === affix));
    let s = at('shrineBowls', 'shrine'); go(s, '글을 읽는다', '손을 씻는다', '동전 한 닢을 놓는다'); assert(has(s, 'shrineblade', 'lucky')); go(s, '절하고'); assert.strictEqual(s.scene, R.START_SCENE);
    s = at('shrineBowls', 'shrine'); const hp0 = s.hp; go(s, '한 줌 쥔다'); assert(s.hp < hp0 && !has(s, 'shrineblade'));
    s = at('limpingMan', 'call'); go(s, '붕대부터', '몇 명이지', '버드나무로'); assert(has(s, 'chain', 'sturdy') && s.money === 5 && R.count(s, 'firepot') === 1);
    s = at('limpingMan', 'call'); go(s, '언덕 너머로', '돈을 내려놓는다'); assert.strictEqual(s.money, 2);
    s = at('maskTrader', 'stall'); go(s, '해치지 않소', '따뜻한 꾸러미'); assert(s.lvOffer && s.lvOffer.length === 3 && s.lvPending === 1);
    s = at('maskTrader', 'stall'); go(s, '소매에 넣는다'); assert.strictEqual(R.lv(s, 'cursed'), 1);
    s = at('trollBridge', 'under'); go(s, '구름이 달을', '무딘 칼'); assert(has(s, 'trollblade', 'strong'));
    s = at('trollBridge', 'under'); go(s, '구름이 달을', '회색 망토'); assert(has(s, 'mosscloak', 'swift'));
    s = at('trollBridge', 'under'); go(s, '구름이 달을', '둘 다'); assert(!has(s, 'trollblade') && !has(s, 'mosscloak'));
    s = at('oldMaster', 'meet'); go(s, '배우겠다', '막는다', '거리를', '물러서서'); assert.deepStrictEqual([R.lv(s, 'strength'), R.lv(s, 'agility'), s.xp], [1, 1, 3]);
    s = at('oldMaster', 'meet'); go(s, '배우겠다', '먼저 친다', '머리를', '거리를', '물러서서'); assert.deepStrictEqual([R.lv(s, 'strength'), R.lv(s, 'agility')], [1, 0]);
  }
  { // [수정 2026-11-26] 모험과 이야기 팩(작가 요청 t17): 팩 없이는 마을에 닿지 않고, 팩을 켜면 언젠가 들어가며, 결말 뒤에는 길로 돌아온다
    const P = R.STORYPACKS.village, village = new Set(R.packScenes('village')), once = Object.keys(R.ENCOUNTERS).filter(id => R.ENCOUNTERS[id].once);
    assert(village.has('ditch') && village.has('square') && once.length === 5);
    const rng = (seed) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const walk = (s, rnd, steps, each) => {
      for (let step = 0; step < steps && s.mode !== 'dead'; step++) {
        if (each && each(s) === false) return;
        if (s.mode === 'battle') { let k = 0; while (s.mode === 'battle' && k++ < 100) R.act(s, R.simSmart(s), rnd); assert(s.mode !== 'battle', '전투가 끝나지 않음'); continue; }
        if (s.mode === 'shop') { R.closeShop(s); continue; }
        if (s.mode === 'end') { assert(R.leavePack(s), '결말에서 길로 돌아가지 못함'); continue; }
        assert.strictEqual(s.mode, 'scene', '모르는 상태 ' + s.mode);
        if (s.lvOffer && s.lvOffer.length) { R.pickLevel(s, s.lvOffer[Math.floor(rnd() * s.lvOffer.length)], rnd); continue; }
        const cs = R.choices(s).filter(x => !x.blocked); assert(cs.length, '막힘: ' + s.scene);
        assert(R.choose(s, cs[Math.floor(rnd() * cs.length)].i, rnd));
      }
    };
    // 1) 팩 없는 모험: 마을 장면·마을 인카운트가 나오지 않고, 큰 이득 인카운트는 한 판에 한 번, 막히지 않는다
    let encs = 0, lv = 0;
    for (let run = 0; run < 30; run++) {
      const rnd = rng(run * 7919 + 1), s = R.newAdventure({ packs: [] }, rnd); assert(R.isWanderScene(s.scene) && s.checkpoint && !s.adv.cur);
      walk(s, rnd, 500, (t) => {
        assert(!village.has(t.scene), '팩 없이 마을 장면: ' + t.scene);
        const e = R.encOf(t.scene); assert(!e || !P.encounters.includes(e), '팩 없이 마을 인카운트: ' + e);
        once.forEach(id => assert(!(t.met[id] > 1), '한 판에 두 번: ' + id));
      });
      if (s.mode === 'dead') { const r = R.retry(s); assert(r.adv && r.scene === s.checkpoint.scene && (R.isWanderScene(r.scene) || (R.encOf(r.scene) && r.detour === 'wander:road'))); }
      encs += s.adv.encs; lv += s.adv.levels; assert(/넘긴 만남 \d+/.test(R.runSummary(s)));
    }
    assert(encs > 200 && lv > 0, `길 만남 ${encs}, 성장 ${lv}`);
    // 2) 마을 팩을 켠 모험: 들어가기 전엔 마을 것이 없고, 언젠가 들어가며(초반 팩), 안에서 막히지 않고, 결말 뒤엔 길로 돌아와 다시 들어가지 않는다
    let entered = 0, ended = 0;
    for (let run = 0; run < 40; run++) {
      const rnd = rng(run * 104729 + 7), s = R.newAdventure({ packs: ['village'] }, rnd); let steps = 0;
      walk(s, rnd, 1500, (t) => {
        if (t.adv.packs.village === 'wait') { assert(!village.has(t.scene), '들어가기 전 마을 장면'); const e = R.encOf(t.scene); assert(!e || !P.encounters.includes(e), '들어가기 전 마을 인카운트 ' + e); if (R.isWanderScene(t.scene)) steps++; }
        if (t.adv.packs.village === 'done' && !t.adv.cur) { assert(!village.has(t.scene), '마친 뒤 마을 장면: ' + t.scene); ended += R.encOf(t.scene) ? 1 : 0; }
      });
      if (s.adv.packs.village !== 'wait') entered++;
      else assert(s.mode === 'dead', '마을 팩에 끝내 들어가지 못함');
    }
    assert(entered >= 30, '마을 팩에 들어간 판 ' + entered);
    // 3) 팩 들어가기·결말·돌아오기(정해 놓고)
    { const s = R.newAdventure({ packs: ['village'] }, () => 0.5); s.adv.tries.village = 10; R.choose(s, 0, () => 0.01);
      assert.deepStrictEqual([s.scene, s.adv.cur, s.adv.packs.village], ['journey', 'village', 'in']); assert.strictEqual(R.period(s).name, '저녁'); assert.strictEqual(s.time % 1440, R.clock('00:30'));
      const day = R.dayOf(s); while (s.scene !== 'ditch') R.choose(s, 0); assert.strictEqual(s.time, R.clock('06:30', day));
      R.choose(s, R.choices(s).find(x => x.c.go === 'square').i, () => 0.99); assert.strictEqual(s.scene, 'square', '팩 안의 그날(timed)이 들어간 날부터 세어지지 않음');
      const endId = Object.keys(R.CHAPTERS[0].scenes).find(k => R.SCENES[k].end === 'castle'); R.enter(s, endId);
      assert.deepStrictEqual([s.mode, s.adv.packs.village], ['end', 'done']); assert(R.leavePack(s));
      assert.deepStrictEqual([s.mode, s.adv.cur, s.end], ['scene', null, null]); assert(R.encOf(s.scene));
      for (let i = 0; i < 20; i++) { R.choose(s, 0, () => 0.01); R.closeShop(s); if (s.mode !== 'scene' || !R.isWanderScene(s.scene)) break; } assert(!village.has(s.scene)); }
    // 4) 문턱(중반·후반 팩)과 확률이 오르는 것
    { R.STORYPACKS.tmp = { id: 'tmp', name: '시험', difficulty: 'mid', chance: { base: 0, ramp: 0.5, max: 1 }, entry: 'journey' };
      const s = R.newAdventure({ packs: ['tmp'] }, () => 0.5); assert(!R.packOpen(s, 'tmp')); s.adv.encs = 15; s.adv.levels = 1; assert(R.packOpen(s, 'tmp'));
      assert.strictEqual(R.rollPack(s, () => 0.4), null); assert.strictEqual(R.rollPack(s, () => 0.4), 'tmp'); delete R.STORYPACKS.tmp; }
    // 5) [수정 2026-11-26] 예전 저장(10, 떠돌이 포함)은 옮기지 않고 버린다
    { const o = R.copy(R.newAdventure({ packs: [] })); o.v = 10; o.wander = { encs: 7 }; assert.strictEqual(R.migrate(o), null); }
  }

  { // [추가 2026-11-26] 2장 '목적지가 없는 길'(t-9): 카드 묶음·가명·잠금·이어짐·시작 갈림·횃불의 길 판정·멈춤(@pause)·막힘 없음
    const rng = (seed) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const D = R.DECKS.deshTest; assert(D.cards.length === 20 && D.n === 5 && R.DECKS.rumorSrc.n === 4);
    const orders = new Set();
    for (let i = 0; i < 30; i++) { const s = R.newGame({ adv: R.packAdv('aimlessRoad') }); R.deal(s, 'deshTest'); const h = s.decks.deshTest; assert(h.length === 5 && new Set(h).size === 5 && h.every(c => D.cards.includes(c))); orders.add(h.join()); }
    assert(orders.size > 20, '시험 순서가 무작위가 아님');
    assert(R.ALIASES.length >= 12 && R.ALIASES.every(a => (a.charCodeAt(a.length - 1) - 0xAC00) % 28 === 0), '가명은 끝 글자에 받침이 없어야(는·가·를)');
    { const s = R.newGame(); assert(R.ALIASES.includes(s.alias)); assert.strictEqual(R.say(s, '{가명}가 웃었다'), s.alias + '가 웃었다'); }
    // 잠금: 마을을 어떤 결말로든 한 번 끝내야 켤 수 있다
    assert(R.packUnlocked('village', {}) && !R.packUnlocked('aimlessRoad', { ends: {} }) && R.packUnlocked('aimlessRoad', { ends: { serve: 1 } }) && R.packUnlocked('aimlessRoad', { ends: {}, cleared: { village: 1 } }));
    // after: 같은 판에 마을을 켰으면 마을을 마친 뒤에만 / follows: '성으로 가는 길'로 마치면 곧장 2장
    { const s = R.newAdventure({ packs: ['village', 'aimlessRoad'] }); s.adv.encs = 99; s.adv.levels = 9; assert(!R.packOpen(s, 'aimlessRoad'));
      R.enterPack(s, 'village'); s.flags.metWoman = true; R.enter(s, Object.keys(R.CHAPTERS[0].scenes).find(k => R.SCENES[k].end === 'castle')); assert(R.leavePack(s));
      assert.deepStrictEqual([s.adv.packs.village, s.adv.cur, s.scene], ['done', 'aimlessRoad', 'ar_aStart']); R.choose(s, 0); assert(s.flags.end_village_castle && s.flags.arWithHer && s.decks.deshTest.length === 5 && s.scene === 'ar_aInn');
      const s2 = R.newAdventure({ packs: ['village', 'aimlessRoad'] }); R.enterPack(s2, 'village'); R.enter(s2, Object.keys(R.CHAPTERS[0].scenes).find(k => R.SCENES[k].end === 'road')); R.leavePack(s2);
      assert(s2.adv.cur === null && s2.adv.packs.aimlessRoad === 'wait'); }
    // 1장: 횃불의 길로 들어갈 때 그녀가 마을에 있었는가(warned) — 모든 길이 둘 중 하나를 남긴다
    for (const id of Object.keys(R.CHAPTERS[0].scenes)) for (const c of R.SCENES[id].choices || []) if (c.go === 'betray' || c.go === 'endServe') {
      const saw = [].concat((c.do || {}).flag || []).includes('deshSawServe'), away = [].concat((c.do || {}).flag || []).includes('deshAwayServe');
      if (id === 'betray') continue; assert(saw !== away && (saw ? (c.show || {}).flag === 'warned' : (c.show || {}).not === 'warned'), '횃불의 길 판정: ' + id); }
    // 시작별 무작위 완주
    const tests = new Set(D.cards), START = {
      castle: { end_village_castle: 1, metWoman: 1, warned: 1 }, seen: { end_village_serve: 1, deshSawServe: 1, metWoman: 1, warned: 1 }, away: { end_village_serve: 1, deshAwayServe: 1, metWoman: 1 },
      forest: { end_village_forest: 1 }, road: { end_village_road: 1, metWoman: 1 }, roadT: { end_village_road: 1, metWoman: 1, T: 1 }, none: {} };
    const tally = {};
    for (const k in START) for (let run = 0; run < 120; run++) {
      const rnd = rng(run * 7907 + k.length * 131 + 3), s = R.newGame({ adv: R.packAdv('aimlessRoad') }, rnd); s.hp = R.RULES.MAX.hp;
      for (const f in START[k]) if (f !== 'T') s.flags[f] = true; if (START[k].T) s.trust.destaf = 2;
      R.enter(s, 'ar_start'); const seen = [], gotT = [];
      for (let step = 0; step < 400; step++) {
        if (s.mode === 'dead' || s.mode === 'end' || !s.adv.cur) break;
        if (s.mode === 'battle') { let n = 0; while (s.mode === 'battle' && n++ < 100) R.act(s, R.simSmart(s), rnd); continue; }
        if (s.mode === 'shop') { R.closeShop(s); continue; }
        if (s.lvOffer && s.lvOffer.length) { R.pickLevel(s, s.lvOffer[0], rnd); continue; }
        seen.push(s.scene); if (tests.has(s.scene)) gotT.push(s.scene);
        const cs = R.choices(s).filter(x => !x.blocked); assert(cs.length, '2장 막힘: ' + s.scene);
        R.choose(s, cs[Math.floor(rnd() * cs.length)].i, rnd);
      }
      const r = s.mode === 'end' ? s.end : s.mode === 'dead' ? 'dead' : !s.adv.cur ? 'pause' : '미완:' + s.scene;
      assert(!r.startsWith('미완'), `2장 ${k} 끝나지 않음 ${s.scene}`); (tally[k] = tally[k] || {})[r] = (tally[k][r] || 0) + 1;
      if (k === 'seen') assert(!seen.includes('ar_meet') && !gotT.length && r !== 'gateTwo' && r !== 'bread', '그녀가 본 횃불의 길인데 동행함');
      if (k === 'castle' && seen.includes('ar_aFoot')) assert(new Set(gotT).size === 5, '시험은 다섯 개');
      if (r === 'pause') assert(s.adv.packs.aimlessRoad === 'wait' && s.adv.tries.aimlessRoad === 0 && R.encOf(s.scene));
      if (r === 'gateTwo') assert((s.trust.deshTest || 0) >= 5);
    }
    assert(tally.castle.gateTwo && tally.castle.bread, '2장 동행: 합격·탈락이 모두 나와야 ' + JSON.stringify(tally.castle));
    assert(tally.none.pause, '혼자: 멈춤이 나와야 ' + JSON.stringify(tally.none));
    // 희귀 결말은 무작위 표본에 의존하지 않고 안개부터 문까지 실제 선택으로 확인한다.
    {
      const s = R.newGame({ adv: R.packAdv('aimlessRoad'), start: 'ar_fog', traits: {} });
      for (const dest of ['ar_fog2','ar_gate','ar_endGate']) {
        const x = R.choices(s).find(({c,blocked}) => !blocked && (c.chance?.win === dest || c.go === dest));
        assert(x && R.choose(s,x.i,()=>0) && s.scene === dest, '혼자 성문 경로 ' + dest);
      }
      assert.strictEqual(s.end, 'gateAlone');
    }
    assert(tally.away && Object.keys(tally.roadT).some(e => e === 'gateTwo' || e === 'bread'), '다시 만남');
    // 소문을 못 들으면 멈추고, 세 번째로 들어오면 소문을 반드시 듣는다
    { const s = R.newAdventure({ packs: ['aimlessRoad'] }); R.enterPack(s, 'aimlessRoad'); R.enter(s, 'ar_miss'); R.choose(s, R.choices(s)[0].i);
      assert(s.flags.arMiss1 && !s.adv.cur && s.adv.packs.aimlessRoad === 'wait'); R.enterPack(s, 'aimlessRoad'); assert.strictEqual(s.scene, 'ar_again');
      R.enter(s, 'ar_miss'); R.choose(s, R.choices(s)[0].i); R.enterPack(s, 'aimlessRoad'); assert(s.scene === 'ar_sure' && s.flags.rumor1 && s.flags.rumor2); }
    console.log('2장 완주', JSON.stringify(tally));
    // [추가 2026-11-26] 유혹 선택지와 동행 혜택(작가 요청 t-9 후속)
    { const lure = D.cards.filter(id => R.SCENES[id].choices.some(c => (c.chance && /ar_(stole|peek)/.test(c.chance.win)) || ((((c.do || {}).trust || {}).deshTest || 0) < 0 && ['money', 'item', 'xp', 'en', 'hp', 'weapon'].some(k => c.do[k] && (typeof c.do[k] !== 'number' || c.do[k] > 0)))));
      assert(lure.length >= 18, '유혹 선택지가 있는 시험 ' + lure.length);
      const shown = (tr) => { const s = R.newGame({ adv: R.packAdv('aimlessRoad'), traits: tr }); R.enter(s, 'ar_t04'); return R.choices(s).filter(x => x.c.chance && x.c.chance.win === 'ar_stole3').length; };
      assert(shown({}) === 0 && shown({ steal: 3 }) === 1, '소매치기 3단계에서만 총을 훔치는 선택지');
      const w = R.newGame({ adv: R.packAdv('aimlessRoad') }); w.flags.arWithHer = true; raw.startBattle(w, { enemy: 'hillwolf', win: 'ar_t15a', fled: 'ar_t15b', talked: 'ar_t15a', gone: 'ar_t15a' }, () => 0.99);
      assert(w.battle.ally); const hp0 = w.battle.hp; raw.act(w, 'guard', () => 0); assert.strictEqual(w.battle.hp, hp0 - 1, '동행의 지원 사격');
      const a = R.newGame({ adv: R.packAdv('aimlessRoad') }); a.flags.arWithHer = a.flags.arAlone = true; raw.startBattle(a, { enemy: 'hillwolf', win: 'ar_t15a', fled: 'ar_t15b', talked: 'ar_t15a', gone: 'ar_t15a' }, () => 0.99); assert(!a.battle.ally, '혼자면 지원 없음');
      const id = Object.keys(R.ENCOUNTERS).find(k => (R.ENCOUNTERS[k].types || []).includes('beast')), e = R.newGame({ adv: R.packAdv('aimlessRoad') }); e.flags.arWithHer = true; e.detour = 'ar_go';
      R.enter(e, R.encKey(id, R.ENCOUNTERS[id].start)); const ac = R.choices(e).find(x => x.i === R.ALLY_CHOICE); assert(ac, '인카운트에 동행 선택지'); e.xp = 0; R.choose(e, ac.i); assert(e.xp >= 1 && !R.encOf(e.scene));
      e.flags.arAlone = true; R.enter(e, R.encKey(id, R.ENCOUNTERS[id].start)); assert(!R.choices(e).some(x => x.i === R.ALLY_CHOICE), '혼자면 동행 선택지 없음');
      const r = R.newGame({ adv: R.packAdv('aimlessRoad') }); r.flags.arWithHer = true; r.en = 1; R.apply(r, { en: 1, rest: true }); assert.strictEqual(r.en, 3, '동행 중 쉬면 기력 +1 더');
      r.en = 1; R.give(r, 'tonic', 1); R.useItem(r, 'tonic'); assert.strictEqual(r.en, 4, '쉬기가 아니면(강장제) 더 붙지 않는다'); R.apply(r, { en: 1 }); assert.strictEqual(r.en, 5); }
    // [추가 2026-11-26] 그녀를 팔아넘기기는 조건부: 증거면 확정, 거짓말이면 확률, 둘 다 없으면 잠김(작가 요청 t-9 후속)
    { const SELL = ['ar_t02', 'ar_t03', 'ar_t06', 'ar_t17'], isSell = (c) => /팔아넘|귀띔|풀어놓|가리키/.test(c.t);
      const at = (id, tr, fl) => { const s = R.newGame({ adv: R.packAdv('aimlessRoad'), traits: tr || {} }); s.flags.arWithHer = true; Object.assign(s.flags, fl || {}); R.enter(s, id); return s; };
      for (const id of SELL) {
        const none = R.choices(at(id)).filter(x => isSell(x.c)); assert(none.length === 1 && /증거/.test(none[0].blocked), id + ' 조건 없으면 잠긴 채 보임');
        const lie = R.choices(at(id, { lie: 1 })).filter(x => isSell(x.c)); assert(lie.length === 1 && !lie[0].blocked && lie[0].c.chance, id + ' 거짓말이면 확률');
        const ev = R.choices(at(id, {}, { evAny: true, evGun: true })).filter(x => isSell(x.c)); assert(ev.length === 1 && !ev[0].blocked && !ev[0].c.chance, id + ' 증거면 확정');
        const ev2 = R.choices(at(id, {}, { evAny: true, ev2: true })).filter(x => isSell(x.c)); assert(ev2.length === 1 && ev2[0].c.do.xp === 3, id + ' 증거 둘이면 보상 더');
      }
      for (const id of R.packScenes('aimlessRoad')) {
        assert(!(R.SCENES[id].choices || []).some(c => isSell(c) && !c.show), id + ' 조건 없는 팔아넘기기가 남아 있지 않음');
      }
      // 거짓말: 성공은 돈, 실패는 보상 없이 점수 -1 더
      const w = at('ar_t02', { lie: 1 }), x = R.choices(w).find(y => isSell(y.c)); w.money = 0; const t0 = w.trust.deshTest || 0; R.choose(w, x.i, () => 0); assert(w.scene === 'ar_sellLie' && w.money === 2 && (w.trust.deshTest || 0) === t0 - 1);
      const f = at('ar_t02', { lie: 1 }), y = R.choices(f).find(z => isSell(z.c)); f.money = 0; const f0 = f.trust.deshTest || 0; R.choose(f, y.i, () => 0.99); assert(f.scene === 'ar_sellFail' && f.money === 0 && (f.trust.deshTest || 0) === f0 - 2);
      assert(Math.abs(R.chanceOf(at('ar_t02', { lie: 1 }), y.c.chance) - 0.4) < 0.06 && R.chanceOf(at('ar_t02', { lie: 5 }), y.c.chance) > 0.75, '거짓말 단계마다 확률이 오름');
      // 증거: 수배중은 확정, 집중력은 판정. 두 번째 증거에서 ev2
      const g = at('ar_t01a', { wanted: 1 }), gc = R.choices(g).find(z => z.c.go === 'ar_evDisguise'); assert(gc, '수배중이면 변장을 알아챔'); R.choose(g, gc.i); assert(g.flags.evDisguise);
      R.choose(g, R.choices(g)[0].i, () => 0.99); assert(g.flags.evAny && !g.flags.ev2);
      g.traits.focus = 1; R.enter(g, 'ar_t02a'); const fc = R.choices(g).find(z => z.c.chance && z.c.chance.win === 'ar_evPowder'); assert(fc && Math.abs(R.chanceOf(g, fc.c.chance) - 0.5) < 0.06, '집중력은 판정'); R.choose(g, fc.i, () => 0); R.choose(g, R.choices(g)[0].i, () => 0.99); assert(g.flags.evPowder && g.flags.ev2);
      assert(!R.choices(at('ar_t01a')).some(z => /^ar_ev/.test(z.c.go || (z.c.chance || {}).win || '')), '특성이 없으면 증거 찾기 숨김'); }
  }

  for (const id in R.ENEMIES) assert(R.foeFacts(id).length > R.RULES.CODEX.seen + R.RULES.CODEX.kill, id);
  for (const id in R.TRAITS) assert((R.ORIGINS[id] || []).length, id); R.RULES.START_WEAPONS.forEach(w => assert(R.WEAPON_ORIGINS[w], w));
}

{ // 방어구: 피해 1을 막고 내구도가 닳으며, 다 닳으면 부서진다. 속성·회피·가시
  const log = [], say = (x) => log.push(x), N = () => R.newGame({ traits: {}, weapon: null }), never = () => 0.999, always = () => 0;
  const wear = (id, ex) => { const s = N(); R.give(s, id, 1, undefined, undefined, ex || {}); R.toggleEquip(s, s.bag[0].uid); return s; };
  let s = wear('padded'); assert.strictEqual(R.takeBlow(s, 2, 'slash', never, say).dmg, 1); assert.strictEqual(s.bag[0].dur, 3); assert.strictEqual(R.takeBlow(s, 2, 'blunt', never, say).dmg, 0);
  assert.strictEqual(R.takeBlow(s, 0, 'blunt', never, say).dmg, 0); assert.strictEqual(s.bag[0].dur, 2); // 막을 것이 없으면 닳지 않는다
  R.takeBlow(s, 1, 'slash', never, say); R.takeBlow(s, 1, 'slash', never, say); assert.strictEqual(s.bag.length, 0); assert.strictEqual(R.takeBlow(s, 1, 'slash', never, say).dmg, 1);
  s = wear('vest'); assert(R.takeBlow(s, 2, 'slash', always, say).dodged); assert.strictEqual(s.bag[0].dur, 3); s = wear('thorn'); assert(R.takeBlow(s, 1, 'slash', always, say).thorns);
  s = wear('plate'); assert.strictEqual(s.speed, 2);
  // 추가 효과: 장착한 동안 특성이 생기고 벗으면 사라진다
  s = wear('vest', { affix: 'swift' }); assert.strictEqual(R.lv(s, 'agility'), 1); assert.strictEqual(s.speed, 4); assert.strictEqual(R.baseLv(s, 'agility'), 0); R.toggleEquip(s, s.bag[0].uid); assert.strictEqual(R.lv(s, 'agility'), 0); assert.strictEqual(s.speed, 3);
  // 저주: 벗기·버리기·팔기·갈아입기가 안 되고, 정화하거나 부서지면 풀린다
  s = wear('chain', { curse: 'heavy' }); const c = s.bag[0]; assert.strictEqual(s.speed, 2); assert(!R.toggleEquip(s, c.uid)); assert(!R.drop(s, c.uid)); R.give(s, 'vest', 1, undefined, undefined, {}); assert(!R.toggleEquip(s, s.bag[1].uid)); assert(R.ok(s, { cursed: true }));
  R.SHOPS.tt = { kind: 'smith', money: 9, stock: {}, repair: 2 }; R.openShop(s, 'tt'); assert.strictEqual(R.sellBlock(s, c), '벗겨지지 않는다'); R.closeShop(s);
  R.apply(s, { purify: true }); assert(!R.hasCurse(s)); assert.strictEqual(s.speed, 3); assert(R.toggleEquip(s, c.uid));
  s = wear('vest', { curse: 'hungry' }); R.takeBlow(s, 1, 'slash', never, say); assert.strictEqual(s.bag[0].dur, 1); R.takeBlow(s, 1, 'slash', never, say); assert.strictEqual(s.bag.length, 0); assert(!R.hasCurse(s));
  // 대장간: 수리비는 1, 솜씨만큼 회복. 무기·방어구를 제값에 산다
  s = wear('chain'); s.bag[0].dur = 1; s.money = 2; R.openShop(s, 'tt'); assert.strictEqual(R.repairAt(s, s.bag[0].uid), 2); assert.deepStrictEqual([s.money, s.bag[0].dur, s.shops.tt.money], [1, 3, 10]); R.SHOPS.tt.repair = 5; R.repairAt(s, s.bag[0].uid); assert.strictEqual(s.bag[0].dur, 5); assert.strictEqual(R.repairAt(s, s.bag[0].uid), 0);
  assert.deepStrictEqual(['chain', 'spear', 'herb'].map(id => R.sellPrice('tt', { id })), [2, 2, 0]); delete R.SHOPS.tt;
  // 전리품 장비에는 효과와 저주가 붙기도 한다. 모든 조합이 유효하다
  const G = R.RULES.GEAR, keep = Object.assign({}, G); G.affix = 1; G.curse = 1; for (const id in R.ITEMS) if (['weapon', 'armor'].includes(R.ITEMS[id].equip)) for (let i = 0; i < 40; i++) { const x = R.rollGear(id, Math.random); assert(R.AFFIXES[x.affix].on.includes(R.ITEMS[id].equip) && R.CURSES[x.curse]); } Object.assign(G, keep); assert.deepStrictEqual(R.rollGear('bread', () => 0), {});
}

// ── 모의실험: 생각하는 손 / 아무렇게나 누르는 손 ──
function smart(s) { return R.simSmart(s); } // [수정 2026-11-26] 생각하는 손은 js/sim.js 로 옮겼다(편집기 '전투 시험'의 자동 모의실험과 같은 것)
function rate(bg, enemy, kit, ai, n = 1200) {
  let w = 0, d = 0; for (let i = 0; i < n; i++) { const s = NG(bg); s.hp = Math.min(5, s.hp); for (const k in kit) R.give(s, k, kit[k]); R.startBattle(s, { enemy, win: 'nightWin', fled: 'endForest', talked: 'nightTalked', gone: 'nightTalked' }, Math.random); let k = 0; while (s.mode === 'battle' && k++ < 200) R.act(s, ai(s)); if (s.scene === 'nightWin') w++; if (s.mode === 'dead') d++; }
  return `승 ${(w / n * 100).toFixed(0)}% 사망 ${(d / n * 100).toFixed(0)}%`;
}
const dumb = s => { const A = R.playerActions(s).filter(a => !a.blocked); return A[Math.random() * A.length | 0].id; };
for (const e in R.ENEMIES) for (const bg in PRE) console.log(R.ENEMIES[e].name, '/', bg, '| 맨몸·생각', rate(bg, e, {}, smart), '| 준비·생각', rate(bg, e, { sand: 1, herb: 1, tonic: 1 }, smart), '| 막 누름', rate(bg, e, {}, dumb));

// ── 무작위 완주: 멈추는 곳이 없는지 ──
const cnt = {}, cnt2 = {};
for (let i = 0; i < 1500; i++) {
  const s = R.newGame(); let k = 0;
  while ((s.mode === 'scene' || s.mode === 'battle' || s.mode === 'shop') && k++ < 600) {
    if (s.mode === 'shop') { const g = R.shopGoods(s, s.shop); if (g.length && Math.random() < 0.6) R.buy(s, g[Math.random() * g.length | 0][0]); const x = s.bag[Math.random() * s.bag.length | 0]; if (x && Math.random() < 0.5) R.sell(s, x.uid); if (R.canRepair(s) && x && s.bag.includes(x)) R.repairAt(s, x.uid); assert(s.money >= 0 && s.money <= 5 && s.shops[s.shop].money >= 0); R.closeShop(s); continue; }
    if (s.mode === 'battle') { R.act(s, smart(s)); continue; }
    s.bag.forEach(x => { const q = R.ITEMS[x.id].equip; if (q && !R.equipped(s, q)) R.toggleEquip(s, x.uid); });
    const c = R.choices(s).filter(x => !x.blocked);
    if (!c.length) { E(`고를 것이 없음: ${s.scene} (hp${s.hp} en${s.en} 돈${s.money})`); break; }
    R.choose(s, c[Math.random() * c.length | 0].i);
  }
  if (s.mode === 'scene' || s.mode === 'battle') console.log('미완:', s.mode, s.scene, s.battle && [s.hp, s.en, s.battle.id, s.battle.hp, s.battle.en, s.battle.weapon], s.log.slice(-4).map(l => l.title || l.pick).join(' / '));
  for (const m in s.met) cnt2[m] = (cnt2[m] || 0) + 1;
  const key = s.mode === 'end' ? '끝:' + s.end : s.mode === 'dead' ? '죽음:' + s.death : '미완'; cnt[key] = (cnt[key] || 0) + 1;
  if (s.mode === 'dead') { const n = R.retry(s); assert(n.mode === 'scene'); }
}
console.log(cnt);
console.log('만남', cnt2);
// [추가 2026-12-05] 3장 '문이 열린 뒤': 시작별 무작위 완주 + 작가 규칙(그녀가 본 배신이면 성에 못 들어감 / 성문 밖 결말은 모집령)
{
  const rng = (seed) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const START = {
    two: { end_aimlessRoad_gateTwo: 1, metWoman: 1 }, twoAway: { end_aimlessRoad_gateTwo: 1, metWoman: 1, end_village_serve: 1, deshAwayServe: 1 },
    bread: { end_aimlessRoad_gateAlone: 1, arLeftBread: 1, metWoman: 1 }, known: { end_aimlessRoad_gateAlone: 1, metWoman: 1 },
    stranger: { end_aimlessRoad_gateAlone: 1 }, seen: { end_aimlessRoad_gateAlone: 1, end_village_serve: 1, deshSawServe: 1, metWoman: 1 },
    lost: { end_aimlessRoad_lost: 1, rumor2: 1 }, turned: { end_aimlessRoad_turned: 1 }, gaveUp: { end_aimlessRoad_bread: 1 }, none: {} };
  const tally = {}, visited = new Set();
  for (const k in START) for (let run = 0; run < 300; run++) {
    const rnd = rng(run * 6007 + k.length * 97 + 11), s = R.newGame({ adv: R.packAdv('castleDoor'), traits: run % 3 ? (run % 5 ? {} : { wanted: 1 }) : { lie: 2, agility: 2 } }, rnd); s.hp = R.RULES.MAX.hp;
    for (const f in START[k]) s.flags[f] = true; if (run % 4 === 0) R.give(s, 'page', 1);
    R.enter(s, 'c3_start'); const seen = [];
    for (let step = 0; step < 300; step++) {
      if (s.mode === 'dead' || s.mode === 'end') break;
      if (s.mode === 'battle') { let n = 0; while (s.mode === 'battle' && n++ < 100) R.act(s, R.simSmart(s), rnd); continue; }
      if (s.mode === 'shop') { R.closeShop(s); continue; }
      if (s.lvOffer && s.lvOffer.length) { R.pickLevel(s, s.lvOffer[0], rnd); continue; }
      seen.push(s.scene); visited.add(s.scene);
      const cs = R.choices(s).filter(x => !x.blocked); assert(cs.length, '3장 막힘: ' + s.scene);
      R.choose(s, cs[Math.floor(rnd() * cs.length)].i, rnd);
    }
    visited.add(s.scene);
    const r = s.mode === 'end' ? s.end : s.mode === 'dead' ? 'dead' : '미완:' + s.scene;
    assert(!r.startsWith('미완'), `3장 ${k} 끝나지 않음 ${s.scene}`); (tally[k] = tally[k] || {})[r] = (tally[k][r] || 0) + 1;
    const inCastle = seen.includes('c3_supper');
    if (k === 'seen') assert(!inCastle && seen.includes('c3_shut'), '그녀가 본 배신인데 성에 들어감');
    if (['lost', 'turned', 'gaveUp', 'none'].includes(k)) assert(!inCastle && seen.includes('c3_cr_square'), '성문 밖 결말인데 성에 들어감');
    if (['stay', 'seenOff'].includes(r)) assert(inCastle && !s.flags.c3Expelled, '성 결말인데 쫓겨난 표시');
    if (r === 'stay') assert((s.trust.castle || 0) >= 5 && (!s.flags.deshAwayServe || s.flags.c3Hid), '빈 방 하나: 점수·비밀');
    if (s.flags.c3Caught) assert(!['stay', 'seenOff'].includes(r), '목걸이에 손을 대고도 성에 남음');
  }
  for (const k of ['two', 'bread', 'known', 'stranger']) assert(tally[k].stay && tally[k].seenOff, '성: 두 결말이 모두 나와야 ' + k + JSON.stringify(tally[k]));
  for (const e of ['march', 'guide', 'heretic', 'warning']) assert(Object.values(tally).some(t => t[e]), '모집령 결말이 나오지 않음: ' + e);
  const c3 = Object.keys(R.CHAPTERS[2].scenes).filter(id => !visited.has(id) && !R.SCENES[id].route);
  assert(!c3.length, '3장 한 번도 안 지난 장면: ' + c3.join(' '));
  // follows: 2장을 성문 앞에서 끝내면 곧장 3장, 다른 결말이면 길로
  { const s = R.newAdventure({ packs: ['aimlessRoad', 'castleDoor'] }); assert(!R.packOpen(s, 'castleDoor')); R.enterPack(s, 'aimlessRoad'); R.enter(s, 'ar_aGate'); assert(R.leavePack(s)); assert(s.adv.cur === 'castleDoor' && s.scene === 'c3_open2');
    const s2 = R.newAdventure({ packs: ['aimlessRoad', 'castleDoor'] }); R.enterPack(s2, 'aimlessRoad'); R.enter(s2, 'ar_endLost'); R.leavePack(s2); assert(s2.adv.cur === null && s2.adv.packs.castleDoor === 'wait'); }
  console.log('3장 완주', JSON.stringify(tally));
}
// [추가 2026-12-13] 이어지는 해금(작가 요청 T-11): 팩을 끝내 새 팩이 처음 열리면 이번 모험에 더한다
{ const J = (x) => JSON.parse(JSON.stringify(x));
  // 화면(js/ui.js commit)이 하는 일: 결말 전 meta 를 떠 두고, 결말·cleared 를 적은 뒤 R.adoptUnlocked
  const finish = (s, meta) => { const before = J({ ends: meta.ends, cleared: meta.cleared || {} }); meta.ends[s.end] = 1; meta.cleared = meta.cleared || {}; meta.cleared[s.adv.cur] = 1; return R.adoptUnlocked(s, before, meta); };
  const endAt = (s, pack, end) => { R.enterPack(s, pack); R.enter(s, Object.keys(R.CHAPTERS[R.STORYPACKS[pack].chapter].scenes).find(k => R.SCENES[k].end === end)); assert.strictEqual(s.mode, 'end'); };
  // 처음 시작: 1장만 켜고 시작 → 1장을 '혼자 걷는 길'로 끝 → 2장이 더해지고 길로 돌아가면 문턱·확률대로 2장
  { const meta = { ends: {} }, s = R.newAdventure({ packs: ['village'] }); endAt(s, 'village', 'road');
    assert.deepStrictEqual(finish(s, meta), ['aimlessRoad']); assert.strictEqual(s.adv.packs.aimlessRoad, 'wait'); assert.deepStrictEqual(s.adv.opened, ['aimlessRoad']);
    assert.deepStrictEqual(finish(s, meta), [], '같은 결말을 다시 그려도 두 번 더하지 않음');
    R.leavePack(s); assert(s.adv.cur === null && R.encOf(s.scene));
    s.adv.encs = 99; s.adv.levels = 9; let got = null; for (let i = 0; i < 40 && !got; i++) got = R.rollPack(s, Math.random); assert.strictEqual(got, 'aimlessRoad', '길로 돌아가면 더해진 2장이 나온다');
    // 2장을 끝내면 3장이 더해진다
    endAt(s, 'aimlessRoad', 'bread'); assert.deepStrictEqual(finish(s, meta), ['castleDoor']); assert.strictEqual(s.adv.packs.castleDoor, 'wait'); }
  // follows: 1장을 '성으로 가는 길'로 끝내면 더해진 2장으로 곧장
  { const meta = { ends: {} }, s = R.newAdventure({ packs: ['village'] }); R.enterPack(s, 'village'); s.flags.metWoman = true; R.enter(s, Object.keys(R.CHAPTERS[0].scenes).find(k => R.SCENES[k].end === 'castle'));
    finish(s, meta); R.leavePack(s); assert.deepStrictEqual([s.adv.cur, s.scene], ['aimlessRoad', 'ar_aStart']); }
  // 이미 열려 있던 2장을 일부러 끄고 시작했으면 1장을 끝내도 더하지 않는다
  { const meta = { ends: {}, cleared: { village: 1 } }, s = R.newAdventure({ packs: ['village'] }); endAt(s, 'village', 'road');
    assert.deepStrictEqual(finish(s, meta), []); assert(!('aimlessRoad' in s.adv.packs)); }
  { const meta = { ends: { serve: 1 } }, s = R.newAdventure({ packs: ['village'] }); endAt(s, 'village', 'road'); assert.deepStrictEqual(finish(s, meta), [], '도감의 결말 기록으로 이미 열려 있던 팩'); }
  // 처음부터 둘 다 켜고 시작한 판과 같다
  { const meta = { ends: {} }, s = R.newAdventure({ packs: ['village'] }); endAt(s, 'village', 'road'); finish(s, meta);
    assert.deepStrictEqual(Object.keys(s.adv.packs).sort(), ['aimlessRoad', 'village']); }
  console.log('이어지는 해금 확인');
}
console.log(errs.length ? [...new Set(errs)].join('\n') : `검사 통과: 장면 ${Object.keys(R.SCENES).length}, 인카운트 ${Object.keys(R.ENCOUNTERS).length}, 죽음 ${Object.keys(R.DEATHS).length}, 끝 ${Object.keys(R.ENDS).length}`);
process.exit(errs.length ? 1 : 0);
