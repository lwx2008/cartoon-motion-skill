'use strict';
const {propFrame,textBox}=require('../assets/cartoon-layout.cjs');

// An estimate for reviewing small screens. Chromium uses actual font metrics
// for the render. A decorative stamp may be small; a key amount may not.
function readouts(shots){
  return shots.map(({scene,comic},index)=>{
    const acting=['duo','coach','student'].includes(comic.layout);
    const fit=acting?propFrame(scene,comic.layout==='duo',90):null;
    const ratio=acting?fit?.scale:Math.min(1326/960,666/540);
    const labels=new Set(),small=new Set();
    for(const layer of scene.layers){
      const peak=layer.motion.length?Math.max(0,...layer.motion.filter(p=>p.opacity>=.5).map(p=>p.scale)):1;
      if(!peak)continue;
      for(const shape of layer.shapes){
        if(shape.kind!=='text'||!/[0-9０-９]/u.test(shape.detail))continue;
        labels.add(shape.detail);
        const box=textBox(shape,layer.shapes,t=>({
          width:[...t].reduce((n,c)=>n+(/[\x20-\x7e]/.test(c)?.62:1),0),
          height:1,middleX:0,middleY:0
        }));
        if(ratio==null||box.size*peak*ratio*390/1620<10)small.add(shape.detail);
      }
    }
    return {shot:index+1,labels:[...labels],small:[...small]};
  });
}
function report(shots){
  const rows=readouts(shots).filter(row=>row.labels.length);
  if(!rows.length)return;
  console.log('按镜核对数字（同值合并，按图层列出）。请确认原值、增量、结果和单位。');
  for(const row of rows){
    console.log('第 '+row.shot+' 镜', row.labels.join(' / '),
      row.small.length?'· 缩图需复读 '+row.small.join('、'):'');
  }
  if(rows.some(r=>r.small.length))console.log('关键读数偏小时，先把文字框留到 52–76 单位高，缩短无意义的进场位移，再检查 390px 缩图。装饰数字可保留。');
  console.log('这是字号估算。复杂路径、过渡和遮挡需在实际画面确认。');
}
module.exports={readouts,report};
