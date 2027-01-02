import {shafts,pools as lightPools} from './air.js?v=90'
import * as T from 'three';
import {GLTFLoader} from './GLTFLoader.js';
import {contacts} from './contacts.js?v=36';
const $=id=>document.getElementById(id),V=T.Vector3,pi=Math.PI,tau=pi*2,{sin,cos,abs,max,min,hypot}=Math,clamp=T.MathUtils.clamp;
const seed=clamp(Math.floor(+new URLSearchParams(location.search).get('seed')||Math.random()*899999+100000),1,999999);
import {mall} from './mall.js?v=100';
const shopping=new URLSearchParams(location.search).get('world')==='mall';
const visit=(m,n)=>location.search='?world='+(m?'mall':'baths')+'&seed='+n+(location.search.includes('bubble=0')?'&bubble=0':'');
$('switch').onclick=()=>visit(!shopping,seed);
if(shopping){
 document.body.classList.add("mall");
 document.title='Resonance • Mall World';
 document.querySelectorAll('h1').forEach(h=>h.textContent='Mall World');
 $('switch').textContent='Visit the Baths';
 $('guide').textContent='Walk down the stopped escalator';
 $('load').textContent='Opening Crystal Mall…';
 const paras=$('menu').querySelectorAll('p');
 paras[0].textContent='Hold a sign near the center of the view and watch the letters. Drag down to look over the edge. Go downstairs. Enter the cinema or pool opposite it. Both wings loop to the food court. Match the doormen’s note in Observe. Look back at the figures below. Beyond the food court, a turquoise doorway leads to the Baths.';
 paras[1].textContent='Observe the people around you. Drag sideways to aim the fan and vertically to tune. Hold a matching note until its ring fills. Gather three gold voices to still the waves. Use the slider or [ and ] to change width. Some are silent. One always matches you.';
}
let n=seed;function rand(){n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}
$('seed').value=seed;$('dream').onclick=()=>$('menu').showModal();$('close').onclick=()=>$('menu').close();
$('new').onclick=()=>visit(shopping,Math.floor(100000+899999*Math.random()));
$('open').onclick=()=>visit(shopping,+$('seed').value||seed);
const canvas=document.createElement('canvas'),context=canvas.getContext('webgl2',{antialias:true});
import {signal,advance} from './observer.js?v=62';
const flightTone=signal();
import {vision} from './resonance.js?v=75';
import {floatingSheet} from './float.js';
import {chart,view} from './atlas.js?v=19';
const flat=context?null:chart(canvas);
if(flat){const help=$('menu').querySelector('p');help.textContent=help.textContent.replace('Drag upward to see the vaults. ','')}
const renderer=context?new T.WebGLRenderer({canvas,context}):{setPixelRatio(){},setSize(w,h){canvas.width=w;canvas.height=h}};
const overlay=document.createElement('canvas');
overlay.style.pointerEvents='none';overlay.hidden=true;document.body.prepend(canvas,overlay);renderer.setPixelRatio(min(devicePixelRatio,1.55));
const scene=new T.Scene(),camera=new T.PerspectiveCamera(68,1,.09,150),over=new T.OrthographicCamera(-1,1,1,-1,.1,160);
scene.background=new T.Color(0x062441);scene.fog=new T.FogExp2(0x0a4968,.022);
scene.add(new T.HemisphereLight(0xb6eaff,0x4183a7,1.83));
const sun=new T.DirectionalLight(0xffecc9,2.3);sun.position.set(12,26,9);scene.add(sun);
import {score} from './score.js?v=26';
let soundtrack,wetSteps=false;
let audio,on=false,time=0,map=false,charge=null,yaw=0,tilt=.24,guideUntil=7;
function tiltBy(delta){
 tilt=clamp(tilt+delta,-1.29,1.51)
}
function hint(msg,len=4){$('guide').textContent=msg;guideUntil=time+len}
function note(i,v=.11){
 if(!on)return;let f=196*[1,1.125,1.25,1.5,1.667,2,2.25,2.5,3][i%9];
 for(let k of [1,2.005,3.01]){
 let o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime;o.frequency.value=f*k;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v/(k*k),t+.018);g.gain.exponentialRampToValueAtTime(.0001,t+2.8/k);o.connect(g).connect(soundtrack.input);o.start();o.stop(t+3)}}
$('audio').onclick=()=>{audio??=new AudioContext();audio.resume();soundtrack??=score(audio,shopping);on=!on;if(!on)soundtrack.mute();$('audio').textContent=on?'Sound on':'Sound off';note(3)};
const rings=Array.from({length:7},()=>new T.Vector4(0,0,-100,0));
const clock={value:0},tint=rand();
import {lagoon} from './lagoon.js?v=36';
const pools=lagoon(clock,rings,tint),water=pools.water;
import {cascades} from './cascade.js?v=36';
const falls=cascades(clock);
const neon=c=>new T.MeshBasicMaterial({color:c});
const star=neon(0xffe1a2),foam=neon(0x95fffa);
function mesh(geo,m,x,y,z){let o=new T.Mesh(geo,m);o.position.set(x,y,z);scene.add(o);return o}
const glowCanvas=document.createElement('canvas');glowCanvas.width=glowCanvas.height=96;
let g=glowCanvas.getContext('2d'),gr=g.createRadialGradient(48,48,0,48,48,48);gr.addColorStop(0,'#fff');gr.addColorStop(.23,'#ffffff56');gr.addColorStop(1,'#ffffff00');g.fillStyle=gr;g.fillRect(0,0,96,96);
const glowTex=new T.CanvasTexture(glowCanvas);
function glow(o,c,size){let a=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:c,blending:T.AdditiveBlending,transparent:true,depthWrite:false}));o.add(a);a.scale.setScalar(size);return a}
const orbs=[0xffc14d,0x52fff1,0xe9a1ff].map((c,i)=>{
 const o=mesh(new T.SphereGeometry(.16,16,12),neon(c),0,0,0);glow(o,c,shopping?1.05:1.4).material.opacity=shopping?.36:1;o.userData.index=i;return o});
