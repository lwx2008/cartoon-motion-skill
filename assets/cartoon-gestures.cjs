'use strict';

// The same vocabulary drives the storyboard and both actors. A comparison,
// a duration or a pair of body parts is never an instruction to count to two.
const teaching=['point','raise','steady','stop','sweep','thumb'];
const gestures=['none','wave','two','offer','nod',...teaching];
const actions=[
  ['stop', /(?:先不|别|不要|不用|(?<!能)不能|不必|避免|禁止|暂不|无需)(?:再|去|急着|继续|往上|往下|把[^，。！？；]{1,6})?(?:抬|举|伸|加|放|换|压|抢|转|跳|动|做|硬|凑|踢|追|碰|推|拉|急)|(?<![不没])(?:先|就|赶紧)?停(?:住|下|一下|一停)|歇一歇/u],
  ['raise', /抬(?:起|高|开|上|腿|手|头|脚|膝|臀|胯|肘|臂|肩|胸|到)|举(?:起|高|过)|向上(?:推|托|提)|上升|升高/u],
  ['sweep', /换(?:到)?(?:另|一边|边|手|脚|腿|侧|方向)|移到|切换|从左到右|往旁边|轮到/u],
  ['point', /(?:你|先|再|请|注意)?看(?:一看|这|那|右|左|图|上面|下面|动作|屏幕|数字)|注意看|指向|对准/u],
  ['steady', /保持(?:不动|水平|平稳|稳定)|稳住|撑住|撑稳|放平|踩稳|踩地|压住|放低|降低|往下放|慢慢放|先用(?:两只脚|双脚|双手)/u],
  ['thumb', /做对了|答对了|算对了|成功了|做到了|做得好|太棒了|很好[！。]/u],
];
function teachingCue(text){
  for(const [gesture,pattern] of actions){
    for(const match of text.matchAll(new RegExp(pattern,'gu'))){
      const before=text.slice(0,match.index);
      // A negated first clause can still be followed by a positive instruction.
      if(gesture==='stop'&&/(?:不必|不用|不要|别|没法|能不能|要不要)$/u.test(before))continue;
      if(gesture!=='stop'&&/(?:没|未|不|别|无法|很难|如果|能否|能不能|不需要|做不到)[^，。！？；,!?;]{0,4}$/u.test(before))continue;
      if(gesture==='thumb'&&/[?？]/u.test(text))continue;
      return {gesture,index:match.index};
    }
  }
  return {gesture:'none',index:0};
}

// A single anticipation, stroke, hold and release at 30 fps. Leave room for
// a clean cut, even when a word falls close to the start/end of a shot.
const smooth=t=>{const u=Math.max(0,Math.min(1,t));return u*u*(3-2*u)};
function teachingMotion(frame,hit,frames){
  const end=frames-1;
  if(end<15)return {amount:0,stroke:0};
  const lead=Math.min(15,end*.32),fall=Math.min(14,end*.32);
  const peak=Math.min(end-fall-Math.min(11,end*.18),Math.max(lead,hit));
  const release=Math.min(peak+28,end-fall);
  const amount=smooth((frame-peak+lead)/lead)*(1-smooth((frame-release)/fall));
  const stroke=smooth((frame-peak+4)/Math.min(16,release-peak+4));
  return {amount,stroke};
}
module.exports={gestures,teaching,teachingCue,teachingMotion};
