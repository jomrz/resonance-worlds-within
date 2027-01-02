import * as T from 'three'
import {lesson} from './lesson.js?v=103'
const {sin,cos,min,max,hypot,PI,exp}=Math,clamp=T.MathUtils.clamp
const $=id=>document.getElementById(id),touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0
if(touch)document.documentElement.classList.add('touch')
const seed=new URLSearchParams(location.search).get('seed')||'221332'
$('home').href+='&seed='+encodeURIComponent(seed)
const renderer=new T.WebGLRenderer({antialias:true}),camera=new T.PerspectiveCamera(74,1,.022,65)
document.body.prepend(renderer.domElement)
function resize(){
 renderer.setPixelRatio(min(devicePixelRatio,touch?1.35:1.65))
 renderer.setSize(innerWidth,innerHeight)
 camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
}
resize();addEventListener('resize',resize)
const below=new T.Scene()
below.background=new T.Color(0x637982)
const clock={value:0},pulse={value:-20},origin={value:new T.Vector3()},depth={value:0}
const concrete=new T.ShaderMaterial({
 side:T.DoubleSide,uniforms:{clock,pulse,origin,depth},
 vertexShader:`
 varying vec3 P;varying vec2 U;varying float K;
 attribute float kind;
 void main(){P=position;U=uv;K=kind;gl_Position=projectionMatrix*modelViewMatrix*vec4(P,1.);}
 `,
 fragmentShader:`
 varying vec3 P;varying vec2 U;varying float K;
 uniform float clock,pulse,depth;uniform vec3 origin;
 float hash(vec2 p){vec3 a=fract(p.xyx*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
 float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
 void main(){
 vec2 p=vec2(P.x+.63*P.z,P.y+.8*P.z);
 float d=distance(P,cameraPosition),t=clock*.48;
 vec3 N=abs(normalize(cross(dFdx(P),dFdy(P))));
 vec2 stone=N.y>.6?P.xz:(N.x>N.z?P.zy:P.xy);
 float grain=(noise(p*2.)-.5)*.032+(noise(stone*19.)-.5)*.025+(noise(stone*130.)-.5)*.044;
 float rim=min(U.y,1.-U.y);if(P.z<0.&&abs(K-1.)>.4)rim=.45;
 float light=.83-.21*exp(-rim*17.)+.05*sin(P.y*2.+P.z*.61+P.x*.38);
 if(K<.5)light-=.12;
 else if(K<1.5)light+=.12*(U.y-.4);
 else light+=.07;
 float wet=depth*depth*(1.-.81*smoothstep(7.,17.,-P.z));
 float wave=sin(p.x*4.+sin(p.y*3.+t)+t)+sin(p.y*5.+noise(p*1.4-t*.4)*4.-t);
 float ripple=pow(max(0.,1.-abs(wave)*.47),6.);
 light*=.82+.18*smoothstep(0.,.24,rim);
 light+=.059*(1.-depth)*smoothstep(.23,.97,cos(P.x*.71+P.y*.53+P.z*.37));
 vec3 col=mix(vec3(1.,.987,.94),vec3(.63,.79,.84),depth)*(light+grain);
 col+=vec3(.4,.88,1.)*wet*(ripple*.14+.032*wave)*smoothstep(.3,2.,K+U.y*.6);
 if(P.z<0.&&P.z> -7.01&&P.y<2.&&P.y>0.&&K>.5&&K<1.5)
 col-=.115*exp(-abs(P.y-1.76+noise(p*12.)*.014)*65.);
 col*=mix(1.,.47,smoothstep(1.,12.,d)*(.38+depth*.62));
 float age=clock-pulse;
 float r=distance(P,origin);
 col+=vec3(.22,.68,.83)*max(0.,1.-age*.36)*(exp(-abs(r-age*6.)*6.)+.55*exp(-abs(r+age*5.-10.)*9.));
 gl_FragColor=vec4(col,1.);
 }`
})
// Each cross section is square. The same radius and width constrain the player.
const verts=[],uv=[],kinds=[]
function face(a,b,c,d,k){
 for(const v of [a,b,c,a,c,d])verts.push(...v)
 uv.push(0,0,1,0,1,1,0,0,1,1,0,1)
 for(let i=0;i<6;i++)kinds.push(k)
}
const top=PI*5.5,R=a=>3.5+.025*a*a,W=a=>1.25+.047*a
function point(a,l,y=0){
 const r=R(a)+l
 return [r*cos(a)-3.5,.93*a+y,r*sin(a)]
}
function section(a){
 let w=W(a)
 return [point(a,-w),point(a,w),point(a,w,w*2),point(a,-w,w*2)]
}
let last=section(0)
for(let i=1;i<=640;i++){
 const next=section(top*i/640)
 for(let j=0;j<4;j++){
  let n=(j+1)%4
  face(last[j],next[j],next[n],last[n],j===3?1:j)
 }
 last=next
}
face(...last,1)
// A dry chamber with a high tide mark. Two paths reconnect beyond the narrow throat.
function wall(x,z,X,Z,h,base=0){face([x,base,z],[X,base,Z],[X,h,Z],[x,h,z],1)}
function slab(x,z,X,Z,y,k){face([x,y,z],[X,y,z],[X,y,Z],[x,y,Z],k)}
const H=3.8
slab(-4,0,4,-7,0,0);slab(-4,0,4,-7,H,2)
for(let s of [-1,1]){
 wall(4*s,0,4*s,-7,H);wall(4*s,0,1.25*s,0,H)
 wall(4*s,-7,.9*s,-7,H)
}
wall(-1.25,0,1.25,0,H,2.5);wall(-.9,-7,.9,-7,H,2.15)
const cells=new Map(),key=(i,j)=>i+','+j
function hall(x,z,X,Z,h){
 for(let i=x;i<=X;i++)for(let j=z;j<=Z;j++)cells.set(key(i,j),{i,j,h})
}
hall(-1,0,1,4,2.15)
hall(-7,4,6,5,1.94)
hall(-7,6,-6,12,1.78)
hall(5,6,6,8,1.83)
hall(2,8,5,9,1.68)
hall(2,10,3,12,1.57)
hall(-7,12,3,13,1.49)
hall(-3,14,-2,17,1.31)
hall(-3,17,2,17,1.13)
hall(2,18,2,21,1.02)
hall(-2,21,2,21,.91)
hall(-2,22,-2,24,.78)
const cell=(x,z)=>cells.get(key(Math.round(x/.6),Math.floor((-7-z)/.6)))
for(const {i,j,h} of cells.values()){
 let x=i*.6-.3,z=-7-j*.6
 slab(x,z,x+.6,z-.6,0,0);slab(x,z,x+.6,z-.6,h,2)
 for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1]]){
  if(!j&&dj===-1)continue
  let base=cells.get(key(i+di,j+dj))?.h||0
  if(base>=h)continue
  let a=x+(di===1?.6:0),b=z-(dj===1?.6:0)
  wall(a,b,a+(di?0:.6),b-(dj?0:.6),h,base)
 }
}
const geo=new T.BufferGeometry()
for(const [name,data,n] of [['position',verts,3],['uv',uv,2],['kind',kinds,1]])geo.setAttribute(name,new T.Float32BufferAttribute(data,n))
below.add(new T.Mesh(geo,concrete))

