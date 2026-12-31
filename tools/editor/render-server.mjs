// Independent Render host; no cookies, no login form session state.
// The local editor still uses tools/editor/server.js.
import http from 'node:http';
import { createHash, timingSafeEqual } from 'node:crypto';
import { Readable } from 'node:stream';
import { pathToFileURL } from 'node:url';
import { handleRender } from './render-backend.mjs';

const sha=x=>createHash('sha256').update(x).digest();
const safeEqual=(a,b)=>timingSafeEqual(sha(String(a)),sha(String(b)));
const security={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'same-origin','X-Frame-Options':'DENY','Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data:; media-src 'self' blob:; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'"};
const respond=(data,status=200,extra={})=>new Response(data,{status,headers:{...security,...extra}});
const json=(data,status=200)=>respond(JSON.stringify(data),status,{'Content-Type':'application/json; charset=utf-8'});
const challenge='Basic realm="TextRPG editor", charset="UTF-8"';
const unauthorized=()=>respond('TextRPG 개인 편집기: 브라우저 로그인 창에서 사용자 이름 editor, Render에서 설정한 편집기 비밀번호를 입력하세요. 쿠키는 필요하지 않습니다.',401,{'Content-Type':'text/plain; charset=utf-8','WWW-Authenticate':challenge,'X-TextRPG-Auth':'basic-v3'});
function credentials(req){
 const auth=req.headers.get('authorization')||'';
 const m=/^Basic ([A-Za-z0-9+/=]{1,4096})$/i.exec(auth);
 if(!m)return null;
 try{const text=Buffer.from(m[1],'base64').toString('utf8'),sep=text.indexOf(':');if(sep<0)return null;return {user:text.slice(0,sep),password:text.slice(sep+1)};}catch{return null;}
}
function createApp(config,handler=handleRender){
 const password=config.EDITOR_PASSWORD||'',token=config.GITHUB_TOKEN||'';
 const valid=password.length>=12&&/^github_pat_[A-Za-z0-9_]{20,240}$/.test(token);
 let failures=[];
 return async function app(req){
  const url=new URL(req.url),p=url.pathname;
  if(p==='/health'&&req.method==='GET')return respond('ok',200,{'Content-Type':'text/plain','X-TextRPG-Auth':'basic-v3'});
  if(!valid)return json({error:'Render 환경 변수 GITHUB_TOKEN, EDITOR_PASSWORD(12자 이상)를 확인하세요.'},503);
  const c=credentials(req);
  if(!c)return unauthorized();
  const now=Date.now();failures=failures.filter(t=>t>now-300000);
  if(c.user!=='editor'||!safeEqual(c.password,password)){
   if(failures.length>=10)return respond('로그인 시도가 너무 많습니다. 5분 후 다시 시도하세요.',429,{'Content-Type':'text/plain; charset=utf-8'});
   failures.push(now);return unauthorized();
  }
  failures=[];
  if(p==='/login'||p==='/logout')return respond(null,303,{Location:'/editor'});
  const r=await handler(req,token);
  const headers=new Headers(r.headers);for(const [key,value] of Object.entries(security))headers.set(key,value);
  if(/^\/(art|sound)\//.test(p)&&r.ok)headers.set('Cache-Control','private, max-age=300');
  return new Response(r.body,{status:r.status,headers});
 };
}
function start(config=process.env){
 const port=Number(config.PORT)||8141;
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
