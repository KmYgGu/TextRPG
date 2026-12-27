// 그래프의 구조적 경로와 실제 게임 엔진을 사용한 방문 통계를 구분한다.
globalThis.flowTools = function (C, api, nodes, wires, choose, selected, center) {
  const {h} = api, R=globalThis.RPG, all=[...wires.values()];
  const bar=document.querySelector('.flowbar');
  const button=(label,onclick)=>h('button',{onclick},label);
  const info=h('span',{class:'hint'});
  const options=(title,items,change)=>h('select',{title,onchange:e=>change(e.target.value)},
    h('option',{value:''},title),items.map(([value,t])=>h('option',{value},t)));
  function highlight(test,ids) {
    for(const [id,node] of Object.entries(nodes)) {
      node.classList.toggle('muted',!ids.has(id));
      node.classList.toggle('emphasis',ids.has(id));
    }
    for(const w of all)w.el.classList.toggle('traced',test(w));
  }
  function routes(target) {
    if(!target)return reset();
    const visit=(first,reverse)=>{
      const set=new Set([first]);
      for(const id of set)for(const w of all)if((reverse?w.b:w.a)===id)set.add(reverse?w.a:w.b);
      return set;
    };
    const from=visit(C.start,false), to=visit(target,true);
    const ids=new Set([...from].filter(id=>to.has(id)));
    choose(target);center(target);
    highlight(w=>ids.has(w.a)&&ids.has(w.b),ids);
    info.textContent='시작부터 선택 지점까지 연결된 '+ids.size+'개 · 조건은 미반영';
  }
  const endings=Object.entries(C.scenes).filter(([,s])=>s.end||s.death).map(([k,s])=>[k,(s.end?'끝 · ':'죽음 · ')+s.title+' ('+k+')']);
  const traits=Object.entries(R.TRAITS).map(([k,t])=>[k,t.name]);
  function trait(id) {
    if(!id)return reset();
    const ids=new Set(), pairs=new Set();
    for(const [key,sc] of Object.entries(C.scenes)) {
      for(const c of sc.choices||[])if(c.need?.trait?.[id]||c.show?.trait?.[id])
        for(const dest of R.outcomes(c)){ids.add(key);ids.add(dest);pairs.add(key+'>'+dest);}
      for(const r of sc.route||[])if(r.if?.trait?.[id])
        for(const dest of r.deck?R.DECKS[r.deck]?.cards||[]:[r.go]){ids.add(key);ids.add(dest);pairs.add(key+'>'+dest);}
    }
    highlight(w=>pairs.has(w.a+'>'+w.b),ids);
    info.textContent='해당 특성이 조건인 연결 '+pairs.size+'개';
  }
  function reset(){
    choose(null);
    for(const n of Object.values(nodes)){
      n.classList.remove('muted','emphasis');n.style.backgroundColor='';n.querySelector('.visits')?.remove();
    }
    for(const w of all)w.el.classList.remove('traced');
    for(const s of [ends,skills,links])s.selectedIndex=0;
    info.textContent='';
  }
  const cross=[];
  for(const [id,p] of Object.entries(R.STORYPACKS)) {
    for(const [prev,ends] of Object.entries(p.follows||{})) {
      const src=R.STORYPACKS[prev];
      if(!src)continue;
      for(const [key,sc] of Object.entries(R.CHAPTERS[src.chapter]?.scenes||{}))
        if(ends.includes(sc.end)&&R.packLinks(prev,sc.end).includes(id)&&(C.scenes[key]||C.scenes[p.entry]))
          cross.push([C.scenes[key]?p.entry:key,src.name+' / '+sc.title+' → '+p.name]);
    }
  }
  const ends=options('결말 경로',endings,routes), skills=options('특성 조건',traits,trait);
  const links=options('다른 장 연결',cross,id=>{if(id)api.go(id);});
  const heat=button('방문 빈도 100회',async()=>{
    reset();heat.disabled=true;
    const hits={}, first=api.encId?R.encKey(api.encId,C.start):C.start;
    let unfinished=0;
    try {
      for(let i=0;i<100;i++){
        if(!bar.isConnected)return;
        if(i%4===0){info.textContent='시험 중 '+i+' / 100';await new Promise(resolve=>setTimeout(resolve,0));}
        const pid=R.packOf(first), s=R.newGame({start:first,adv:pid?R.packAdv(pid):undefined});
        const seen=new Set([C.start]);
        let steps=0;
        while(steps++<400 && !['dead','end'].includes(s.mode)){
          if(api.encId ? R.encOf(s.scene)!==api.encId : R.isWanderScene(s.scene))break;
          const id=api.encId?s.scene.split('/')[1]:s.scene;
          if(C.scenes[id])seen.add(id);
          if(s.mode==='battle'){R.act(s,R.simSmart(s));continue;}
          if(s.mode==='result'){R.leaveBattle(s);continue;}
          if(s.mode==='shop'){R.closeShop(s);continue;}
          if(s.lvOffer?.length){R.pickLevel(s,s.lvOffer[0]);continue;}
          const choices=R.choices(s).filter(c=>!c.blocked);
          if(!choices.length){unfinished++;break;}
          R.choose(s,choices[Math.floor(Math.random()*choices.length)].i);
        }
        if(steps>400)unfinished++;
        for(const id of seen)hits[id]=(hits[id]||0)+1;
        const final=api.encId?s.scene.split('/')[1]:s.scene;
        if(C.scenes[final]&&!seen.has(final))hits[final]=(hits[final]||0)+1;
      }
      for(const id of Object.keys(C.scenes)){
        const n=hits[id]||0;
        nodes[id].style.backgroundColor='hsl(156 44% '+(98-n*.23)+'%)';
        nodes[id].append(h('span',{class:'visits'},n+'%'));
      }
      info.textContent='무작위 시작 · 방문한 판 비율 · 미완 '+unfinished+'회 · 자동 갈림 제외';
    } catch(e){info.textContent='시험 중단 · '+e.message;}
    finally {heat.disabled=false;}
  });
  bar.append(ends,skills,button('오는 길만',()=>{
    const id=selected();if(!id){info.textContent='장면 카드를 먼저 선택하세요.';return;}
    highlight(w=>w.b===id,new Set([id,...all.filter(w=>w.b===id).map(w=>w.a)]));info.textContent='바로 전 장면만 강조';
  }),links,heat,button('강조 해제',reset),info);
};
