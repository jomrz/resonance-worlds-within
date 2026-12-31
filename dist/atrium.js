import * as T from 'three'
import {figure,pose} from './cast.js?v=16'
const $=id=>document.getElementById(id), scene=new T.Scene(), cam=new T.PerspectiveCamera(54,1,.04,450)
const renderer=new T.WebGLRenderer({antialias:true})
document.body.prepend(renderer.domElement)
scene.background=new T.Color(0x22282b)
scene.add(new T.HemisphereLight(0xfff4de,0xad9998,1.56))
const sun=new T.DirectionalLight(0xffe0b3,1.92)
sun.position.set(-9,17,8);scene.add(sun)
const floors=[],shell=[],people=[],blocks=[],deck=[],batches=new Map()
const brass=0xb28b55,cream=0xdccab1,wood=0x664335,ink=0x302d33,stone=0xb7a691
const tint=[1,.71,.42,.155],carpet=[0xb99f87,0x804f47,0x724044,0x4c4049]
let group,k
function box(x,y,z,w,h,d,c,angle=0,slope=0,lit=false){
 const key=group.id+':'+lit
 if(!batches.has(key))batches.set(key,{group,lit,items:[]})
 const m=new T.Matrix4().makeRotationY(angle).multiply(new T.Matrix4().makeRotationZ(slope))
 m.scale(new T.Vector3(w,h,d));m.setPosition(x,y,z)
 batches.get(key).items.push([m,new T.Color(c).multiplyScalar(lit?1:tint[k])])
}
function wall(x,y,z,w,h,d,c){box(x,y+h/2,z,w,h,d,c);blocks.push({k,x,z,w,d})}
function glass(x,y,z,len,a,h=1.05,slope=0){
 box(x,y+h/2,z,len-.018,h,.03,0x93c3ce,a,slope,'glass')
 box(x,y+h,z,len,.019,.034,0xa4d1cf,a,slope)
}
function rail(x,y,z,len,a){
 const count=Math.ceil(len/1.8)
 for(let i=0;i<count;i++){
  const d=((i+.5)/count-.5)*len
  glass(x+d*Math.cos(a),y,z-d*Math.sin(a),len/count,a)
 }
}
// The gallery is a half annulus, concentric with the curved entrance.
function bow(y,inner,outer,h,c){
 const shape=new T.Shape()
 shape.absarc(0,0,outer,Math.PI/2,3*Math.PI/2,false)
 if(inner)shape.absarc(0,0,inner,3*Math.PI/2,Math.PI/2,true)
 shape.closePath()
 const geo=new T.ExtrudeGeometry(shape,{depth:h,bevelEnabled:false,curveSegments:30})
 const mesh=new T.Mesh(geo,new T.MeshLambertMaterial({color:new T.Color(c).multiplyScalar(tint[k])}))
 mesh.rotation.x=-Math.PI/2;mesh.position.set(-14,y-h,0);group.add(mesh)
}
function curve(y){
 bow(y,k?6:0,10,.4,carpet[k])
 bow(y-.08,9.96,10.08,.29,cream)
 bow(y-.09,10.07,10.1,.04,brass)
 if(k)bow(y-.06,5.94,6.05,.28,cream)
 for(let j=0;j<24;j++){
  const a=((j+.5)/24-.5)*pi
  if(k)glass(-14-6*Math.cos(a),y,6*Math.sin(a),.786,a-pi/2)
  if(k||Math.abs(a)>.21){
   glass(-14-10*Math.cos(a),y,10*Math.sin(a),1.31,a-pi/2,3.63)
   const b=a+pi/48
   box(-14-10*Math.cos(b),y+1.8,10*Math.sin(b),.063,3.6,.063,wood)
  }
 }
}
const H=4,pi=Math.PI,corners=[[15,5],[25,5],[25,-5],[15,-5]]
function ramp(i,u){
 const j=i%4,[x,z]=corners[j],a=j*pi/2
 return [x+Math.cos(a)*u,i+T.MathUtils.clamp((u-1.25)/7.5,0,1),z-Math.sin(a)*u]
}
for(k=0;k<4;k++){
 const y=k*H
 group=new T.Group();scene.add(group);floors.push(group)
 function slab(x,z,w,d){
  box(x,y-.25,z,w,.44,d,cream);box(x,y-.029,z,w,.058,d,carpet[k])
  for(let i=-1;i<=1;i+=2)box(x,y-.16,z+i*d/2,w,.07,.04,brass)
 }
 curve(y)
 if(!k)slab(0,0,28,20)
 else{
  for(let s of [-1,1]){
   slab(0,s*8,28,4);if(s===1)slab(11,0,6,12)
   rail(-3,y,s*6,22,0);if(s===1)rail(s*8,y,0,12,pi/2)
   for(let side of [-1,1])box(0,y+.006,s*8+side*1.42,28,.01,.06,brass)
  }
 }
 for(let x of [-14,-4,8])for(let z of [-6,6]){
  wall(x,y,z,.58,4,.58,cream)
  for(let h of [.19,3.33,3.46])box(x,y+h,z,.7,.08,.7,brass)
 }
 // Interrupted views behind broad timber fins and shuttered bays.
 for(let s of [-1,1]){
  const x=s===1?11:-18,z=-1.9*s
  if(s===1)wall(x,y,z,2.45,3.5,.32,wood)
  if(s===1)for(let i=0;i<12;i++)box(x-1.14+i*.2,y+1.75,z,.09,3.5,.45,stone)
  if(s===1)for(let i=-2;i<=2;i++){
   box(i*5,y+1.47,-9.72,4.65,2.94,.28,wood)
   box(i*5,y+1.32,-9.53,4.18,2.6,.12,ink)
   for(let j=0;j<14;j++)box(i*5,y+.16+j*.177,-9.45,4.15,.025,.035,stone)
   if(k<3)box(i*5,y+3,-9.49,3.9,.045,.06,k===2?0xb89568:0xffdb96,0,0,true)
  }

 }
 // A screen hides the gathering on the ground floor.
 if(!k){
  for(let [x,z,w,d] of [[0,1,9,.45],[-4.3,-1,.45,4],[3.8,-3,3,.5]]){
   wall(x,y,z,w,3.35,d,wood)
   box(x,3.34,z,w+.07,.07,d+.07,brass)
  }
  for(let i=0;i<38;i++)box(-4.42+i*.237,1.64,1.25,.085,3.27,.08,stone)
  for(let i=0;i<8;i++)box(-12+i*3.3,.009,6.6,1.97,.012,6.2,0xe2c8a1,-.22)
 }
 if(k===3){
  for(let i=0;i<5;i++){
   box(-6+i*.62,y+.43,-8.6,.52,.08,.51,wood)
   box(-6+i*.62,y+.74,-8.84,.52,.61,.06,wood)
   for(const j of [-1,1])box(-6+i*.62+j*.2,y+.22,-8.6,.035,.44,.45,ink)
  }
  wall(10,y,7.8,1.6,.85,.75,stone)
  box(10,y+.87,7.8,1.68,.07,.8,wood)
  for(let i=0;i<6;i++)box(9.2+i*.27,y+.012,7.14+.31*Math.sin(i),.23,.016,.32,cream,i)
  wall(-10,y,8,1.4,.66,1.1,0xa08260)
 }
 box(15,y-.14,5,2.5,.28,2.5,stone)
 if(k<3)for(let j=0;j<4;j++){
  const i=4*k+j,a=j*pi/2
  const gap=[1,4,6,9,11].includes(i)
  const [x,,z]=ramp(i,0)
  if(j)box(x,i-.14,z,2.5,.28,2.5,stone)
  for(const [l,r] of gap?[[1.25,3.3],[6.7,8.75]]:[[1.25,8.75]]){
   const [u,h,v]=ramp(i,(l+r)/2)
   box(u,h-.14,v,(r-l)*1.009,.28,2.5,stone,a,Math.atan(1/7.5))
   for(let side of [-1,1]){
    const dx=Math.sin(a)*side*1.17,dz=Math.cos(a)*side*1.17
    glass(u+dx,h,v+dz,(r-l)*1.009,a,1,Math.atan(1/7.5))
   }
  }
 }
 group=new T.Group();scene.add(group);shell.push(group)
 for(const s of [-1,1]){
  box(0,y+2,10*s,28,4,.16,cream)
  box(20,y+2,6.55*s,13,4,.15,wood)
 }
 if(!k)box(20,-2.6,0,13,.2,13,ink)
 for(let i=0;i<5;i++){
  for(const s of [-1,1])box(14.6+i*2.73,y+2,6.43*s,.075,4,.08,brass)
  box(26.38,y+2,-5.45+i*2.73,.075,4,.08,stone)
 }
 box(26.36,y+.34,0,.085,.68,13,wood)
 box(26.32,y+.7,0,.06,.035,13,brass)
 if(k===3)bow(16.2,0,10,.2,ink)
 box(26.5,y+2,0,.18,4,13,cream)
 box(13.96,y+2,-3.2,.12,4,13.6,wood)
 box(13.96,y+2,8.2,.12,4,3.6,wood)
 if(k<2)for(let i=0;i<10;i++){
  box(-12.6+i*2.8,y+1.86,9.89,2.58,3.3,.08,k?0xdad9c9:0xfff8d8,0,0,true)
  box(-12.6+i*2.8,y+2.83,9.81,2.61,.06,.08,wood)
 }
 if(k===3){
  box(5.9,16.1,0,41,.2,20,ink)
  for(let i=-12;i<26;i+=2)box(i,15.7,0,.15,.48,20,wood)
 }
}
// Glazed winter garden and a cast concrete ribbon.
// A level lawn surrounds overlapping, offset rectangular cuts.
// The same section boundaries drive the concrete mesh and walking limits.
const cuts=[[-56,-50,-2.45,2.45],[-51,-45,-4,1.6],[-46,-40,-1.7,3.65],
 [-41,-35,-3.25,2.1],[-36,-30,-1.75,4],[-31,-26,-3.45,1.6],[-27,-24,-2,2]]