const blue=new T.Group();scene.add(blue);let mixer,idle,walk;
const pos=blue.position,move=new T.Vector2(),keys=new Set();
import {spiral} from './spiral.js?v=89';
const deepBath=!flat&&!shopping&&new URLSearchParams(location.search).get('layout')!=='classic';
import {halls} from './halls.js';
import {physics} from './physics.js?v=25';
import {rig} from './poses.js?v=32';
const world=shopping?mall(scene,seed,rings):deepBath?spiral(scene,rand,water,falls,pos):halls(scene,rand,water,falls),{rooms,room,pads,bells,solids,spray,first,last}=world,body=world.body||physics(world);
if(shopping&&!flat){
 renderer.toneMapping=T.ACESFilmicToneMapping;
 // Fixed architecture only. The same depth map is reused during play.
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
 renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
 renderer.domElement.addEventListener('webglcontextrestored',()=>{renderer.shadowMap.needsUpdate=true})
}
if(deepBath)$('menu').querySelector('p').textContent='Nine terraces circle an open shaft. Follow the gold steps to the sloping wall walk, or leap into the deep pool. Swim to the end of the walk to climb back up. Hold Rise or R for a short lift. Hold Jump through landing to float.'
const airLight=new T.Group();scene.add(airLight)
if(shopping){
 const skylights=[],patches=[]
 for(let j=-4;j<=4;j++){
  const z=j*8
  skylights.push([[2.5,13.4,z+3.7],[-1.65,-.22,z-1.8],.9,2.48,.048])
  patches.push([-1.64,.038,z-1.93,5,3.6,.081,.12])
 }
 shafts(airLight,skylights,0xffe8bb)
 lightPools(airLight,patches,0xffda99,true)
}else if(deepBath){
 const shaftsBelow=[]
 for(let j=-3;j<=3;j++)for(let k=-3;k<=3;k++){
  if((j*3+k+12)%4!==0)continue
  const x=j*6.4,z=k*6.4
  shaftsBelow.push([[x+3,9.16,z-2],[x-2,-3.8,z+2],.53,2.27,.115])
  shaftsBelow.push([[x+4.22,9.16,z-2],[x-.78,-3.8,z+2],.19,.74,.064])
 }
 shafts(airLight,shaftsBelow,0xa9e4e9)
 sun.intensity=1.93
 scene.children.find(o=>o.isHemisphereLight).intensity=1.61
}
const fx=contacts(scene);
let lastContact=-1,lift=null;
const surface=z=>room(z).y;
const river=z=>room(z).x+3.55*sin(z*.255+tint*tau);
for(const l of world.lamps){
 const o=new T.Group();o.position.set(l.u,l.y,l.z);l.r.group.add(o);glow(o,0xffb84a,3.27)}
if(!shopping)pools.setup(scene,rooms);
const vel=new T.Vector2(),timer=new T.Clock(),geo=new T.BufferGeometry(),dots=new T.BufferAttribute(new Float32Array(1600*3),3);
geo.setAttribute('position',dots);
const mist=new T.Points(geo,new T.PointsMaterial({map:glowTex,size:.145,color:0xbbffff,transparent:true,opacity:.72,depthWrite:false,blending:T.AdditiveBlending}));
mist.frustumCulled=false;if(!shopping)scene.add(mist);
const shadow=mesh(new T.PlaneGeometry(2.2,1.52),new T.MeshBasicMaterial({map:glowTex,color:0x021024,transparent:true,opacity:.95,depthWrite:false}),0,0,0);shadow.rotation.x=-pi/2;
const samples=Array.from({length:dots.count},()=>[rand(),rand(),rand()]);
function particles(){
 const nearby=spray.filter(f=>(!deepBath||abs(pos.y-f.y)<12)&&hypot(f.x-pos.x,f.z-pos.z)<32);
 for(const f of spray)f.base.visible=abs(f.z-pos.z)<50;
 samples.forEach(([a,b,c],i)=>{
 if(i<830&&nearby.length){
  const f=nearby[i%nearby.length],u=(b+time/(.42+.49*c))%1;
  const side=(a-.5)*f.w+.63*u*sin(73*b),out=.55+(.58+1.41*b)*u;
  const lift=(.42+.49*c)**2*5.8*u*(1-u);
  dots.setXYZ(i,f.x+side*cos(f.angle)+out*sin(f.angle),f.y+.09+lift,f.z-side*sin(f.angle)+out*cos(f.angle))}
 else if(i<1250&&!deepBath){const z=first.z0-(a*80+time*1.7)%80+80*Math.round((pos.z-first.z0+(a*80+time*1.7)%80)/80);dots.setXYZ(i,river(z)+(b-.5)*2.3,surface(z)+.075+c*.08,z)}
 else {let z=80*a+80*Math.round((pos.z-80*a)/80);dots.setXYZ(i,room(z).x+28*b-14,18*c+.4*sin(c*50+time)+surface(z),z)}
 });dots.needsUpdate=true}
// A few overlapping wisps catch the light just above each cascade.
const wisps=[];
if(!flat)for(const f of spray){
 for(let i=0;i<4;i++){
  const o=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:i===1?0xffe5b7:0x94efff,blending:T.AdditiveBlending,transparent:true,depthWrite:false}));
  f.r.group.add(o);wisps.push({f,o,i})
 }
}
const spirit=flat?null:vision(renderer,scene,camera,overlay),sheet=floatingSheet(scene);
let rising=null;
let blend=0,held=null,catchUntil=-1,floatHeight=0,headingRate=0;

