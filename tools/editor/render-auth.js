// Password-only editor gate. The GitHub credential never reaches the browser.
(()=>{
 const realFetch=window.fetch.bind(window), key='textrpg.render.session.v4';
 let session=null, waiting=null;
 try{const saved=JSON.parse(localStorage.getItem(key));if(saved?.expires>Date.now()&&typeof saved.token==='string')session=saved;}catch{}
 const clear=()=>{session=null;try{localStorage.removeItem(key);}catch{}};
 const save=s=>{try{localStorage.setItem(key,JSON.stringify(s));}catch{/* blocked storage: the current tab still works */}};
 const root=document.createElement('div');root.id='render-auth-gate';root.hidden=true;
 root.innerHTML='<section class="render-auth-card" role="dialog" aria-modal="true" aria-labelledby="render-auth-title"><small>TEXT RPG · PRIVATE EDITOR</small><h1 id="render-auth-title">이야기 편집기</h1><p>비밀번호만 입력하면 돼요.</p><form id="render-auth-form"><label for="render-password">비밀번호</label><input id="render-password" type="password" required autocomplete="current-password"><label class="render-remember"><input id="render-remember" type="checkbox" checked> 이 기기에서 7일간 로그인 유지</label><button type="submit" id="render-auth-submit">열기</button><p id="render-auth-error" role="status"></p></form></section>';
 document.body.append(root);
 const form=root.querySelector('form'),pass=root.querySelector('#render-password'),remember=root.querySelector('#render-remember'),submit=root.querySelector('button'),error=root.querySelector('#render-auth-error');
 let resolver;
 function ensure(){
  if(session?.expires>Date.now())return Promise.resolve(session.token);
  if(waiting)return waiting;
  clear();root.hidden=false;error.textContent='';pass.value='';pass.focus();
  waiting=new Promise(resolve=>{resolver=resolve;});
  return waiting;
 }
 form.addEventListener('submit',async e=>{
  e.preventDefault();submit.disabled=true;error.textContent='로그인 중…';
  try{
   const res=await realFetch('/api/login',{method:'POST',headers:{'Content-Type':'application/json','X-Editor':'1'},body:JSON.stringify({password:pass.value,remember:remember.checked})}),data=await res.json();
   if(!res.ok)throw Error(data.error||'로그인 실패');
   if(!data.token||!data.expires)throw Error('로그인 응답 오류');
   session=data;if(remember.checked)save(data);else try{localStorage.removeItem(key);}catch{}
   pass.value='';root.hidden=true;error.textContent='';const fn=resolver;resolver=null;waiting=null;fn?.(session.token);
  }catch(e){error.textContent=e.message;}finally{submit.disabled=false;}
 });
 window.fetch=async(input,init)=>{
  const url=new URL(typeof input==='string'?input:input instanceof URL?input.href:input.url,location.href);
  if(url.origin!==location.origin||!url.pathname.startsWith('/api/')||url.pathname==='/api/login')return realFetch(input,init);
  const method=String(init?.method||(input instanceof Request?input.method:'GET')).toUpperCase();
  const call=async token=>{const headers=new Headers(init?.headers||(input instanceof Request?input.headers:undefined));headers.set('Authorization','Bearer '+token);return realFetch(input,{...init,headers});};
  let res=await call(await ensure());
  if(res.status===401){clear();if(method==='GET')res=await call(await ensure());else{ensure();return res;}}
  return res;
 };
 const logout=document.getElementById('render-signout');if(logout)logout.onclick=()=>{clear();location.reload();};
})();