const edges=[...new Set(cuts.flatMap(c=>c.slice(0,2)))].sort((a,b)=>a-b)
const sections=edges.slice(1).map((b,i)=>{
 const a=edges[i],active=cuts.filter(c=>c[0]<=a&&c[1]>=b)
 return {a,b,lo:Math.min(...active.map(c=>c[2])),hi:Math.max(...active.map(c=>c[3]))}
})
function grade(x){return -1.524*T.MathUtils.clamp((-24-x)/23,0,1)}
function inCut(x,z){
 return sections.every(({a,b,lo,hi})=>x<a-.2||x>b+.2||z>lo+.21&&z<hi-.21)
}
k=0;group=floors[0]
const pts=[],ix=[]
const turf=new T.MeshLambertMaterial({color:0x789349})
turf.onBeforeCompile=s=>{
 s.vertexShader='varying vec3 lawn;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n lawn=(modelMatrix*vec4(position,1.)).xyz;')
 s.fragmentShader='varying vec3 lawn;\n'+s.fragmentShader.replace('#include <color_fragment>',`
 float fleck=fract(sin(dot(floor(lawn.xz*135.),vec2(7.45,68.18)))*32758.54);
 float beam=smoothstep(.015,.04,abs(fract((lawn.x+.28*lawn.z)/4.)-.5));
 diffuseColor.rgb*=(.57+.5*fleck)*(.59+.41*beam);`)
}
function lawn(x,z,w,d){
 const patch=new T.Mesh(new T.BoxGeometry(w,.065,d),turf)
 patch.position.set(x,-.0325,z);group.add(patch)
}
for(const [i,{a,b,lo,hi}] of sections.entries()){
 const mid=(a+b)/2
 for(const [s,z] of [[-1,lo],[1,hi]]){
  const width=13.5-Math.abs(z)
  box(mid,-.94,z+s*width/2,b-a,1.8,width,0xa69d8b)
  lawn(mid,z+s*(width+.16)/2,b-a,width-.16)
  box(mid,-.04,z+s*.08,b-a,.08,.16,0xd0c6b3)
  const prev=sections[i-1],old=s<0?prev?.lo:prev?.hi
  if(i&&old!==z){
   const side=Math.abs(old)>Math.abs(z)?1:-1
   box(a+.075*side,-.04,(old+z)/2,.15,.085,Math.abs(old-z),0xd0c6b3)
  }
 }
 const rows=[a,...[-47].filter(x=>x>a&&x<b),b]
 for(let j=1;j<rows.length;j++){
  const u=rows[j-1],v=rows[j],n=pts.length/3
  for(const x of [u,v])pts.push(x,grade(x),lo,x,grade(x),hi)
  ix.push(n,n+1,n+2,n+1,n+3,n+2)
 }
 box(a,grade(a)+.002,(lo+hi)/2,.018,.005,hi-lo,0x756f65)
}
box(-56,-.78,0,.12,1.56,5,stone)
// Only turf the shoulders outside the round facade.
const shoulder=new T.Shape()
shoulder.moveTo(-24,0)
shoulder.absarc(-14,0,10,Math.PI,Math.PI/2,true)
shoulder.lineTo(-14,13.5);shoulder.lineTo(-24,13.5);shoulder.closePath()
for(const side of [-1,1]){
 const wing=new T.Mesh(new T.ShapeGeometry(shoulder,48),turf)
 wing.rotation.x=-Math.PI/2;wing.scale.y=side;wing.position.y=-.015
 group.add(wing)
}
const geo=new T.BufferGeometry()
geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.setIndex(ix)
const concrete=new T.MeshBasicMaterial({side:T.DoubleSide})
concrete.onBeforeCompile=s=>{
 s.vertexShader='varying vec3 P;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n P=position;')
 s.fragmentShader='varying vec3 P;\n'+s.fragmentShader.replace('#include <color_fragment>',`
 float grain=fract(sin(dot(floor(P.xz*130.),vec2(12.9898,78.233)))*43758.54);
 float bars=smoothstep(.015,.035,abs(fract((P.x+.28*P.z)/4.)-.5));
 float bands=smoothstep(.01,.035,abs(fract((P.z-.12*P.x)/3.)-.5));
 diffuseColor.rgb=vec3(.74,.69,.59)*(.87+.15*grain)*(.51+.49*bars*bands)*(.79+.21*smoothstep(-1.52,0.,P.y));`)
}
group.add(new T.Mesh(geo,concrete))
for(let i=0;i<13;i++){
 const x=-53+i*2.36,z=(i%2?1:-1)*(7.7+1.6*Math.cos(i*2))
 box(x,.035,z,3.5,.07,3.1,stone)
 for(let j=0;j<42;j++){
  const a=j*2.4,h=.48+1.35*(.5+.5*Math.sin(j*9+i))
  box(x+.77*Math.cos(a),h*.32+.07,z-.77*Math.sin(a),h,.055,.16,[0x596952,0x83906a,0x394b40][j%3],a,-.55-.46*Math.sin(j))
 }
}
group=new T.Group();scene.add(group);shell.push(group)
const frameColor=0x83908b
for(let i=0;i<=10;i++){
 const x=-56+i*4
 for(const s of [-1,1]){
  box(x,7,s*13.5,.16,16,.16,frameColor)
  if(i<10)glass(x+2,-1,s*13.5,4,0,16)
  for(let j=0;j<5;j++){
   const z=(j+.5)*2.7*s,y=18.5-.26*Math.abs(z)
   box(x,y,z,2.81,.21,.13,frameColor,pi/2,s*.254)
   if(i<10){
    box(x+2,y,z,2.8,.035,4,0xbadae6,pi/2,s*.254,'glass')
    box(x+2,y+.35,z-1.35*s,4,.08,.085,frameColor)
   }
  }
 }
}
for(let i=0;i<5;i++)for(let s of [-1,1])box(-36,i*3,s*13.5,40,.09,.1,frameColor)
for(let i=0;i<9;i++)glass(-56,0,-12+i*3,3,pi/2,16)
for(let s of [-1,1])box(-15,7.5,s*11.9,2,16,3.8,cream)
for(const {group,lit,items} of batches.values()){
 const mesh=new T.InstancedMesh(new T.BoxGeometry(),lit==='glass'?new T.MeshPhongMaterial({transparent:true,opacity:.215,depthWrite:false,specular:0xffffff,shininess:75}):lit?new T.MeshBasicMaterial():new T.MeshLambertMaterial(),items.length)
 items.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)})
 group.add(mesh)
}

