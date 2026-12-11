import React from 'react';
const navy='#1e2241';
export const Star=({x,y,r,angle=0,fill='#ffce39',stroke='#a96027',sw=3}:any)=><g transform={`translate(${x} ${y}) rotate(${angle}) scale(${r/25})`}><path d="M-4-21Q0-30 4-21L10-10 22-8Q31-6 24 1L15 10 16 21Q17 29 9 25L0 20-10 25Q-18 29-16 20L-14 9-24 0Q-31-7-22-9L-10-11Z" fill={fill} stroke={stroke} strokeWidth={sw} strokeLinejoin="round"/><path d="M-14-4L-6-6 0-17 2-12-3-2Z" fill="#fff8c5"/></g>;
export const Spark=({x,y,r,c='#ffd143',a=0}:any)=><path transform={`translate(${x} ${y}) rotate(${a}) scale(${r/30})`} d="M0-38C3-10 6-5 28 0 6 4 3 8 0 38C-3 8-6 4-28 0-6-4-3-10 0-38" fill={c}/>;
export function Palette(){return <defs>
{Object.entries({blue:['#14316e','#2254aa','#387ce6','#6fc8ff'],ginger:['#bb502c','#e66f31','#ffa345','#ffda80'],frontB:['#24449d','#3675da','#80d8ff'],frontG:['#e27c38','#ffab52','#ffe69d'],face:['#ffe4c8','#fff5e7','#fff4e7','#ffebda'],eye:['#10142b','#232341','#393457'],cap:['#f3f6ff','#fff','#bdd8ef'],iron:['#475978','#242947','#1e233a'],steel:['#d0dcee','#8499b2','#f4f8ff','#6a7698']}).map(([id,colors])=><linearGradient key={id} id={id} x1="0" y1="0" x2={id==='steel'?'1':'0.15'} y2={id==='steel'?'0':'1'}>{colors.map((c,i)=><stop key={c} offset={i/(colors.length-1)} stopColor={c}/>)}</linearGradient>)}
</defs>}
export function Friend({x,y,s=1,f,angle=0,smile=false,ginger=false,look=0,down=0,blink=0,wow=false,talk=0,mini=false,hat=false,act=null}:any){
 const h=ginger?'url(#ginger)':'url(#blue)',fr=ginger?'url(#frontG)':'url(#frontB)',dark=ginger?'#923e29':'#173886',light=ginger?'#ffe699':'#8ed6ff';
 const hairMove=mini?0:Math.sin(f*.118)*3, bob=mini?0:Math.sin(f*.081)*2.5;
 return <g transform={`translate(${x} ${y}) scale(${s}) rotate(${angle}) translate(-250 -277)`}>
 <g transform={`rotate(${hairMove*1.25} 240 109)`}><path d="M230 112C199 54 245 11 300 34Q339 47 337 89Q304 46 266 75Q249 85 251 113" fill={h}/><path d="M244 67Q275 31 315 55Q267 16 239 65Z" fill={light} opacity=".56"/></g>
 <path fill={h} d="M75 244Q51 307 12 328Q38 338 55 327Q44 372 18 382C54 398 81 388 93 377Q101 419 150 426Q139 413 145 390L349 389Q346 415 340 425Q402 416 412 374Q444 402 482 376Q450 368 438 326L486 337Q452 305 431 248Z"/>
 <path d="M68 292C25 222 87 83 216 87C354 58 449 160 436 288Q414 374 380 379L119 377Q80 363 68 292" fill={h}/>
 <g transform={`rotate(${bob} 400 230)`}>
 <path d="M393 198Q468 153 485 234Q502 290 541 270Q497 352 416 291L391 250" fill={h}/><path d="M460 221Q455 299 521 288Q476 316 447 280Z" fill={light} opacity=".45"/>
 <path d="M409 189Q419 166 441 182L456 205Q466 225 446 231L405 244" fill={ginger?'#127369':'#fe515a'} stroke={dark} strokeWidth="4"/>
 </g>
 <path d="M88 266C57 185 90 104 195 87Q337 52 408 157Q425 178 432 262C422 321 373 363 333 377L177 379Q103 342 88 266" fill={h}/>
 {!ginger?<g><path d="M61 235C61 164 98 92 190 79C334 53 422 127 439 225L413 228C377 120 308 111 240 113C140 118 110 176 94 235Z" fill="url(#cap)" stroke="#496397" strokeWidth="2.5"/><path d="M70 224C89 51 392 36 430 222" fill="none" stroke="#f15350" strokeWidth="10" strokeLinecap="round"/></g>:<g transform="rotate(-12 156 108)"><path d="M89 157Q43 101 52 56Q70 32 154 94L178 131Z" fill="#f49749" stroke="#c4622c" strokeWidth="4"/><path d="M85 129Q65 83 73 76Q105 78 129 110Z" fill="#ffd2b9"/></g>}
 <path d="M99 278C54 249 42 320 96 327M402 278C449 251 454 315 406 325" fill="#ffc7ac"/>
 <path d="M85 274Q86 142 245 142Q414 146 414 285C418 367 360 404 252 406C151 407 85 373 85 274Z" fill="url(#face)"/>
 <g fill="#ffc7bc" opacity=".92"><ellipse cx="133" cy="339" rx="27" ry="15" transform="rotate(9 133 339)"/><ellipse cx="367" cy="339" rx="27" ry="15" transform="rotate(-9 367 339)"/></g>
 <g stroke="#ee9989" strokeWidth="2.6" strokeLinecap="round">{[120,132,144,353,365,377].map(z=><path key={z} d={`M${z} 343l5-8`}/>)}</g>
 {!act&&<g> {[174,326].map((ex,i)=><g key={ex} transform={`translate(${ex+look} ${298+down}) scale(1 ${Math.max(.06,1-blink)})`}>
 {smile?<path d="M-31 11Q-4-40 29 9" fill="none" stroke={navy} strokeWidth="13" strokeLinecap="round"/>:<g transform={wow?'scale(1.29 1.12)':'scale(1 1)'}><ellipse rx="24" ry="37" fill="url(#eye)"/><path d="M-15 17Q-1 26 15 16Q3 42-15 17" fill="#6a7193"/><ellipse cx="-8" cy="-17" rx="7.5" ry="9" fill="white"/><circle cx="10" cy="14" r="3.2" fill="white"/></g>}</g>)}
 {wow&&!smile?<ellipse cx="250" cy="354" rx="12" ry={10+7*talk} fill="#963f4a" stroke={navy} strokeWidth="3"/>:smile||talk>.3?<g transform={`translate(250 351) scale(1 ${smile ? .44+.56*talk : talk})`}><path d="M-27-4C-9 0 5 0 27-4C25 35-24 36-27-4Z" fill="#812e43" stroke={navy} strokeWidth="4" strokeLinejoin="round"/><path d="M-18 12Q0 2 18 12Q0 31-18 12" fill="#ff8991"/></g>:<path d="M236 348Q248 362 264 347" fill="none" stroke={navy} strokeWidth="5.4" strokeLinecap="round"/>}
</g>}
 <g transform={`rotate(${hairMove*.42} 250 148)`}>
 <path d="M53 289Q44 173 150 130Q240 86 309 128Q417 128 445 255Q464 320 491 317Q460 346 435 319Q448 359 459 365Q410 374 392 337Q384 313 386 294Q327 278 305 217Q312 254 290 275Q278 245 258 232Q261 263 228 281Q230 257 218 239Q199 252 193 252Q203 224 199 198Q160 256 124 274Q117 321 134 369Q90 358 80 325Q56 354 29 348Q57 320 53 289" fill={h}/>
 <path d="M126 173Q74 201 74 300Q79 327 111 353Q85 319 111 244Q138 189 178 160Z" fill={fr}/>
 <path d="M245 115Q293 133 284 199Q280 230 233 273Q240 258 223 230Q212 165 245 115Z" fill={fr}/>
 <path d="M238 115C151 82 106 196 122 272Q181 225 200 190L195 240Q257 212 238 115Z" fill={fr}/>
 <path d="M266 115Q353 87 388 197L395 298Q300 240 310 188Q309 238 291 267Q298 185 266 115Z" fill={fr}/>
 <path d="M355 146Q438 182 425 267Q420 315 444 355Q383 336 402 255Q404 198 355 146Z" fill={fr}/>
 <path d="M126 205Q146 147 202 143Q181 148 160 177L162 163L140 185L141 173Z M262 136Q281 148 276 186L267 173L261 189L257 153Z M322 141Q363 146 375 191L357 178L356 188L331 166Z" fill="white" opacity=".26"/>
 <path d="M59 308Q63 240 86 211M303 158Q325 221 355 244M148 242Q178 210 181 194" fill="none" stroke={light} opacity=".42" strokeWidth="3.8" strokeLinecap="round"/>
 </g>
 {act&&<Acting e={act} f={f} look={look} down={down} blink={blink} talk={talk}/>}
 {ginger?<g transform="translate(398 229) rotate(22)"><path d="M-42-15H35M-32 8H32" stroke="#176962" strokeWidth="13" strokeLinecap="round"/><path d="M-42-18H35M-32 5H32" stroke="#74e7d2" strokeWidth="7" strokeLinecap="round"/></g>:<g><Star x={405} y={227} r={34} angle={12+hairMove}/><Star x={376} y={254} r={14} angle={-10}/></g>}
 {hat&&<g transform={`translate(246 100) rotate(${-6+hairMove})`}><path d="M-102 0L-119-86L-50-46L0-124L51-45L117-88L100 0Z" fill="#ffbf35" stroke="#9e531e" strokeWidth="8" strokeLinejoin="round"/><path d="M-95-29L-91-10H91L95-29Z" fill="#ffe17b"/>{[[-119,-86,'#24b895'],[0,-124,'#fc4450'],[117,-88,'#638cf6']].map(([x,y,c])=><circle key={x} cx={x} cy={y} r={14} fill={c}/>)}</g>}
 </g>}
