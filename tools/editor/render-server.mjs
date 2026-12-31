// Independent Render host. The local editor still uses tools/editor/server.js.
import http from 'node:http';
import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { Readable } from 'node:stream';
import { pathToFileURL } from 'node:url';
import { handleRender } from './render-backend.mjs';

const SESSION='textrpg_editor_session', LOGIN_CSRF='textrpg_login_nonce', TTL=7*24*60*60;
const sha=x=>createHash('sha256').update(x).digest();
const safeEqual=(a,b)=>timingSafeEqual(sha(String(a)),sha(String(b)));
const escape=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const security={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'same-origin','X-Frame-Options':'DENY','Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data:; media-src 'self' blob:; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'"};
function response(data,status=200,headers={}){return new Response(data,{status,headers:{...security,...headers}});}
const json=(v,status=200)=>response(JSON.stringify(v),status,{'Content-Type':'application/json; charset=utf-8'});
const redirect=(location,extra={})=>response(null,303,{Location:location,...extra});
function loginPage(message='',status=200,csrf='',extra={}){
 return response(`<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="render-editor-login" content="2"><title>TextRPG 편집기 로그인</title><style>:root{color-scheme:dark;font:16px system-ui;background:#151a20;color:#e7e9e9}*{box-sizing:border-box}body{margin:0;padding:22px;min-height:100dvh;display:grid;place-items:center}main{width:min(440px,100%);background:#242b32;padding:25px;border:1px solid #53616b;border-radius:13px}h1{margin:5px 0 12px;font-size:26px}p{line-height:1.6;color:#a9b8c2}label{display:block;margin-top:20px}input,button{font:inherit;padding:13px;width:100%;border:1px solid #52616b;border-radius:7px;margin-top:8px;background:#131b22;color:#fff}button{background:#31567a;cursor:pointer;margin-top:13px}.warn{color:#f1c992}small{color:#98a9ba}</style></head><body><main><small>TEXT RPG · PRIVATE EDITOR</small><h1>이야기 편집기</h1><p>Render에서 실행하는 개인용 편집기야. 편집기 비밀번호로 로그인하세요.</p>${message?'<p role="alert" class="warn">'+escape(message)+'</p>':''}<form method="POST" action="/login"><input type="hidden" name="csrf" value="${escape(csrf)}"><label for="password">편집기 비밀번호</label><input required type="password" id="password" name="password" autocomplete="current-password" autofocus><button type="submit">로그인</button></form><p><small>이야기와 이미지 저장은 GitHub에 반영됩니다. ChatGPT 구독이나 PC 실행은 필요하지 않습니다.</small></p></main></body></html>`,status,{'Content-Type':'text/html; charset=utf-8',...extra});
}
function createApp(config,handler=handleRender){
 const password=config.EDITOR_PASSWORD||'',secret=config.SESSION_SECRET||'',token=config.GITHUB_TOKEN||'';
 const valid=password.length>=12&&secret.length>=32&&/^github_pat_[A-Za-z0-9_]{20,240}$/.test(token);
 const signature=value=>createHmac('sha256',secret).update(password).update('\0').update(value).digest('base64url');
 function makeSession(){
  const value=(Math.floor(Date.now()/1000)+TTL)+'.'+randomBytes(24).toString('base64url');return value+'.'+signature(value);
 }
 function authenticated(req){
  if(!valid)return false;
  const cookie=(req.headers.get('cookie')||'').split(';').map(x=>x.trim()).find(x=>x.startsWith(SESSION+'='))?.slice(SESSION.length+1)||'';
  const [expiry,nonce,sig,extra]=cookie.split('.');
  if(extra!==undefined||!/^\d{10}$/.test(expiry||'')||!nonce||!sig||Number(expiry)<Date.now()/1000)return false;
  return safeEqual(sig,signature(expiry+'.'+nonce));
 }
 const cookie=(req,value,age,name=SESSION)=>name+'='+value+'; Path=/; Max-Age='+age+'; HttpOnly; SameSite=Strict'+(new URL(req.url).protocol==='https:'?'; Secure':'');
 const cookieValue=(req,name)=>(req.headers.get('cookie')||'').split(';').map(x=>x.trim()).find(x=>x.startsWith(name+'='))?.slice(name.length+1)||'';
 const makeLoginNonce=()=>{const value=(Math.floor(Date.now()/1000)+900)+'.'+randomBytes(24).toString('base64url');return value+'.'+signature('login:'+value);};
 function renderLogin(req,message='',status=200){
  const nonce=makeLoginNonce();return loginPage(message,status,nonce,{'Set-Cookie':cookie(req,nonce,900,LOGIN_CSRF)});
 }
 function validLoginNonce(req,nonce){
  if(typeof nonce!=='string'||nonce.length>180||!safeEqual(nonce,cookieValue(req,LOGIN_CSRF)))return false;
  const [expiry,random,sig,extra]=nonce.split('.');
  return extra===undefined&&/^\d{10}$/.test(expiry||'')&&Number(expiry)>=Date.now()/1000&&!!random&&!!sig&&safeEqual(sig,signature('login:'+expiry+'.'+random));
 }
 function originAllowed(req){
  const origin=req.headers.get('origin'),site=req.headers.get('sec-fetch-site');
  if(origin&&origin!=='null')return origin===new URL(req.url).origin;
  return site==='same-origin';
 }

 let failures=[];
 function resetCount(){const cutoff=Date.now()-5*60e3;failures=failures.filter(t=>t>cutoff);}
 return async function app(req){
  const url=new URL(req.url),p=url.pathname;
  if(p==='/health'&&req.method==='GET')return response('ok',200,{'Content-Type':'text/plain'});
  if(!valid)return p.startsWith('/api/')?json({error:'Render 환경 변수 설정이 필요합니다.'},503):loginPage('Render에서 GITHUB_TOKEN, EDITOR_PASSWORD(12자 이상), SESSION_SECRET을 설정하세요.',503);
  if(p==='/login'&&req.method==='GET')return authenticated(req)?redirect('/editor'):renderLogin(req);
  if(p==='/login'&&req.method==='POST'){
   const origin=req.headers.get('origin');if((origin&&origin!=='null'&&origin!==url.origin)||req.headers.get('sec-fetch-site')==='cross-site')return renderLogin(req,'잘못된 요청입니다. 편집기 주소에서 다시 열어 주세요.',403);
   resetCount();if(failures.length>=10)return renderLogin(req,'로그인 시도가 너무 많습니다. 5분 후 다시 시도하세요.',429);
   if(Number(req.headers.get('content-length')||0)>4096)return renderLogin(req,'요청이 너무 큽니다.',413);
   const reader=req.body?.getReader();let size=0,text='';const decoder=new TextDecoder();if(reader){while(true){const {value,done}=await reader.read();if(done)break;size+=value.length;if(size>4096){await reader.cancel();return renderLogin(req,'요청이 너무 큽니다.',413);}text+=decoder.decode(value,{stream:true});}text+=decoder.decode();}
   const form=new URLSearchParams(text);
   if(!validLoginNonce(req,form.get('csrf')))return renderLogin(req,'로그인 화면이 만료되었거나 쿠키가 차단되었습니다. 이 화면에서 다시 로그인해 주세요.',403);
   if(!safeEqual(form.get('password')||'',password)){failures.push(Date.now());return renderLogin(req,'비밀번호가 일치하지 않습니다.',401);}
   failures=[];return redirect('/editor',{'Set-Cookie':cookie(req,makeSession(),TTL)});
  }
  if(!authenticated(req))return p.startsWith('/api/')?json({error:'로그인이 필요합니다. 편집기에서 다시 로그인하세요.'},401):redirect('/login');
  if(p==='/logout'&&req.method==='POST'){
   if(!originAllowed(req))return json({error:'허용되지 않은 요청'},403);
   return redirect('/login',{'Set-Cookie':cookie(req,'',0)});
  }
  const r=await handler(req,token);
  // Apply the independent host's security headers to every content response.
  const headers=new Headers(r.headers);for(const [key,value] of Object.entries(security))headers.set(key,value);
  if(/^\/(art|sound)\//.test(p)&&r.ok)headers.set('Cache-Control','private, max-age=300');
  return new Response(r.body,{status:r.status,headers});
 };
}
function start(config=process.env){
 const port=Number(config.PORT)||8141;
 // Render supplies the trusted HTTPS public URL. Local development stays loopback.
 const publicOrigin=config.RENDER_EXTERNAL_URL?new URL(config.RENDER_EXTERNAL_URL).origin:null;
 const app=createApp(config);
 const server=http.createServer(async(req,res)=>{
  try{
   const origin=publicOrigin||'http://127.0.0.1:'+port;
   if(!publicOrigin&&req.headers.host!==('127.0.0.1:'+port)&&req.headers.host!==('localhost:'+port)){res.writeHead(403);res.end();return;}
   const url=new URL(req.url,origin);if(url.origin!==origin){res.writeHead(400);res.end();return;}
   const headers=new Headers();for(const [k,v] of Object.entries(req.headers)){if(v!==undefined)headers.set(k,Array.isArray(v)?v.join(', '):v);}
   const options={method:req.method,headers};if(!['GET','HEAD'].includes(req.method)){options.body=Readable.toWeb(req);options.duplex='half';}
   const response=await app(new Request(url,options));
   res.writeHead(response.status,Object.fromEntries(response.headers));if(response.body)Readable.fromWeb(response.body).pipe(res);else res.end();
  }catch{res.writeHead(500,{'Content-Type':'application/json; charset=utf-8'});res.end('{"error":"서버 오류"}');}
 });
 server.listen(port,publicOrigin?'0.0.0.0':'127.0.0.1',()=>console.log('TextRPG Render editor listening on port '+port));
 return server;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)start();
export {createApp,start};
