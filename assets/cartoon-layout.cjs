'use strict';
const {position}=require('./reference-grip-rig.cjs');

// Cartoon props use a text *box*, unlike the baseline origin of a plain SVG text element.
function textBox(s,shapes,measure) {
  const cx=s.x+s.w/2, cy=s.y+s.h/2;
  const row=shapes.find(r=>r.kind==='rect' && Math.abs(r.w-r.h)<2 && r.h>=s.h*.75 &&
    r.h<=s.h*1.25 && r.x+r.w<s.x && Math.abs(r.y+r.h/2-cy)<=3);
  const centerY=row ? row.y+row.h/2 : (Math.abs(cy)<=2 && shapes.some(s=>s.kind==='path')) ? 0 : cy;
  const m=measure(s.detail);
  // A short numeric label may use more space, but never escape its own box.
  const requested=/[0-9０-９]/.test(s.detail)?Math.max(s.size,48):s.size;
  const size=Math.min(requested||s.h*.78,s.w*.94/m.width,s.h*.88/m.height);
  const centerX=row?Math.min(cx,row.x+row.w+row.w*.55+m.width*size/2):cx;
  return {x:centerX-m.middleX*size,y:centerY+m.middleY*size,size};
}

// For concentric seals containing one glyph, enlarge the backing (and its rings)
// instead of shrinking the label to the size of a decorative dot.
function sealScale(s,shapes) {
  if(s.kind!=='ellipse'||s.w<24||Math.abs(s.w-s.h)>1)return 1;
  const label=shapes.find(t=>t.kind==='text' && [...t.detail].length===1 &&
    Math.abs(t.x+t.w/2-s.x)<4 && Math.abs(t.y+t.h/2-s.y)<7);
  if(!label)return 1;
  const rings=shapes.filter(r=>r.kind==='ellipse' && Math.abs(r.x-s.x)<4 && Math.abs(r.y-s.y)<7 && r.w>=24);
  const outer=Math.max(...rings.map(r=>r.w));
  return rings.length<2?1:Math.min(1.86,Math.max(1,1.7*label.h/outer));
}

// Bound simple paths by their control hull. Delegate smooth, relative and arc commands to SVG.
function pathBounds(d) {
  const parts=d.match(/[a-z]|[-+]?(?:\d*\.?\d+)(?:e[-+]?\d+)?/ig)||[];
  let x=0,y=0,cmd,i=0;const xs=[],ys=[];
  while(i<parts.length){
    if(/^[a-z]$/i.test(parts[i]))cmd=parts[i++];
    if(cmd==='Z'||cmd==='z'){cmd='';continue;}
    if(!cmd||!'MLHVCQ'.includes(cmd))return null;
    if(cmd!=='V')x=Number(parts[i++]);
    if(cmd!=='H')y=Number(parts[i++]);
    if(!Number.isFinite(x+y))return null;
    xs.push(x);ys.push(y);
  }
  return xs.length?[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)]:null;
}
function bounds(s,shapes,measurePath){
  if(s.kind==='path'){
    const p=pathBounds(s.detail)??measurePath?.(s.detail);
    return p&&p.map((v,i)=>v+(i%2?s.y:s.x));
  }
  if(s.kind==='ellipse'){
    const k=sealScale(s,shapes)/2;
    return [s.x-s.w*k,s.y-s.h*k,s.x+s.w*k,s.y+s.h*k];
  }
  return [s.x,s.y,s.x+s.w,s.y+s.h];
}

// Reserve both actor gutters for the entire dialogue. Labels and prop bounds
// change between shots, but the actors must keep the same size and eye line.
const duoCast=Object.freeze({anchor:167,scale:.64});
function panelLayout(duo){
  if(!duo)return {box:{left:600,top:22,width:690,height:622}};
  return {box:{left:333,top:22,width:660,height:622},cast:duoCast};
}
function openingScale(f,shot,fit){
  // A single reveal on a sustained opening explanation. No pulse on later beats.
  if(!shot.reveal||!fit?.cast||shot.from!==0||shot.frames<65||shot.comic?.camera!=='still'||
     (shot.comic.at??1)*(shot.frames-1)<52)return 1;
  const u=Math.max(0,Math.min(1,(f-29)/20));
  return .46+.54*u*u*(3-2*u);
}

