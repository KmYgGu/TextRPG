// node --test tools/editor/editor.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const os = require('node:os');
const {spawn} = require('node:child_process');
const {once} = require('node:events');
require('./session');

test('저장 직전 변경도 하나씩 되돌리고 다시 적용한다', () => {
  const doc = {scenes:{a:{text:['첫 글']}}};
  const history = editSession(()=>doc,()=>{});
  doc.scenes.a.text[0]='둘';history.change();history.remember();
  doc.scenes.a.text.push('셋');history.change();
  assert(history.move(-1));
  assert.deepEqual(doc.scenes.a.text,['둘']);
  history.move(-1);assert.deepEqual(doc.scenes.a.text,['첫 글']);
  history.move(1);history.move(1);assert.deepEqual(doc.scenes.a.text,['둘','셋']);
});

test('복사본에서 여러 장 검사, 충돌, 복원 자료와 팩 저장을 확인한다', async t => {
  const root=path.resolve(__dirname,'../..');
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'textrpg-editor-'));
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
  for(const file of ['tools/editor','data','index.html','js'])
    fs.cpSync(path.join(root,file),path.join(dir,file),{recursive:true,filter:f=>path.basename(f)!=='backup'});
  const proc=spawn(process.execPath,['tools/editor/server.js'],{cwd:dir,windowsHide:true,env:{...process.env,PORT:'8135'}});
  t.after(()=>{proc.kill();});
  const url=(await once(proc.stdout,'data'))[0].toString().match(/http:\/\/[^/]+/)[0];
  const get=async p=>(await fetch(url+'/api/'+p)).json();
  const post=data=>fetch(url+'/api/project',{method:'POST',headers:{'X-Editor':'1'},body:JSON.stringify(data)});
  const original=await get('project'), data=structuredClone(original);
  assert.deepEqual(Object.keys(original.chapters), ['A1.js','A2.js','A3.js','B1.js','B2.js']);
  assert.deepEqual((await get('chapter?file=chapter4.js')).chapter, original.chapters['B1.js']);
  const backup=path.join(dir,'data','backup');
  fs.mkdirSync(backup,{recursive:true});
  const legacy='chapter4_20261201_100000.js';
  fs.copyFileSync(path.join(dir,'data','B1.js'),path.join(backup,legacy));
  assert.deepEqual(await get('history?file=B1.js'),[legacy]);
  assert.deepEqual((await get('history?file=B1.js&id='+legacy)).data,original.chapters['B1.js']);
  const file='A1.js', id=data.chapters[file].start;
  data.packs[0].entry='missingScene';
  assert.equal((await post(data)).status,422);
  assert.deepEqual(await get('project'),original);
  data.packs[0].entry=original.packs[0].entry;
  data.chapters[file].scenes[id].title='시험 제목';
  data.chapters['A2.js'].scenes.ar_fog.title='다른 장';
  data.packs[0].desc='수정한 설명';
  const result=await post(data);
  assert.equal(result.status,200,await result.text());
  const after=await get('project');
  assert.deepEqual(after.chapters,data.chapters);
  assert.deepEqual(after.packs,data.packs);
  assert.equal(after.encVersion, original.encVersion);
  assert.equal((await post(original)).status,409);
  const list=await get('history?file='+file);
  assert.equal(list.length,1);
  assert.deepEqual((await get('history?file='+file+'&id='+list[0])).data,original.chapters[file]);
  after.chapters[file]=original.chapters[file];
  assert.equal((await post(after)).status,200);
  assert.equal((await get('history?file='+file)).length,2);
  proc.kill();await once(proc,'exit');
});

test('선택에 따른 도입은 다음 장면에서 한 번 표시된다',()=>{
  const verify=require('./verify'), {load}=require('./server');
  const files=fs.readdirSync(path.resolve(__dirname,'../../data')).filter(f=>/^[A-Z][0-9]+[.]js$/.test(f)).sort((a,b)=>a.localeCompare(b,'en',{numeric:true}));
  const p=load();
  p.chapters=Object.fromEntries(files.map(f=>[f,load(path.resolve(__dirname,'../../data',f)).chapter]));
  assert.deepEqual(verify(p),[]);
  const R=globalThis.RPG;
  const s=R.newGame({start:'ar_fog',adv:R.packAdv('aimlessRoad'),traits:{}});
  const x=R.choices(s).find(x=>x.c.chance?.win==='ar_fog2');
  x.c.chance.winText='안개가 걷혔다.';
  R.choose(s,x.i,()=>0);
  assert.equal(s.log.at(-1).text[0],x.c.chance.winText);
  R.enter(s,'ar_fog2');
  assert.notEqual(s.log.at(-1).text[0],x.c.chance.winText);
});
