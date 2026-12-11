
import React from 'react';
import {AbsoluteFill,staticFile,useCurrentFrame} from 'remotion';
import {position,poseRig} from './reference-grip-rig.cjs';

import {sealScale,textBox,marginTool,toolPose} from './cartoon-layout.cjs';

const font='Microsoft YaHei UI, Microsoft YaHei, Noto Sans CJK SC, PingFang SC, sans-serif';
let measureContext:CanvasRenderingContext2D|null=null;
function measure(text:string){
  const ctx=measureContext??=document.createElement('canvas').getContext('2d')!;
  ctx.font='750 100px '+font;
  const m=ctx.measureText(text);
  return {width:Math.max(1,m.actualBoundingBoxRight+m.actualBoundingBoxLeft)/100,
    height:Math.max(1,m.actualBoundingBoxAscent+m.actualBoundingBoxDescent)/100,
    middleX:(m.actualBoundingBoxRight-m.actualBoundingBoxLeft)/200,
    middleY:(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/200};
}
// Only nontrivial SVG commands need Chromium's native path metrics.
// Keep the fast control-hull result for existing approved drawings.
const measuredPaths=new Map<string,number[]>();
export function measurePath(d:string){
  const cached=measuredPaths.get(d);
  if(cached)return cached;
  const ns='http://www.w3.org/2000/svg';
  const svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');
  svg.style.cssText='position:absolute;visibility:hidden;width:0;height:0;pointer-events:none';
  path.setAttribute('d',d);
  svg.appendChild(path);
  document.body.appendChild(svg);
  try{
    const b=path.getBBox();
    const rect=[b.x,b.y,b.x+b.width,b.y+b.height];
    if(!rect.every(Number.isFinite))return null;
    if(measuredPaths.size>=512)measuredPaths.clear();
    measuredPaths.set(d,rect);
    return rect;
  }finally{svg.remove()}
}

type Motion={at:number;x:number;y:number;scale:number;angle:number;opacity:number};
type Shape={kind:'rect'|'ellipse'|'line'|'path'|'text';x:number;y:number;w:number;h:number;
  fill:string;stroke:string;size:number;detail:string};
type Layer={name:string;x:number;y:number;motion:Motion[];shapes:Shape[]};
type GripRig={torso:number;tool:number;skin:string;outline:string;core:number[];width:number;
  arms:{shoulder:number[];upper:number;lower:number;bend:number;hand:number;handle:number}[]};
export type SceneProps={scene:{background:string;layers:Layer[];gripRig?:GripRig};image?:string;imageLayer?:number;
  frames:number;width:number;height:number;cartoon?:boolean;viewBox?:string};

function Draw({shape:s,shapes}:{shape:Shape;shapes?:Shape[]}){
  const seal=shapes?sealScale(s,shapes):1;
  const style={fill:s.fill,stroke:s.stroke,strokeWidth:s.size,strokeLinejoin:'round' as const,strokeLinecap:'round' as const};
  switch(s.kind){
    case 'rect':return <rect {...style} x={s.x} y={s.y} width={s.w} height={s.h} rx={Math.min(9,s.h*.16)}/>;
    case 'ellipse':return <ellipse {...style} cx={s.x} cy={s.y} rx={s.w*seal/2} ry={s.h*seal/2}/>;
    case 'line':return <line {...style} x1={s.x} y1={s.y} x2={s.x+s.w} y2={s.y+s.h}/>;
    case 'path':return <path {...style} d={s.detail} transform={'translate('+s.x+' '+s.y+')'}/>;
    case 'text':{
      const estimated=[...s.detail].reduce((width,char)=>width+(/[\x20-\x7e]/.test(char)?.62:1),0);
      const fontSize=s.size>=1?s.size:Math.max(12,Math.min(112,s.h*.78||24));
      const fitted=shapes&&s.w>0&&s.h>0?textBox(s,shapes,measure):null;
      const size=fitted?.size??(s.w>0?Math.min(fontSize,s.w/Math.max(1,estimated)):fontSize);
      return <text x={fitted?.x??s.x} y={fitted?.y??s.y} fontSize={size} fontWeight={750} fill={s.fill} stroke={s.stroke}
        strokeWidth={s.stroke==='none'?0:Math.min(6,size*.115)} strokeLinejoin="round" paintOrder="stroke fill">
        {s.detail}
      </text>;
    }
  }
}
export function ReferenceScene({scene,image,imageLayer,frames,cartoon,viewBox}:SceneProps){
  const f=Math.min(useCurrentFrame(),frames-1);
  const at=f/Math.max(1,frames-1);
  const binding=scene.gripRig;
  const rig=binding?poseRig(scene,at):null;
  return <AbsoluteFill style={{background:scene.background,fontFamily:font}}>
    <svg width="100%" height="100%" viewBox={viewBox??'0 0 960 540'} role="img" aria-label="复刻镜头">
      {scene.layers.map((layer,i)=>{
        const pose=position(layer.motion,at);
        const p=cartoon&&marginTool(layer,scene.layers)?toolPose(pose):pose;
        return <React.Fragment key={i}>
          {binding&&rig&&i===binding.torso&&<g opacity={rig.opacity} fill="none" strokeLinecap="round" strokeLinejoin="round">
            {[binding.outline,binding.skin].map((color,index)=>rig.limbs.map(({shoulder,elbow,wrist},side)=>
              elbow&&<polyline key={index+'-'+side} points={[shoulder,elbow,wrist].map(point=>point.join(',')).join(' ')}
                stroke={color} strokeWidth={rig.width*(index===0?1:.76)}/>))}
          </g>}
          <g opacity={p.opacity} transform={'translate('+(layer.x+p.x)+' '+(layer.y+p.y)+') rotate('+p.angle+') scale('+p.scale+')'}>
            {image&&imageLayer===i&&i!==binding?.torso&&i!==binding?.tool
              ? <image href={staticFile(image)} x={-150} y={-160} width={300} height={320}/>
              : layer.shapes.map((shape,j)=><Draw key={j} shape={shape} shapes={cartoon?layer.shapes:undefined}/>)}
          </g>
        </React.Fragment>;
      })}
    </svg>
  </AbsoluteFill>;
}