const upstairs=lesson(renderer,camera,$('eye'),clear,thud)
const student={}
const schoolStart=['forest','school','gym','commons','resort','court'].some(key=>new URLSearchParams(location.search).has(key))
let mode=schoolStart?'school':'ramp',a=top-.65,l=0,x=0,z=0,yaw=0,pitch=-.095,eye=1.47,step=0,arrival=-100
const keys=new Set()
let sx=0,sy=0,drag,stick,dx,dy
let audio,bus,filter,pressure,voices,formant
let lastStep=-1
function schoolSound(t,x,z){
 const indoors=!upstairs.outside
 const crowd=indoors?Math.exp(-Math.abs(x+3)*.22-Math.abs(z+6)*.13):0
 const now=audio.currentTime
 const syllables=.45+.25*sin(t*17)+.19*sin(t*28)+.09*sin(t*41)
 voices.gain.setTargetAtTime(crowd*syllables*.068,now,.046)
 formant.frequency.setTargetAtTime(620+180*sin(t*7)+85*sin(t*15),now,.04)
 const step=Math.floor(t*1.72)
 if(indoors&&step!==lastStep&&Math.abs(x)<2.6){
  const distance=Math.abs(z+9-12*sin(t*.119))
  const foot=audio.createOscillator(),level=audio.createGain()
  foot.frequency.setValueAtTime(155,now)
  foot.frequency.exponentialRampToValueAtTime(73,now+.095)
  level.gain.setValueAtTime(.038/(1+distance*.32),now)
  level.gain.exponentialRampToValueAtTime(.0001,now+.15)
  foot.connect(level).connect(audio.destination)
  foot.start(now);foot.stop(now+.16)
 }
 lastStep=step
}
function audioStart(){
 audio=new AudioContext()
 bus=audio.createGain();bus.gain.value=0;bus.connect(audio.destination)
 const noise=audio.createBuffer(1,audio.sampleRate*4,audio.sampleRate)
 const data=noise.getChannelData(0)
 for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
 const src=audio.createBufferSource();src.buffer=noise;src.loop=true
 filter=audio.createBiquadFilter();filter.type='lowpass';filter.frequency.value=160
 src.connect(filter).connect(bus);src.start()
 voices=audio.createGain();voices.gain.value=0
 formant=audio.createBiquadFilter();formant.type='bandpass';formant.Q.value=4
 src.connect(formant).connect(voices).connect(audio.destination)
 pressure=audio.createOscillator();pressure.frequency.value=57
 let gain=audio.createGain();gain.gain.value=.083
 pressure.connect(gain).connect(bus);pressure.start()
}
$('sound').onclick=()=>{
 if(!audio)audioStart()
 if($('sound').textContent==='Sound off'){audio.resume();$('sound').textContent='Sound on'}
 else{audio.suspend();$('sound').textContent='Sound off'}
}
function thud(force){
 if(!audio||audio.state!=='running')return
 const time=audio.currentTime
 for(let i=0;i<3;i++){
  let osc=audio.createOscillator(),gain=audio.createGain(),t=time+i*(.09+depth.value*.09)
  osc.frequency.setValueAtTime(force?225:116,t);osc.frequency.exponentialRampToValueAtTime(force?68:49,t+.12)
  gain.gain.setValueAtTime((force?.21:.11)*(.29**i),t)
  gain.gain.exponentialRampToValueAtTime(.0001,t+(force?.77:.15))
  osc.connect(gain).connect(audio.destination);osc.start(t);osc.stop(t+.8)
 }
}
// Flood from the last cell so either branch can be followed without crossing walls.
const goal=cells.get(key(-2,24)),queue=[goal]
goal.next=null
for(const c of queue){
 for(const [di,dj] of [[0,-1],[1,0],[-1,0],[0,1]]){
  const n=cells.get(key(c.i+di,c.j+dj))
  if(n&&n.next===undefined){n.next=c;queue.push(n)}
 }
}
const thread=new T.Mesh(new T.BufferGeometry(),new T.MeshBasicMaterial({
 color:0x87fff1,transparent:true,depthWrite:false,blending:T.AdditiveBlending
}))
thread.visible=false;below.add(thread)
function trace(){
 thread.visible=false
 if(mode!=='room')return
 const points=[new T.Vector3(x,.042,z)]
 if(z> -7)points.push(new T.Vector3(0,.042,-6.75))
 for(let c=cell(x,z)||cells.get(key(0,0));c;c=c.next){
  const v=new T.Vector3(c.i*.6,.042,-7.3-c.j*.6)
  if(v.distanceTo(points.at(-1))>.025)points.push(v)
 }
 if(points.length<2)return
 const path=new T.CatmullRomCurve3(points)
 thread.geometry.dispose()
 thread.geometry=new T.TubeGeometry(path,points.length*5,.018,5,false)
 thread.visible=true
}
function send(){
 trace()
 pulse.value=clock.value;origin.value.copy(camera.position);thud(true)
}
$('eye').onclick=()=>{if(mode!=='school')send()}
$('eye').onpointerdown=e=>{if(mode==='school'){$('eye').setPointerCapture(e.pointerId);upstairs.hold(true)}}
$('eye').onlostpointercapture=()=>upstairs.hold(false)
addEventListener('keyup',e=>{if(['KeyE','Space'].includes(e.code))upstairs.hold(false)})
addEventListener('keydown',e=>{
 if(mode==='school'&&e.code==='Escape')upstairs.skip()
 if(mode==='school'&&['KeyE','Space'].includes(e.code)){e.preventDefault();if(!e.repeat)upstairs.hold(true);return}
 if(e.target.matches('button,a')&&e.code==='Enter')return
 if(mode!=='school'&&(e.code==='Space'||e.code==='KeyF')){e.preventDefault();if(!e.repeat)send()}
 keys.add(e.code)
})
addEventListener('keyup',e=>keys.delete(e.code))
function clear(){upstairs.hold(false);keys.clear();drag=stick=undefined;sx=sy=0;$('nub').style.transform='none'}
addEventListener('blur',clear);document.addEventListener('visibilitychange',clear)
const canvas=renderer.domElement
canvas.onpointerdown=e=>{
 canvas.setPointerCapture(e.pointerId);drag=e.pointerId;dx=e.clientX;dy=e.clientY
}
canvas.onpointermove=e=>{
 if(e.pointerId!==drag)return
 yaw-=(e.clientX-dx)*.005;pitch=clamp(pitch-(e.clientY-dy)*.004,-1.3,1.25)
 dx=e.clientX;dy=e.clientY
}
canvas.onlostpointercapture=()=>drag=undefined
const joy=$('stick')
joy.onpointerdown=e=>{stick=e.pointerId;joy.setPointerCapture(stick);joy.onpointermove(e)}
joy.onpointermove=e=>{
 if(e.pointerId!==stick)return
 const b=joy.getBoundingClientRect(),u=e.clientX-b.left-55,v=e.clientY-b.top-55
 let r=max(36,hypot(u,v));sx=u/r;sy=-v/r
 $('nub').style.transform='translate('+sx*35+'px,'+(-sy*35)+'px)'
}
joy.onlostpointercapture=()=>{stick=undefined;sx=sy=0;$('nub').style.transform='none'}
function fits(u,v){
 if(v>0)return Math.abs(u)<1.24
 if(v>=-7)return Math.abs(u)<4
 return !!cell(u,v)
}
function legal(u,v){
 for(let i of [-.114,.114])for(let j of [-.114,.114])if(!fits(u+i,v+j))return false
 return true
}
function move(forward,right){
 const f=cos(yaw)*forward+sin(yaw)*right,r=-sin(yaw)*forward+cos(yaw)*right
 if(mode==='ramp'){
  a=clamp(a-f/(R(a)+l),0,top-.05)
  l=clamp(l+r,.16-W(a),W(a)-.16)
  if(!a){mode='room';x=l;z=-.01}
 }else if(mode==='room'){
  if(legal(x+r,z))x+=r
  if(legal(x,z-f))z-=f
  if(z>0){mode='ramp';a=z/3.5;l=x}
  if(z< -21.55){
   mode='school';x=0;z=3;yaw=0;pitch=-.02;eye=1.51;arrival=clock.value
   clear();$('eye').hidden=true
  }
 }else{
  x=clamp(x+r,-1.84,1.84);z=clamp(z-f,-24.2,6.2)
 }
}
let prev=performance.now()
function frame(now){
 const dt=clamp((now-prev)/1000,0,.05);prev=now
 const t=clock.value+=dt
 const k=name=>Number(keys.has(name))
 let f=k('KeyW')+k('ArrowUp')-k('KeyS')-k('ArrowDown')+sy,r=k('KeyD')-k('KeyA')+sx
 yaw+=dt*2*(k('ArrowLeft')-k('ArrowRight'))
 if(mode==='school'){
  Object.assign(student,{x,z,yaw,pitch})
  let msg=upstairs.update(student,dt,t,f,r,k('ShiftLeft')||sy>.9,touch)
  ;({x,z,yaw,pitch}=student)
  $('tip').hidden=!msg
  if($('tip').textContent!==msg)$('tip').textContent=msg
  if(audio){
   schoolSound(t,x,z)
   filter.frequency.setTargetAtTime(upstairs.outside?1600+340*sin(t*.91):950,audio.currentTime,.17)
   pressure.frequency.setTargetAtTime(upstairs.outside?64:120,audio.currentTime,.17)
   bus.gain.setTargetAtTime(upstairs.outside?.088:.054,audio.currentTime,.17)
  }
  requestAnimationFrame(frame);return
 }
 const mag=hypot(f,r),pace=mode==='room'&&z< -6.8?1.55:((k('ShiftLeft')||sy>.9)?5.5:3.25)
 const distance=pace*dt/max(1,mag)
 const before=step
 if(mag>.06){
  const steps=Math.ceil(distance*mag/.045)
  for(let i=0;i<steps;i++){
   const old=mode,ox=x,oz=z,oa=a,ol=l
   move(f*distance/steps,r*distance/steps)
   if(old!==mode)break
   step+=mode==='ramp'?hypot((a-oa)*R(a),l-ol):hypot(x-ox,z-oz)
  }
 }
 if(Math.floor(before/.83)!==Math.floor(step/.83))thud(false)
 const schoolNow=mode==='school',ramp=mode==='ramp'
 const h=mode==='room'?min(...[0,.22,-.22].flatMap(i=>[0,.22,-.22].map(j=>cell(x+i,z+j)?.h||H))):H
 eye+= (min(1.51,h*.62)-eye)*(1-exp(-16*dt))
 eye=min(eye,(cell(x,z)?.h||H)-.1)
 const y=eye+.011*sin(step*7.57)
 if(ramp)camera.position.set(...point(a,l,y))
 else camera.position.set(x,y,z)
 camera.rotation.set(pitch,yaw+(ramp?-a+.32*min(1,a):0),0,'YXZ')
 depth.value=schoolNow?0:ramp?1-a/top:1
 if(audio){
  filter.frequency.setTargetAtTime(schoolNow?950:150+depth.value**4*(510+sin(t*.8)*125),audio.currentTime,.19)
  pressure.frequency.setTargetAtTime(schoolNow?120:61-17*depth.value,audio.currentTime,.2)
  bus.gain.setTargetAtTime(schoolNow?.054:.21+.33*depth.value,audio.currentTime,.2)
 }
 let msg=schoolNow?(t-arrival<4?'The school':''):ramp&&a>top-1.8?(touch?'Move with the stick · Drag to look':'WASD to walk · Drag to look · Shift to run'):mode==='room'&&z< -8&&z> -10?(touch?'Drag to turn':'Drag or use ← → to turn'):''
 $('tip').hidden=!msg
 if($('tip').textContent!==msg)$('tip').textContent=msg
 if(thread.visible){
  const age=t-pulse.value,g=thread.geometry
  g.setDrawRange(0,min(g.index.count,30*Math.floor(age*90)))
  thread.material.opacity=.91*(1-T.MathUtils.smoothstep(age,3,5))
  if(age>5)thread.visible=false
 }
 if(!schoolNow)renderer.render(below,camera)
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame)

