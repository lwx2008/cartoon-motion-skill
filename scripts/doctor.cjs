'use strict';
const fs=require('node:fs');
const path=require('node:path');
const {spawnSync}=require('node:child_process');

function browser(){
  const options=process.env.CHROME_PATH?[process.env.CHROME_PATH]:[
    ...[process.env.ProgramFiles,process.env['ProgramFiles(x86)'],process.env.LOCALAPPDATA]
      .filter(Boolean).flatMap(d=>['Google/Chrome/Application/chrome.exe','Microsoft/Edge/Application/msedge.exe'].map(p=>path.join(d,p))),
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium','/usr/bin/chromium-browser'
  ];
  const bin=options.find(p=>fs.statSync(p,{throwIfNoEntry:false})?.isFile());
  if(!bin)throw Error('找不到浏览器。请将 CHROME_PATH 指向 Chrome 或 Chromium 可执行文件。');
  return bin;
}
function ffmpeg(){return process.env.FFMPEG_PATH||require('@ffmpeg-installer/ffmpeg').path}
function powershell(){return path.join(process.env.SystemRoot,'System32','WindowsPowerShell','v1.0','powershell.exe')}
function checkVoice(job){
  const folder=path.join(job,'voice');
  if(fs.existsSync(folder)){
    const count=fs.readFileSync(path.join(job,'script.txt'),'utf8').split(/\r?\n/).filter(l=>l.trim()).length;
    if(!count)throw Error('script.txt 没有非空行');
    for(let i=1;i<=count;i++){
      const file=String(i).padStart(3,'0')+'.wav';
      if(!fs.statSync(path.join(folder,file),{throwIfNoEntry:false})?.isFile())throw Error('缺少 voice/'+file);
    }
    return count+' 条配音文件已就位，渲染时检查音频内容';
  }
  const hint='请为任务提供 voice/001.wav、002.wav 等逐句配音';
  if(process.platform!=='win32')throw Error(hint);
  const r=spawnSync(powershell(),['-NoProfile','-NonInteractive','-File',path.join(__dirname,'speech.ps1'),'-ListVoices'],{encoding:'utf8',windowsHide:true,timeout:12000});
  const voices=(r.stdout||'').trim().split(/\r?\n/).filter(Boolean);
  if(r.status!==0||!voices.length)throw Error('无法读取 Windows 普通话语音。'+hint);
  if(process.env.SPEECH_VOICE&&!voices.includes(process.env.SPEECH_VOICE))throw Error('SPEECH_VOICE 不匹配，可选 '+voices.join(' / '));
  return voices.join(' / ');
}
function doctor(job){
  let failed=false;
  function check(label,fn){
    try{console.log('✓',label,fn())}
    catch(e){console.error('×',label,e.message.split('\n')[0]);failed=true}
  }
  check('Node',()=>{
    if(+process.versions.node.split('.')[0]<22)throw Error('需要 Node.js 22 或更高版本');
    return process.version;
  });
  check('依赖',()=>{
    try{for(const dep of Object.keys(require('../package.json').dependencies))require.resolve(dep)}
    catch{throw Error('在技能根目录运行 npm ci --no-audit --no-fund')}
    return '模块入口可用';
  });
  check('浏览器',browser);
  check('FFmpeg',()=>{
    const r=spawnSync(ffmpeg(),['-version'],{encoding:'utf8',windowsHide:true,timeout:12000});
    if(r.status!==0)throw Error('请检查 FFMPEG_PATH 或重装依赖');
    return r.stdout.split(/\r?\n/)[0];
  });
  check('配音',()=>checkVoice(job));
  console.log('渲染后请在 review.jpg 检查中文字体、金额和单位。');
  if(failed)process.exitCode=1;
}
if(require.main===module)doctor(path.resolve(process.argv[2]||'.'));
module.exports={browser,ffmpeg,powershell,checkVoice};