function catchRing(){
 held=null;sheet.start();catchUntil=-1;air=false;vy=0;floatHeight=pos.y+1.36;note(7,.08);hint('Gentle movement keeps the sheet smooth',3)
}
import {instrument} from './instrument.js?v=28';
const music=instrument(world),tone=music.state;
let riseLimit=0,ready=true;
function listen(){
 let count=0,target=null,best=Infinity;
 const forward=tone.angle-tone.aim;
 for(const [i,v] of tone.voices.entries()){
  const dot=$('tone'+i),marker=$('echo'+i);
  const dir=Math.atan2(v.x-pos.x,pos.z-v.z)-forward;
  marker.setAttribute('cx',23*sin(dir));marker.setAttribute('cy',-23*cos(dir));
  marker.setAttribute('fill',v.held?'#ffd16c':'#bcffff');
  dot.style.background=v.held?'#ffce71':v.match?'white':'#86fff7';
  dot.style.opacity=v.held?1:.67;
  dot.style.transform='translate(-50%,-50%) scale('+(1+v.hold*.55)+')';
  dot.style.left=(v.held?v.saved:v.tone)*100+'%';
  if(v.chime){note([0,2,4][i],.072);v.chime=false}
  if(v.held){count++;continue}
  const gap=Math.abs(v.tone-tone.pitch);
  if(gap<best){best=gap;target=v}
 }
 if(tone.bloom){
  tone.bloom=false;note(5,.094);
  if(shopping)world.pulse(time,pos);
 }
 let msg='In harmony';
 if(target){
  const a=Math.atan2(target.x-pos.x,pos.z-target.z)-tone.angle;
  const turn=Math.atan2(sin(a),cos(a));
  msg=Math.abs(turn)>tone.halfAngle?(turn>0?'Aim right →':'← Aim left'):
   target.match?'Hold this note':target.tone>tone.pitch?'↑ Tune higher':'↓ Tune lower';
 }
 const label=(tone.age<2.4&&!count?'Aim sideways · Tune up or down':msg)+'  ·  '+count+' / 3';
 if($('guide').textContent!==label)$('guide').textContent=label;
 guideUntil=time+1
}
function adjust(dx,dy){
 tone.pitch=clamp(tone.pitch+dy,0,1);tone.aim=clamp(tone.aim+dx,-Math.PI,Math.PI)
}
const spread=$('spread');
function adjustWidth(){
 const n=+spread.value/100;
 // Spread the useful angles across the entire slider travel.
 const w=tone.halfAngle=Math.PI*Math.pow(Math.acos(1-Math.LN2/6)/Math.PI,n);
 tone.width=n===0?0:Math.LN2/(6*(1-Math.cos(w)));
 const x=25*Math.sin(w),y=-25*Math.cos(w);
 $('sector').setAttribute('d',n===0?'M0 -25A25 25 0 1 1 0 25A25 25 0 1 1 0 -25Z':
  'M0 0L'+(-x)+' '+y+'A25 25 0 '+(w>Math.PI/2?1:0)+' 1 '+x+' '+y+'Z');
 const label=(n===0?'All around':w>1.24?'Wide':w>.72?'Medium':'Narrow')+' · '+Math.round(w*360/Math.PI)+'°';
 $('aperture').textContent=label;spread.setAttribute('aria-valuetext',label)
}
spread.oninput=adjustWidth;adjustWidth();
spread.onpointerup=()=>spread.blur();

let paddle=0;
let ringIndex=0,focus=0,arm=0,thrust=0,launch=null,air=false,vy=0,landing=0,swim=false,speed=0,animateBlue,step=0,joystick=null,drag=null;
import {followCamera} from './follow.js?v=24';
let liftView=0,boom=6;
const follow=followCamera(),pivot=new V();
function recenter(){if(!map){drag=null;follow.center()}}
$('center').onclick=recenter;
import {membrane} from './bubble.js?v=62'
const bubble=deepBath&&new URLSearchParams(location.search).get('bubble')!=='0'?membrane(scene,world,blue,hint,wave,fx):null
if(bubble){
 const ps=$('menu').querySelectorAll('p')
 ps[0].textContent='Space forms a bubble. Aim with the mouse or drag, then hold W to fly where you look. WASD steers. Release to hover. Click or tap Pulse to mend the film. Space bursts in the direction of stretch. Press again in midair to catch yourself.'
 ps[1].textContent='E reveals echoes and a gold launch arrow. Sharp turns and waterfalls strain the bubble. Pulse on gold for a stronger repair. Q jumps on foot. Drag to look on foot. Escape releases the mouse.'
 if(navigator.maxTouchPoints){
 ps[0].textContent='Move with your left thumb. Drag the scenery with your right thumb to look around. Tap Bubble, aim up or down and push the stick forward to fly. Release the stick to hover.'
 ps[1].textContent='Tap Pulse to repair the bubble. Tap Observe to see your launch direction, then Burst to launch. Tap Bubble again in midair to catch yourself.'
 }
 $('pulse').firstChild.textContent=String.fromCodePoint(9678)
}
let coast=0,fallDistance=0
const fronts=Array.from({length:3},()=>new T.Vector4(0,0,0,-99))
function refract(){fronts.unshift(fronts.pop().set(pos.x,pos.y+.91,pos.z,time))}
function home(){
 resetInput();
 fallDistance=0;fronts.forEach(v=>v.w=-99);animateBlue?.reset?.()
 bubble?.reset();coast=0
 liftView=0;boom=6;follow.reset(shopping?world.spawn[1]:.44);
 ready=true;rising=null;lift=null;sheet.stop();catchUntil=-1;held=null;
 if(shopping)pos.set(...world.spawn);else pos.set(first.x,.44,11);if(deepBath){pos.set(...world.spawn);world.level=0;follow.reset(0);hint(bubble&&navigator.maxTouchPoints?"Left stick to move / Drag to look / Tap Bubble to fly":bubble?"Space: bubble or burst / Look + W: fly / Click: mend":"Deep Spiral - Follow the gold steps to the wall walk",6)}yaw=deepBath?1.89:0;tilt=shopping?.31:deepBath?.32:.145;blue.rotation.y=pi-yaw;move.set(0,0);vel.set(0,0);air=false;vy=0;launch=null;swim=false}
home();$('home').onclick=()=>{home();if(map)setMap(false);$('menu').close()};
function wave(x,z,power=1){
 const slot=ringIndex++%rings.length;water.uniforms.heights.value[slot]=surface(z);rings[slot].set(x,z,time,power);
 for(let el of [...bells,...pads]){
  const d=hypot(el.x-x,el.z-z);
  if(d<power*13&&(el.rock||el.bell))(el.queue??=[]).push(time+d/5)
 }}
