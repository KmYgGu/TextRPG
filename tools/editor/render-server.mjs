// Independent Render host; no cookies, no login form session state.
// The local editor still uses tools/editor/server.js.
import http from 'node:http';
import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { Readable } from 'node:stream';
import { pathToFileURL } from 'node:url';
import { handleRender } from './render-backend.mjs';

const sha=x=>createHash('sha256').update(x).digest();
const safeEqual=(a,b)=>timingSafeEqual(sha(String(a)),sha(String(b)));
const security={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'same-origin','X-Frame-Options':'DENY','Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data:; media-src 'self' blob:; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'"};
const respond=(data,status=200,extra={})=>new Response(data,{status,headers:{...security,...extra}});
const json=(data,status=200)=>respond(JSON.stringify(data),status,{'Content-Type':'application/json; charset=utf-8'});
function createApp(config,handler=handleRender){
 const password=config.EDITOR_PASSWORD||'',token=config.GITHUB_TOKEN||'',secret=config.SESSION_SECRET||'';
 const valid=password.length>=12&&secret.length>=32&&/^github_pat_[A-Za-z0-9_]{20,240}$/.test(token);
 const signature=value=>createHmac('sha256',secret).update(password).update('\0').update('session:'+value).digest('base64url');
 function makeSession(remember){const expiry=Math.floor(Date.now()/1000)+(remember?604800:43200);const value=expiry+'.'+randomBytes(24).toString('base64url');return {token:value+'.'+signature(value),expires:expiry*1000};}
 function authenticated(req){
  const auth=req.headers.get('authorization')||'';
  if(!auth.startsWith('Bearer ')||auth.length>220)return false;
  const [expiry,nonce,sig,extra]=auth.slice(7).split('.');
  return extra===undefined&&/^\d{10}$/.test(expiry||'')&&Number(expiry)>Date.now()/1000&&!!nonce&&!!sig&&safeEqual(sig,signature(expiry+'.'+nonce));
 }
 let failures=[];
 return async function app(req){
  const url=new URL(req.url),p=url.pathname;
  if(p==='/health'&&req.method==='GET')return respond('ok',200,{'Content-Type':'text/plain','X-TextRPG-Auth':'password-v4','X-TextRPG-UI':'mobile-v2'});
  if(!valid)return json({error:'Render 환경 변수 GITHUB_TOKEN, EDITOR_PASSWORD와 SESSION_SECRET을 확인하세요.'},503);
  if(p==='/api/login'&&req.method==='POST'){
   // No cookies or ambient credentials. The password is the only user input;
   // the API issues a signed, time-limited token instead of a browser session cookie.
   const origin=req.headers.get('origin');
   if((origin&&origin!=='null'&&origin!==url.origin)||req.headers.get('sec-fetch-site')==='cross-site'||req.headers.get('x-editor')!=='1')return json({error:'편집기에서 다시 시도해 주세요.'},403);
   const now=Date.now();failures=failures.filter(t=>t>now-300000);
   if(failures.length>=10)return json({error:'로그인 시도가 너무 많습니다. 5분 후 다시 시도하세요.'},429);
   if(Number(req.headers.get('content-length')||0)>4096)return json({error:'요청이 너무 큽니다.'},413);
   let bodyText='';const reader=req.body?.getReader(),decoder=new TextDecoder();let bytes=0;
   if(reader){while(true){const {value,done}=await reader.read();if(done)break;bytes+=value.length;if(bytes>4096){await reader.cancel();return json({error:'요청이 너무 큽니다.'},413);}bodyText+=decoder.decode(value,{stream:true});}bodyText+=decoder.decode();}
   let data;try{data=JSON.parse(bodyText);}catch{return json({error:'요청 형식 오류'},400);}
   if(typeof data?.password!=='string'||!safeEqual(data.password,password)){failures.push(now);return json({error:'비밀번호가 일치하지 않습니다.'},401);}
   failures=[];return json(makeSession(data.remember===true));
  }
  if(p==='/login')return respond(null,303,{Location:'/editor'});
  // The game's files are already public on the user's GitHub Pages site.
  // All editor data API reads and all writes still require the bearer token.
  if(p.startsWith('/api/')&&!authenticated(req))return json({error:'로그인이 필요합니다.'},401);
  if(!p.startsWith('/api/')&&req.method!=='GET')return json({error:'허용되지 않은 요청'},405);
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
