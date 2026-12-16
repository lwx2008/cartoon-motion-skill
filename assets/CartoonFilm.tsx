import React from 'react';
import {AbsoluteFill,Audio,Sequence,staticFile,useCurrentFrame} from 'remotion';
import {Friend,Palette} from './CartoonActors';
import type {SceneProps} from './ReferenceScene';
type Shot={from:number;frames:number;speechEnd:number;text:string;comic:Comic;scene:SceneProps['scene'];effect?:{frame:number;sound:string}};
import {propFrame,panelLayout,openingScale} from './cartoon-layout.cjs';
import {ReferenceScene,measurePath} from './ReferenceScene';
import {Cast,type Direction} from './CartoonCast';
type HeaderProps={C:Cartoon['chapters'];frames:number};
const clamp=(x:number)=>Math.min(1,Math.max(0,x)),step=(f:number,a:number,b:number)=>clamp((f-a)/(b-a));
const ease=(f:number,a:number,b:number)=>{let x=step(f,a,b);return x*x*(3-2*x)};
const transform=(x:number,y:number,s=1,a=0)=>`translate(${x} ${y}) scale(${s}) rotate(${a})`;
const ink='#201f29',grn='#0b765e',red='#ee4948',cream='#fffef5';
const font='"Noto Sans SC","Microsoft YaHei","DengXian","Noto Sans CJK SC","PingFang SC",sans-serif';
function T({x,y,sz=42,c=ink,w=800,stroke=.45,anchor='start',children,...props}:any){return <text x={x} y={y} fontSize={sz} fill={c} textAnchor={anchor} fontWeight={w} stroke={c} strokeWidth={stroke} strokeLinejoin="round" {...props}>{children}</text>}
// 过短的章节也要给标题留出空间，头像和分段始终共享同一条时间轴。
function rail(C:HeaderProps['C'],frames:number,i:number){
 const min=C.some((c,j)=>1434*((C[j+1]?.start??frames)-c.start)/frames<164)?164:0;
 return 70+i*min+(1434-min*C.length)*(C[i]?.start??frames)/frames;
}
function Defs({C,frames}:HeaderProps){return <defs>
 <radialGradient id="paper"><stop stopColor="#fffef8"/><stop offset=".8" stopColor="#f5f2ea"/><stop offset="1" stopColor="#eae6dc"/></radialGradient>
 <linearGradient id="progress"><stop stopColor="#fda5a0"/><stop offset="1" stopColor="#fa4946"/></linearGradient>
 <pattern id="dots" width="42" height="42" patternUnits="userSpaceOnUse"><circle cx="10" cy="12" r="2.05" fill="#908776" opacity=".31"/></pattern>
 <pattern id="miniDots" width="15" height="15" patternUnits="userSpaceOnUse"><circle cx="6" cy="8" r="1.7" fill="#96724b" opacity=".37"/></pattern>
 <linearGradient id="sunlit" x2=".5" y2="1"><stop stopColor="#f4d4a4"/><stop offset=".77" stopColor="#ffefd7"/><stop offset="1" stopColor="#f8dcb0"/></linearGradient>
 <filter id="blur" x="-50%" y="-90%" width="200%" height="280%"><feGaussianBlur stdDeviation="9"/></filter>
 <filter id="sh" x="-32%" y="-35%" width="170%" height="180%"><feDropShadow dx="1" dy="13" stdDeviation="15" floodColor="#403523" floodOpacity=".21"/></filter>
 <filter id="sm" x="-45%" y="-50%" width="190%" height="200%"><feDropShadow dx="1" dy="5" stdDeviation="6" floodColor="#483629" floodOpacity=".18"/></filter>
 <clipPath id="track">{C.map((_,i)=><rect key={i} x={rail(C,frames,i)} y="73" width={rail(C,frames,i+1)-rail(C,frames,i)-8} height="14" rx="5"/>)}</clipPath>
 </defs>}
