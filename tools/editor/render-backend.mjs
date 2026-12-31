import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
const require=createRequire(import.meta.url), ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const {toFile,toEncFile,toPackFile,keepComments}=require('./server.js');
const verifyProject=require('./verify.js');
// Strict parser for the project's JavaScript data literal syntax. No eval.
function literalReader(text){
 let pos=0, depth=0;
 const fail=msg=>{throw Error(msg+' (위치 '+pos+')')};
 const skip=()=>{
  while(pos<text.length){
   if(/\s/.test(text[pos])){pos++;continue;}
   if(text.startsWith('//',pos)){const e=text.indexOf('\n',pos+2);pos=e<0?text.length:e+1;continue;}
   if(text.startsWith('/*',pos)){const e=text.indexOf('*/',pos+2);if(e<0)fail('닫히지 않은 주석');pos=e+2;continue;}
   break;
  }
 };
 const take=x=>{skip();if(!text.startsWith(x,pos))return false;pos+=x.length;return true;};
 const expect=x=>{if(!take(x))fail(x+' 필요');};
 const word=()=>{skip();const m=/^[\p{L}_$][\p{L}\p{N}_$]*/u.exec(text.slice(pos,pos+200));if(!m)fail('이름 필요');pos+=m[0].length;return m[0];};
 const str=()=>{skip();const q=text[pos++];let out='';
  while(pos<text.length){let c=text[pos++];if(c===q)return out;if(c==='\n'||c==='\r')fail('문자열 줄바꿈');if(c!=='\\'){out+=c;continue;}
   c=text[pos++];const esc={n:'\n',r:'\r',t:'\t',b:'\b',f:'\f',v:'\v','0':'\0'};
   if(c in esc)out+=esc[c];else if(c==='u'||c==='x'){
    const n=c==='u'?4:2,h=text.slice(pos,pos+n);if(!new RegExp('^[0-9a-fA-F]{'+n+'}$').test(h))fail('잘못된 문자 이스케이프');out+=String.fromCharCode(parseInt(h,16));pos+=n;
   }else if(c==='\n'){}else if(c==='\r'){if(text[pos]==='\n')pos++;}else out+=c;
  }fail('닫히지 않은 문자열');
 };
 const value=()=>{skip();if(++depth>100)fail('너무 깊은 데이터');let v;
  const c=text[pos];
  if(c==="'"||c==='"')v=str();
  else if(c==='{'){pos++;v={};if(!take('}'))for(;;){
    skip();let k=text[pos]==="'"||text[pos]==='"'?str():word();if(['__proto__','constructor','prototype'].includes(k))fail('허용되지 않는 이름');
    expect(':');v[k]=value();if(take('}'))break;expect(',');if(take('}'))break;
  }}
  else if(c==='['){pos++;v=[];if(!take(']'))for(;;){v.push(value());if(take(']'))break;expect(',');if(take(']'))break;}}
  else if(c==='-'||c==='+'||c==='.'||/[0-9]/.test(c||'!')){
    const m=/^[+-]?(?:0[xX][0-9a-fA-F]+|(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)/.exec(text.slice(pos,pos+100));if(!m)fail('잘못된 숫자');pos+=m[0].length;v=Number(m[0]);if(!Number.isFinite(v))fail('잘못된 숫자');
  }else{const w=word();if(w==='true')v=true;else if(w==='false')v=false;else if(w==='null')v=null;else fail('데이터 값만 허용됩니다');}
  depth--;return v;
 };
 return {skip,take,expect,value,end(){skip();return pos===text.length;}};
}
function parseLiteral(text){const r=literalReader(text),v=r.value();if(!r.end())throw Error('값 뒤에 불필요한 코드가 있습니다.');return v;}
function parseCalls(text,method){const r=literalReader(text),out=[];while(!r.end()){r.expect('RPG');r.expect('.');r.expect(method);r.expect('(');out.push(r.value());r.expect(')');r.take(';');}if(!out.length)throw Error('등록된 데이터가 없습니다.');if(method!=='addStoryPack'&&out.length!==1)throw Error('데이터 등록은 한 번만 허용합니다.');return method==='addStoryPack'?out:out[0];}

const REPO='KmYgGu/TextRPG', BRANCH='main', API='https://api.github.com/repos/'+REPO, RAW='https://raw.githubusercontent.com/'+REPO+'/', CH=/^[A-Z]\d+\.js$/;
const te=new TextEncoder(), td=new TextDecoder();
const error=(message,status=400)=>Object.assign(new Error(message),{status});
const security={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'same-origin','Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data:; media-src 'self' blob:; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'"};
function reply(data,status=200,type='application/json; charset=utf-8',extra={}){
 return new Response(type.startsWith('application/json')?JSON.stringify(data):data,{status,headers:{...security,'Content-Type':type,...extra}});
}
const mime=p=>({'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.gif':'image/gif','.mp3':'audio/mpeg','.wav':'audio/wav','.ogg':'audio/ogg'}[p.slice(p.lastIndexOf('.')).toLowerCase()]||'application/octet-stream');
const safeName=p=>CH.test(p)||p==='encounters.js'||p==='storypacks.js';
const methodOf=p=>CH.test(p)?'addChapter':p==='encounters.js'?'addEncounters':'addStoryPack';
const serializeOf=p=>CH.test(p)?toFile:p==='encounters.js'?toEncFile:toPackFile;
const shaOK=s=>typeof s==='string'&&/^[a-f0-9]{40}$/i.test(s);
const assetPath=p=>/^(?:art|sound)\/(?:[\p{L}\p{N}_ .-]+\/)*[\p{L}\p{N}_ .-]+\.(?:png|jpe?g|webp|gif|mp3|wav|ogg)$/iu.test(p)&&!p.includes('..');
const pathEncode=p=>p.split('/').map(encodeURIComponent).join('/');
const base64=bytes=>{let out='';for(let i=0;i<bytes.length;i+=16384)out+=String.fromCharCode(...bytes.subarray(i,i+16384));return btoa(out);};
const binary=s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0));
async function bounded(req,limit){
 if(Number(req.headers.get('content-length')||0)>limit)throw error('파일 또는 요청이 너무 큽니다.',413);
 const reader=req.body?.getReader();if(!reader)return new Uint8Array();
 const chunks=[];let size=0;
 while(true){const {value,done}=await reader.read();if(done)break;size+=value.length;if(size>limit){await reader.cancel();throw error('요청이 너무 큽니다.',413);}chunks.push(value);}
 const out=new Uint8Array(size);let off=0;for(const v of chunks){out.set(v,off);off+=v.length;}return out;
}
async function jsonBody(req,limit=5e6){try{return JSON.parse(td.decode(await bounded(req,limit)));}catch(e){if(e.status)throw e;throw error('JSON 형식 오류');}}
function checkPost(req){
 const origin=req.headers.get('origin');
 const same=origin&&origin!=='null'?origin===new URL(req.url).origin:req.headers.get('sec-fetch-site')!=='cross-site';
 if(req.headers.get('x-editor')!=='1'||!same)throw error('편집기에서만 요청할 수 있습니다.',403);
}
const ENGINE_PATHS=['index.html','js/rules.js','js/time.js','data/art.js','data/common.js','data/gear.js','js/shop.js','js/chapter.js','js/encounter.js','js/inventory.js','js/gear.js','js/traits.js','js/state.js','js/battle.js','js/reach.js','js/wander.js','data/wander.js','js/companion.js','data/companions.js','js/text-fx.js','js/validate.js'];
const ENGINE_BLOBS=Object.fromEntries(ENGINE_PATHS.map(n=>{const bytes=Buffer.from(fs.readFileSync(path.join(ROOT,n),'utf8').replace(/\r\n/g,'\n'));return[n,createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex')]}));
async function gh(path,token,verb='GET',body){
 const url=path==='/user'?'https://api.github.com/user':API+path;
 const h={'Accept':'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28','User-Agent':'TextRPG-Mobile-Editor','Cache-Control':'no-cache'};
 if(token)h.Authorization='Bearer '+token;if(body!==undefined)h['Content-Type']='application/json';
 const res=await fetch(url,{method:verb,headers:h,body:body===undefined?undefined:JSON.stringify(body),redirect:'error'});
 const r=await res.json().catch(()=>({}));
 if(!res.ok){
  if(res.status===401)throw error('GitHub 토큰이 만료되었거나 잘못되었습니다. 연결 설정에서 다시 등록하세요.',401);
  if(res.status===403||res.status===429)throw error('GitHub 권한 또는 호출 한도를 확인하세요. Contents: Read and write 권한이 필요합니다.',403);
  if(res.status===404)throw error('GitHub 저장소 또는 파일에 접근할 수 없습니다.',404);
  if(res.status===409||res.status===422)throw error('GitHub 원본이 바뀌었거나 저장 요청이 유효하지 않습니다. 작업을 보관한 뒤 다시 열어 주세요.',409);
  throw error('GitHub 요청 실패 ('+res.status+')',502);
 }
 return r;
}
async function raw(path,rev){
 if(!(shaOK(rev)||rev===BRANCH))throw error('잘못된 버전',400);
 const response=await fetch(RAW+rev+'/'+pathEncode(path),{headers:{'User-Agent':'TextRPG-Mobile-Editor'},redirect:'error'});
 if(!response.ok)throw error('GitHub 원본을 읽을 수 없습니다: '+path,response.status===404?404:502);
 return response;
}
async function treeState(token){
 const br=await gh('/branches/'+BRANCH,token);
 const head=br.commit?.sha, tree=br.commit?.commit?.tree?.sha;
 if(!shaOK(head)||!shaOK(tree))throw error('GitHub 브랜치 정보를 읽지 못했습니다.',502);
 const listing=await gh('/git/trees/'+tree+'?recursive=1',token);
 if(listing.truncated)throw error('저장소가 너무 커서 검사할 수 없습니다.',502);
 const blobs=Object.fromEntries((listing.tree||[]).filter(x=>x.type==='blob').map(x=>[x.path,x.sha]));
 const names=Object.keys(blobs).filter(x=>x.startsWith('data/')&&CH.test(x.slice(5))).map(x=>x.slice(5)).sort((a,b)=>a.localeCompare(b,'en',{numeric:true}));
 if(!names.length||!blobs['data/encounters.js']||!blobs['data/storypacks.js'])throw error('TextRPG 데이터 구조가 없습니다.',502);
 return {head,tree,blobs,names};
}
async function snapshot(token){
 const tree=await treeState(token),files=[...tree.names,'encounters.js','storypacks.js'];
 const parsed=await Promise.all(files.map(async p=>{
   const response=await raw('data/'+p,tree.head),text=await response.text();
   if(text.length>2e6)throw error('지원하는 데이터 크기를 넘었습니다: '+p,413);
   return [p,{data:parseCalls(text,methodOf(p)),text,version:tree.blobs['data/'+p]}];
 }));
 const all=Object.fromEntries(parsed),chapters={},versions={};
 for(const n of tree.names){chapters[n]=all[n].data;versions[n]=all[n].version}
 const project={chapters,versions,encounters:all['encounters.js'].data,encVersion:all['encounters.js'].version,packs:all['storypacks.js'].data,packsVersion:all['storypacks.js'].version,first:tree.names[0]};
 return {tree,all,project};
}
function stable(v){
 if(Array.isArray(v))return v.map(stable);
 if(v!==null&&typeof v==='object')return Object.fromEntries(Object.keys(v).sort().map(k=>[k,stable(v[k])]));
 return v;
}
const equal=(a,b)=>JSON.stringify(stable(a))===JSON.stringify(stable(b));
function unchanged(data,old){
 const copy={...data};for(const k of Object.keys(copy))if(!(k in old)&&copy[k]&&typeof copy[k]==='object'&&!Array.isArray(copy[k])&&!Object.keys(copy[k]).length)delete copy[k];
 return equal(copy,old);
}
function validShape(data){
 let count=0;
 const visit=(x,depth=0)=>{if(depth>100||++count>650000)throw error('데이터가 너무 복잡합니다.',422);if(x&&typeof x==='object')for(const [k,v] of Object.entries(x)){if(['__proto__','constructor','prototype'].includes(k))throw error('허용되지 않는 데이터 이름',422);visit(v,depth+1);}};
 visit(data);
}
function checkEngine(tree){
 for(const [path,sha] of Object.entries(ENGINE_BLOBS))if(tree.blobs[path]!==sha)
  throw error('PC/GitHub에서 게임 엔진이 변경되었습니다. Render에서 최신 코드 배포를 기다려 주세요. 작업은 브라우저의 임시 기록에 보존하세요.',409);
}
async function blobHash(content){
 const b=te.encode(content),prefix=te.encode('blob '+b.length+'\0'),all=new Uint8Array(prefix.length+b.length);
 all.set(prefix);all.set(b,prefix.length);return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-1',all)),n=>n.toString(16).padStart(2,'0')).join('');
}
async function commitTree(token,tree,jobs,message){
 if(!token)throw error('GitHub 연결이 필요합니다. 위의 GitHub 연결 버튼에서 등록하세요.',403);
 if(!jobs.length)return tree.head;
 const created=await gh('/git/trees',token,'POST',{base_tree:tree.tree,tree:jobs});
 if(!shaOK(created.sha))throw error('변경 트리 작성 실패',502);
 const commit=await gh('/git/commits',token,'POST',{message,tree:created.sha,parents:[tree.head]});
 if(!shaOK(commit.sha))throw error('변경 이력 작성 실패',502);
 // Compare-and-swap semantics: no force; a divergent remote commit rejects.
 const latest=await gh('/git/ref/heads/'+BRANCH,token);
 if(latest.object?.sha!==tree.head)throw error('다른 기기에서 먼저 저장했습니다. 원본을 비교하세요.',409);
 const updated=await gh('/git/refs/heads/'+BRANCH,token,'PATCH',{sha:commit.sha,force:false});
 if(updated.object?.sha!==commit.sha)throw error('저장을 확인하지 못했습니다. GitHub 이력을 확인하세요.',502);
 return commit.sha;
}
async function saveProject(req,token){
 if(!token)throw error('GitHub 연결이 필요합니다. 연결 후 다시 저장하세요.',403);
 const q=await jsonBody(req);validShape(q);
 const {tree,all,project:old}=await snapshot(token);
 checkEngine(tree);
 if(!q.chapters||!q.versions||!q.encounters||!Array.isArray(q.packs))throw error('전체 프로젝트 형식이 아닙니다.',422);
 if(!equal(Object.keys(q.chapters).sort(),tree.names.slice().sort())||!equal(q.versions,old.versions)||q.encVersion!==old.encVersion||q.packsVersion!==old.packsVersion)
  throw error('원본이 바뀌었습니다. 작업 도구에서 현재 작업을 보관하고 변경 내용을 비교하세요.',409);
 const issues=verifyProject({chapters:q.chapters,encounters:q.encounters,packs:q.packs});
 const errors=issues.filter(e=>e.level==='오류');if(errors.length)throw error(errors.slice(0,5).map(e=>[e.scene,e.msg].filter(Boolean).join(' ')).join('\n'),422);
 const files={...q.chapters,'encounters.js':q.encounters,'storypacks.js':q.packs},jobs=[],sha={...old.versions};
 let encVersion=old.encVersion,packsVersion=old.packsVersion;
 for(const [n,v] of Object.entries(files)){
   if(n==='storypacks.js'?equal(v,all[n].data):unchanged(v,all[n].data))continue;
   const next=keepComments(all[n].text,serializeOf(n)(v)).text;
   if(!equal(parseCalls(next,methodOf(n)),v))throw error('저장 데이터 검증 실패: '+n,422);
   jobs.push({path:'data/'+n,mode:'100644',type:'blob',content:next});
   const hash=await blobHash(next);
   if(CH.test(n))sha[n]=hash;else if(n==='encounters.js')encVersion=hash;else packsVersion=hash;
 }
 const commit=await commitTree(token,tree,jobs,'TextRPG 모바일 편집기: 이야기 데이터 저장');
 return {versions:sha,version:sha[old.first],encVersion,packsVersion,commit,changed:jobs.length};
}
function checkImage(data,ext){
 const x=data; if(x.length<12)return false;
 if(ext==='.png')return x[0]===137&&x[1]===80&&x[2]===78&&x[3]===71;
 if(ext==='.jpg'||ext==='.jpeg')return x[0]===255&&x[1]===216&&x[2]===255;
 if(ext==='.gif')return String.fromCharCode(...x.slice(0,6)).startsWith('GIF8');
 if(ext==='.webp')return String.fromCharCode(...x.slice(0,4))==='RIFF'&&String.fromCharCode(...x.slice(8,12))==='WEBP';
 return false;
}
async function uploadArt(req,url,token){
 if(!token)throw error('GitHub 연결 후 그림을 추가하세요.',403);
 const original=url.searchParams.get('name')||'',ext=original.slice(original.lastIndexOf('.')).toLowerCase();
 const data=await bounded(req,10e6);if(!checkImage(data,ext))throw error('PNG, JPG, WebP, GIF 이미지 파일만 가능합니다.',422);
 const base=original.slice(0,original.lastIndexOf('.')).replace(/[^\p{L}\p{N}_-]/gu,'_').slice(0,40)||'image';
 const tree=await treeState(token);let name=base+ext,n=2;while(tree.blobs['art/'+name])name=base+'_'+n+++ext;
 const blob=await gh('/git/blobs',token,'POST',{content:base64(data),encoding:'base64'});
 if(!shaOK(blob.sha))throw error('이미지 파일을 올리지 못했습니다.',502);
 const commit=await commitTree(token,tree,[{path:'art/'+name,mode:'100644',type:'blob',sha:blob.sha}],'TextRPG 모바일 편집기: 그림 추가');
 return {src:'art/'+name,commit};
}
// Authentication/authorization is enforced by render-server.mjs before calling this handler.
async function handle(req,token){
 const url=new URL(req.url),p=decodeURIComponent(url.pathname);
 if(req.method==='POST')checkPost(req);
 if(p.startsWith('/api/')){
  if(p==='/api/connection'&&req.method==='GET')return reply({connected:!!token,repo:REPO});
  if(p==='/api/project'&&req.method==='GET'){const s=await snapshot(token);return reply(s.project);}
  if(p==='/api/project'&&req.method==='POST')return reply(await saveProject(req,token));
  if(p==='/api/art'&&req.method==='POST')return reply(await uploadArt(req,url,token));
  if(p==='/api/history'&&req.method==='GET'){
   const name=url.searchParams.get('file');if(!safeName(name))throw error('파일 이름 오류');
   const history=await gh('/commits?sha='+BRANCH+'&path='+encodeURIComponent('data/'+name)+'&per_page=30',token);
   const labels=(history||[]).filter(x=>shaOK(x.sha)).map(x=>({sha:x.sha,label:(x.commit?.committer?.date||'').replace('T',' ').replace('Z','')+' · '+x.sha.slice(0,10)}));
   const item=url.searchParams.get('id');if(!item)return reply(labels.map(x=>x.label));
   const match=labels.find(x=>x.label===item);if(!match)throw error('기록이 없습니다.',404);
   const text=await (await raw('data/'+name,match.sha)).text();
   return reply({data:parseCalls(text,methodOf(name))});
  }
  return reply({error:'없는 요청'},404);
 }
 if(req.method!=='GET')return reply({error:'지원하지 않는 요청'},405);
 if(p==='/'&&!url.searchParams.has('game')&&!url.searchParams.has('play')&&!url.searchParams.has('battletest')&&!url.searchParams.has('session')){
  return new Response(null,{status:302,headers:{...security,Location:'/editor'}});
 }
 if(p==='/'){
  const tree=await treeState(token);
  const html=fs.readFileSync(path.join(ROOT,'index.html'),'utf8').replace(/src="data\/([A-Z]\d+\.js|encounters\.js|storypacks\.js)"/g,(_,n)=>'src="data/'+n+'?rev='+tree.head+'"');
  return reply(html,200,mime('.html'));
 }
 if(/^\/data\/(?:[A-Z]\d+|encounters|storypacks)\.js$/.test(p)){
  const n=p.slice(6),rev=url.searchParams.get('rev')||BRANCH;
  const text=await (await raw('data/'+n,rev)).text(),data=parseCalls(text,methodOf(n));
  return reply(serializeOf(n)(data),200,mime('.js'));
 }
 if(assetPath(p.slice(1))){
  const res=await raw(p.slice(1),BRANCH);return new Response(res.body,{status:200,headers:{...security,'Content-Type':mime(p),'Cache-Control':'private, max-age=300'}});
 }
 const page=p==='/editor'||p==='/editor/'?'/tools/editor/index.html':p;
 const allowed=/^\/(?:js\/[\w-]+\.js|data\/(?:art|common|gear|origins|companions|wander)\.js|tools\/editor\/[\w-]+\.(?:js|css|html)|style\.css|fx\.css)$/;
 // Never serve server source, config, .env, git, or other private paths.
 if(!allowed.test(page)||/\/(?:server|verify|comments|editor\.test|render-backend|render-server|render-api\.test)\./.test(page))return reply('없습니다.',404,'text/plain; charset=utf-8');
 const f=path.join(ROOT,page.slice(1));
 if(!fs.existsSync(f)||!fs.statSync(f).isFile())return reply('없습니다.',404,'text/plain; charset=utf-8');
 let text=fs.readFileSync(f,'utf8');
 if(page==='/tools/editor/index.html'){
  text=text.replace('width=device-width, initial-scale=1','width=device-width, initial-scale=1, interactive-widget=resizes-content').replace('</head>','<link rel="stylesheet" href="/tools/editor/render-mobile.css"></head>')
    .replace('<script src="/js/rules.js"></script>','<script src="/tools/editor/render-auth.js"></script>\n<script src="/tools/editor/render-mobile.js"></script>\n<script src="/js/rules.js"></script>')
    .replace('<div id="body">','<div id="cloud-bar"><span id="gh-status" role="status">GitHub 저장소 연결 · Render</span><a href="/?game=1" target="_blank" rel="noopener">게임 실행</a><a href="https://github.com/KmYgGu/TextRPG/commits/main" target="_blank" rel="noopener">저장 이력</a><button id="render-signout" type="button">로그아웃</button></div>\n<div id="body">')
    .replace('<script src="/tools/editor/raw.js"></script>','<script src="/tools/editor/render-literal.js"></script>\n<script src="/tools/editor/raw.js"></script>');
 }
 if(page==='/tools/editor/raw.js'){text=text.replace(/const v = new Function\([^\n]+\n\s*return JSON.parse\(JSON.stringify\(v === undefined \? null : v\)\);/,'return parseLiteral(text);');}
 return reply(text,200,mime(page));
}
export async function handleRender(req,token){try{return await handle(req,token);}catch(e){return reply({error:e.status?e.message:'처리 중 오류가 발생했습니다. 잠시 후 다시 시도하세요.'},e.status||500);}}
export { parseLiteral,parseCalls,verifyProject,blobHash };