function impact(){
 if(!on)return;
 const osc=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime;
 osc.frequency.setValueAtTime(205,t);osc.frequency.exponentialRampToValueAtTime(72,t+.115);
 g.gain.setValueAtTime(.22,t);g.gain.exponentialRampToValueAtTime(.0001,t+.21);
 osc.connect(g).connect(soundtrack.input);osc.start();osc.stop(t+.24);note(6,.047)}
function rise(id){
 if(bubble){switchFilm();return}
 if(map||lift||$('menu').open||rising!==null)return;
 if(!ready||air||sheet.active){hint('Land to recharge Rise',1.5);return}
 ready=false;riseLimit=pos.y+4.85;held=null;catchUntil=-1;sheet.stop();
 rising=id;air=true;vy=0;swim=false;note(5);
 tilt=max(.39,tilt);hint('Steer over a terrace · Release to land',3)
}
$('rise').onpointerdown=e=>{e.preventDefault();capture($('rise'),e.pointerId);rise(e.pointerId)};
$('rise').onlostpointercapture=e=>{if(rising===e.pointerId)rising=null};
const momentum=new V()

function freeMouse(){
 if(document.pointerLockElement===canvas)document.exitPointerLock()
}
function resetInput(){
 drag=null;joystick=null;keys.clear();move.set(0,0);$('nub').style.transform=''
 charge=null;held=null;rising=null;follow.manual();freeMouse()
}
function switchFilm(broken=false){
 if(!bubble||$('menu').open)return
 if(bubble.active){
 freeMouse();const push=bubble.pop(time,broken)
 vel.multiplyScalar(.68);vel.x+=push.x;vel.y+=push.z
 vy=clamp(vy*.68+push.y,-19,19);coast=.64
 refract()
 }else{
 if(!bubble.start(momentum.set(vel.x,vy,vel.y)))return
 coast=0;vy=clamp(vy*.45,-7,7)
 }
 held=null;air=true;swim=false
 follow.reset(pos.y);follow.manual()
}
function jump(){
 if(bubble?.active)return
 if(map||air||lift||$('menu').open)return;
 if(sheet.active){held=null;sheet.stop();air=true;vy=0;return}
 if(time<catchUntil){catchRing();return}
 catchUntil=-1;
 air=true;vy=swim?8.65:8.05;note(2,.043);
 if(swim){wave(pos.x,pos.z,.37);fx.burst(pos.x,surface(pos.z)+.07,pos.z,time,true,.88)}}
$('jump').onpointerdown=e=>{e.preventDefault();held=e.pointerId;capture($('jump'),e.pointerId);jump()};
function chargeUp(id){
 if(bubble){
 bubble.pulse();refract();wave(pos.x,pos.z,1.25);impact()
 launch={t:time,power:1.25,sent:true}
 return}if(!launch&&!map&&!charge)charge={id,t:time}}
function fire(){if(!charge)return;
 const duration=time-charge.t;launch={t:time+max(0,.23-duration),power:1+min(1.35,duration),sent:false};charge=null}
function setMap(value){
 if(bubble){
  bubble.vision(!bubble.observe)
  if(bubble.observe){flightTone.age=0;refract()}
  return
 }
 follow.reset(pos.y);follow.manual();rising=null;map=value;held=null;document.body.classList.toggle('map',map);$('ride').hidden=!map;
 move.set(0,0);keys.clear();charge=null;$('nub').style.transform='';drag=null;joystick=null;
 if(map){
  music.enter(pos);music.tick(0,pos,yaw);hint('Drag sideways to aim · Up or down to tune',6)
 }else{music.sound(audio,false);hint(shopping?'Explore the open storefronts downstairs':'Hold Rise for a short lift · Land to recharge',3)}
}
$('mode').onclick=()=>setMap(true);
$('ride').onclick=()=>setMap(false);
function size(){overlay.width=innerWidth;overlay.height=innerHeight;camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)}
size();window.onresize=size;
const ray=new T.Raycaster(),pointer=new T.Vector2();
const invertX=$('invertX'),invertY=$('invertY');
for(const setting of [invertX,invertY]){
 const key='resonance.mouse.'+setting.id;
 try{setting.checked=localStorage.getItem(key)==='1'}catch{}
 setting.onchange=()=>{try{localStorage.setItem(key,setting.checked?'1':'0')}catch{}}
}
canvas.oncontextmenu=e=>e.preventDefault()
document.addEventListener('pointerlockchange',()=>{
 if(document.pointerLockElement===canvas){
 if(!bubble?.active||$('menu').open)freeMouse()
 else if(drag?.mouse)drag=null
 }
 follow.manual()
})
function capture(el,id){try{el.setPointerCapture(id)}catch{}}
canvas.onpointerdown=e=>{
 if(drag&&drag.id!==e.pointerId)return
 if(bubble?.active&&e.pointerType==='mouse'&&e.button===0){
 chargeUp('mouse')
 if(bubble.active&&!document.pointerLockElement)canvas.requestPointerLock?.()?.catch?.(()=>{})
 return
 }
 capture(canvas,e.pointerId)
 drag={lastLook:time,id:e.pointerId,x:e.clientX,y:e.clientY,mouse:e.pointerType==='mouse',tap:!!bubble&&e.pointerType==='mouse'&&e.button===0}
 if(drag.tap){follow.manual();return}
 if(map)return;
 follow.manual();
 pointer.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);
 ray.setFromCamera(pointer,camera);
 const projection=view(innerWidth,innerHeight,tilt);
 for(const orb of orbs){if(!orb.visible)continue;
 let p=new T.Vector2(orb.position.x-pos.x,orb.position.z-pos.z).rotateAround(new T.Vector2(),-yaw);
 if(flat?hypot(e.clientX-innerWidth/2-p.x*projection.s,e.clientY-projection.cy-p.y*projection.sy)>24:ray.ray.distanceToPoint(orb.position)>.36)continue;
 const i=orb.userData.index;orb.userData.flight={start:time,origin:orb.position.clone(),dx:sin(yaw+(i-1)*.58),dz:-cos(yaw+(i-1)*.58)};
 note(i+3);break}
};
window.addEventListener('pointermove',e=>{
 if(e.pointerId===joystick){steer(e);return}
 if(e.target!==canvas&&e.pointerId!==drag?.id)return
 if(bubble&&e.pointerType==='mouse'&&!$('menu').open&&(document.pointerLockElement===canvas||bubble.active&&!drag)){
 follow.manual()
 yaw+=e.movementX*.0035*(invertX.checked?-1:1)
 tiltBy(e.movementY*.0035*(invertY.checked?-1:1))
 return
 }
 if(drag?.id!==e.pointerId)return;
 if(map){
  adjust((e.clientX-drag.x)*4/innerWidth,(drag.y-e.clientY)*1.65/innerHeight);
  drag.x=e.clientX;drag.y=e.clientY;return}
 if(drag.tap){
 if(hypot(e.clientX-drag.x,e.clientY-drag.y)<4)return
 drag.tap=false
 }
 if(e.clientX===drag.x&&e.clientY===drag.y)return;
 drag.lastLook=time;follow.manual();

 yaw+=(e.clientX-drag.x)*.006*(!invertX.checked?1:-1);
 tiltBy((e.clientY-drag.y)*max(.005,2.6/innerHeight)*(invertY.checked?-1:1));
 drag.x=e.clientX;drag.y=e.clientY},true);
