'use strict';
const fps=30;
function chapters(shots,frames){
  const rows=[];
  for(const shot of shots){
    const title=shot.comic?.chapter||'动作示范';
    const last=rows.at(-1);
    if(!last||(title!==last.title&&!rows.some(r=>r.title===title)&&rows.length<6&&shot.from-last.start>=fps*5&&frames-shot.from>=fps*3)){
      rows.push({title,start:last?shot.from:0,description:shot.text.slice(0,95)});
    }
  }
  return rows;
}

function captions(s,env){
  const text=s.text.replace(/[。；，]$/u,'');
  const chunks=[];
  let p=0;
  while(text.length-p>19){
    let cut=p+16;
    for(let j=p+18;j>=p+7;j--)if(/[，、？！；,。]/.test(text[j])){cut=j+1;break;}
    const word=s.comic.word,idx=word?text.indexOf(word,p):-1;
    if(idx>=p&&idx<cut&&cut<idx+word.length)cut=idx;
    chunks.push(text.slice(p,cut));p=cut;
  }
  chunks.push(text.slice(p));
  let offset=0,previous=-1;
  return chunks.map(t=>{
    const target=Math.round(s.speechEnd*offset/Math.max(1,text.length));
    let start=target;
    if(offset){
      const quiet=f=>(env[s.from+f]??0)+.04*Math.abs(f-target);
      for(let f=Math.max(previous+1,target-5);f<Math.min(target+6,s.speechEnd);f++)if(quiet(f)<quiet(start))start=f;
    }
    offset+=t.length;previous=start;
    return {start,text:t.replace(/[，。；]$/,'')};
  });
}
// Speech and action frames stay immutable. Add reading time only after a
// numeric result appears on the last panel and has actually settled.
function resultHold(shot){
  if(!shot?.comic||!shot.scene?.layers||shot.scene.gripRig)return 0;
  let reveal=-1;
  for(const l of shot.scene.layers){
    if(!l.shapes.some(s=>s.kind==='text'&&/[0-9０-９]/.test(s.detail)))continue;
    const end=l.motion?.at(-1);
    if(!end||end.opacity<.95||!l.motion.some(m=>m.opacity<.5))continue;
    let i=l.motion.length-1;
    const same=m=>['x','y','opacity','angle','scale'].every(k=>m[k]===end[k]);
    while(i>0&&same(l.motion[i-1]))i--;
    reveal=Math.max(reveal,Math.round(l.motion[i].at*(shot.frames-1)));
  }
  return reveal<0?0:Math.max(0,Math.round(fps*1.6)-(shot.frames-reveal));
}


module.exports={chapters,captions,resultHold};
