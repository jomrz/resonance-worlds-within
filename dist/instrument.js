import * as T from 'three';
const {sin,cos,hypot,exp,max,min}=Math;
export function instrument(world){
 const state={age:0,releaseAge:99,calm:0,pitch:.42,aim:0,width:.28,halfAngle:Math.acos(1-Math.LN2/(6*.28)),phase:0,k:2,voices:[],angle:0};
 let silent=true;const voices=[],tones=[0,3,5,7,10,12];
 function sound(ctx,enabled,bus){
  if(!enabled&&silent)return;silent=!enabled;
  if(!voices.length)for(let i=0;i<5;i++){
   const osc=ctx.createOscillator(),gain=ctx.createGain();
   gain.gain.value=0;osc.connect(gain).connect(bus||ctx.destination);osc.start();voices.push({osc,gain})
  }
  const now=ctx.currentTime,root=146.83*2**state.pitch;
  voices.forEach(({osc,gain},i)=>{
   const v=state.voices[i-2];
   const hz=i===0?root:i===1?root*2:v?146.83*2**(v.held?v.saved:v.tone)*(v.water?1:2):root;
   osc.frequency.setTargetAtTime(hz,now,.043);
   gain.gain.setTargetAtTime(enabled?(i===0?.055:i===1?.013:(v?.held ? .044 : (v?.answer||0)*.041)):0,now,.09)
  })
 }
 function enter(pos){
  const r=world.room(pos.z);
  state.aim=0;state.age=0;state.releaseAge=99;state.calm=0;state.complete=false;state.bloom=false;
  if(world.people){
   const distance=a=>a.root.position.distanceTo(pos);
   state.voices=world.people.filter(a=>a.role!=='still').sort((a,b)=>distance(a)-distance(b)).slice(0,3).map(a=>({
    x:a.root.position.x,y:a.y+1.53,z:a.root.position.z,tone:a.tone,water:a.role==='familiar',actor:a,power:0
   }));
   state.room=r;return
  }
  const choices=world.solids.filter(p=>p.r===r&&!p.bell);
  function nearest(list){
   return list.sort((a,b)=>hypot(a.x-pos.x,a.z-pos.z)-hypot(b.x-pos.x,b.z-pos.z))[0]
  }
  state.voices=[nearest(choices.filter(p=>p.u<0)),nearest(choices.filter(p=>p.u>0)),nearest(world.spray.filter(p=>p.r===r))||nearest([...world.spray])].map((p,i)=>({
   x:p.x,z:p.z,y:i===2?r.y+.7:max(r.y+1.6,pos.y+1),water:i===2,
   tone:tones[(i*2+r.i%2)%6]/12,power:0
  }));
  state.room=r
 }
 function beam(x,z){
  const d=hypot(x,z)||1;
  return .12+.88*exp(-(1-(x*sin(state.angle)-z*cos(state.angle))/d)*state.width*6)
 }
 function sample(x,z,energy=false){
  const dx=x-state.x,dz=z-state.z,d=hypot(dx,dz),a=beam(dx,dz);
  let re=a*cos(state.k*d),im=a*sin(state.k*d);
  for(const v of state.voices){
   const p=state.k*(v.travel+hypot(x-v.x,z-v.z))+v.drift/.59;
   re+=v.power*cos(p);im+=v.power*sin(p)
  }
  return energy?hypot(re,im):re*cos(state.phase)+im*sin(state.phase)
 }
 function tick(dt,pos,yaw){
  const s=state;s.x=pos.x;s.z=pos.z;s.angle=yaw+s.aim;
  s.age+=dt;s.releaseAge+=dt;
  s.k=1.28+2.86*s.pitch;s.phase+=dt*(3.6+4.7*s.pitch);
  for(const v of s.voices){
   if(v.actor){
    v.x=v.actor.root.position.x;v.z=v.actor.root.position.z;
    if(v.water)v.tone=s.pitch;
    else if(v.actor.role==='dreamer'&&!v.held&&!v.hold)v.tone=.62+.25*sin(s.phase*.31);
   }
   v.travel=hypot(v.x-pos.x,v.z-pos.z);
   v.drift??=0;v.hold??=0;
   const error=s.pitch-v.tone;
   const aimed=beam(v.x-pos.x,v.z-pos.z)>.54;
   v.match=s.age*6>=v.travel&&aimed&&Math.abs(error)<.048;
   if(!v.held){
    v.hold=min(1,max(0,v.hold+dt*(v.match?1.6:-3)));
    if(v.hold>=1){v.held=true;v.saved=v.tone;v.chime=true}
   }
   if(v.match||v.held)v.drift*=exp(-dt*5);
   else v.drift=Math.atan2(sin(v.drift+dt*error*13),cos(v.drift+dt*error*13));
   v.power=.065+.94*exp(-(((s.pitch-v.tone)/.12)**2))*(.38+.62*beam(v.x-pos.x,v.z-pos.z))
  }
  for(const v of s.voices){
   const strength=v.held ? .87 : (.12+.82*v.power);
   v.answer=strength*min(1,max(0,(s.age*6-v.travel)*2));
  }
  const held=s.voices.filter(v=>v.held).length;
  if(held===3&&!s.complete){s.complete=true;s.releaseAge=0;s.bloom=true}
  s.calm=T.MathUtils.damp(s.calm,s.complete?1:held*.105,3,dt);
  if(s.complete&&s.releaseAge>5){
   s.complete=false;
   for(const v of s.voices){v.held=false;v.hold=0}
  }
  for(const v of s.voices)if(v.actor)v.actor.power=v.power;
  for(const p of s.room.strings){
   if(hypot(pos.x-p.x,pos.z-p.z)<p.radius+.32&&Math.abs(pos.y-p.y)<2.15)continue;
   const strength=min(1,sample(p.x,p.z,true)/1.75);
   const target=p.rest+(p.first?3.96*strength:1.14*(strength-.5));
   p.y=T.MathUtils.damp(p.y,target,4,dt);p.node.position.y=p.y;
   p.node.material.emissiveIntensity=.12+strength*.8;
   p.energy=strength
  }
 }
 return {state,tick,enter,sample,sound}
}