function Header({f,C,frames}:HeaderProps & {f:number}){
 const idx=C.filter(c=>f>=c.start).length-1;
 const left=rail(C,frames,idx),right=rail(C,frames,idx+1)-(idx===C.length-1?8:0);
 const pos=left+(right-left)*step(f,C[idx].start,C[idx+1]?.start??Math.max(1,frames-1));
 return <g>
 <g clipPath="url(#track)"><rect x="65" y="70" width="1450" height="22" fill="#f6cbc4"/><rect x="65" y="70" width={pos-65} height="22" fill="url(#progress)"/></g>
 <rect x="64" y="74" width={Math.max(0,pos-65)} height="15" rx="9" fill="#fe5449" opacity=".39" filter="url(#blur)"/>
 {C.map((chapter,i)=><T key={i} x={(rail(C,frames,i)+rail(C,frames,i+1)-8)/2} anchor="middle" y="46" c={i===idx?'#282322':'#675e53'} sz={29} w="800" stroke=".65">{chapter.title}</T>)}
 <Friend f={f} x={pos} y={84+Math.sin(f*.21)*1.5} s={.125} angle={4*Math.sin(f*.13)} mini smile={f>frames*.9}/>
 <path d="M1500 39H1529Q1577 39 1577 86V129M45 954V997Q45 1041 91 1041H129" fill="none" stroke="#ef4f4c" strokeLinecap="round" strokeWidth="17"/>
 <g transform="translate(1493 160) rotate(3)">{Array.from('训练手记').map((ch,i)=><T key={i} x={0} y={i*65} anchor="middle" sz={61} c="#c53532" stroke="2.5" transform={`rotate(${[-6,3,-4,4][i]} 0 ${i*65})`}>{ch}</T>)}</g>
 <g transform={transform(184,155,idx?1+.06*Math.sin(Math.PI*step(f,C[idx].start,C[idx].start+10)):1)}>
 <rect x="-148" y="-34" width="296" height="69" rx="15" fill="#fffefb" stroke="#efcebf" strokeWidth="1.5" filter="url(#sm)"/>
 <rect x="-137" y="-25" width="118" height="51" rx="10" fill={red}/>
 <T x="-78" y="12" c="white" anchor="middle" sz={30}>{['第一章','第二章','第三章','第四章','第五章','第六章'][idx]}</T>
 <T x="65" y="13" anchor="middle" sz={Math.min(35,145/C[idx].title.length)}>{C[idx].title}</T></g>
 </g>}
