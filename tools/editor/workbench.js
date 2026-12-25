// 열린 장뿐 아니라 저장 대기 중인 다른 장과 공통 인카운트도 함께 다룬다.
(() => {
  const R = globalThis.RPG, entries = Object.entries;
  const files = p => ({...p.chapters, 'encounters.js':p.encounters, 'storypacks.js':p.packs});
  function leaves(object, visit, path = []) {
    if (!object || typeof object !== 'object') return;
    for (const [k,v] of entries(object)) {
      const p = [...path,k];
      if (typeof v === 'string') visit(object,k,v,p);
      else leaves(v,visit,p);
    }
  }
  function indexFlags(p) {
    const map = new Map();
    function add(id,set,where) {
      if (!map.has(id)) map.set(id,{set:new Map(),use:new Map()});
      map.get(id)[set ? 'set':'use'].set(where.label,where);
    }
    function scan(o,where) {
      leaves(o,(_,k,v,path) => {
        if (!['flag','not'].includes(path.at(Number.isInteger(+k) ? -2:-1))) return;
        if (R.KNOWLEDGE[v] && path.includes('not')) return;
        add(v, path.includes('on') || path.includes('do'),where);
      });
    }
    for (const [file,c] of entries(p.chapters)) {
      for (const [id,s] of entries(c.scenes)) {
        const where = {file,id,label:file+' / '+id};
        scan(s,where);
        if (s.end) for (const pack of p.packs || []) if (pack.chapter === Object.keys(p.chapters).indexOf(file))
          add('end_'+pack.id+'_'+s.end,true,where);
      }
    }
    for (const [enc,e] of entries(p.encounters.encounters)) {
      scan(e.if,{enc,id:e.start,label:enc+' / 시작 조건'});
      for (const [id,s] of entries(e.scenes)) scan(s,{enc,id,label:enc+' / '+id});
    }
    for (const [id,o] of entries(R.COMPANIONS)) scan(o,{label:'동행 / '+id});
    return map;
  }
  globalThis.editorFlags = indexFlags;
  globalThis.installWorkbench = api => {
    const {h,btn,project} = api;
    const body = h('section',{}), tabs = h('div',{class:'row'});
    const dlg = h('dialog',{class:'work'},h('div',{class:'row'},h('h2',{},'작업 도구'),tabs,h('span',{class:'push'}),btn('닫기',()=>dlg.close())),body);
    document.body.append(dlg);
    const row = (...kids) => h('div',{class:'row'},...kids);
    const note = s => h('p',{class:'hint'},s);
    const input = (placeholder,props) => h('input',{placeholder,'aria-label':placeholder,...props});
    const select = options => h('select',{},options.map(v=>h('option',{value:v},v)));
    const link = (file,id,enc,label) => id ? btn(label,()=>{ dlg.close(); api.jump(file,id,enc); }) : h('small',{},label);
    function search() {
      const query = input('찾을 글'), replacement = input('바꿀 글'), output = h('div',{});
      const scope = select(['전체','현재 장',...Object.keys(files(project()))]);
      const kind = select(['모든 문자열','본문','선택지','아이템','결말·죽음','조건·효과','이름·설명']);
      const preview = h('input',{type:'checkbox'});
      function show() {
        output.replaceChildren();
        const needle = query.value, hits = [];
        if (!needle) return;
        for (const [file,doc] of entries(files(project()))) {
          if (scope.value !== '전체' && file !== (scope.value === '현재 장' ? api.file : scope.value)) continue;
          leaves(doc,(parent,k,value,path) => {
            if (!value.includes(needle)) return;
            const category = [true,path.includes('text'),path.includes('choices'),path.includes('items'),
              path.some(x=>['ends','deaths'].includes(x)),path.some(x=>['show','need','if','do','on'].includes(x)),
              ['title','name','desc'].includes(k)];
            if (!category[kind.selectedIndex]) return;
            hits.push({file,parent,k,path,value,next:value.split(needle).join(replacement.value)});
          });
        }
        const chosen = new Set(hits), summary = note('');
        const update = () => summary.textContent = hits.length+'곳 일치 · '+chosen.size+'곳 선택';
        update(); output.append(row(summary,btn('전체 선택',()=>mark(true)),btn('선택 해제',()=>mark(false))));
        const checks = [];
        function mark(on) { for (const c of checks) {c.checked=on;c.onchange();} }
        if (preview.checked) output.append(btn('선택한 곳 바꾸기',()=>{
          if (!chosen.size || !confirm(chosen.size+'곳을 바꿀까요? 저장 전 되돌릴 수 있습니다.')) return;
          api.checkpoint();
          for (const a of chosen) a.parent[a.k] = a.next;
          api.changed(); show();
        },'main'));
        for (const a of hits) {
          const {path,file,value,next} = a, i = path.indexOf('scenes');
          const c = h('input',{type:'checkbox',checked:true,onchange:()=>{if(c.checked) chosen.add(a); else chosen.delete(a);update();}});
          checks.push(c);
          output.append(h('div',{class:'result'},row(preview.checked ? c:null,
            link(file,i<0?null:path[i+1],path[0]==='encounters'?path[1]:null,[file,...path].join(' / '))),
            h('div',{},value),preview.checked ? h('ins',{},next):null));
        }
      }
      for (const el of [query,replacement,kind,scope,preview]) el.oninput=show;
      body.replaceChildren(row(query,scope,kind),row(h('label',{},preview,' 바꾸기 미리보기'),replacement),
        note('문자열 값만 검색합니다. 전체 범위에는 장면 연결과 조건도 포함됩니다. 저장하면 모든 장에 반영됩니다.'),output);
      query.focus();
    }
    function flags() {
      const query = input('플래그 검색'), filter = select(['전체','설정 없음','사용 없음','철자 유사']);
      const map = indexFlags(project()), out = h('div',{});
      let notes = {};
      try { notes = JSON.parse(localStorage.getItem('ed.flagNotes') || '{}'); } catch {}
      function near(a,b) {
        if (Math.abs(a.length-b.length)>1 || a===b || a.length<4) return false;
        let i=0; while(a[i]===b[i]) i++;
        return a.slice(i+1)===b.slice(i+1) || a.slice(i)===b.slice(i+1) || a.slice(i+1)===b.slice(i);
      }
      const show = () => {
        out.replaceChildren();
        for (const [id,x] of map) {
          if (!(id+' '+(notes[id]||'')).toLowerCase().includes(query.value.toLowerCase())) continue;
          const similar = [...map.keys()].filter(v=>near(v,id));
          if (![true,!x.set.size,!x.use.size,similar.length][filter.selectedIndex]) continue;
          const list = m => [...m.values()].map(w=>link(w.file,w.id,w.enc,w.label));
          out.append(h('div',{class:'result'},row(h('b',{},id),input('의미 메모 · 이 브라우저에 저장',{value:notes[id]||'',class:'grow',onchange:e=>{
              notes[id]=e.target.value;
              try {localStorage.setItem('ed.flagNotes',JSON.stringify(notes));}catch{alert('메모를 저장할 수 없습니다.');}
            }})),similar.length?note('비슷한 이름 · '+similar.join(', ')):null,
            row('설정 '+x.set.size,list(x.set)),row('사용 '+x.use.size,list(x.use))));
        }
      };
      query.oninput=filter.onchange=show;
      body.replaceChildren(row(query,filter),note('장면과 인카운트, 동행 조건 및 결말 기록 기준입니다. 코드에서 설정하는 값과 숫자 구분도 확인하세요.'),out);show();
    }
    function issues() {
      const out = h('div',{}), p=project();
      const problems = api.errors;
      out.append(note('오류는 저장을 막습니다. 경고와 참고는 집필 중에도 저장할 수 있습니다.'));
      for (const e of problems) {
        const file = Object.keys(p.chapters).find(f=>p.chapters[f].scenes[e.scene]), enc=R.encOf(e.scene);
        out.append(row(h('b',{class:e.level==='오류'?'warn':''},e.level),
          link(file,enc?e.scene.split('/')[1]:file?e.scene:null,enc,e.scene||'전체'),e.msg));
      }
      if(!problems.length) out.append(h('b',{},'전체 장과 이야기 팩 검사 통과'));
      const used = new Set();
      function collect(o) {
        if (!o || typeof o!=='object') return;
        for (const [k,v] of entries(o)) {
          if (k==='item' || k==='items') for (const id of Object.keys(v||{})) used.add(id);
          if (typeof v==='string') used.add(v);
          else collect(v);
        }
      }
      for (const doc of Object.values(files(p))) { const {items,...rest}=doc;collect(rest); }
      collect([R.WANDER,R.SHOPS,R.ENEMIES,R.RULES]);
      out.append(note('참고 · 직접 참조를 찾지 못한 아이템 (무작위 지급 등은 별도 확인)'),
        Object.keys(R.ITEMS).filter(id=>!used.has(id)).join(', ')||'없음');
      body.replaceChildren(out);
    }
    function historyView() {
      const picker=select(Object.keys(files(project()))), versions=h('div',{}), out=h('div',{});
      picker.value=api.file;
      const get=async url=>{const r=await fetch(url), data=await r.json();if(!r.ok)throw Error(data.error);return data;};
      let ticket=0;
      async function list() {
        const file=picker.value, url='/api/history?file='+encodeURIComponent(file), t=++ticket;
        versions.replaceChildren();out.replaceChildren();
        try {
          const names=await get(url);
          if(t!==ticket)return;
          if(!names.length)return versions.append(note('이 파일의 이전 저장 기록이 없습니다.'));
          const choice=select(names), show=async()=>{
            const id=choice.value;
            try {
              const {data}=await get(url+'&id='+encodeURIComponent(id));
              if(t!==ticket || id!==choice.value)return;
              compare(file,data);
            } catch(e){out.textContent=e.message;}
          };
          versions.append(choice);choice.onchange=show;show();
        } catch(e){versions.textContent=e.message;}
      }
      function compare(file,old) {
        const now=files(project())[file];
        const json=x=>JSON.stringify(x,null,2)??'없음';
        const restore=(obj,k,v)=>{
          if(!confirm('현재 편집 내용에 복원할까요? 저장 전까지 원본 파일은 유지됩니다.'))return;
          api.checkpoint();
          if(!obj) {
            if(Array.isArray(now))now.splice(0,now.length,...structuredClone(old));
            else RAW.replace(now,structuredClone(old));
          } else if(v===undefined)delete obj[k];else obj[k]=structuredClone(v);
          api.changed();compare(file,old);
        };
        out.replaceChildren(row(btn('파일 전체 복원',()=>restore()),'왼쪽은 이전 기록, 오른쪽은 현재 작업'));
        function part(label,a,b,scene) {
          if(json(a)===json(b))return;
          const detail=h('details',{class:'result'},h('summary',{},label));
          detail.ontoggle=()=>{
            if(!detail.open||detail.childElementCount>1)return;
            if(scene)detail.append(btn('이 장면 복원',scene));
            detail.append(h('div',{class:'compare'},h('pre',{},json(a)),h('pre',{},json(b))));
          };
          out.append(detail);
        }
        function compareDoc(label,a,b) {
          if(!a||!b)return part(label,a,b);
          const {scenes:x,...before}=a,{scenes:y,...after}=b;
          for(const k of new Set([...Object.keys(x||{}),...Object.keys(y||{})]))
            part(label+' / '+k,x[k],y[k],()=>restore(y,k,x[k]));
          part(label+' / 설정과 기타 자료',before,after);
        }
        if(now.encounters) {
          const {encounters:x,...before}=old,{encounters:y,...after}=now;
          for(const id of new Set([...Object.keys(x),...Object.keys(y)]))compareDoc(id,x[id],y[id]);
          part('공통 자료',before,after);
        } else if(now.scenes)compareDoc(file,old,now);
        else part(file,old,now);
        if(out.childElementCount===1)out.append(note('변경 사항 없음'));
      }
      picker.onchange=list;body.replaceChildren(row(picker,versions),out);list();
    }
    function drafts() {
      body.replaceChildren(note('임시 기록은 이 브라우저에 보관됩니다. 다른 창이 작업 중이면 해당 창에서 먼저 저장하세요.'));
      for(const [key,v] of entries(api.drafts))body.append(h('div',{class:'result'},key,
        h('textarea',{readOnly:true,value:v.text}),btn('이 원고 버리기',()=>{if(confirm('미적용 원고를 버릴까요?')){delete api.drafts[key];api.changed();drafts();}})));
      for(const key of Object.keys(localStorage).filter(x=>x.startsWith('ed.recovery.'))) {
        const data=JSON.parse(localStorage.getItem(key));
        const download=()=>{const a=h('a',{download:'작업기록.json',href:URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))});a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);};
        body.append(row(new Date(data.time).toLocaleString(),data.file,btn('내려받기',download),
          key===api.recoveryKey?'현재 창':[btn('복구',()=>{dlg.close();api.recover(key,data);}),btn('삭제',()=>{if(confirm('이 기록만 삭제할까요?')){localStorage.removeItem(key);drafts();}})]));
      }
    }
    const panels={'전체 검색':search,'플래그':flags,'전체 검사':issues,'저장 기록':historyView,'임시 원고':drafts};
    function open(name) {
      if(name!=='임시 원고' && Object.keys(api.drafts).length) {
        if (Object.values(api.drafts).some(d=>d.raw) || !api.applyDrafts()) name='임시 원고';
      }
      tabs.replaceChildren(...entries(panels).map(([n])=>btn(n,()=>open(n),n===name?'main':'')));
      if(!dlg.open)dlg.showModal();
      panels[name]();
    }
    document.getElementById('chapter').before(btn('작업 도구',()=>open('전체 검색'),''));
    document.getElementById('state').onclick=()=>open('전체 검사');
    addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.shiftKey&&e.key.toLowerCase()==='f'){e.preventDefault();open('전체 검색');}});
  };
})();