function steer(e){let r=$('joy').getBoundingClientRect();move.set(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)
 const distance=move.length(),radius=r.width*.39
 move.setLength(clamp((distance-5)/(radius-5),0,1));$('nub').style.transform='translate('+move.x*30+'px,'+move.y*30+'px)'}
$('joy').onpointerdown=e=>{if(joystick!==null)return;joystick=e.pointerId;capture($('joy'),joystick);steer(e)};
// Recover when the OS ends a gesture without a matching pointerup.
function finishTouches(e){
 if(e.touches.length)return
 if(joystick!==null)release({pointerId:joystick})
 if(drag&&!drag.mouse)drag=null
 if(typeof held==='number')held=null
 if(typeof rising==='number')rising=null
 if(typeof charge?.id==='number'){if(e.type==='touchend')fire();else charge=null}
}
for(const type of ['touchend','touchcancel'])window.addEventListener(type,finishTouches,{capture:true,passive:true})
window.addEventListener('orientationchange',resetInput)
$('pulse').onpointerdown=e=>{chargeUp(e.pointerId);capture($('pulse'),e.pointerId)};
function release(e){
 if(rising===e.pointerId)rising=null;
 if(held===e.pointerId)held=null;
 if(e.pointerId===joystick){joystick=null;move.set(0,0);$('nub').style.transform=''}
 if(e.pointerId===drag?.id){const tap=drag.tap;drag=null;if(tap&&e.type==='pointerup')chargeUp('mouse')}
 if(charge?.id===e.pointerId){if(e.type==='pointerup')fire();else charge=null}}
window.addEventListener('pointerup',release,true)
 window.addEventListener('pointercancel',release,true)
 for(const el of [canvas,$('joy'),$('jump'),$('pulse'),$('rise')]){
 el.addEventListener('lostpointercapture',e=>{if(e.target===el)release(e)})
 }
 window.addEventListener('pagehide',resetInput)
 $('menu').addEventListener('beforetoggle',e=>{if(e.newState==='open')resetInput()})
window.onkeydown=e=>{if($('menu').open)return;
 if(map&&e.target===spread&&e.code.startsWith('Arrow'))return;
 if(map&&(e.code==='BracketLeft'||e.code==='BracketRight')){
  spread.value=+spread.value+(e.code==='BracketRight'?3:-3);adjustWidth();return
 }
 if(bubble&&['Space','KeyF','KeyQ'].includes(e.code)){
 e.preventDefault();if(e.repeat)return
 if(e.code==='Space')switchFilm();else if(e.code==='KeyQ'){if(!bubble.active)jump()}else chargeUp('keyboard')
 return
 }
 keys.add(e.code);if(e.repeat)return;
 if(e.code==='KeyC')recenter();
 if(e.code==='KeyR')rise('r');
 if(e.code==='Space'){e.preventDefault();held='space';jump()}
 if(e.code==='KeyF')chargeUp('keyboard');if(e.code==='KeyE')$(map?'ride':'mode').click()};
