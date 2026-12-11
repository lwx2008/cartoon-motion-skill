const still={x:0,y:0,scale:1,angle:0,opacity:1};

function position(frames,at){
  const index=frames.findIndex(frame=>frame.at>=at);
  if(index===0)return frames[0];
  if(index<0)return frames.at(-1)??still;
  const a=frames[index-1],b=frames[index],t=(at-a.at)/(b.at-a.at);
  return Object.fromEntries(Object.keys(still).map(key=>[key,a[key]+(b[key]-a[key])*t]));
}

function transform(layer,pose,[x,y],inverse=false){
  const radians=pose.angle*Math.PI/180,cos=Math.cos(radians),sin=Math.sin(radians);
  const ox=layer.x+pose.x,oy=layer.y+pose.y;
  return inverse
    ?[((x-ox)*cos+(y-oy)*sin)/pose.scale,(-(x-ox)*sin+(y-oy)*cos)/pose.scale]
    :[ox+pose.scale*(x*cos-y*sin),oy+pose.scale*(x*sin+y*cos)];
}

function onHandle(hand,handle){
  if(handle.kind==='rect')return handle.w>0&&handle.h>0&&handle.fill!=='none'&&
    hand.x>=handle.x&&hand.x<=handle.x+handle.w&&hand.y>=handle.y&&hand.y<=handle.y+handle.h;
  if(handle.kind!=='line'||handle.stroke==='none'||handle.size<=0)return false;
  const lengthSquared=handle.w**2+handle.h**2;
  if(!lengthSquared)return false;
  const x=hand.x-handle.x,y=hand.y-handle.y;
  const t=Math.max(0,Math.min(1,(x*handle.w+y*handle.h)/lengthSquared));
  return Math.hypot(x-t*handle.w,y-t*handle.h)<=handle.size/2;
}

