// Hosted editor: one mobile pane at a time. The original editor keeps all data and save logic.
(()=>{
 const $=id=>document.getElementById(id), body=document.body, mq=matchMedia('(max-width:760px)');
 const nav=document.createElement('nav');nav.id='mobile-nav';nav.setAttribute('aria-label','모바일 편집기 화면');
 const panes=[['list','☰','목록'],['edit','✎','글 편집'],['peek','▤','미리보기'],['tree','↳','분기'],['menu','⋯','메뉴']];
 let pane='edit',metaOpen=false,settingsOpen=false,activeTab='';
 function show(next,reset=false){
  pane=next;body.dataset.mobilePane=next;
  for(const b of nav.children)b.setAttribute('aria-pressed',String(b.dataset.pane===next));
  if(reset&&next==='edit')$('form').scrollTop=0;
  if(next==='peek')$('peek').scrollTop=0;
 }
 for(const [id,icon,title] of panes){
  const b=document.createElement('button');b.type='button';b.dataset.pane=id;
  const i=document.createElement('span');i.textContent=icon;i.setAttribute('aria-hidden','true');b.append(i,title);
  b.onclick=()=>{if(document.activeElement?.matches('textarea,input,select'))document.activeElement.blur();show(id);};nav.append(b);
 }
 $('body').after(nav);
 const save=$('save');const saveCaption=()=>{save.textContent=mq.matches?'저장':'저장 (Ctrl+S)';};
 const resize=()=>{
  body.classList.toggle('render-mobile',mq.matches);saveCaption();
  if(mq.matches){const v=window.visualViewport;const height=v?.height||window.innerHeight;body.style.setProperty('--mobile-height',Math.round(height)+'px');
   body.classList.toggle('keyboard-open',window.innerHeight-height>120||(window.screen.height>height+200&&document.activeElement?.matches('textarea,input:not([type=checkbox]):not([type=radio]),select')));
  }else{body.style.removeProperty('--mobile-height');body.classList.remove('keyboard-open');}
 };
 mq.addEventListener('change',resize);window.addEventListener('resize',resize);window.visualViewport?.addEventListener('resize',resize);
 document.addEventListener('focusin',resize);document.addEventListener('focusout',()=>setTimeout(resize,100));
 show('edit');resize();
 // All controls remain original DOM elements; only presentation changes.
 const form=$('form'),tabs=$('tabs');
 const observer=new MutationObserver(refresh);
 function toggle(label,open,cls,change){
  const b=document.createElement('button');b.type='button';b.className=cls;b.setAttribute('aria-expanded',String(open));
  b.textContent=(open?'▾ ':'▸ ')+label;b.onclick=change;return b;
 }
 function mark(group,isOpen){for(const e of group)e.classList.toggle('mobile-collapsed',!isOpen);}
 function refresh(){
  observer.disconnect();
  const current=tabs.querySelector('[aria-pressed="true"]')?.textContent||'';
  if(current!==activeTab){activeTab=current;metaOpen=false;settingsOpen=false;}
  // Collapsible scene metadata and mechanical settings, leaving the story and choices first.
  for(const x of form.querySelectorAll(':scope > .mobile-meta-toggle,:scope > .mobile-setting-toggle,:scope > .mobile-body-label'))x.remove();
  for(const e of form.children)e.classList.remove('mobile-collapsed');
  if(current==='장면'||current==='인카운트'){
   const children=[...form.children],writer=children.find(e=>e.classList.contains('writer')&&!e.classList.contains('choices'));
   const modes=children.find(e=>e.classList.contains('modes'));
   const title=children.find(e=>e.matches('.row')&&e.firstElementChild?.textContent==='제목');
   if(writer&&modes&&title){
    const group=children.slice(0,children.indexOf(writer)).filter(e=>e!==title&&e!==modes&&e.id!=='warn');
    if(group.length){const b=toggle('장면 정보 · 조건 설정',metaOpen,'mobile-meta-toggle',()=>{metaOpen=!metaOpen;refresh();});title.after(b);mark(group,metaOpen);}
    const label=document.createElement('h2');label.className='mobile-body-label';label.textContent='본문';writer.before(label);
    const start=children.findIndex(e=>e.tagName==='H2'&&e.textContent==='장면 설정');
    if(start>=0){const group=children.slice(start),b=toggle('장면 상세 설정',settingsOpen,'mobile-setting-toggle',()=>{settingsOpen=!settingsOpen;refresh();});group[0].before(b);mark(group,settingsOpen);}
   }
  }
  // Fallback for older mobile browsers without automatic textarea sizing.
  if(mq.matches&&!CSS.supports('field-sizing','content'))for(const t of form.querySelectorAll('textarea.wpara,textarea.wchoice'))size(t);
  observer.observe(form,{childList:true});observer.observe(tabs,{childList:true});
 }
 function size(t){t.style.height='auto';t.style.height=Math.max(t.scrollHeight,48)+'px';}
 form.addEventListener('input',e=>{if(mq.matches&&e.target.matches('textarea.wpara,textarea.wchoice')&&!CSS.supports('field-sizing','content'))size(e.target);});
 refresh();
 // Selecting actual scenes, creating a scene or switching a tool opens its full screen.
 document.addEventListener('click',e=>{
  if(!mq.matches)return;
  const b=e.target.closest('button');if(!b)return;
  if(b.closest('#tabs')){const next=['장면','인카운트'].includes(b.textContent.trim())?'list':'edit';queueMicrotask(()=>show(next,true));return;}
  if(b.closest('#side')&&(b.matches('.item,.rawtoggle')||/^＋ (새 장면|새 인카운트|장면)/.test(b.textContent.trim())))queueMicrotask(()=>show('edit',true));
  if(b.closest('#tree')&&b.matches('.tnode:not(.now):not(.back)'))queueMicrotask(()=>show('edit',true));
  // Preview choices intentionally stay in the reading view.
 },true);
 document.addEventListener('change',e=>{if(mq.matches&&e.target.id==='chapter')show('list');});
})();