window.onkeyup=e=>{if(e.code==="KeyR")rising=null;keys.delete(e.code);if(e.code==='Space')held=null;if(e.code==='KeyF')fire()};
document.addEventListener("visibilitychange",()=>{if(document.hidden){resetInput();soundtrack?.mute()}});
window.onblur=()=>{resetInput();soundtrack?.mute();music.sound(audio,false)};
function update(dt){
 const prevRoom=room(pos.z),ox=prevRoom.x;
 time+=dt;clock.value=time;world.drift(time);
 body.carry(pos,ox);
 const wasSwimming=swim;
 for(let o of [...pads,...bells]){
 if(o.queue?.some(t=>t<=time)){o.queue=o.queue.filter(t=>t>time);
 if(o.bell){o.hit=1;note(o.i,.085)}else o.up=5}
 if(o.rock){o.up=max(0,o.up-dt);o.y=T.MathUtils.damp(o.y,o.up>0?o.r.y+.79:o.base,5,dt);
 o.rock.position.y=o.y-.28;o.rock.material.emissiveIntensity=o.up>0?.65:.08}
 if(o.bell){o.hit=max(0,o.hit-dt);o.bell.rotation.y=time*.56+o.hit*3;o.bell.material.emissiveIntensity=.35+o.hit*5;o.bell.position.y=o.r.y+1.87+.14*sin(time*2+o.i)+.52*o.hit}}
 let key=k=>+keys.has(k),input=new T.Vector2(key('KeyD')-key('KeyA')+key('ArrowRight')-key('ArrowLeft'),key('KeyS')-key('KeyW')+key('ArrowDown')-key('ArrowUp'));
 const keyboard=input.lengthSq()>0;
 if(!keyboard)input.copy(move);
 const steering=bubble?.active?yaw:follow.steering(input,yaw);
 const driving=input.lengthSq()>.001;
 input.clampLength(0,1)
 const vertical=bubble?.active?input.y*sin(tilt):0
 if(bubble?.active)input.y*=cos(tilt)
 input.rotateAround(new T.Vector2(),steering)
 coast=max(0,coast-dt)
 if(sheet.active){
  sheet.step(dt,input);
  if(!sheet.active){air=true;vy=0}
 }
 if(bubble){
 bubble.step(dt,input,body.floor(pos.x,pos.z,pos.y),!air,time,vertical,momentum.set(vel.x,vy,vel.y))
 if(bubble.broken)switchFilm(true)
 if(bubble.active){air=true;swim=false}
 }
 const prev=pos.clone(),run=keyboard?key('ShiftLeft')||key('ShiftRight'):clamp((input.length()-.69)/.27,0,1);

 if(lift){
  const {r,start,from,u,z}=lift;
  const next=rooms[r.i+1],t=min(1,(time-start)/1.45),ease=t*t*(3-2*t);
  const target=clamp(r.x-r.gate*2,max(r.x,next.x)-4.65,min(r.x,next.x)+4.65);
  pos.x=T.MathUtils.lerp(r.x+u,target,ease);
  pos.z=T.MathUtils.lerp(z,r.z1-1.1,T.MathUtils.smoothstep(t,.82,1));
  pos.y=T.MathUtils.lerp(from,next.y+.32,ease)+.5*sin(t*pi);
  if(t>=1){lift=null;note(7);wave(pos.x,pos.z,.81);fx.burst(pos.x,pos.y,pos.z,time,true)}
 }else{
 input.multiplyScalar(bubble?.active?7:rising!==null?4.7:sheet.active?4.5:swim?3.8:2.94+3.5*run);
 vel.lerp(input,1-Math.exp(-dt*(bubble?.active?4.6:air&&coast>0?.72:air?4:swim?5:12)));
 let dx=vel.x*dt,dz=vel.y*dt;
 if(!deepBath&&!shopping&&swim&&!air&&!sheet.active&&abs(pos.x-river(pos.z))<1.24){dz-=dt*1.48;dx+=(river(pos.z)-pos.x)*dt*1.55}
 const x0=pos.x,z0=pos.z
 const hit=body.move(pos,dx,dz,false);
 if(bubble&&hit){if(pos.x===x0)vel.x=0;if(pos.z===z0)vel.y=0}
 if(swim&&!air&&!sheet.active&&prevRoom.stairs&&pos.z-prevRoom.z1<.7&&dz<0&&abs(pos.x-prevRoom.x+prevRoom.gate*2)<3.03){
  lift={r:prevRoom,z:pos.z,start:time,from:pos.y,u:pos.x-prevRoom.x};vel.set(0,0);note(3);fx.burst(pos.x,prevRoom.y,pos.z,time,true)
 }else if(hit&&time-lastContact>.56&&vel.length()>1.7){
  lastContact=time;
  const v=vel.clone().normalize().multiplyScalar(.42);
  fx.burst(pos.x+v.x,pos.y+1,pos.z+v.y,time,false,.78);
  if(hit.bell){hit.hit=1;note(hit.i,.085);wave(hit.x,hit.z,.52)}
 }
 }
 const floor=body.floor(pos.x,pos.z,pos.y),r=floor.r;
 let y=floor.y;
 if(deepBath&&!air&&!sheet.active&&world.level!==r.i){
 if(world.level!==undefined)hint(r.i===16?'Deep pool - Swim west to the gold path':r.i>=9?'Wall walk - Level '+(r.i+1):'Terrace '+(r.i+1),2.25)
 world.level=r.i
 }

 if(air&&!bubble?.active&&vy<0)fallDistance-=vy*dt
 else fallDistance=0
 const wet=floor.swim||floor.wade;wetSteps=!!wet;
 if(!deepBath&&r!==prevRoom&&r.y>prevRoom.y&&!floor.stair){wave(pos.x,pos.z,.75);note(7)}
 if(!deepBath&&r!==prevRoom&&r.y<prevRoom.y&&!sheet.active){air=true;vy=min(vy,0)}
 if(floor.swim)y+=.064*sin(time*3);
 landing=max(0,landing-dt*4);
 if(!air&&!lift&&!sheet.active&&pos.y-y>1.45){air=true;vy=0}
 if(bubble&&air){
 if(bubble.active)vy=T.MathUtils.damp(vy,bubble.lift,4.6,dt)
 else vy=max(-17,vy-18.7*dt)
 let next=pos.y+vy*dt
 if(vy>0){
 const cap=body.ceiling(pos.x,pos.z,pos.y,vy*dt)
 if(cap<next-.001){next=cap;vy=0;if(bubble.active&&launch)hint('Ceiling above - steer into open space',1.2)}
 }
 pos.y=max(y,next)

 if(!bubble.active&&pos.y<=y&&vy<=0){
 const splash=clamp(-vy*.121,.48,1.95)
 air=false;landing=1;vy=0;impact();wave(pos.x,pos.z,wet?splash*.86:.35)
 fx.burst(pos.x,max(y,r.y)+.08,pos.z,time,!!wet,splash)
 }
 }else if(rising!==null){
  held=null;
  const ceiling=min(riseLimit,r.y+12+7.5*(r.tiers-1)+2);
  pos.y=min(ceiling,pos.y+dt*6.4);if(pos.y>=ceiling)rising=null;vy=0;air=true;
  if(time>step){step=time+.42;note(3+Math.floor((pos.y-r.y)/4),.028)}
 }else if(lift){
  if(time>step){step=time+.16;fx.burst(pos.x,pos.y+.2,pos.z,time,true,.66)}
 }else if(sheet.active){
 if(y>floatHeight+.42){sheet.stop();pos.y=y}
 else pos.y=T.MathUtils.damp(pos.y,max(y+.12,floatHeight+.075*sin(time*3.8)),5,dt)
 }else if(air){
 vy-=18.7*dt;pos.y+=vy*dt;
 if(pos.y<=y&&vy<=0){fx.burst(pos.x,max(y,r.y)+.08,pos.z,time,!!wet,clamp(-vy*.13,.55,1.88));
 air=false;landing=1;vy=0;pos.y=y;impact();wave(pos.x,pos.z,wet?.8:.35);
 if(held!==null)catchRing();else catchUntil=time+.43}
 }else pos.y=T.MathUtils.damp(pos.y,y,12,dt);
 swim=!!lift||(!sheet.active&&!air&&floor.swim);
 if(swim&&!wasSwimming&&landing<.01){fx.burst(pos.x,r.y+.05,pos.z,time,true,.82);wave(pos.x,pos.z,.46)}
 fx.update(time);
 sheet.draw(dt,time,pos);
 if(!air&&!sheet.active&&!lift)ready=true;
 if(!bubble){const caption=rising!==null?'↑':ready?'↑ Rise':'···';if($('rise').textContent!==caption)$('rise').textContent=caption;
 const label=sheet.active?'Land':time<catchUntil?'Catch':'Jump';if($('jump').lastChild.nodeValue!==label)$('jump').lastChild.nodeValue=label;}
 speed=hypot(pos.x-prev.x,pos.z-prev.z)/dt;
 headingRate=0;if(speed>.06){let a=Math.atan2(pos.x-prev.x,pos.z-prev.z)-blue.rotation.y;let turn=Math.atan2(sin(a),cos(a))*(1-Math.exp(-12*dt));headingRate=clamp(turn/(dt*6),-1,1);blue.rotation.y+=turn}
 follow.step(dt,yaw,tilt,blue.rotation.y,pos.y,driving&&speed>.25,run>.5&&speed>3.55,
  air||sheet.active||!!lift,!!bubble?.active||document.pointerLockElement===canvas||!!drag,shopping?.31:.145);
 yaw=follow.yaw;tilt=follow.tilt;
 const wading=floor.wade&&!air&&!lift&&!sheet.active;
 if(wading&&speed>.4&&time>step){
  step=time+.37-.025*min(6,speed);
  const side=sin(time*10)>0?.21:-.21;
  const dx=(pos.x-prev.x)/(speed*dt),dz=(pos.z-prev.z)/(speed*dt)
  const footX=pos.x+side*dz,footZ=pos.z-side*dx
  fx.burst(footX,r.y+.055,footZ,time,true,.18+.028*min(6,speed),-.55*dx,-.55*dz);
  wave(footX,footZ,.19)
 }
 const oldPull=Math.floor(paddle/pi);
 if(swim)paddle+=dt*(3.2+2.85*min(1,speed/3.8));
 if(swim&&!lift&&speed>.4&&Math.floor(paddle/pi)!==oldPull&&arm<.4){
  const dx=(pos.x-prev.x)/(speed*dt),dz=(pos.z-prev.z)/(speed*dt);
  const side=cos(paddle)>0?.54:-.54;
  const sx=pos.x-.28*dx+side*dz,sz=pos.z-.28*dz-side*dx
  fx.burst(sx,r.y+.065,sz,time,true,.29+.045*min(4,speed),side*dz-.67*dx,-side*dx-.67*dz);
  wave(sx,sz,.32)
 }
 if(launch){
 let d=time-launch.t;
 if(d>.105&&!launch.sent){launch.sent=true;refract();if(shopping)world.pulse(time,pos);if((swim||wading)&&!lift)fx.burst(pos.x,r.y+.07,pos.z,time,true,min(1.38,.73*launch.power));impact();wave(pos.x,pos.z,launch.power);note(0)}
 if(d>.57)launch=null
 }
 const d=launch?time-launch.t:0;
 arm=T.MathUtils.damp(arm,charge||launch&&d<.22?1:0,14,dt);
 thrust=launch&&d>0?sin(pi*min(1,d/.48)):0;
 if(animateBlue)animateBlue(dt,time,speed,+swim,air,arm,thrust,landing,false,bubble?.active?1:sheet.active?sheet.fade:0,vy,headingRate,paddle,fallDistance,pos.y-y);
 const squash=.11*sin(pi*landing)-.045*sin(2*pi*landing);
 blue.scale.set(1+.5*squash,1-squash,1+.5*squash);
 shadow.position.set(pos.x,max(floor.y,r.y)+.068,pos.z);shadow.visible=!swim&&(!bubble||pos.y-floor.y<2.5);
 orbs.forEach((o,i)=>{
 if(bubble)o.visible=!bubble.active&&!bubble.observe&&!bubble.burst;
 let f=o.userData.flight;
 if(f){let u=min(1,(time-f.start)/1.1);o.position.copy(f.origin);o.position.x+=f.dx*u*9;o.position.z+=f.dz*u*9;o.position.y=T.MathUtils.lerp(f.origin.y,surface(o.position.z),u)+sin(pi*u)*2.4;if(u===1){const contact=body.floor(o.position.x,o.position.z);if(contact.swim||contact.wade)fx.burst(o.position.x,contact.r.y+.08,o.position.z,time,true,.8);wave(o.position.x,o.position.z,1.25);note(i+4);delete o.userData.flight}}
 else{let a=time*.65+tau*i/3,b=blue.rotation.y;
 o.position.set(pos.x+1.32*cos(a)*(1-arm)+arm*(cos(b)*(i-1)*.7+sin(b)*(.6+thrust)),pos.y+1.53+.22*sin(time*1.7+i)+.45*arm,pos.z+1.32*sin(a)*(1-arm)+arm*(-sin(b)*(i-1)*.7+cos(b)*(.6+thrust)))}
 const loose=T.MathUtils.damp(o.userData.loose||0,swim||fallDistance>1.7?1:0,8,dt);o.userData.loose=loose;if(!f)o.position.y+=loose*.62; o.scale.setScalar(charge?1+min(1.5,time-charge.t):1-.45*loose)});
 if(!flat){
 for(let q of rooms)q.group.visible=deepBath||abs(q.i-r.i)<=1;
 for(const {f,o,i} of wisps){
  const a=time*.59+i*1.63+f.z;
  const dx=f.w*((i-1.5)*.21+.09*sin(a)),dz=.56+.33*cos(a);
  o.position.set(f.u+dx*cos(f.angle)+dz*sin(f.angle),f.y+.39+.26*sin(a),f.z-dx*sin(f.angle)+dz*cos(f.angle));
  o.scale.set(f.w*.76,1.86+.58*cos(a),1);o.material.opacity=abs(f.z-pos.z)<40?.28+.11*sin(a):0
 }
 if(!shopping)particles()
 }
}
function loop(){
 const dt=clamp(timer.getDelta(),.001,.06);
 if(!$('menu').open){
 if(!map)update(dt);else{
  if(shopping)time+=dt;
  adjust((keys.has('ArrowRight')-keys.has('ArrowLeft'))*dt*2,(keys.has('ArrowUp')-keys.has('ArrowDown'))*dt*.45);
  music.tick(dt,pos,yaw);
  if(animateBlue)animateBlue(dt,focus,0,0,false,.46,0,0,false);
  $('needle').style.left=(tone.pitch*100)+'%';
  listen();
  $('aim').setAttribute('transform','rotate('+tone.aim*180/Math.PI+')');
  yaw+=move.x*dt*1.9;tiltBy(move.y*dt*1.5)
 }
 }
 if(shopping){
  world.update(time,pos,map,focus,note,tone.voices,dt);
  const u=abs(pos.x),s=pos.x>0?1:0,door=world.wing.doors[s];
  let area='';
  if(pos.x< -48&&pos.z< -10)area='The Lantern Lookout';
  else if(pos.x>0&&pos.z< -28&&u>15)area='The Connecting Suite';
  else if(u>48)area=s?'The Archive':'The Museum';
  else if(u>39&&abs(pos.z-10)<6)area=door.open?'The doormen remember your note':map?'Tune until the two rings brighten':'Observe the two doormen';
  else if(u>15.6)area=world.wing.names[s][pos.z< -4?1:0];
  else if(pos.z>40)area='Entrance Terrace';
  else if(pos.z>20&&u<12.8)area='Glass Atrium';
  else if(pos.y<2&&abs(pos.z-12)<3)area='← Luna Cinema   ·   Tidal Club →';
  else if(pos.y<2&&abs(pos.z+20)<3)area='← West Pier   ·   Residences →';
  if(area!==world.area){world.area=area;if(area)hint(area,3.8)}
  if(!map&&pos.y<1&&abs(pos.x)<2.56&&pos.z<-38.28){visit(false,seed);return}
 }
 const audible=on&&!document.hidden&&!$('menu').open;
 soundtrack?.tick(audible,pos,map,tone,speed,wetSteps,!air&&!sheet.active&&!lift);
 music.sound(audio,audible&&map,soundtrack?.input);
 const observing=map||bubble?.observe
 blend=T.MathUtils.damp(blend,observing?1:0,12,dt);
 const visualTone=bubble?flightTone:tone
 if(bubble&&(observing||blend>.01)){
  advance(flightTone,dt,yaw,3+Math.min(2,speed*.22))
  bubble.echoes(flightTone)
 }
 focus+=dt;
 overlay.hidden=!!flat||blend<.01;
 $('guide').hidden=time>guideUntil;
 if(flat&&shopping)world.letters.overhead(pos,yaw,dt,map);
 if(flat)flat({fx,sheet,pos,yaw,tilt,time,map,world,orbs,music,rings,river,focus,arm,air:max(0,pos.y-body.floor(pos.x,pos.z,pos.y).y),speed,heading:blue.rotation.y});
 else{
 // Orbit down to the surface, then pivot up without dipping below the pool.
 let orbit=bubble&&(bubble.active||air)?tilt:max(-.12,tilt);
 pivot.copy(pos);pivot.y=deepBath?pos.y:follow.height;
 const wanted=(innerWidth<innerHeight?6.5:5.8)+follow.extra;
 let dist=body.cameraDistance(pivot,yaw,orbit,wanted),bias=0;
 if(!shopping){
  const tight=1-T.MathUtils.smoothstep(dist,.5,3.7);
  const target=bubble&&(bubble.active||air)||drag||map?0:tight*max(0,1.49-orbit);
  liftView=T.MathUtils.damp(liftView,target,target>liftView?10:5,dt);
  bias=bubble&&(bubble.active||air)?0:min(liftView,max(0,1.49-orbit));
  if(bias>.001){
   const raised=body.cameraDistance(pivot,yaw,orbit+bias,wanted);
   if(raised>=dist){orbit+=bias;dist=raised}else bias=0
  }
  boom=min(dist,T.MathUtils.damp(boom,dist,6,dt));
  dist=boom
 }
 camera.position.set(pos.x-sin(yaw)*dist*cos(orbit),max(deepBath?-69.98:surface(pos.z)+.42,pivot.y+1.32+dist*sin(orbit)),pos.z+cos(yaw)*dist*cos(orbit));
 // Collision shortens the boom without changing the requested viewing angle.
 const pitch=(bubble?.active?0:.05)-tilt-bias;
 camera.lookAt(camera.position.x+sin(yaw)*cos(pitch),camera.position.y+sin(pitch),camera.position.z-cos(yaw)*cos(pitch));
 blue.visible=dist>1.08;
 if(shopping){
  world.clearView(camera,pos);
  world.finish.exposure(renderer,pos,dt);
  world.letters.focus(camera,dt,map,world.occluders);
  world.finish.reflect(renderer,camera,pos,blend>.01,world.people)
 }
 if(bubble){
 scene.fog.color.setHex(bubble.observe?0x16263e:0x0a4968)

 }
 if(!shopping)pools.update(renderer,scene,camera,room(pos.z),pos,blend,focus,visualTone);
 airLight.visible=blend<.05;
 if(blend>.01||time-fronts[0].w<1.32)spirit(pos,focus,visualTone,blend,fronts,time);else renderer.render(scene,camera)}
 requestAnimationFrame(loop)}
if(flat){$('load').remove();loop()}else new GLTFLoader().load('./blue.glb',model=>{
 if(shopping)model.scene.traverse(o=>{if(o.isMesh)o.receiveShadow=true});model.scene.scale.setScalar(.62);blue.add(model.scene);animateBlue=rig(model);$('load').remove();loop()
},undefined,()=>{$('load').textContent='Could not load Blue. Refresh to try again.'})
