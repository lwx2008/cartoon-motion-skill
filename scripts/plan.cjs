'use strict';
const {chapters,captions,resultHold}=require('./timing.cjs');
const {gestures,teachingCue}=require('../assets/cartoon-gestures.cjs');
const sounds=['tap','landing','pencil','finish'];
const ink='#202434';
function need(test,msg){if(!test)throw new Error(msg)}
const str=x=>typeof x==='string';
function num(n,min=-2500,max=2500){need(Number.isFinite(n)&&n>=min&&n<=max,'数值超限 '+n+'，允许 '+min+' 到 '+max);return n}
function choice(x,list){need(list.includes(x),'无效值 '+x+'，可选 '+list.join(' / '));return x}
function color(x){need(x==='none'||/^#(?:[\da-f]{3}|[\da-f]{6}|[\da-f]{8})$/i.test(x),'颜色仅支持 #RGB、#RRGGBB、#RRGGBBAA、none');return x}
function shape(row){
 need(Array.isArray(row),'图元应为数组');
 let [kind,x,y,w,h,fill,stroke='none',size=0,detail='']=row;
 x=num(x);y=num(y);
 if(kind==='path'){
   detail=w;[fill,stroke,size]=[h??'none',row[5]??'none',row[6]??0]; w=h=0;
   need(str(detail)&&detail.length<=12000&&/^[Mm][A-Za-z0-9,.+\s-]+$/.test(detail),'路径需以 M 或 m 开头');
 }else{
   choice(kind,['text','ellipse','rect','line']);
   num(w);num(h);
   need(kind==='line'||(w>0&&h>0),'图元的宽高必须为正');
   if(kind==='text'){
     [detail,size,fill,stroke]=[row[5],row[6],row[7]??ink,row[8]??'none'];
     need(str(detail)&&detail.length>0&&[...detail].length<=24&& !/[\r\n]/.test(detail),'短标签需要 1 到 24 个字');
     num(size,32,210);
   }else if(kind==='line'){size=row[6]??4;stroke=row[5]??ink;fill='none'}
 }
 return {kind,x,y,w,h,fill:color(fill),stroke:color(stroke),size:num(size,0,210),detail};
}
function layer(l){
 need(l&&str(l.name)&&l.name.length>0&&!/人物|学员|教练|人形|火柴人|手掌|五官|头发|人脸/.test(l.name),'物件图层只写道具和状态，人物使用内置角色');
 need(Array.isArray(l.shapes)&&l.shapes.length>0&&l.shapes.length<=180,'每层应有 1 到 180 个图元');
 let prev=-1;
 const motion=(l.motion??[]).map(([at,x=0,y=0,scale=1,angle=0,opacity=1])=>{
   num(at,0,1);need(at>prev,'关键帧时间必须严格递增');prev=at;
   return {at,x:num(x),y:num(y),scale:num(scale,0.001,8),angle:num(angle,-3600,3600),opacity:num(opacity,0,1)};
 });
 return {name:l.name,x:num(l.x??480),y:num(l.y??270),motion,shapes:l.shapes.map(shape)};
}
function parse(text,plan){
 const lines=text.replace(/^\uFEFF/,'').split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
 need(lines.length>0&&lines.length<=120&&lines.every(l=>[...l].length<=88),'正文每行一镜，每行 ≤88 字，共 1 到 120 行');
 need(Array.isArray(plan.shots)&&plan.shots.length===lines.length,'分镜数应与非空稿件行数相等，预期 '+lines.length);
 const shots=plan.shots.map((s,i)=>{
 try{
  const text=lines[i];
  const {chapter,speaker='off',layout='duo',word='',emotion='neutral',gesture:requested='auto',camera='still',at=.58}=s;
  const gesture=requested==='auto'?(speaker==='off'?'none':teachingCue(text).gesture):requested;
  need(str(chapter)&&/^[\p{L}\p{N}]{2,5}$/u.test(chapter),'章节名应为 2 到 5 个汉字或字母数字');
  choice(speaker,['coach','student','off']);choice(layout,['duo','coach','student','wide','compare']);
  choice(emotion,['neutral','ask','joy','effort','worry','relief','surprise']);choice(gesture,gestures);
  if(gesture==='two'&&/(?<![零一二三四五六七八九十百千万\d０-９])(?:一|1|１)(?:次|遍|回|组|个|趟)/u.test(text)){
    need(/(?<![零一二三四五六七八九十百千万\d０-９])(?:二|两|2|２)(?:次|遍|回|组|个|趟)/u.test(text),'口播只提到一，不能用 two 比两指。可用 offer、nod 或 none');
  }
  choice(camera,['still','detail']);num(at,0,1);
  need(speaker==='off'||layout==='duo'||layout===speaker,'讲话角色必须在画面内');
  need(str(word)&&text.includes(word)&&[...word].length<=8,'高亮应为口播原词，最多八字');
  need(Array.isArray(s.layers)&&s.layers.length&&s.layers.length<=100,'物件层需有 1 到 100 层');
  const layers=s.layers.map(layer);
  if(s.sound){
    choice(s.sound,sounds);
    need(layers.some(l=>l.motion.some((k,n)=>n>0&&Math.abs(k.at-at)<.00001&&k.opacity>.1&&
      ['x','y','angle','scale','opacity'].some(key=>k[key]!==l.motion[n-1][key]))),'音效 at 必须对应可见物件的动作关键帧');
  }
  return {text,comic:{chapter,speaker,layout,word,emotion,gesture,camera,at},scene:{background:color(s.background??'#fffaf0'),layers},sound:s.sound||null,reveal:i===0&&s.reveal===true};
 }catch(e){throw Error('第 '+(i+1)+' 镜 · '+e.message)}
 });
 return shots;
}
function compile(shots,pcm){
 let cursor=0,last=-Infinity;
 const lip=[];
 const beats=[];
 for(let i=0;i<shots.length;i++){
   const s=shots[i],buf=pcm[i],c=s.comic;
   const speechEnd=Math.ceil(buf.length/3200),frames=speechEnd+(i===shots.length-1?12:5);
   Object.assign(s,{from:cursor,frames,speechEnd});
   if(c.camera==='detail'){
     if(c.layout!=='wide'||frames<45||cursor-last<360)c.camera='still';else last=cursor+frames;
   }
   if(s.sound){
      const frame=Math.round(c.at*(frames-1));s.effect={sound:s.sound,frame};
      beats.push({frame:cursor+frame,sound:s.sound});
   }
   for(let f=0;f<frames;f++){
     let sq=0;
     for(let n=f*3200;n+1<Math.min((f+1)*3200,buf.length);n+=8)sq+=buf.readInt16LE(n)**2;
     lip.push(Math.min(1,Math.round(Math.sqrt(sq/400)/23)/100));
   }
   c.captions=captions(s,lip);
   cursor+=frames;
 }
 const tail=shots.at(-1),holdFrames=Math.max(resultHold(tail),Math.ceil(tail.comic.at*(tail.frames-1))+48-tail.frames,0);
 const frames=cursor+holdFrames;
 const cartoon={chapters:chapters(shots,frames),holdFrames,lip};
 return {props:{frames,shots,cartoon,voice:'narration.wav'},beats};
}
module.exports={parse,compile,sounds};