function cleanRig(value,layers){
  const invalid=message=>{throw Error(message||'双手握器械的关节绑定参数不完整。');};
  const {torso,tool,core,width,skin,outline,arms}=value??{};
  const shirt=layers[torso],equipment=layers[tool];
  if(!Number.isInteger(torso)||!Number.isInteger(tool)||!shirt||!equipment||torso>=tool||
    !Array.isArray(core)||core.length!==4||!core.every(n=>Number.isFinite(n)&&Math.abs(n)<=1100)||
    core[2]<=core[0]||core[3]<=core[1]||!Number.isFinite(width)||width<4||width>64||
    ![skin,outline].every(c=>typeof c==='string'&&/^#[0-9a-f]{6}$/i.test(c))||
    !Array.isArray(arms)||arms.length!==2)invalid();
  const bound=arms.map(arm=>{
    const {shoulder,upper,lower,bend,hand,handle}=arm??{};
    if(!Array.isArray(shoulder)||shoulder.length!==2||!shoulder.every(n=>Number.isFinite(n)&&Math.abs(n)<=1100)||
      ![upper,lower].every(n=>Number.isFinite(n)&&n>=8&&n<=420)||![1,-1].includes(bend)||
      !Number.isInteger(hand)||!Number.isInteger(handle))invalid();
    const palm=equipment.shapes[hand],bar=equipment.shapes[handle];
    if(!palm||palm.kind!=='ellipse'||palm.fill==='none'||palm.w<4||palm.h<4||!bar||handle>=hand||!onHandle(palm,bar))
      invalid('双手的握点必须落在器械握把上，手掌绘制在握把前方。');
    return {shoulder,upper,lower,bend,hand,handle};
  });
  if(bound[0].hand===bound[1].hand||
    Math.hypot(equipment.shapes[bound[0].hand].x-equipment.shapes[bound[1].hand].x,
      equipment.shapes[bound[0].hand].y-equipment.shapes[bound[1].hand].y)<4)invalid('左右手需要独立的握点。');
  return {torso,tool,core,width,skin,outline,arms:bound};
}

function elbowFor([sx,sy],[hx,hy],upper,lower,bend){
  const dx=hx-sx,dy=hy-sy,d=Math.hypot(dx,dy);
  if(d<=Math.abs(upper-lower)+.01||d>upper+lower+.00001)return null;
  const along=(upper**2-lower**2+d**2)/(2*d);
  const away=Math.sqrt(Math.max(0,upper**2-along**2))*bend;
  return [sx+(along*dx-away*dy)/d,sy+(along*dy+away*dx)/d];
}

function poseRig(scene,at){
  const {torso,tool,arms,width}=scene.gripRig;
  const shirt=scene.layers[torso],equipment=scene.layers[tool];
  const bodyPose=position(shirt.motion,at),toolPose=position(equipment.motion,at);
  const opacity=Math.min(bodyPose.opacity,toolPose.opacity);
  const limbs=opacity>.01?arms.map(arm=>{
    const palm=equipment.shapes[arm.hand];
    const wrist=transform(equipment,toolPose,[palm.x,palm.y]);
    const shoulder=transform(shirt,bodyPose,arm.shoulder);
    const elbow=elbowFor(shoulder,wrist,arm.upper*bodyPose.scale,arm.lower*bodyPose.scale,arm.bend);
    return {shoulder,elbow,wrist};
  }):[];
  return {limbs,opacity,bodyOpacity:bodyPose.opacity,toolOpacity:toolPose.opacity,
    width:width*bodyPose.scale,toBody:point=>transform(shirt,bodyPose,point,true)};
}

// Clip a limb segment against the torso core enlarged by the arm radius, in body coordinates.
function hitsCore(a,b,core,radius){
  let enter=0,exit=1;
  for(let axis=0;axis<2;axis++){
    const low=core[axis]-radius,high=core[axis+2]+radius;
    const delta=b[axis]-a[axis];
    if(Math.abs(delta)<1e-6){
      if(a[axis]<low||a[axis]>high)return false;
      continue;
    }
    const first=(low-a[axis])/delta,last=(high-a[axis])/delta;
    enter=Math.max(enter,Math.min(first,last));
    exit=Math.min(exit,Math.max(first,last));
    if(enter>exit)return false;
  }
  return true;
}

function inspectRig(scene,frames,fps){
  if(!scene?.gripRig)return null;
  const {core,width}=cleanRig(scene.gripRig,scene.layers);
  let count=0,up=0,down=0,previous=null;
  for(let frame=0;frame<frames;frame++){
    const pose=poseRig(scene,frame/Math.max(1,frames-1));
    const fail=reason=>{throw Error('双手握器械检查 · '+(frame/fps).toFixed(2)+' 秒 · '+reason);};
    if(!pose.limbs.length){
      if(Math.max(pose.bodyOpacity,pose.toolOpacity)>.01)fail('人物和器械的出入场不一致。');
      previous=null;
      continue;
    }
    if(Math.abs(pose.bodyOpacity-pose.toolOpacity)>.05)fail('手臂和握点的可见度不一致。');
    count++;
    pose.limbs.forEach(({shoulder,elbow,wrist},i)=>{
      const side=i===0?'左臂':'右臂';
      if(!elbow)fail(side+'长度够不到握点，检查肩位、杆高和臂长。');
      const joint=pose.toBody(elbow),hand=pose.toBody(wrist),anchor=pose.toBody(shoulder);
      const outsideSleeve=anchor.map((coordinate,axis)=>coordinate+.3*(joint[axis]-coordinate));
      if(hitsCore(joint,hand,core,width/2)||hitsCore(outsideSleeve,joint,core,width/2))
        fail(side+'肘部或手臂进入躯干。');
    });
    const height=pose.limbs.reduce((sum,arm)=>sum+arm.wrist[1],0)/2;
    if(previous!==null){
      if(height<previous-.1)up++;
      if(height>previous+.1)down++;
    }
    previous=height;
  }
  if(!count)throw Error('双手握器械检查 · 没有可检查的绑定画面。');
  return {frames:count,up,down};
}

module.exports={position,poseRig,cleanRig,inspectRig};
