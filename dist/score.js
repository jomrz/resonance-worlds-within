// A six-beat miniature. In Observe, the collected pitches replace the melody.
export function score(ctx,mall){
 const gain=(to,v)=>{const g=ctx.createGain();g.gain.value=v;g.connect(to);return g};
 const limiter=ctx.createDynamicsCompressor();limiter.connect(ctx.destination);
 limiter.threshold.value=-15;limiter.ratio.value=5;
 const master=gain(limiter,0),input=gain(master,.74),room=gain(master,.29);
 const delay=ctx.createDelay(1);delay.delayTime.value=mall?.34:.51;
 const low=ctx.createBiquadFilter();low.frequency.value=1950;
 input.connect(delay);delay.connect(low);low.connect(room); 
 const tail=gain(delay,.32);low.connect(tail);
 const air=ctx.createBuffer(1,ctx.sampleRate*5,ctx.sampleRate);
 const samples=air.getChannelData(0);
 for(let j=0;j<samples.length;j++)samples[j]=Math.random()*2-1;
 function noise(type,hz,q){
  const source=ctx.createBufferSource(),f=ctx.createBiquadFilter();
  source.buffer=air;source.loop=true;source.connect(f);f.type=type;f.Q.value=q;f.frequency.value=hz;
  const level=gain(input,0);f.connect(level);source.start(0,Math.random()*4);
  return level.gain
 }
 const surf=noise('lowpass',540,.6),hiss=noise('bandpass',2350,.74),hall=noise('bandpass',161,2.6);
 function voice(hz,t,peak,attack,duration,type='sine',end=hz){
  const o=ctx.createOscillator(),g=gain(input,0);o.type=type;
  o.frequency.setValueAtTime(hz,t);
  if(end!==hz)o.frequency.exponentialRampToValueAtTime(end,t+duration*.53);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(peak,t+attack);
  g.gain.exponentialRampToValueAtTime(.00001,t+duration);
  o.connect(g);o.start(t);o.stop(t+duration+.02);
  o.onended=()=>{o.disconnect();g.disconnect()}
 }
 const hz=n=>146.83*2**(n/12);
 function bell(f,t,g){
  voice(f,t,g,.014,2.85);voice(f*2.003,t,g*.24,.008,1.1);
  voice(f*3.99,t,g*.07,.004,.56)
 }
 const chords=[[0,7,14,17],[-5,4,7,14],[-9,0,7,12],[-2,5,9,16]];
 const tune=[19,null,17,14,null,null,16,19,null,21,null,14,12,null,16,19,null,null,17,14,null,9,null,12];
 let beat=0,next=0,wasComplete=false,lastStep=0,active=false;
 function mute(){master.gain.setTargetAtTime(0,ctx.currentTime,.025);active=false}
 function tick(enabled,p,observe,s,speed,wet,grounded){
  if(!enabled){if(active)mute();return}
  const now=ctx.currentTime;
  if(!active){active=true;master.gain.setTargetAtTime(.83,now,.14);next=now+.03}
  const pier=mall&&p.x< -15&&p.z< -4,pool=!mall||p.x>15&&p.z> -4;
  const theater=mall&&p.x< -15&&p.z>=-4;
  const water=pier||pool;
  const set=(param,v)=>param.setTargetAtTime(v,now,.45);
  const swell=.76+.18*Math.sin(now*.78)+.06*Math.sin(now*1.37);
  set(surf,(pier?.23:pool?.11:.032)*swell);
  set(hiss,water?(pier?.022:.033)*swell:.002);
  set(hall,water?.024:.087);set(room.gain,observe?.54:pool?.43:pier?.16:.25);
  if(!observe&&grounded&&speed>.6&&now>=lastStep){
   lastStep=now+(speed>4?.24:.36);
   if(wet)voice(420+Math.random()*90,now,.031,.007,.175,'sine',810);
   else voice(126,now,.036,.009,.135,'triangle',62)
  }
  if(observe&&s.complete&&!wasComplete){
   for(let i=0;i<3;i++)bell(293.66*2**s.voices[i].saved,now+i*.16,.058);
   voice(73.415,now,.095,.4,4)
  }
  wasComplete=observe&&s.complete;
  if(next<now)next=now+.012;
  if(next>now+.12)return;
  const t=next,i=beat%6,bar=Math.floor(beat/6)%4;
  const chord=chords[bar],notes=s.voices.filter(v=>v.held);
  if(!i)for(const [j,n] of chord.entries()){
   const f=hz(n)*(j===0?.5:1);
   voice(f,t+j*.048,(observe?.023:.048)/(1+j*.2),.69,5.5,'triangle');
   voice(f*1.003,t+j*.05,.019,.9,5.65)
  }
  if(observe){
   const f=146.83*2**(notes.length?notes[beat%notes.length].saved:s.pitch);
   bell(f*(i%2?2:1),t,.022+.022*(1-s.width));
   if(i%2===0)bell(f*3,t+.14,.014)
  }else{
   const n=tune[(beat+(pier?6:pool?12:0))%24];
   if(n!==null)bell(hz(n)*(theater?.5:1),t,.044);
   if(pool&&i===4)voice(710,t,.017,.005,.29,'sine',1210);
   if(pier&&i%2===1)bell(hz(chord[(i+1)%4]+24),t,.016)
  }
  beat++;next+=observe?.57-.22*s.pitch:pier?.42:pool?.62:.51
 }
 return {input,tick,mute}
}
