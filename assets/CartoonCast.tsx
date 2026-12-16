import React from 'react';
import {Friend,Weight,Spark} from './CartoonActors';
import {teaching,teachingMotion} from './cartoon-gestures.cjs';

// Shared artwork from the gym character set. Origin at the centre of each face.
const H=674,W=1332,navy='#192640',ink='#201f29',coral='#ed594a',white='#fffcf2';
const m=(x:number,y:number,s=1,r=0)=>`translate(${x} ${y}) scale(${s}) rotate(${r})`;
const seq=(n:number)=>Array.from({length:n},(_,i)=>i);
function L({x,y,z,c,children}:any){return <text x={x} y={y} fontWeight="900" textAnchor="middle" fill={c} fontSize={z}>{children}</text>}
function R({x=0,y=0,w,h,r=15,c=white,b=ink,d=5,...q}:any){return <rect x={x} y={y} width={w} height={h} rx={r} fill={c} stroke={b} strokeWidth={d} {...q}/>}
const bob=(f:number)=>Math.sin(f*.118)*2.6+Math.sin(.048*f)*2.4
function Drop({x=166,y=-3,t=0}:any){return t>0?<g transform={m(x,y+16*t,t,15)}><path d="M0-37Q-32 6-21 25C-12 43 22 38 22 15Q23 0 0-37" fill="#64d7fa" stroke="#24547c" strokeWidth="5"/><path d="M-11 3Q-19 18-9 23" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round"/></g>:null}
function Shoe({x,y,q,angle=0}:any){return <g transform={`translate(${x} ${y}) scale(${q} 1)`} stroke={navy} strokeWidth="5" strokeLinejoin="round">
<path d={`M${-29+.94*angle} ${-6-angle}L-29 -88H26L${25+angle} ${-12-angle}`} fill="#fffce8"/><path d={`M${-26+angle*.37} ${-45-angle*.55}h48`} stroke={coral} strokeWidth="9"/>
<g transform={`rotate(${angle} 74 37)`}><path d="M-35-17Q-31-30-17-22L2-18Q14-39 28-29C39-17 47-13 64-7Q90-4 84 25Q77 33 53 33H-38Z" fill="#f57042"/>
<path d="M55-8Q84-8 84 20H44Q42 0 55-8Z" fill="#ffedaf"/><path d="M-41 15Q5 23 85 15L84 33Q76 44-37 37Z" fill="#fff8ea"/>
<path d="M18-18L36-26M27-6L48-13M-29 -5L-10 2L-3 -3" stroke="white" strokeWidth="7" strokeLinecap="round" fill="none"/></g></g>}
function Mitt({x,y,q=1,t=0,s=1}:any){return <g transform={`translate(${x} ${y}) scale(${s*q} ${s}) rotate(${t})`}>
<path d="M-31-4Q-25-29 3-29Q32-28 35-7Q40 9 27 14Q23 23 12 23Q3 31-8 26Q-25 28-31 13Z" stroke="#7b473d" strokeWidth="4.6" fill="#ffe3be"/>
<path d="M11 10L12 21M-6 12L-6 23M26 6L26 13" stroke="#bf7963" strokeWidth="3" fill="none" strokeLinecap="round"/></g>}

type Teaching='point'|'raise'|'steady'|'stop'|'sweep'|'thumb';
type Cue='none'|'wave'|'two'|'offer'|'nod'|'lift'|'clock'|'swap'|Teaching;
type Face='neutral'|'ask'|'joy'|'effort'|'worry'|'relief'|'surprise';
export type Direction={speaker?:'student'|'coach'|'off';gesture?:Cue;emotion?:Face;staged?:'extension'|'dialogue';camera?:'still'|'detail'};
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
function ramp(t:number,a:number,b:number){const v=clamp((t-a)/(b-a));return v*v*(3-2*v)}
const pulse=(t:number,a:number,b:number,c:number,d:number)=>ramp(t,a,b)*(1-ramp(t,c,d));

// The wrist is (0,0). Keep the silhouette legible without arrows or captions.
const poses:Record<Teaching,{outline:string;folds:string;light:string}>={
 point:{
  outline:'M-28 18Q-43 2-32-23L-19-48Q-11-61 1-53L31-91C44-106 62-92 53-77L25-36Q42-34 39-18Q53-12 45 3Q50 16 34 25Q9 42-12 30Z',
  folds:'M-29-27Q-18-47-6-40L10-30Q23-20 11-10Q6-6-10-15M25-36L18-28M39-18L29-7M45 3L37 10M-8-14Q4-7-2 7',
  light:'M41-84L19-55M-26-11L-22-20'},
 raise:{
  outline:'M-26 20Q-36-6-16-22L11-49Q21-60 31-51Q39-44 29-32L18-21Q43-19 62-38C77-52 88-44 85-33Q99-30 92-15L87-7Q95 8 70 22Q35 44-3 33Z',
  folds:'M85-33Q70-13 47-8M87-7Q71 8 53 11M-6-14Q9-25 25-20M14-7Q22-3 23 10',
  light:'M-9-22L17-46M45-21L58-28'},
 steady:{
  outline:'M-27 15Q-38-14-13-29L11-40Q25-46 47-42L84-36Q100-32 95-19Q108-9 96 1Q94 13 78 14L35 10L47 23C59 37 40 49 27 38L7 28Q-18 32-27 15Z',
  folds:'M95-19L53-24M96 1L51-5M35 10L17 8Q8 7 3 13M14-34L13-26',
  light:'M24-34L41-34L76-28'},
 stop:{
  outline:'M-25 24Q-35 16-42 1L-62-33C-69-48-53-59-43-46L-33-34L-34-77C-35-95-16-98-14-78L-11-54L-9-94C-8-112 12-110 12-92L12-55L17-83C21-100 39-94 37-77L33-48L39-65C46-81 62-74 58-57L48-2Q43 27 19 33L-8 33Z',
  folds:'M-32-32Q-10-24-9-5M-9-31Q9-37 29-30M3-18Q19-22 29-19M-23 11Q-14 18-5 19',
  light:'M-25-76L-24-50M2-93L2-59M-51-38L-40-20'},
 sweep:{
  outline:'M-25 23Q-37-5-18-26L9-62Q21-78 33-69Q40-63 32-50L28-43L75-59Q92-64 92-48Q106-41 95-27Q101-13 84-7Q86 6 69 12L23 31Q-9 44-25 23Z',
  folds:'M92-48L44-30M95-27L49-11M84-7L46 7M28-43L12-35Q0-30-4-20M2-14Q15-9 14 7',
  light:'M-14-20L13-55M38-39L74-51'},
 thumb:{
  outline:'M-32 22Q-44-10-23-36Q-9-53-7-77C-5-99 20-96 24-74Q27-56 20-41L40-41Q62-41 56-20Q67-9 55 4Q61 18 46 24Q43 38 21 37L-8 33Z',
  folds:'M20-41Q6-39 8-26Q9-17 24-17H54M21-17Q9-12 17-3Q22 2 32 2H55M26 2Q16 12 30 20L46 24M-16-29Q-2-29-2-12',
  light:'M4-76Q7-62-1-48M-25-12L-20-21'}
};
function Hand({type,amount}:{type:Cue;amount:number}){
 const art=poses[type as Teaching];
 if(art)return <g stroke="#743b35" strokeWidth="5.5" strokeLinejoin="round" strokeLinecap="round">
  <path d={art.outline} fill="#ffe2be"/>
  <path d={art.folds} fill="none" stroke="#a55d45" strokeWidth="4"/>
  <path d={art.light} fill="none" stroke="#fff5e1" strokeWidth="5"/>
 </g>;
 return <g stroke="#743b35" strokeWidth="5.5" strokeLinejoin="round" strokeLinecap="round" fill="#ffe2be">
  {type==='two'?<>
    <path d="M-29 22Q-50 -4 -36 -27L-55 -82C-62 -106 -33 -112 -26 -92L-5 -44L14 -106C21 -128 49 -118 42 -96L27 -39Q55 -28 42 7Q33 32 8 35Q-16 36 -29 22Z"/>
    <path d="M5 -15Q-1 -44 14 -44Q29 -44 27 -23Q34 -42 45 -30Q53 -21 43 -4Q34 9 23 -2Q14 6 5 -3" strokeWidth="4.5"/>
    <path d="M-37 -21Q-32 -39 -15 -34L6 -23Q19 -16 11 -5Q4 4 -11 -4L-17 -6M-17 -5Q0 1 -5 16" strokeWidth="4.5"/>
    <path d="M-45 -87L-34 -61M25 -101L15 -68" stroke="#fff4de" strokeWidth="6"/>
    {amount>.83&&<g opacity={(amount-.83)/.17} stroke="#994415" strokeWidth="4" fill="#ffca34">
      <path d="M-87 -64L-130 -78L-120 -97Z M-52 -127L-80 -158L-55 -167Z M53 -130L74 -164L93 -148Z"/>
    </g>}
  </>:type==='offer'?<>
    <path d="M-24 29Q-38 5 -18 -15L9 -41C24 -54 38 -41 24 -25L17 -16L69 -25Q87 -28 81 -11Q101 -8 89 6L61 24Q42 41 3 38Z"/>
    <path d="M81 -11L52 -3M77 9L54 16M-8 -7Q7 -18 22 -16" strokeWidth="3.5" fill="none" stroke="#bd7862"/>
  </>:<>
    <path d="M-27 24Q-42 8 -48 -19L-55 -44C-60 -60 -43 -61 -39 -49L-31 -34L-36 -76C-39 -94 -21 -95 -17 -81L-11 -52L-10 -89C-9 -105 8 -103 9 -88L10 -53L16 -80C21 -96 37 -88 34 -75L29 -43L38 -59C47 -70 59 -61 53 -46L42 -4Q38 22 18 30Z"/>
    <path d="M-30 -32Q-7 -26 -6 -6M-8 -22L15 -21" fill="none" stroke="#bd7862" strokeWidth="3.5"/>
  </>}
 </g>
}
// First present the palm, then trace one short movement with the wrist.
// Keep the elbow close to the sleeve and reserve the centre for the prop.
function wrist(type:Teaching,p:number){
 switch(type){
  case 'point':return [179+12*p,163-23*p,5];
  case 'raise':return [142+9*p,194-77*p,-7*p];
  case 'steady':return [141+5*p,127+38*p,3-3*p];
  case 'stop':return [193+7*p,154-12*p,-3];
  case 'sweep':return [116+32*p,181-27*p,-18+26*p];
  case 'thumb':return [183,168-29*p,-8];
 }
}
function Arm({q,amount,type,wave,seat,dx,top,hang,towel,stroke,tight}:any){
 if(amount>0&&teaching.includes(type)){
  const [wx,wy,turn]=wrist(type,stroke);
  const x=117+(wx-117-51*tight)*amount,y=311+(wy-311+45*tight)*amount;
  const elbowX=134+(Math.min(26,(wx-118)*.4)-29*tight)*amount;
  const elbowY=280+(Math.min(-6,(wy-222)*.41)+13*tight)*amount;
  const d='M120 212 Q'+(elbowX-7)+' '+(elbowY+14)+' '+(elbowX+5)+' '+elbowY+' L'+x+' '+y;
  const open=ramp(amount,.04,.63);
  return <g transform={'scale('+q+' 1)'} strokeLinejoin="round">
   <path d={d} stroke="#79463d" strokeWidth="44" fill="none"/>
   <path d={d} stroke="#ffdbb4" strokeWidth="35" fill="none"/>
   {open<1&&<Mitt x={x} y={y} t={10} s={Math.min(1,1.55*(1-open))}/>}
   {open>0&&<g transform={m(x,y,open*(1-.18*tight),turn+23*(1-open))}><Hand type={type} amount={amount}/></g>}
  </g>
 }
 const raise=type==='offer'?93:type==='two'?143:175;
 const x=(seat?75:117)*(1-amount)+amount*(type==='offer'?243:type==='two'?294:258);
 const y=(seat?292+top*.44:311+hang)-amount*raise;
 const d=`M${120+q*dx*.48} ${212+top*.47+hang} Q${154+amount*22} ${303+top*.34+amount*4} ${x} ${y}`;
 const open=ramp(amount,.04,.50);
 return <g transform={`scale(${q} 1)`}>
  <path d={d} stroke="#79463d" strokeWidth="45" fill="none"/>
  <path d={d} stroke="#ffdbb4" strokeWidth="36" fill="none"/>
  {towel&&<g transform={m(x+1,y-17,1,7+wave*4)}>
   <path d="M-32 -9Q-30 -38 24 -23L40 83Q17 93 -15 82L-24 -6" fill="#ffffef" stroke="#335570" strokeWidth="5" strokeLinejoin="round"/>
   <path d="M-14 62Q7 67 35 62M-18 49Q6 56 32 51" fill="none" stroke="#4ab6c6" strokeWidth="6"/>
  </g>}
  {open<1&&<Mitt x={x} y={y} t={10} s={Math.min(1,(1-open)*1.7)}/>}
  {open>0&&<g transform={m(x,y,1.16*open, (1-open)*47+(type==='wave'?9*wave:type==='two'?15:6))}><Hand type={type} amount={amount}/></g>}
 </g>
}
function Legs({seat,lift}:any){
 return <g>
  <R w={222} h={seat?86:72} x={-111} y={274} c="#394565" b={navy} r={31}/>
  {[-1,1].map(q=><g key={q} transform={`scale(${q} 1)`}>
    <path d="M15 318H98L94 386H24Z" fill="#394565" stroke={navy} strokeWidth="5"/>
    <g transform={m(65,451-lift*81,1+.13*lift)}><Shoe x={0} y={0} q={1}/></g>
    <path d={`M21 ${367-lift*16}L24 323Q28 280 68 287Q109 288 106 324L104 ${367-lift*16}Z`} fill="#434e70" stroke={navy} strokeWidth="6"/>
    <path d="M84 313L86 342" stroke="#7084ad" strokeWidth="6" strokeLinecap="round"/>
   </g>)}
 </g>
}

function Kid({f,x,y,s,blue,a,lean,slump,look,down,mode,talk,eyes,seat,legs,lift,sweat,gesture,side,amount,towel,stroke,tight}:any){
 const top=slump*48,dx=lean*25,hang=seat?0:top*.53;
 const shirt=blue?'#3266c4':'#168d83',edge=blue?'#273c70':'#175452',light=blue?'#6daafb':'#41c8af'
 return <g transform={m(x,y,s)}>
  {legs&&<Legs seat={seat} lift={lift}/>}
 <g transform={`translate(${dx*.48} ${hang})`}>
 <path d={`M-109 ${155+top*.38}Q-118 242-105 303Q-51 327 105 303Q119 208 109 ${155+top*.38}Q51 95 -109 ${155+top*.38}Z`} fill={shirt} stroke={edge} strokeWidth="6"/>
 <path d="M-81 299Q-16 311 87 298L79 283Q-4 296-88 284Z" fill={edge} opacity=".4"/>
 <path d={`M-37 ${208+top*.55}L-9 ${181+top*.55}L18 ${208+top*.55} M22 ${184+top*.55}L46 ${208+top*.55}`} stroke="#fff7d9" strokeWidth="11" fill="none" strokeLinejoin="round"/>
 {[-1,1].map(q=><g key={q} transform={`scale(${q} 1)`}>
 <path d={`M80 ${135+top*.55} Q134 ${139+top*.55} 148 ${207+top*.47}Q128 ${226+top*.47} 93 ${223+top*.47}L80 ${172+top*.53}`} fill={shirt} stroke={edge} strokeWidth="5"/>
 <path d={`M101 ${204+top*.47}L139 ${193+top*.47}`} stroke="#fff5d4" strokeWidth="10"/>
  </g>)}</g>
 <Friend act={mode} ginger={!blue} x={dx+lean*9} y={top+bob(f)} s={1} f={f} angle={a} look={look} down={down} blink={eyes} talk={talk}/>
 <Drop x={156+dx} y={top+34} t={sweat}/>
 {[-1,1].map(q=><Arm key={q} q={q} seat={seat} amount={side===q?amount:0} type={gesture}
    wave={Math.sin(f*.37)} dx={dx} top={top} hang={hang} towel={towel&&q===1} stroke={stroke} tight={tight}/>)}
 </g>}
function Gym(){return <g>
<defs><linearGradient id="bluewall" x2="0.7" y2="1"><stop stopColor="#b5e5e8"/><stop offset="1" stopColor="#f5f1c9"/></linearGradient>
</defs>
<rect width={W} height={H} fill="url(#bluewall)"/>
{[0,1,2,3].map(i=><g transform={m(-49+i*172+(i>1?709:0),15)} key={i}>
 <R w={169} h={560} d={5} r={7} c="#6ca7a6" b="#3a676b"/>
 <R x={10} y={12} w={150} h={531} d={4} r={7} c={i%2?'#93d6c5':'#b3e4d3'} b="#427b76"/>
 {[0,1,2].map(i=><R key={i} x={36} y={52+i*23} w={98} h={10} c="#427575" d={0}/>)}
 <R x={25} y={270} w={24} h={59} c={white} b="#427575" d={4}/>
 <circle cx="37" cy="295" r="5" fill="#427575"/></g>)}
 <R x={313} y={-54} w={699} h={533} r={0} c="#fff2d3" b="#567e82" d={8}/>
 <R x={332} y={-26} w={662} h={396} r={0} c="#b8e7f9" b="#75a5a3" d={6}/>
 <path d="M333 274Q423 191 497 246Q542 160 653 244Q737 153 817 213Q919 184 994 267V370H333" fill="#ffffed"/>
 <path d="M611 -10L347 352H476L747-10ZM836-10L568 354H605L872-10Z" fill="#fff" opacity=".32"/>
 <path d="M666-20V372M331 148H994" stroke="#fcfff0" strokeWidth="18"/>
 <path d="M-16 556H1348V704H-16Z" fill="#d99457" stroke="#9d6642" strokeWidth="6"/>
 {seq(7).map(i=><path key={i} d={`M${250+i*128} 557L${i*262-200} 705`} stroke="#f0bc83" strokeWidth="7"/>)}
 <R x={304} y={345} w={720} h={43} r={6} b="#886448" c="#d59359" d={5}/>
 <g transform="translate(667 93) scale(.86)"><path d="M-219 -54H219L190 50H-190Z" fill="#23495f" stroke="#f8fbe5" strokeWidth="7"/><Weight x={-124} y={-3} s={.36} angle={-16}/><L x={34} y={23} z={63} c="#fff9da">GYM</L></g>
 <rect width={W} height={H} fill="url(#miniDots)" opacity=".17"/></g>}

function Equipment({lift}: {lift:number}){
 return <g strokeLinejoin="round">
  <ellipse cx="314" cy="630" rx="292" ry="23" fill="#884520" opacity=".24"/>
  <R x={38} y={206} w={125} h={409} c="#467d83" b={navy} d={7} r={29}/>
  <R x={55} y={232} w={91} h={335} c="#b7dfd6" b={navy} d={5}/>
  <path d="M82 245V546M117 245V546" stroke="#668b99" strokeWidth="9"/>
  {seq(7).map(i=><g key={i} transform={m(59,538-i*27-(i>=3?lift*74:0))}>
   <R w={83} h={24} r={6} b={navy} d={4} c="#45526c"/>
   <circle cx="41" cy="12" r={i===3?9:4} fill={i===3?'#ffb736':'#192640'}/>
  </g>)}
  <R x={193} y={295} w={263} h={247} c="#198585" r={42} b={navy} d={7}/>
  <R x={206} y={310} w={237} h={191} c="#42afa4" r={30} b="#a3e0ce" d={5}/>
  <path d="M241 524L210 610M408 524L442 610" stroke={navy} strokeWidth="32"/>
  <path d="M241 524L210 610M408 524L442 610" stroke="#69afa9" strokeWidth="18"/>
  <R x={26} y={601} w={501} h={31} c="#528e90" r={10} b={navy} d={7}/>
  <R x={157} y={491} w={333} h={48} c="#e09546" b={navy} d={7} r={20}/>
  <path d="M187 503H461" stroke="#ffd773" strokeLinecap="round" strokeWidth="9"/>
  <path d={`M471 518L466 ${570-lift*65}`} stroke={navy} strokeWidth="25"/>
  <circle cx="471" cy="518" r="21" stroke={navy} strokeWidth="6" fill="#8fbfba"/>
  <circle cx="471" cy="518" r="8" fill={navy}/>
 </g>
}
function Roller({lift}:{lift:number}){
 return <g transform={m(324,570-lift*65,1+lift*.052)}>
  <R x={-148} y={-15} w={298} h={30} c="#acbaca" b={navy} d={6}/>
  <R x={-130} y={-25} w={255} h={50} c="#324157" r={20} b={navy} d={6}/>
  <path d="M-108 -12H102" stroke="#607992" strokeWidth="7" strokeLinecap="round"/>
  {[-1,1].map(i=><g key={i} transform={`scale(${i} 1)`}>
   <R x={100} y={-28} w={21} h={56} c="#1a8c83" b={navy} d={5} r={7}/>
   {lift>.12&&<path d="M165 36L171 14M191 33L194 18" opacity={lift} stroke="#fff7d7" strokeWidth="7" strokeLinecap="round"/>}
  </g>)}
 </g>
}
function Bench(){
 return <g transform="translate(1019 500)" strokeLinejoin="round">
  <ellipse cx="0" cy="127" rx="217" ry="20" fill="#884520" opacity=".21"/>
  {[-1,1].map(q=><path key={q} d={`M${q*100} 22L${q*126} 119H${q*150}L${q*127} 22Z`} fill="#65a49c" stroke={navy} strokeWidth="7"/>)}
  <R x={-173} y={-10} w={346} h={40} c="#e99147" b={navy} r={13} d={7}/>
  <path d="M-155 1H155" stroke="#ffce85" strokeWidth="7" strokeLinecap="round"/>
 </g>
}
function Watch({t,hit}:{t:number;hit:number}){
 const u=ramp(t,.29,.46),a=270*ramp(t,.45,hit)+46*ramp(t,hit,1);
 if(t<.15)return null;
 return <g>
  {[[486,366],[526,338]].map(([x,y],i)=><circle key={x} cx={x} cy={y} r={(10+7*i)*ramp(t,.15+i*.07,.24+i*.07)} fill={white} stroke={navy} strokeWidth={4*ramp(t,.15+i*.07,.24+i*.07)}/>)}
  <g transform={m(666,292,u*(1+.06*pulse(t,.44,.5,.5,.57)),(1-u)*-13)}>
   <path d="M-106-48Q-118-96-65-91Q-21-146 34-101Q103-122 103-59Q163-17 113 33Q127 89 62 85Q24 129-38 100Q-107 110-105 52Q-177 10-106-48Z" fill={white} stroke={navy} strokeWidth="7"/>
   <g transform="rotate(10)">
    <R x={-12} y={-87} w={24} h={34} c="#eb6c4d" b={navy} d={5}/>
    <R x={-22} y={-94} w={44} h={18} r={7} c="#ffbd4d" b={navy} d={5}/>
    <circle r="72" cy="7" fill="#f9b446" stroke={navy} strokeWidth="6"/>
    <circle r="59" cy="7" fill="#fff9df" stroke={navy} strokeWidth="4"/>
    <g transform="translate(0 7)">
      <circle r="42" stroke="#ffd7b7" fill="none" strokeWidth="24" transform="rotate(-90)" strokeDasharray={`${a/360*264} 264`}/>
      {seq(12).map(i=><path key={i} d={i%3?'M0 -51v4':'M0 -51v9'} stroke={navy} strokeWidth="4" strokeLinecap="round" transform={`rotate(${i*30})`}/>)}
      <path d="M0 8V-40" stroke="#eb4335" strokeWidth="9" strokeLinecap="round" transform={`rotate(${a})`}/>
      <circle r="8" fill={navy}/>
    </g>
   </g>
  </g>
 </g>
}
function face(emotion:Face|undefined,amp:number){
 switch(emotion){
   case 'ask':return {ask:amp,joy:.25};
   case 'joy':return {joy:.9,shine:amp*.6};
   case 'effort':return {grit:amp,squint:amp};
   case 'worry':return {worry:amp,shock:amp*.54};
   case 'relief':return {closed:amp,joy:.9};
   case 'surprise':return {shock:amp};
   default:return {joy:.22};
 }
}
const blink=(f:number)=>pulse((f+47)%100,0,2,3,5);

type CastProps={gutter?:{anchor:number;scale:number};f:number;t:number;hit:number;lip:number;cue:Direction;layout:string;frames?:number};
export function Cast({f,t,hit,lip,cue,layout,gutter,frames=90}:CastProps){
 const {gesture:g='none',speaker,emotion,staged}=cue;
 const machine=staged==='extension',swap=machine&&g==='swap',two=g==='two',offer=g==='offer',clock=g==='clock';
 const gym=machine||staged==='dialogue',pair=layout==='duo';
 const peak=Math.min(.84,Math.max(.29,hit));
 const action=pulse(t,Math.max(0,peak-.42),peak-.03,Math.max(.77,peak),1);
 const lift=machine?(swap?pulse(t,.19,hit-.04,hit,.99):g==='lift'?pulse(t,.12,.24,.28,.41)+pulse(t,.44,.56,.6,.74):0):0;
 const glance=g==='lift'?ramp(t,hit-.16,hit):clock?1:0;
 const tension=clock?.52+.48*ramp(t,.19,.43):glance*.52;
 const nod=offer||g==='nod'?pulse(t,.7,.8,.82,.92):0;
 const grin=offer?ramp(t,hit,.78):swap?1:0;
 const target=speaker==='student'||(speaker!=='coach'&&layout==='student')?'student':'coach';
 const approach=g==='lift'?1-ramp(t,0,.32):g==='wave'||two?1:0;
 const coachFace=machine?(g==='lift'?{squint:lift,grit:lift,worry:tension,shock:tension}
   :clock?{shock:tension,worry:tension}:grin>0?{closed:grin,joy:grin}:two?{joy:.84,closed:action}:face('neutral',1))
   :target==='coach'?face(emotion,action):face('neutral',1);
 const studentFace=machine?(swap?{joy:.35,grit:lift*.7,squint:lift}:clock?{joy:.12,drain:.33}:offer?{joy:.9,ask:action*.5,shine:grin}:face(emotion==='effort'?'neutral':emotion,action))
   :target==='student'?face(emotion,action):face('neutral',1);
 const teachingHand=!machine&&teaching.includes(g);
 const {amount,stroke}=teachingHand?teachingMotion(t*(frames-1),hit*(frames-1),frames):{amount:action,stroke:0};
 const performing=teachingHand||two||g==='wave'||offer;
 const player=(blue:boolean)=>{
   const left=swap?!blue:blue,talk=speaker===(blue?'coach':'student')?lip:0;
   const onMachine=machine&&left,rest=swap&&!left;
   const role=blue?'coach':'student';
   const headDip=(g==='nod'?target===role:blue)?nod:0;
   const gesturing=performing&&target===role;
   const stageX=left?324:1019+(machine?approach*57:0);
   const sideX=gutter?.anchor??218;
   const anchor=pair?(left?sideX:1332-sideX):283;
   const pairSize=gutter?.scale??.82;
   const motion=g==='lift'&&!blue?Math.sin(approach*2*Math.PI)*7:0;
   const accent=teachingHand&&gesturing?amount:0;
   const look=machine?(blue?swap?0:12+glance*13-lift*11:clock?-6:-20):(pair&&!left?-1:1)*(14+5*accent);
   return <Kid blue={blue} f={f+(blue?0:18)} x={gym?stageX:anchor} y={(gym?233+motion:pair?438+(.82-pairSize)*276:366)+headDip*13}
     seat={machine&&(onMachine||rest)} legs={gym} s={gym?.8:pair?pairSize:1.07} lift={onMachine?lift:0}
     talk={talk} eyes={blink(f+(blue?23:0))} look={look} mode={blue?coachFace:studentFace}
     down={accent?(g==='raise'||g==='point'?-7:g==='steady'?6:0)*accent:blue?-5*glance+10*lift:clock?15:0} sweat={blue&&clock?tension:0}
     a={accent?(pair&&!left?-1:1)*accent*(g==='raise'?-4:g==='steady'?4:2):blue?glance*7+headDip*7-(two?action*6:0):offer?-5*action:g==='wave'?-6*action:0}
     lean={blue?glance*.59:offer?-.47*action:0} slump={blue?tension*.26:0}
     gesture={gesturing?g:'none'} side={gym||pair?(left?1:-1):1} amount={gesturing?amount:0}
     stroke={stroke} tight={pair&&!gutter&&!gym?1:0} towel={!blue&&machine&&!swap}/>;
 };
 return <svg width="100%" height="100%" viewBox="0 0 1332 674" style={{position:'absolute',inset:0}} aria-label="动画片主画人物">
   {gym&&<Gym/>}
   {machine&&<><Equipment lift={lift}/><Bench/></>}
   {(pair||layout==='coach')&&player(true)}
   {(pair||layout==='student')&&player(false)}
   {machine&&<Roller lift={lift}/>}
   {clock&&gym&&<Watch t={t} hit={hit}/>}
   {offer&&gym&&grin>.3&&<g opacity={grin}>
     <Spark x={530} y={133} r={23+6*nod}/><Spark x={556} y={162} r={11}/>
     <Spark x={833} y={120} r={21+7*nod}/></g>}
 </svg>
}