export function Weight({x,y,s=1,angle=0}:any){return <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${s})`} stroke="#17233a" strokeWidth={4} strokeLinejoin="round">
 <rect x="-151" y="-14" width="302" height="28" rx="10" fill="url(#steel)"/><path d="M-80-5H80" stroke="#e8ecf6" strokeWidth="5"/>
 {[-1,1].map(z=><g key={z} transform={`scale(${z} 1)`}><rect x="107" y="-36" width="28" height="72" rx="8" fill="url(#iron)"/><path d="M66-55H105L115-41V40L103 55H66L55 41V-40Z" fill="url(#iron)"/><path d="M65-44H103L108-35H62Z" fill="#7f91ae" stroke="none"/><path d="M62-21H109V-11H62Z" fill="#576682" stroke="none"/><path d="M74 37H96" stroke="#a9b6d0" strokeLinecap="round"/></g>)}</g>}
function Acting({e,look,down,blink,talk,f}:any){
 const {joy=0,shine=0,closed=0,worry=0,drain=0,shock=0,grit=0,breath=0,sleep=0,squint=0,ask=0}=e;
 const lift=2+5*shock,ys=(1-.38*drain)*(1+.16*shock),open=Math.max(.007,(1-blink)*(1-Math.max(closed,sleep,squint))),teeth=grit*.35, gap=Math.min(1,talk*.96+teeth+joy*.38+shock*.32+breath*.36);
 let w=14+joy*12+talk*9+grit*6+drain*2-shock*5-breath*6;
 const curve=13*joy+3-12*worry-9*drain+7*grit-4*shock, h=gap*32+2, mouth=353+down*.35+drain*3;
 return <g>
 {[174,326].map((ex,i)=>{const q=i?1:-1, xx=ex+look,yy=298+down+drain*6
 return <g key={i}>
 <g transform={`translate(${xx} ${yy}) scale(${1+shock*.22+shine*.08} ${open*ys})`}>
 <ellipse rx="25" ry="36" fill="url(#eye)"/>
 <path d="M-20 14Q-2 26 20 13Q11 43-12 29Q-21 23-20 14" fill="#717aaa"/>
 <ellipse cx="-9" cy="-17" rx="7.6" ry="9" fill="white"/>
 <circle cx="11" cy="12" r={3+joy} fill="#fff"/>
 {shine>0&&<g opacity={shine}><Star x={1} y={-3} r={18+Math.sin(f*.22)*2} fill="#ffdf67" stroke="#fff" angle={-10+f*.47}/></g>}</g>
 {Math.max(closed,sleep,squint)>.02&&<g transform={`translate(${ex} ${yy}) scale(${q} 1)`} opacity={Math.max(closed,sleep,squint)} stroke={navy} strokeLinecap="round" strokeLinejoin="round" fill="none" strokeWidth={10}>
 {squint>.05?<path d="M23-15L-19 2 22 16"/>:<path d={`M-28 1 Q0 ${sleep*29-closed*42} 27 1${sleep>.45?' l7 -4':''}`}/>}</g>}
 {drain>.01&&<g transform={`translate(${xx} ${yy})`} opacity={drain}><path d="M-25 -27 Q-6 -19 25 -27 L23 -13 Q0 -8 -23 -13" fill="#ffeada"/><path d="M-25 -14 Q-1 -9 25 -14" stroke={navy} strokeWidth={6} strokeLinecap="round" fill="none"/><path d="M-20 30Q-1 39 18 30" stroke="#c98f80" strokeWidth="3.2" opacity=".7" fill="none"/></g>}
 <g transform={`translate(${ex+look*.36} ${249+down*.43+8*drain-11*shock+ask*q*10}) scale(${q} 1)`}>
 <path d={`M-24 ${grit*17-13*worry-6*drain} Q-1 ${-13+grit*18-9*shock} 21 ${6*worry-6*grit+drain*5}`} fill="none" stroke="#531f27" strokeWidth="6.1" strokeLinecap="round" opacity=".92"/></g>
 </g>})}
 <g transform={`translate(${look*.5+250} ${mouth})`} strokeLinejoin="round" strokeLinecap="round">
 {gap<.09?<path d={`M${-w} 0 Q0 ${curve*1.7} ${w} ${ask*-6}`} fill="none" stroke={navy} strokeWidth={5}/>:<>
 <path d={`M${-w} 0Q0 ${curve-h*.61} ${w} 0 Q${w*.96} ${h*.65+curve*.58} 0 ${h*.69+curve*.57} Q${-w*.91} ${h*.64+curve*.5} ${-w} 0Z`} fill="#79273b" stroke={navy} strokeWidth="4.5"/>
 {gap>.28&&<path d={`M${-w*.61} ${h*.42+curve*.55}Q0 ${h*.06+curve*.43} ${w*.61} ${h*.42+curve*.55}Q0 ${h*.8+curve*.52} ${-w*.61} ${h*.42+curve*.55}`} fill="#ff8c92"/>}</>}
 </g>
 </g>
}