type Layout='duo'|'wide'|'compare'|'coach'|'student';
export type Comic=Direction&{layout:Layout;chapter:string;word:string;focus?:number;at?:number;captions:{start:number;text:string}[]};
export type Cartoon={holdFrames?:number;lip:number[];chapters:{start:number;title:string}[]};
type FilmProps={frames:number;shots:Shot[];voice:string;cartoon:Cartoon};
const mid='middle';
function Subtitle({shot,f,hold}:{shot:Shot;f:number;hold:boolean}){
 const local=f-shot.from,c=shot.comic!;
 const cue=c.captions.filter(x=>x.start<=local).at(-1);
 if(!cue||(!hold&&local>=shot.speechEnd+4))return null;
 const i=c.word?cue.text.indexOf(c.word):-1;
 const parts=i<0?[cue.text]:[cue.text.slice(0,i),c.word,cue.text.slice(i+c.word.length)];
 const width=[...cue.text].reduce((n,x)=>n+(x.charCodeAt(0)<128?32:48),0)+78;
 return <g transform={transform(810,993-5*ease(local,cue.start,cue.start+4))}>
  <rect x={-width/2} y="-46" width={width} height="90" rx="19" fill="#25252bed" filter="url(#sm)"/>
  <text y="15" textAnchor={mid} fontSize="46" fontWeight="800" strokeWidth=".62" strokeLinejoin="round">
   {parts.map((v,j)=><tspan key={j} fill={j===1?'#ffdb66':'#fffdf6'} stroke={j===1?'#ffdb66':'#fffdf6'}>{v}</tspan>)}
  </text>
 </g>
}
function Scene({shot,lip}:{shot:Shot;lip:number[]}){
 const f=Math.min(useCurrentFrame(),shot.frames-1),c=shot.comic!,absolute=shot.from+f;
 const acting=c.layout==='duo'||c.layout==='student'||c.layout==='coach';
 const t=f-Math.round((c.at??.5)*(shot.frames-1));
 const fit=React.useMemo(()=>acting?propFrame(shot.scene,c.layout==='duo',shot.frames,measurePath):null,[acting,c.layout,shot.scene,shot.frames]);
 const layout=fit??panelLayout(c.layout==='duo');
 const box=acting?layout.box:{inset:0};
 // Static by default. A deliberate insert on an object can ease in once and hold.
 const detail=c.camera==='detail'?1+.045*ease(f,0,Math.max(24,shot.frames*.78)):openingScale(f,shot,fit);
 return <div style={{position:'absolute',left:80,top:214,width:1326,height:666,overflow:'hidden',background:shot.scene?.background||cream}}>
   {shot.scene&&<div style={{position:'absolute',...box,transform:detail===1?undefined:'scale('+detail+')'}}>
     <ReferenceScene cartoon viewBox={fit?.viewBox} scene={shot.scene} width={960} height={540} frames={shot.frames}/>
   </div>}
   {acting&&<Cast gutter={layout.cast} f={absolute} frames={shot.frames} t={clamp(f/Math.max(1,shot.frames-1))} layout={c.layout} cue={c} lip={lip[absolute]??0} hit={c.at??.5}/>}
   <svg width="1326" height="666" style={{position:'absolute',inset:0}}>
    <rect width="1326" height="666" fill="url(#miniDots)" opacity=".22"/>
    {c.layout==='compare'&&<>
     <path d="M702 -5L624 671" stroke={ink} strokeWidth="9"/>
     <path transform={transform(663,333,1+.12*Math.sin(Math.PI*step(t,-2,8)))} d="M-27-55H22L5-12H34L-22 59-10 15H-43Z" stroke={ink} strokeLinejoin="round" strokeWidth="6" fill="#ffcc43"/>
    </>}
   </svg>
   {shot.effect&&<Sequence from={shot.effect.frame} layout="none"><Audio src={staticFile('skill-'+shot.effect.sound+'.wav')}/></Sequence>}
 </div>;
}
export function CartoonFilm({shots,cartoon,voice,frames}:FilmProps){
 const f=useCurrentFrame(),C=cartoon.chapters;
 const hold=cartoon.holdFrames??0;
 const shot=shots.find(s=>s.from<=f&&s.from+s.frames>f)??shots[shots.length-1];
 const idx=C.filter(x=>x.start<=f).length-1;
 const wipe=f-C[idx].start;
 return <AbsoluteFill style={{background:'#f5f2ea',fontFamily:font,overflow:'hidden'}}>
  {voice&&<Audio src={staticFile(voice)}/>}
  <svg width="1620" height="1080" style={{position:'absolute'}}>
   <Defs C={C} frames={frames}/><Palette/>
   <rect width="1620" height="1080" fill="url(#paper)"/><rect width="1620" height="1080" fill="url(#dots)"/>
   <rect x="67" y="201" width="1352" height="692" rx="12" fill="#fffef7" filter="url(#sh)"/>
  </svg>
  {shots.map((s,i)=><Sequence key={i} from={s.from} durationInFrames={s.frames+(i===shots.length-1?hold:0)} layout="none"><Scene shot={s} lip={cartoon.lip}/></Sequence>)}
  <svg width="1620" height="1080" style={{position:'absolute'}}>
   <rect x="80" y="214" width="1326" height="666" fill="none" stroke={ink} strokeWidth="7" rx="3"/>
   {idx>0&&wipe<8&&<g transform={transform(1480*ease(wipe,0,8),210)}>
    <path d="M120 0H155L27 676H-8Z" fill="#ffca4c" stroke={ink} strokeWidth="6"/>
   </g>}
   <Header f={f} C={C} frames={frames}/><Subtitle f={f} shot={shot} hold={hold>0&&shot===shots[shots.length-1]}/>
  </svg>
 </AbsoluteFill>;
}