// One static frame per shot. Measure every pose, including the entry and exit.
// Keep the 960x540 center for centered props, and follow a displaced prop's
// resting axis only once. No per-frame zoom or re-centering as text appears.
function propFrame(scene,duo,frames,measurePath){
  if(!scene?.layers?.length||scene.gripRig)return null;
  let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity;
  for(const layer of scene.layers){
    const rects=layer.shapes.map(s=>bounds(s,layer.shapes,measurePath));
    if(rects.some(r=>!r))return null;
    const mirror=marginTool(layer,scene.layers);
    const count=layer.motion.length?frames:1;
    for(let f=0;f<count;f++){
      const raw=position(layer.motion,f/Math.max(1,frames-1));
      const p=mirror?toolPose(raw):raw;
      if(p.opacity<=0)continue;
      const a=p.angle*Math.PI/180,c=p.scale*Math.cos(a),s=p.scale*Math.sin(a);
      for(const [x1,y1,x2,y2] of rects){
        const dx=layer.x+p.x,dy=layer.y+p.y;
        const mx=dx+(x1+x2)*c/2-(y1+y2)*s/2,my=dy+(x1+x2)*s/2+(y1+y2)*c/2;
        const hw=(Math.abs((x2-x1)*c)+Math.abs((y2-y1)*s))/2;
        const hh=(Math.abs((x2-x1)*s)+Math.abs((y2-y1)*c))/2;
        left=Math.min(left,mx-hw);right=Math.max(right,mx+hw);
        top=Math.min(top,my-hh);bottom=Math.max(bottom,my+hh);
      }
    }
  }
  if(!Number.isFinite(left+right+top+bottom))return null;
  const anchor=(min,max,mid,base)=>Math.abs((min+max)/2-mid)<40?mid:
    Math.abs((min+max)/2-base)<28?base:(min+max)/2;
  const x=anchor(left,right,480,scene.layers[0].x),y=anchor(top,bottom,270,scene.layers[0].y);
  // Snap to a shared scale ceiling so adjoining shots with different labels stay still.
  const w=2*(Math.max(x-left,right-x)+10),h=2*(Math.max(y-top,bottom-y)+10);
  const layout=panelLayout(duo),{box}=layout;
  // Fit the entire motion once. Small props can now use more of the centre panel.
  const k=Math.min(1.65,box.width/w,box.height/h);
  const vw=box.width/k,vh=box.height/k;
  return {...layout,scale:k,viewBox:[x-vw/2,y-vh/2,vw,vh].join(' ')};
}
// When the tool pivots at the left checkbox, keep its barrel and sweep in the blank margin.
// The drawing, hit point, easing, time and sound are all inherited from the original layer.
function marginTool(layer,layers){
  if(!/触控笔|点选笔|勾选笔/.test(layer.name)||!layer.motion?.length||
     !layer.motion.some(m=>m.x===0&&m.y===0)||!layer.motion.some(m=>m.x>30))return false;
  return layers.some(row=>row.x===layer.x&&row.y===layer.y &&
    row.shapes.some(s=>s.kind==='text'&&s.x>0) &&
    row.shapes.some(r=>r.kind==='rect'&&Math.abs(r.x+r.w/2)<3&&Math.abs(r.y+r.h/2)<3));
}
function toolPose(p){
  return {...p,x:-.32*p.x,angle:p.angle+180,scale:p.scale*.72};
}
module.exports={panelLayout,textBox,sealScale,propFrame,openingScale,marginTool,toolPose};
