const {test}=require('node:test');
const assert=require('node:assert/strict');
const {parse,compile}=require('./plan.cjs');
function story(){return {shots:[{chapter:'标记',at:.5,sound:'tap',layers:[{name:'圆印',shapes:[['ellipse',0,0,100,100,'#333']],motion:[[0,30],[.5,0]]}]}]}}
test('音效同帧，尾帧有留时，字幕源于配音原稿',()=>{
 const x=compile(parse('这一格',story()),[Buffer.alloc(60*3200)]);
 assert.equal(x.beats[0].frame,36);assert.equal(x.props.cartoon.holdFrames,12);
 assert.equal(x.props.shots[0].comic.captions[0].text,'这一格');
});
test('不对齐的动效声音、未入稿高亮与自画人物应拒绝',()=>{
 for(const edit of [s=>s.at=.6,s=>s.word='别的词',s=>s.layers[0].name='学员手掌',s=>s.layers[0].motion[1][0]=0]){
   const v=story();edit(v.shots[0]);assert.throws(()=>parse('这一格',v))
 }
});
test('两个相邻镜头不能重复推拉，分章按时间',()=>{
 const s={...story().shots[0],layout:'wide',camera:'detail'};
 const out=compile(parse('第一段\n第二段',{shots:[s,{...s,chapter:'第二'}]}),[Buffer.alloc(180*3200),Buffer.alloc(130*3200)]);
 assert.deepEqual(out.props.shots.map(s=>s.comic.camera),['detail','still']);
 assert.equal(out.props.cartoon.chapters[1].start,185);
});

const {propFrame,textBox}=require('../assets/cartoon-layout.cjs');
const {readouts}=require('./readouts.cjs');
const {checkVoice}=require('./doctor.cjs');
const fs=require('node:fs');
const path=require('node:path');
test('角色不随图层数量、道具宽度或金额变化，物件仍居中',()=>{
  const widths=[180,490,840,350];
  const layouts=widths.map(w=>{
    const v=story(),l=v.shots[0].layers[0];
    l.shapes=[['rect',-w/2,-80,w,160,'#fff']];
    if(w>350)l.shapes.push(['text',-90,-60,180,52,'¥180',52],['text',-90,0,180,52,'月卡',45]);
    return propFrame(parse('看变化',v)[0].scene,true,70);
  });
  for(const [i,layout] of layouts.entries()){
    assert.deepEqual(layout.cast,layouts[0].cast);
    assert.equal(layout.box.left+layout.box.width/2,663);
    assert.ok(layout.cast.scale>=.62);
    assert.ok(layout.scale*widths[i]<=layout.box.width);
  }
});
test('小金额可使用框内空白，窄框不能溢出',()=>{
  const calc=w=>textBox({x:0,y:0,w,h:90,detail:'180元',size:32},[],()=>({width:3,height:1,middleX:1.5,middleY:.5}));
  assert.equal(calc(220).size,48);
  assert.ok(calc(80).size*3<=80);
  const v=story();v.shots[0].layers[0].shapes.push(['text',-24,-12,48,24,'180元',32]);
  assert.deepEqual(readouts(parse('价格',v))[0].small,['180元']);
});
test('口播一次不比两指，虚设的静止帧不能配落点音',()=>{
  const v=story();v.shots[0].gesture='two';
  assert.throws(()=>parse('再去一次',v),/两指/);
  assert.doesNotThrow(()=>parse('还剩两组',v));
  v.shots[0].layers[0].motion[0][1]=0;
  assert.throws(()=>parse('两次',v),/音效/);
});
test('手势跟着动词走，口播没有动作时留白，数字和双图不触发两指',()=>{
 const v=story(),shot=v.shots[0];
 shot.speaker='coach';
 for(const [text,gesture] of [
   ['先看这条线。','point'],['把托盘抬起来。','raise'],['先把它放平。','steady'],
   ['先不抬。','stop'],['换到另一边。','sweep'],['答对了！','thumb'],
   ['两个图放在一起。','none'],['只剩两分钟。','none'],['这次做对了吗？','none'],
   ['还能不能做稳？','none'],['不用停下。','none'],['没有抬起。','none']
 ]){
   assert.equal(parse(text,v)[0].comic.gesture,gesture,text);
   shot.gesture='auto';
 }
 shot.speaker='off';
 assert.equal(parse('先看这里。',v)[0].comic.gesture,'none');
 shot.speaker='student';
 for(const gesture of ['point','raise','steady','stop','sweep','thumb','none','nod','wave','offer','two']){
   shot.gesture=gesture;
   assert.equal(parse('答对了！',v)[0].comic.gesture,gesture);
 }
 shot.gesture='unknown';
 assert.throws(()=>parse('普通对白。',v),/可选/);
});
test('长句只做一次动作，短镜头和切点不闪手，极端落点都能收手',()=>{
 const {teachingMotion}=require('../assets/cartoon-gestures.cjs');
 for(const frames of [5,16,30,90,210]){
   for(const hit of [0,frames/2,frames-1]){
     const values=Array.from({length:frames},(_,i)=>teachingMotion(i,hit,frames).amount);
     assert.equal(values[0],0);assert.equal(values.at(-1),0);
     assert.ok(values.every(x=>x>=0&&x<=1));
     assert.equal(values.filter((x,i)=>x>0&&values[i-1]===0).length,frames<16?0:1);
     assert.equal(Math.max(...values),frames<16?0:1);
   }
 }
});
test('配音按非空行核对，缺一条可定位',t=>{
  const tmp=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'cartoon-voice-'));
  t.after(()=>fs.rmSync(tmp,{recursive:true,force:true}));
  fs.mkdirSync(path.join(tmp,'voice'));
  fs.writeFileSync(path.join(tmp,'script.txt'),'甲\n\n乙');
  fs.writeFileSync(path.join(tmp,'voice','001.wav'),'');
  assert.throws(()=>checkVoice(tmp),/002\.wav/);
});
test('月卡例子保留原值、增量和结论，单价与合计对应',()=>{
  const base=path.join(__dirname,'..','examples','month-card');
  const load=file=>fs.readFileSync(path.join(base,file),'utf8');
  const shots=parse(load('script.txt'),JSON.parse(load('story.json')));
  assert.equal(shots.length,7);
  const rows=readouts(shots);
  assert.ok(rows[4].labels.includes('180元')&&rows[4].labels.includes('省0元'));
  assert.ok(rows[6].labels.includes('195元')&&rows[6].labels.includes('省15元'));
  assert.equal(shots[6].scene.layers.filter(l=>l.shapes.some(s=>s.kind==='text'&&s.detail==='15')).length,13);
});

test('30 个训练手记示例均可解析、编译，且编号唯一',()=>{
 const ids=Array.from({length:30},(_,i)=>'J'+String(i+1).padStart(2,'0'));
 for(const id of ids){
  const j=JSON.parse(fs.readFileSync(path.join(__dirname,'../examples/fitness-j',id+'.json'),'utf8'));
  assert.equal(j.id,id);
  const out=compile(parse(j.script,j.story),[Buffer.alloc(j.referenceFrames*3200)]);
  assert.equal(out.props.shots.length,1);
  assert.ok(out.props.frames>=j.referenceFrames);
 }
});
