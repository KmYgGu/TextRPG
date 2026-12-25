(() => {
  const R = globalThis.RPG, keys = Object.keys;
  function start(at,cfg) {
    const pid = R.packOf(at) || R.COMPANIONS[cfg.ally]?.pack;
    return R.newGame({start:at,adv:pid?R.packAdv(pid):undefined,traits:cfg.traits,weapon:null,
      prepareTest(s) {
        Object.assign(s,{hp:cfg.hp,en:cfg.en,money:cfg.money,time:R.clock(cfg.time,cfg.day),trust:{...cfg.trust},flags:{...cfg.flags}});
        if(cfg.ending)s.flags[cfg.ending]=true;
        const ally=R.COMPANIONS[cfg.ally];
        if(ally) {
          for(const id of [].concat(ally.with?.flag||[]))s.flags[id]=true;
          for(const id of [].concat(ally.with?.not||[]))delete s.flags[id];
        }
        for(const id of keys(cfg.know))s.know[id]=++s.memSeq;
        if(R.encOf(at)){s.detour=R.START_SCENE;s.met[R.encOf(at)]=1;}
        for(const [id,n] of Object.entries(cfg.items))if(R.ITEMS[id])R.give(s,id,n);
        R.refreshTraits(s);
      }
    });
  }
  globalThis.installTesting = api => {
    const {h,btn}=api, key='ed.scene.config', presets='ed.scene.presets';
    const read=k=>{try{return JSON.parse(localStorage.getItem(k));}catch{return null;}};
    let cfg=read(key), saved=read(presets)||{}, state;
    const dlg=h('dialog',{class:'work'});
    document.body.append(dlg);
    const row=(...kids)=>h('div',{class:'row'},...kids);
    const store=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true;}catch{alert('브라우저 저장 공간을 확인하세요.');return false;}};
    const initial=()=>({hp:R.RULES.START.hp,en:R.RULES.START.en,money:R.RULES.START.money,day:1,time:'08:00',ally:'',ending:'',flags:{},traits:{},items:{},trust:{},know:{}});
    function render() {
      const out=h('section',{}),run=btn('이 상태로 시험 시작',launch,'main');
      function clear(){state=null;run.disabled=true;out.replaceChildren();}
      function num(o,k,label,min,max,omit=false) {
        const value=o[k]??0;
        return h('label',{},label,h('input',{type:'number',min,max,value,oninput:e=>{
          const v=R.clamp(Math.trunc(+e.target.value),min,max);
          if(!v&&omit)delete o[k];else o[k]=v;clear();
        },onchange:e=>e.target.value=o[k]??0}));
      }
      function choice(k,label,opts) {
        return h('label',{},label,h('select',{onchange:e=>{cfg[k]=e.target.value;clear();}},
          [['','선택 안 함'],...opts].map(([v,t])=>h('option',{value:v,selected:cfg[k]===v},t))));
      }
      function group(label,ids,k,max) {
        const list=h('div',{class:'grid'},ids.map(id=>{
          const name=({items:R.ITEMS,traits:R.TRAITS,know:R.KNOWLEDGE}[k]?.[id]?.name||id);
          return max ? num(cfg[k],id,name,k==='trust'?-99:0,max,true) :
            h('label',{},name,h('input',{type:'checkbox',checked:!!cfg[k][id],onchange:e=>{
              if(e.target.checked)cfg[k][id]=true;else delete cfg[k][id];clear();
            }}));
        }));
        return h('details',{},h('summary',{},label),h('input',{placeholder:'이름 또는 ID',oninput:e=>{
          [...list.children].forEach((el,i)=>el.hidden=!(el.textContent+ids[i]).includes(e.target.value));
        }}),list);
      }
      const flags=[...editorFlags(api.project()).keys()].sort(), trust=new Set();
      for (const sc of Object.values(R.SCENES)) JSON.stringify(sc,(k,v)=>{if(k==='trust')keys(v).forEach(x=>trust.add(x));return v;});
      const ends=Object.values(R.STORYPACKS).flatMap(p=>Object.entries(R.CHAPTERS[p.chapter]?.ends||{}).map(([id,x])=>['end_'+p.id+'_'+id,p.name+' · '+x.name]));
      function inspect() {
        clear();
        try {
          state=start(api.at,cfg);
          const s=state, visible=R.choices(s);
          out.append(h('h3',{},R.SCENES[s.scene].title+' · '+s.scene),
            h('p',{},'진입 후 체력 '+s.hp+' · 기력 '+s.en+' · 돈 '+s.money+' · 동행 '+(R.companionsOf(s).join(', ')||'없음')));
          (R.SCENES[s.scene].choices||[]).forEach((c,i)=>{
            const x=visible.find(v=>v.i===i);
            const item=h('div',{class:'result'},h('b',{},(x?x.blocked?'잠김':'가능':'숨김')+' · '+R.say(s,c.t)));
            for(const [label,cond] of [['표시',c.show],['필요',c.need],['비용',R.costNeed(c.do)]])
              for(const [k,v] of Object.entries(cond||{})){
                const why=R.blockReason(s,{[k]:v});
                const current=k==='trust'?' · 현재 '+keys(v).map(id=>id+' '+(s.trust[id]||0)).join(', '):'';
                item.append(h('div',{class:why?'warn':'ok'},label+' · '+k+' '+JSON.stringify(v)+current+' · '+(why||'충족')));
              }
            if(x?.blocked)item.append(h('div',{class:'warn'},x.blocked));
            if(c.chance)item.append('성공 '+Math.round(100*R.chanceOf(s,c.chance))+'%');
            out.append(item);
          });
          run.disabled=false;
        } catch(e){out.textContent='시험 준비 실패 · '+e.message;}
      }
      async function launch() {
        const w=window.open('','textrpg-play');
        if(!w)return alert('팝업을 허용하세요.');
        const id=crypto.randomUUID();
        if(!(await api.save())||!store('ed.scene.'+id,state)){w.close();return;}
        store(key,cfg);dlg.close();
        w.location='/?play='+encodeURIComponent(api.at)+'&session='+id;
      }
      const presetsList=h('select',{},keys(saved).map(n=>h('option',{value:n},n)));
      dlg.replaceChildren(row(h('h2',{},'장면 시험 · '+api.at),h('span',{class:'push'}),btn('닫기',()=>dlg.close())),
        row(presetsList,btn('불러오기',()=>{if(saved[presetsList.value]){cfg=structuredClone(saved[presetsList.value]);render();}}),
          btn('설정 저장',()=>{const name=prompt('설정 이름');if(!name||name in Object.prototype)return;
            if(saved[name]&&!confirm('같은 이름의 설정을 바꿀까요?'))return;
            saved[name]=structuredClone(cfg);store(presets,saved);store(key,cfg);render();}),
          btn('초기화',()=>{cfg=initial();render();})),
        h('p',{class:'hint'},'장면 진입 전 상태입니다. 이전 결말은 해당 사건 기록을 켭니다. 동행은 해당 팩에서만 적용됩니다. 시험 시작 시 편집 내용을 저장합니다.'),
        row(num(cfg,'hp','체력',1,R.RULES.MAX.hp),num(cfg,'en','기력',0,R.RULES.MAX.en),num(cfg,'money','돈',0,R.RULES.MAX.money),num(cfg,'day','일차',1,999),
          h('input',{type:'time',value:cfg.time,onchange:e=>{cfg.time=e.target.value||'08:00';clear();}})),
        row(choice('ending','이전 결말 ',ends),choice('ally','동행 ',keys(R.COMPANIONS).map(id=>[id,id]))),
        group('특성',keys(R.TRAITS),'traits',R.TRAIT_MAX),group('소지품과 장비',keys(R.ITEMS),'items',99),
        group('사건 기록',flags,'flags'),group('신뢰도',[...trust],'trust',99),group('지식',keys(R.KNOWLEDGE),'know'),
        row(btn('선택지 조건 확인',inspect,''),run),out);
      inspect();
    }
    document.getElementById('play').onclick=()=>{
      if(!api.applyDrafts())return;
      if(api.errors.some(e=>e.level==='오류'))return alert('먼저 작업 도구에서 검사 오류를 확인하세요.');
      cfg ||= initial();render();dlg.showModal();
    };
  };
})();
