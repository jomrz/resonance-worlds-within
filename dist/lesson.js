import {shafts,pools,contactMap} from './air.js?v=90'
import {court} from './court81.js?v=81'
import {terrace} from './resort.js?v=103'
import {progress as bathProgress} from './undertone.js?v=62'
import {flight} from './flight.js?v=80'
import {floorAt} from './campus.js?v=82'
import * as T from 'three'
import {GLTFLoader} from './GLTFLoader.js'
import {rig} from './poses.js?v=32'
import {figure,pose} from './cast.js?v=16'
import {school} from './school.js?v=89'
import {forest} from './forest.js?v=90'

// Interpolate a directed shot while keeping dialogue and camera on one clock.
function shot(camera,sequence,time){
 const u=T.MathUtils.smootherstep(time,0,sequence.duration)
 camera.position.copy(sequence.from).lerp(sequence.to,u)
 camera.lookAt(sequence.target)
 return sequence.lines.find(([until])=>time<until)?.[1]||''
}
const praise={
 duration:4.85,from:new T.Vector3(7.37,1.48,-4.85),to:new T.Vector3(7,1.53,-5.63),
 target:new T.Vector3(7,1.29,-7.14),
 lines:[[.55,''],[3.1,'“Yes. That’s how you do it.”'],[4.85,'“Now go back.”']]
}
export function lesson(renderer,cam,button,clear,thud){
 const hall=school(),woods=forest(renderer),people=[],blue=new T.Group(),p=blue.position
 let world=hall,animate,progress=0,held=false,speech=-1,learned=false,started=false,walk=0
 const deskShadows=[],windowRays=[],sunPatches=[]
 for(const z of [2,-5,-12]){
  for(const x of [4.55,7,9.45])for(const dz of [.28,1.96])deskShadows.push([x-.14,.026,z+dz+.2,2.28,1.65,.48])
  for(const shift of [-2,0,2]){
   windowRays.push([[11.3,3.06,z+shift],[3.1,-.18,z+shift+1.3],.51,1.24,.07])
   sunPatches.push([5.42,.018,z+shift+1.1,6.25,1.46,.115,.16])
  }
 }
 for(const z of [2,-5,-12]){
  for(const offset of [-2.38,-1.04,1.15,2.46]){
   sunPatches.push([.68,.018,z+offset+.41,4.48,1.28,.19,.21])
  }
  windowRays.push([[2.6,3.18,z-1.87],[-1.75,-.12,z-.78],.43,1.04,.087])
 }
 for(let i=0;i<24;i++){
  const h=.15*(i+1)
  for(const z of [-2,-16])deskShadows.push([-5.305-i*.36,h+.015,z,.18,3.2,.43])
 }
 pools(hall.scene,deskShadows,0x221822)
 pools(hall.scene,sunPatches,0xffdf95,true)
 shafts(hall.scene,windowRays,0xffe4b8)
 shafts(hall.scene,[[[-17.2,7,-3],[-4,0,-1],1.1,2.1,.105],[[-17.2,7,-15],[-5,0,-12],.9,1.95,.103]],0xffdf99)
 const teacherView=new T.PerspectiveCamera(54,1,.04,40)
 teacherView.position.set(7,1.49,-4.72);teacherView.lookAt(7,1.28,-7.14)
 const shade=new T.Mesh(new T.PlaneGeometry(1.18,.86),new T.MeshBasicMaterial({map:contactMap(),color:0x171422,transparent:true,opacity:.29,depthWrite:false}))
 shade.rotation.x=-Math.PI/2;shade.position.y=.022;blue.add(shade)
 new GLTFLoader().loadAsync('./blue.glb').then(model=>{
  model.scene.scale.setScalar(.385);blue.add(model.scene);animate=rig(model)
 }).catch(()=>{
  const avatar=new T.Mesh(new T.SphereGeometry(.27),new T.MeshStandardMaterial({color:0x289dec}))
  avatar.position.y=.43;blue.add(avatar)
 })
 function person(x,z,role,tint,angle,size=1){
  let a=figure(hall.scene,role,tint,people.length)
  Object.assign(a,{role,phase:people.length*1.31,x,z});a.root.position.set(x,0,z)
  a.root.rotation.y=angle;a.root.scale.setScalar(size);people.push(a);return a
 }
 const teacher=person(7,-7.14,'guide',0x285f59,0)
 for(let i=0;i<3;i++){
  for(let j=0;j<3;j++)person(4.55+j*2.45,2-7*i+(j===1?2.57:.89),'familiar',[0x773653,0x3c576a,0xaf7a3a][j],Math.PI,.94)
 }
 const flying=flight()
 const friend=person(-4,-5.2,'resident',0x9a5a42,1.4,.96)
 person(-4.6,-5.95,'dreamer',0x526978,.5,.93)
 person(-10,-5.7,'familiar',0x995a41,0,.94)
 person(-14.8,-11,'resident',0x915886,.5,.91).root.position.y=3.6
 let visits=0,wasInside=false,climbs=0,wasHigh=false
 const walkers=[person(-1.26,-1,'dreamer',0x753c34,0,.89),person(1.5,-15,'resident',0x445984,0,.93)]
 const straw=new T.MeshStandardMaterial({color:0xeac68f,roughness:.94})
 const brim=new T.CylinderGeometry(.32,.32,.032,24)
 const crown=new T.CylinderGeometry(.15,.19,.16,24)
 const hats=walkers.map(a=>{
  const hat=new T.Group()
  const top=new T.Mesh(crown,straw)
  top.position.y=.078
  hat.add(new T.Mesh(brim,straw),top)
  hat.position.y=.17
  a.head.add(hat)
  return hat
 })
 const game=court(hall.scene,person)
 let hotel=null,changed=false
 // The gallery and pool share a sight line. Rotate west into north.
 const through=new T.PerspectiveCamera()
 const guestEye=new T.Vector3()
 const turn=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),-Math.PI/2)
 const paneX=-16.74
 let pane,view
 function windowView(s,t){
  if(!pane){
   hotel??=terrace()
   view=new T.WebGLRenderTarget(1,1)
   pane=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({
    uniforms:{pool:{value:view.texture},veil:{value:0}},
    vertexShader:`
     varying vec4 clip;
     void main(){clip=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=clip;}`,
    fragmentShader:`
     varying vec4 clip;uniform sampler2D pool;uniform float veil;
     void main(){
      vec3 c=texture2D(pool,.5+.5*clip.xy/clip.w).rgb;
      gl_FragColor=vec4(mix(c,vec3(.46,.84,.81),veil),1.);
      #include <colorspace_fragment>
     }`
   }))
   pane.rotation.y=Math.PI/2
   pane.position.set(paneX,5.65,-9)
   hall.scene.add(pane)
  }
  const near=T.MathUtils.smootherstep(-s.x,14,16.66)*(1-T.MathUtils.smootherstep(Math.abs(s.z+9),1.2,2.2))
  pane.scale.set(3.35+near*12,4.1+near*5,1)
  pane.material.uniforms.veil.value=(1-near)*.23
  const scale=Math.min(1,(near>.5?960:480)/Math.max(innerWidth,innerHeight))
  view.setSize(Math.round(innerWidth*scale),Math.round(innerHeight*scale))
  through.copy(cam)
  through.position.set(-cam.position.z-9,cam.position.y+2.4,8.8+cam.position.x-paneX)
  through.quaternion.premultiply(turn)
  hotel.update(t,guestEye.set(-s.z-9,6,8.8+s.x-paneX))
  const old=renderer.getRenderTarget()
  renderer.setRenderTarget(view)
  renderer.render(hotel.scene,through)
  renderer.setRenderTarget(old)
 }
 function arrive(s){
  hotel??=terrace()
  world=hotel
  changed=true
  place(s,0,8.8,0,-.27)
 }
 function travel(action){
  const seed=encodeURIComponent(new URLSearchParams(location.search).get('seed')||'221332')
  if(action==='Baths'&&bathProgress()!=='crossed'){
   location.href='./study.html?v=81&hall=1&seed='+seed
  }else location.href='./?v=81&from=resort&seed='+seed+'&world='+action.toLowerCase()
 }
 const aim=new T.Vector3(),offset=new T.Vector3()
 function place(s,X,Z,angle,tilt){
  clear();held=false;progress=0;world.scene.add(blue)
  s.x=X;s.z=Z;s.yaw=angle;s.pitch=tilt;blue.rotation.y=angle+Math.PI;p.set(X,0,Z)
 }
 function enter(s){
  started=true
  const preview=new URLSearchParams(location.search)
  if(preview.has('forest')){world=woods;place(s,0,6.45,0,-.38);capture()}
  else if(preview.has('resort'))arrive(s)
  else if(preview.has('court'))place(s,23,-19,-Math.PI/2,-.16)
  else if(preview.has('gym'))place(s,13.7,-19,-Math.PI/2,-.25)
  else if(preview.has('commons'))place(s,-3.64,-3,Math.PI/2,-.23)
  else place(s,0,3,0,-.23)
 }
 function capture(){
  const old=renderer.getRenderTarget()
  renderer.setRenderTarget(woods.target);renderer.render(hall.scene,teacherView);renderer.setRenderTarget(old)
 }
 function near(s){
  if(world===woods)return Math.hypot(s.x,s.z)<3.85?'Focus':''
  if(world===hotel)return hotel.action(s)
  if(s.x< -13.65)return ''
  if(flying.height<.16&&game.action(s))return game.action(s)
  if(s.z< -22.1&&Math.abs(s.x)<1.85)return 'Forest'
  if(learned&&Math.hypot(s.x-7,s.z+7.14)<3.1)return 'Focus'
  return ''
 }
 function update(s,dt,t,f,r,fast,touch){
  if(!started)enter(s)
  const outside=world===woods
  const resort=world===hotel
  const atSchool=world===hall
  const time=speech<0?99:t-speech
  const cut=time<praise.duration
  const boost=!atSchool?0:flying.guide(s,dt,f,r,fast)
  const altitude=!atSchool?0:flying.height
  function legal(X,Z){
   if(resort)return hotel.canStep(X,Z)
   if(outside)return world.fits(X,Z)
   if(altitude>.1&&X<12.45)return false
   return hall.canStep(s.x,s.z,X,Z,p.y)
  }
  let dist=0
  if(!cut&&(!held||!near(s))){
   const len=Math.max(1,Math.hypot(f,r))
   // The return walk from the courtyard stretches as the far doors recede.
   const returning=atSchool&&Math.abs(s.x)<1.9&&Math.cos(s.yaw)<-.65
   const stretch=returning?1+.96*Math.exp(-((s.z+11)**2)/24):1
   const step=((fast?5.3:2.93)+boost)*dt/(len*stretch)
   const dx=(Math.cos(s.yaw)*r-Math.sin(s.yaw)*f)*step
   const dz=(-Math.cos(s.yaw)*f-Math.sin(s.yaw)*r)*step
   let oldX=s.x,oldZ=s.z
   for(let i=0;i<4;i++){
    if(legal(s.x+dx/4,s.z))s.x+=dx/4
    if(legal(s.x,s.z+dz/4))s.z+=dz/4
   }
   dist=Math.hypot(s.x-oldX,s.z-oldZ)
   if(dist>.001){
    const d=Math.atan2(dx,dz)-blue.rotation.y
    blue.rotation.y+=Math.atan2(Math.sin(d),Math.cos(d))*(1-Math.exp(-14*dt))
    if(altitude<.15&&Math.floor(walk/.87)!==Math.floor((walk+dist)/.87))thud(false)
    walk+=dist
   }
  }
  if(atSchool&&s.x<paneX+.1&&Math.abs(s.z+9)<1.15&&Math.sin(s.yaw)>.55&&dist>0){
   hotel??=terrace()
   world=hotel
   changed=true
   s.x=-s.z-9
   s.z=8.9
   s.yaw-=Math.PI/2
   blue.rotation.y-=Math.PI/2
   hotel.scene.add(blue)
   held=false;progress=0
   return update(s,0,t,0,0,false,touch)
  }
  let floor=resort?hotel.height(s.z):outside?0:floorAt(s.x,s.z,p.y)
  if(atSchool){
   const high=floor>3.54
   if(high&&!wasHigh){
    climbs++
    if(climbs%2===0){
     s.x=-14.85;s.z=-18-s.z
     clear()
    }
   }
   if(high)wasHigh=true
   if(floor<2.7)wasHigh=false
   const inside=s.x>3&&s.x<11.5&&Math.abs(s.z+12)<3.35
   if(inside&&!wasInside)visits++
   wasInside=inside
   hall.resort.visible=climbs>0||changed
   hall.dream.visible=visits>=2
  }
  p.set(s.x,floor+altitude,s.z)
  shade.position.y=.022-altitude
  shade.material.opacity=.58/(1+.52*altitude)
  blue.rotation.z=-flying.bank*Math.min(1,altitude)*.53
  animate?.(dt,t,Math.min(1,dist/Math.max(dt,.001)/3),0,altitude>.1,0,0,0,false,Math.min(1,altitude),0,flying.bank)
  for(let a of people){
   let n=walkers.indexOf(a),stride=0
   if(n>=0){
    let phase=t*.119+n*2.8
    a.root.position.z=-9+12*Math.sin(phase)
    a.root.rotation.y=Math.atan2(.08,Math.cos(phase))
    stride=.39*Math.sin(t*7+n)*Math.min(1,Math.abs(Math.cos(phase))*3)
   }
   pose(a,t,stride,false,false,false,0,p)
  }
  if(friend.root.position.distanceTo(p)<3.5){
   friend.limbs[3].rotation.z=1.85+.24*Math.sin(t*5)
   friend.lower[3].rotation.x=-1.55
  }
  if(cut)teacher.head.rotation.x+=.085*Math.sin(time*4.8)
  const gameHint=atSchool?game.update(t,s):''
  if(atSchool){
   hall.transform(dt,changed||game.won||climbs>0||s.x< -3&&floor>.2||hall.amount>0,t)
   hats.forEach((hat,i)=>hat.scale.setScalar(T.MathUtils.smootherstep(hall.amount,.5+i*.07,.76+i*.07)))
  }
  const terraceHint=resort?hotel.update(t,p):''
  let action=cut?'':near(s)
  if(!action)held=false
  button.hidden=!action
  button.textContent=action
  progress=T.MathUtils.clamp(progress+dt*(held?(action==='Forest'?3.4:.69):-1.65),0,1)
  const q=T.MathUtils.smootherstep(progress,0,1)
  button.style.background=action?'linear-gradient(to top,#368888 '+progress*100+'%,#13293399 0)':''
  let msg=outside?'Follow the blue light':s.z> -6&&s.x<2?'Courtyard  ·  Through the far doors':''
  if(!outside&&s.x< -2.7)msg=wasHigh?(Math.abs(s.z+9)>1.3?'Follow the light to the middle window':'Walk through the glass'):friend.root.position.distanceTo(p)<2.5?'“You’re back.”':''
  if(!outside&&s.x<2&&s.x> -2&&s.z< -15.5&&s.z> -21.4)msg='Gymnasium  →'
  if(atSchool&&((s.x>3&&s.z< -15.55)||s.x>12)){
   msg=altitude>.35?'Flying laps  ·  '+flying.laps+'   /   Ease off to land':touch?'Push the stick fully forward to fly':'Hold Shift + W to fly'
  }
  const hold=touch?'Hold ':'Hold E · '
  if(gameHint&&altitude<.2)msg=gameHint
  if(atSchool&&s.x>12.4&&s.x<22&&altitude<.2)msg=touch?'Walk to the coral player · Full stick to fly':'Walk to the coral player · Shift + W to fly'
  if(resort)msg=terraceHint
  if(action==='Invite')msg=hold+'Invite Coral to play together'
  if(action==='Pass')msg=hold+'Pass to Tide'
  if(action==='Share')msg=hold+'Share the points'
  if(action==='Terrace')msg=hold+'Enter the pool terrace'
  if(action==='Mall')msg=hold+'Enter Crystal Mall'
  if(action==='Baths')msg=hold+(bathProgress()==='crossed'?'Enter the Baths':'Find the Observer passage in the mansion')
  if(action==='School')msg=hold+'Return to the school'
  if(action==='Trust')msg=hold+'Trust the missing floor'
  if(action==='Forest')msg=touch?'Hold Forest to go outside':'Hold E to enter the forest'
  if(action==='Focus')msg=touch?'Hold Focus':'Hold E to focus'

  if(outside&&learned)msg=action?(touch?'Hold Focus to revisit the classroom':'Hold E to revisit the classroom'):''
  const tilt=T.MathUtils.clamp(s.pitch,-.92,.36)
  aim.set(s.x,p.y+.93,s.z)
  offset.set(Math.sin(s.yaw)*Math.cos(tilt),-Math.sin(tilt),Math.cos(s.yaw)*Math.cos(tilt))
  let d=.06
  while(d<3.15&&world.fits(s.x+offset.x*d,s.z+offset.z*d,.065))d+=.05
  if(atSchool&&s.x< -2.7&&floor<2.7){
   while(d>.15&&floorAt(s.x+offset.x*d,s.z+offset.z*d)>floor+.6)d-=.1
  }
  cam.position.copy(aim).addScaledVector(offset,Math.max(.045,d-.08))
  cam.position.y=Math.max(floor+.28,cam.position.y)
  if(d<1.59){
   aim.y=p.y+1.38
   cam.position.copy(aim).addScaledVector(offset,Math.min(.16,d*.55))
  }
  cam.lookAt(aim)
  blue.visible=d>=1.59&&!cut
  if(outside){
   woods.clock.value=t;woods.focus.value=q
   if(held&&Math.floor(t*8)!==Math.floor((t-dt)*8))capture()
   if(q>0){
    let a=Math.atan2(s.x,s.z)
    cam.position.lerp(offset.set(Math.sin(a)*.29,2.65,Math.cos(a)*.29),q)
    cam.lookAt(aim.lerp(offset.set(0,0,0),q));blue.visible=q<.34&&d>=1.59
   }
  }
  if(cut)msg=shot(cam,praise,time)
  cam.fov=68+altitude*1.7-q*17-(cut?14:0);cam.updateProjectionMatrix()
  if(progress>=1){
   thud(true)
   held=false
   progress=0
   if(['Invite','Pass','Share'].includes(action))game.play(t)
   else if(action==='Terrace')arrive(s)
   else if(action==='Trust')hotel.trust()
   else if(action==='School'){
    world=hall
    wasHigh=true
    place(s,-15.5,-9,-Math.PI/2,-.21)
   }else if(action==='Mall'||action==='Baths')travel(action)
   else if(outside){
    world=hall;place(s,7,-5.84,0,-.16);speech=t;learned=true
   }else if(action==='Forest'||action==='Focus'){
    world=woods;place(s,0,action==='Forest'?6.45:3.34,0,-.4);speech=-1;capture()
   }
   return update(s,0,t,0,0,false,touch)
  }
  const looking=atSchool&&s.x< -3&&s.x>paneX&&floor>1.3&&cam.position.x>paneX
  if(looking)windowView(s,t)
  if(pane)pane.visible=looking
  renderer.render(world.scene,cam)
  return msg
 }
 return {update,hold(value){held=value},skip(){speech=-1},get outside(){return world===woods}}
}
