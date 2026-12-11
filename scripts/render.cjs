'use strict';
const fs=require('node:fs'), path=require('node:path');
const {browser,ffmpeg,powershell}=require('./doctor.cjs');
const {spawnSync}=require('node:child_process');
const {parse,compile,sounds}=require('./plan.cjs');
const root=path.resolve(__dirname,'..'),assets=path.join(root,'assets');
function cmd(bin,args,options={}){
 const r=spawnSync(bin,args,{windowsHide:true,timeout:150000,maxBuffer:128*1024*1024,...options});
 if(r.error||r.status!==0)throw Error(r.error?.message||r.stderr.toString().slice(-1800)||'工具执行失败 '+path.basename(bin));
 return r.stdout;
}
function ff(args,options){return cmd(ffmpeg(),['-nostdin','-hide_banner','-loglevel','error',...args],options)}
function read(file){return fs.readFileSync(file,'utf8').replace(/^\uFEFF/,'')}
function wav(file){
 const input=ff(['-i',file,'-vn','-ac','1','-ar','48000','-f','s16le','pipe:1']);
 const loud=i=>{let s=0;for(let j=i;j<Math.min(i+960,input.length-1);j+=2)s+=input.readInt16LE(j)**2;return s>480*80**2};
 let a=0,b=input.length;
 while(a+960<b&&!loud(a))a+=960;
 while(b-960>a&&!loud(b-960))b-=960;
 if(b-a<4800)throw Error('语音太短或几乎静音 '+path.basename(file));
 return input.subarray(Math.max(0,a-4800),Math.min(input.length,b+7680));
}
function speak(job,tmp,shots){
 const folder=path.join(job,'voice');
 const lines=shots.map((s,i)=>({text:s.text,path:path.join(fs.existsSync(folder)?folder:tmp,String(i+1).padStart(3,'0')+'.wav')}));
 let voice='WAV';
 if(!fs.existsSync(folder)){
   if(process.platform!=='win32')throw Error('请在任务目录 voice 中提供 001.wav、002.wav 等逐句普通话配音。Windows 也可直接使用系统中文语音。');
   const rate=Number(process.env.SPEECH_RATE||1.04);
   if(!(rate>=.7&&rate<=1.5))throw Error('SPEECH_RATE 范围 0.7 到 1.5');
   const request=path.join(tmp,'speech.json');
   fs.writeFileSync(request,JSON.stringify({lines,voice:process.env.SPEECH_VOICE||'Microsoft Kangkang',explicit:!!process.env.SPEECH_VOICE,rate}));
   voice=cmd(powershell(),['-NoProfile','-NonInteractive','-File',path.join(__dirname,'speech.ps1'),request]).toString().trim();
 }
 return {voice,pcm:lines.map(l=>wav(l.path))};
}
function narration(pcm,props,pub){
 const full=Buffer.alloc(props.frames*3200);
 pcm.forEach((b,i)=>b.copy(full,props.shots[i].from*3200));
 ff(['-f','s16le','-ac','1','-ar','48000','-i','pipe:0','-af','loudnorm=I=-17:TP=-2:LRA=9','-ar','48000','-ac','1',path.join(pub,props.voice)],{input:full});
 for(const sound of sounds)fs.copyFileSync(path.join(assets,'skill-'+sound+'.wav'),path.join(pub,'skill-'+sound+'.wav'));
}
async function render(props,pub,tmp,job){
 const {bundle}=require('@remotion/bundler');
 const {selectComposition,renderMedia}=require('@remotion/renderer');
 const serveUrl=await bundle({entryPoint:path.join(assets,'entry.tsx'),publicDir:pub,outDir:path.join(tmp,'web'),enableCaching:false,webpackOverride:c=>{
   const modules=[path.join(root,'node_modules')];
   return {...c,cache:false,resolve:{...c.resolve,modules,symlinks:false},resolveLoader:{...c.resolveLoader,modules,symlinks:false}};
 }});
 const input={serveUrl,inputProps:props,logLevel:'error',browserExecutable:browser()};
 const composition=await selectComposition({...input,id:'Cartoon'});
 const file=path.join(tmp,'raw.mp4');
 let progress=-1;
 await renderMedia({...input,composition,outputLocation:file,codec:'h264',audioCodec:'aac',crf:16,concurrency:Math.max(1,Math.min(Number(process.env.JOBS)||2,6)),onProgress:({progress:p})=>{
   if(Math.floor(p*10)>progress){progress=Math.floor(p*10);console.log('render',progress*10+'%')}
 }});
 const chapters=path.join(tmp,'chapters.txt'),rows=props.cartoon.chapters;
 fs.writeFileSync(chapters,[';FFMETADATA1',...rows.flatMap((r,i)=>['[CHAPTER]','TIMEBASE=1/30','START='+r.start,'END='+(rows[i+1]?.start??props.frames),'title='+r.title])].join('\n')+'\n');
 const movie=path.join(tmp,'film.mp4');
 ff(['-i',file,'-f','ffmetadata','-i',chapters,'-map','0:v:0','-map','0:a:0','-map_chapters','1','-c','copy','-movflags','+faststart',movie]);
 ff(['-xerror','-i',movie,'-map','0:v:0','-map','0:a:0','-f','null','-']);
 fs.copyFileSync(movie,path.join(job,'sample.mp4'),fs.constants.COPYFILE_EXCL);
}
function time(f){return new Date(Math.round(f*1000/30)).toISOString().slice(11,23).replace('.',',')}
function review(job){
 const {shots,frames}=JSON.parse(read(path.join(job,'timeline.json')));
 const indices=new Set();
 const count=Math.min(shots.length,11);
 for(let i=0;i<count;i++){
   const shot=shots[Math.round(i*(shots.length-1)/Math.max(1,count-1))];
   indices.add(Math.floor(shot.from+shot.frames*0.805));
 }
 indices.add(frames-1);
 if(![...indices].every(n=>Number.isSafeInteger(n)&&n>=0&&n<frames))throw Error('时间轴帧号有误');
 const select=[...indices].map(n=>'eq(n\\,'+n+')').join('+');
 const target=path.join(job,'review.jpg');
 ff(['-n','-i',path.join(job,'sample.mp4'),'-vf','select='+select+',scale=390:-2:flags=lanczos,tile=2x'+Math.ceil(indices.size/2),'-frames:v','1','-q:v','2',target]);
 console.log(target,[...indices]);
}
async function main(){
 const argv=process.argv.slice(2),check=argv.includes('--check'),arg=argv.find(a=>!a.startsWith('--'));
 if(!arg)throw Error('node scripts/render.cjs <任务目录> [--check]');
 const job=path.resolve(arg);
 if(argv.includes('--review'))return review(job);
 const shots=parse(read(path.join(job,'script.txt')),JSON.parse(read(path.join(job,'story.json'))));
 if(check){require('./readouts.cjs').report(shots);console.log('OK · '+shots.length+' 镜');return}
 if(['sample.mp4','timeline.json','captions.srt'].some(name=>fs.existsSync(path.join(job,name))))throw Error('已有输出，请用新的任务目录保留上版。');
 const tmp=fs.mkdtempSync(path.join(job,'.cartoon-'));
 try{
   const pub=path.join(tmp,'public');fs.mkdirSync(pub);
   const {pcm,voice}=speak(job,tmp,shots),{props,beats}=compile(shots,pcm);
   console.log('voice',voice,props.frames,'frames');
   narration(pcm,props,pub);
   const cues=shots.flatMap((s,index)=>s.comic.captions.map((c,i,a)=>({start:s.from+c.start,end:s.from+(a[i+1]?.start??(index===shots.length-1?props.frames-s.from:Math.min(s.frames,s.speechEnd+4))),text:c.text})));
   const srt=cues.map((c,i)=>[i+1,time(c.start)+' --> '+time(c.end),c.text,''].join('\n')).join('\n');
   const timing={fps:30,voice,frames:props.frames,hold:props.cartoon.holdFrames,chapters:props.cartoon.chapters,beats,shots:shots.map(({text,from,frames,speechEnd,comic})=>({text,from,frames,speechEnd,comic}))};
   await render(props,pub,tmp,job);
   fs.writeFileSync(path.join(job,'timeline.json'),JSON.stringify(timing,null,2),{flag:'wx'});
   fs.writeFileSync(path.join(job,'captions.srt'),srt,{flag:'wx'});
   console.log(path.join(job,'sample.mp4'));
 }finally{if(path.dirname(tmp)===job&&path.basename(tmp).startsWith('.cartoon-'))fs.rmSync(tmp,{recursive:true,force:true,maxRetries:3,retryDelay:500})}
}
main().catch(e=>{console.error(e.stack||e);process.exitCode=1});