const wash=new T.PointLight(0xffe4b8,28,12)
wash.position.set(17,3,5);scene.add(wash)
const sky=new T.PointLight(0xfff4da,65,15)
sky.position.set(-3,3,8);scene.add(sky)
for(let i=0;i<9;i++)people.push(figure(scene,'resident',[0x613731,0x42605e,0x906742,0x36354a][i%4],i+1))
const daylight=new T.Color(0xdce7e3),interior=new T.Color(0x22282b)
const pos=new T.Vector3(),keys=new Set()
let mode=0,level=0,yaw=0,pitch=0,orbit=.39,elevation=.63,zoom=1,dx=0,dz=0,turn,stick,ctx,gain,filter
function height(x,z,prev){
 if(x< -14){
  if(Math.abs(x+14)<.56&&Math.abs(Math.abs(z)-6)<.56)return
  const r=Math.hypot(x+14,z)
  if(prev<=0&&x<=-23.52){
   if(x>=-55.6&&inCut(x,z)&&Math.abs(prev-grade(x))<.1)return grade(x)
   return
  }
  if(r>9.65||prev>0&&r<6.27)return
  return prev
 }
 if(z< -9.11||z>9.65)return
 const n=Math.round(prev/4)
 if(x<=13.8){
  if(Math.abs(prev-4*n)>.2||n&&x<8.28&&Math.abs(z)<6.27)return
  if(blocks.some(b=>b.k===n&&Math.abs(x-b.x)<b.w/2+.24&&Math.abs(z-b.z)<b.d/2+.24))return
  return n*4
 }
 if(x<14&&Math.abs(z-5)<1.04&&Math.abs(prev-4*n)<.21)return n*4
 for(let i=Math.max(0,Math.floor(prev)-1);i<Math.min(12,Math.floor(prev)+2);i++){
  const [u,,v]=ramp(i,0),a=i*pi/2
  const t=(x-u)*Math.cos(a)-(z-v)*Math.sin(a)
  if(t< -1.04||t>11.04||Math.abs((x-u)*Math.sin(a)+(z-v)*Math.cos(a))>1.04)continue
  const h=ramp(i,t)[1]
  if(Math.abs(h-prev)<.15)return h
 }
}
function mark(id,n){Array.from($(id).children).forEach((b,i)=>b.setAttribute('aria-pressed',i===n))}
let plan=false
function select(m,l){
 if(plan)zoom=1;plan=false;$('plan').setAttribute('aria-pressed',false)
 mode=m;level=l;mark('modes',m);mark('levels',l)
 pos.set(11.7,l*4,5);yaw=l===3?pi/2:-pi/2;pitch=-.17
 floors.forEach((g,i)=>g.visible=m===1||(m===2?i===l:i<=l))
 shell.forEach(g=>g.visible=m===1)
 $('pad').hidden=m!==1;$('zoom').hidden=m===1
 $('hint').textContent=m===1?'Drag to look · Joystick or WASD to walk · Follow the ramp':m===2?'Drag to orbit · Choose a floor to isolate':'Drag to orbit · Select the highest visible floor'
 scene.fog=m===1?new T.FogExp2(0x574940,.031):null
}
Array.from($('modes').children).forEach((b,i)=>b.onclick=()=>select(i,i===0?3:mode===0?0:level))
Array.from($('levels').children).forEach((b,i)=>b.onclick=()=>select(mode,i))
function entrance(){
 select(1,0)
 pos.set(-54,grade(-54),0);yaw=-pi/2;pitch=-.025
 $('hint').textContent='Follow the concrete path · Drag to look'
}
$('entrance').onclick=entrance
$('plan').onclick=()=>{
 select(2,0);plan=true;zoom=1;mark('modes',-1)
 $('plan').setAttribute('aria-pressed',true)
 $('hint').textContent='Approach from above · + / − to zoom'
}
function scale(f){zoom=T.MathUtils.clamp(zoom*f,.55,3.6)}
Array.from($('zoom').children).forEach((b,i)=>b.onclick=()=>scale(i?.82:1.22))
onwheel=e=>scale(Math.exp(-e.deltaY*.001))
onkeydown=e=>keys.add(e.code)
onkeyup=e=>keys.delete(e.code)
onblur=()=>{keys.clear();turn=stick=null;dx=dz=0;$('pad').firstChild.style.transform=''}
onpointerdown=e=>{
 if(e.target.closest('button'))return
 if(e.target.closest('#pad'))stick=e.pointerId
 else turn={id:e.pointerId,x:e.clientX,y:e.clientY}
 e.target.setPointerCapture(e.pointerId);onpointermove(e)
}
onpointermove=e=>{
 if(stick===e.pointerId){
  const rect=$('pad').getBoundingClientRect()
  dx=(e.clientX-rect.left-52)/37;dz=(e.clientY-rect.top-52)/37
  const len=Math.max(1,Math.hypot(dx,dz));dx/=len;dz/=len
  $('pad').firstChild.style.transform='translate('+dx*35+'px,'+dz*35+'px)'
 }else if(turn?.id===e.pointerId){
  const x=(e.clientX-turn.x)*.006,y=(e.clientY-turn.y)*.006
  turn.x=e.clientX;turn.y=e.clientY
  if(mode===1){yaw-=x;pitch=T.MathUtils.clamp(pitch-y,-1.42,1.2)}
  else{orbit-=x;elevation=T.MathUtils.clamp(elevation+y,.09,1.565)}
 }
}
onpointerup=onpointercancel=e=>{
 if(turn?.id===e.pointerId)turn=null
 if(stick===e.pointerId){stick=null;dx=dz=0;$('pad').firstChild.style.transform=''}
}
$('sound').onclick=async()=>{
 if(!ctx){
  ctx=new AudioContext()
  const buffer=ctx.createBuffer(1,ctx.sampleRate*7,ctx.sampleRate)
  const data=buffer.getChannelData(0)
  for(let i=0;i<data.length;i++){
   const t=i/ctx.sampleRate
   data[i]=(Math.random()*2-1)*(.48+.22*Math.sin(2*pi*t*3/7)+.14*Math.sin(2*pi*t*11/7))
  }
  const noise=ctx.createBufferSource();noise.buffer=buffer;noise.loop=true
  filter=ctx.createBiquadFilter();filter.type='lowpass';filter.Q.value=4
  gain=ctx.createGain();gain.gain.value=0
  noise.connect(filter).connect(gain).connect(ctx.destination);noise.start()
 }else if(ctx.state==='running'){await ctx.suspend();$('sound').textContent='Sound off';return}
 await ctx.resume();$('sound').textContent='Sound on'
}
onresize=()=>{cam.aspect=innerWidth/innerHeight;renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.setSize(innerWidth,innerHeight)}
onresize();entrance()
let last=0
function frame(ms){
 const t=ms/1000,dt=Math.min(.05,t-last);last=t
 if(mode===1){
  yaw+=(keys.has('ArrowLeft')-keys.has('ArrowRight'))*dt*1.7
  const f=keys.has('KeyW')-keys.has('KeyS')+keys.has('ArrowUp')-keys.has('ArrowDown')-dz,r=keys.has('KeyD')-keys.has('KeyA')+dx
  const v=dt*3.45/Math.max(1,Math.hypot(f,r))
  const x=pos.x+v*(Math.cos(yaw)*r-Math.sin(yaw)*f),z=pos.z-v*(Math.cos(yaw)*f+Math.sin(yaw)*r)
  let h=height(x,pos.z,pos.y)
  if(h!=null){pos.x=x;pos.y=h}
  h=height(pos.x,z,pos.y)
  if(h!=null){pos.z=z;pos.y=h}
  if(level!==Math.round(pos.y/4)){level=Math.round(pos.y/4);mark('levels',level)}
  cam.position.copy(pos);cam.position.y+=1.53
  cam.rotation.set(pitch,yaw,0,'YXZ');cam.fov=73
  const light=T.MathUtils.smootherstep(-pos.x,13,29)
  scene.background.copy(daylight)
  scene.fog.density=.027-light*.014
  if(pos.x> -19&&$('hint').textContent.startsWith('Follow the concrete'))$('hint').textContent='Square ramp · Across the hall to the right'
  scene.fog.color.set(0x58473c).lerp(new T.Color(0x17151e),pos.y/12).lerp(daylight,light)
 }else{
  scene.background.copy(interior)
  const wide=mode===0||level===0,cx=wide?-15:1,d=Math.max(wide?60:42,(wide?86:56)/cam.aspect)/zoom,cy=level*(mode===2?4:2)
  cam.position.set(cx+d*Math.sin(orbit)*Math.cos(elevation),cy+d*Math.sin(elevation),d*Math.cos(orbit)*Math.cos(elevation))
  if(plan){
   const portrait=cam.aspect<1
   const distance=Math.max(portrait?48:25,(portrait?18:42)/cam.aspect)/zoom
   cam.position.set(-39.5,distance,0)
   cam.rotation.set(-pi/2,0,portrait?-pi/2:0,'YXZ')
  }else cam.lookAt(cx,cy,0)
  cam.fov=54
 }
 cam.updateProjectionMatrix()
 if(ctx){
  const distance=mode===1?Math.hypot(pos.x,pos.z+2,pos.y*2):16
  filter.frequency.setTargetAtTime(175+1100*Math.exp(-distance/8),ctx.currentTime,.15)
  gain.gain.setTargetAtTime(.47/(1+distance*.14),ctx.currentTime,.15)
 }
 people.forEach((a,i)=>{
  const p=a.root.position
  let stride=0
  if(i<5){
   p.set(-2.6+i*1.16,0,-.52-.45*Math.sin(i*5))
   a.root.rotation.y=pi+.24*Math.cos(i)
  }else if(i<7){
   p.set(7*Math.sin(t*.16+i),4*(i-4),7.2)
   a.root.rotation.y=Math.sign(Math.cos(t*.16+i))*pi/2;stride=.32*Math.sin(t*6+i)
  }else{
   const cycle=(t*1.24+(i-7)*68+4)%160,q=Math.min(79.999,cycle,160-cycle)
   p.set(...ramp(Math.floor(q/10),q%10))
   a.root.rotation.y=pi/2+Math.floor(q/10)*pi/2+(cycle>80?pi:0);stride=.39*Math.sin(t*7+i)
  }
  a.root.visible=mode===1||floors[Math.floor(p.y/4)].visible
  pose(a,t,stride,false,false,false,0,cam.position)
  if(i<5)a.limbs[3].rotation.z=1.8+.43*Math.sin(t*4+i)
 })
 renderer.render(scene,cam);requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
