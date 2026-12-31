import assert from 'node:assert/strict';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createApp} from './render-server.mjs';
import {blobHash,parseLiteral,handleRender} from './render-backend.mjs';
const git=(...a)=>execFileSync('git',a,{encoding:'utf8'}).trim();
let head=git('rev-parse','HEAD'),tree=git('rev-parse','HEAD^{tree}');
const rows=git('ls-tree','-r','HEAD').split('\n').map(l=>{const [a,path]=l.split('\t'),[mode,type,sha]=a.split(' ');return {mode,type,sha,path};});
let blobs=Object.fromEntries(rows.map(x=>[x.path,x.sha])),plaintext=new Map(),pendingTree,pendingCommit,commits=0,race=false;
const origin='https://editor.example',password='mock-test-password-not-real',config={EDITOR_PASSWORD:password,SESSION_SECRET:'a'.repeat(44),GITHUB_TOKEN:'github_pat_'+'x'.repeat(60)};
const realFetch=globalThis.fetch,app=createApp(config),good=v=>new Response(JSON.stringify(v),{headers:{'Content-Type':'application/json'}});
globalThis.fetch=async(input,opt={})=>{
 const u=new URL(input),p=u.pathname,verb=opt.method||'GET',body=opt.body?JSON.parse(opt.body):null;
 if(u.hostname==='raw.githubusercontent.com'){const n=decodeURIComponent(p.split('/').slice(4).join('/'));return new Response(plaintext.get(n)||fs.readFileSync(n,'utf8'));}
 assert.equal(opt.headers.Authorization,'Bearer '+config.GITHUB_TOKEN);
 if(p.endsWith('/branches/main'))return good({commit:{sha:head,commit:{tree:{sha:tree}}}});
 if(p.includes('/git/trees/')&&verb==='GET')return good({tree:Object.entries(blobs).map(([path,sha])=>({path,type:'blob',sha})),truncated:false});
 if(p.endsWith('/git/trees')&&verb==='POST'){assert.equal(body.base_tree,tree);pendingTree=body.tree;return good({sha:'d'.repeat(40)});}
 if(p.endsWith('/git/commits')&&verb==='POST'){assert.deepEqual(body.parents,[head]);pendingCommit='e'.repeat(40);return good({sha:pendingCommit});}
 if(p.endsWith('/git/ref/heads/main'))return good({object:{sha:race?'7'.repeat(40):head}});
 if(p.endsWith('/git/refs/heads/main')&&verb==='PATCH'){assert.equal(body.force,false);for(const x of pendingTree){plaintext.set(x.path,x.content);blobs[x.path]=await blobHash(x.content);}head=pendingCommit;tree='d'.repeat(40);commits++;return good({object:{sha:head}});}
 throw Error('Unexpected mock fetch '+verb+' '+p);
};
let authorization='';
const basic=(user,pass)=>'Basic '+Buffer.from(user+':'+pass,'utf8').toString('base64');
const req=(p,data,options={})=>{
 const h={authorization:options.authorization??authorization};
 if(data!==undefined){h.origin=options.origin??origin;if(options.fetchSite)h['sec-fetch-site']=options.fetchSite;h['content-type']='application/json';h['x-editor']='1'}
 return new Request(origin+p,{method:data===undefined?'GET':'POST',headers:h,body:data===undefined?undefined:JSON.stringify(data)});
};
assert.equal((await app(req('/health'))).status,200);
const unauth=await app(req('/editor'));assert.equal(unauth.status,401);assert(unauth.headers.get('www-authenticate').includes('Basic'));
assert.equal((await app(req('/api/project'))).status,401);
assert.equal((await app(req('/editor',undefined,{authorization:basic('editor','wrong')}))).status,401);
authorization=basic('editor',password);
// Browser Basic auth works without any cookie or login form.
assert.equal((await app(req('/editor'))).status,200);
assert.equal((await app(req('/.env'))).status,404);
assert.equal((await app(req('/tools/editor/render-backend.mjs'))).status,404);
const raw=await (await app(req('/tools/editor/raw.js'))).text();assert(!raw.includes('new Function('));assert(raw.includes('return parseLiteral(text)'));
let project=await (await app(req('/api/project'))).json();assert(project.chapters['A1.js']);
assert.equal((await app(req('/api/project',project,{origin:'https://evil.example'}))).status,403);assert.equal((await app(req('/api/project',project,{origin:'null',fetchSite:'cross-site'}))).status,403);assert.equal((await app(req('/api/project',project,{origin:'null',fetchSite:'same-origin'}))).status,200);
assert.equal((await app(req('/api/project',project))).status,200);assert.equal(commits,0);
const old=structuredClone(project);project.chapters['A1.js'].title+=' test';
let result=await app(req('/api/project',project));const save=await result.json();console.log('Mock commit:',result.status,save.changed,save.error);assert.equal(result.status,200);assert.equal(save.changed,1);assert.equal(commits,1);
assert.equal((await app(req('/api/project',old))).status,409);
let newest=await (await app(req('/api/project'))).json();
assert.equal(newest.chapters['A1.js'].title,project.chapters['A1.js'].title);assert.equal(newest.versions['A1.js'],save.versions['A1.js']);race=true;newest.chapters['A1.js'].title+=' new test';assert.equal((await app(req('/api/project',newest))).status,409);assert.equal(commits,1);
assert.equal((await app(req('/api/project',undefined,{authorization:basic('editor','wrong')}))).status,401);
assert.equal((await app(req('/login'))).status,303);
assert.throws(()=>parseLiteral('{x: fetch(1)}'));globalThis.fetch=realFetch;
console.log('Render login, protected routes, token isolation, validation, atomic commit, reload and concurrent-edit guard all passed (mock GitHub writes).');
