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
