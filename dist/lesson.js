import * as T from 'three'
import {GLTFLoader} from './GLTFLoader.js'
import {rig} from './poses.js?v=32'
import {figure,pose} from './cast.js?v=16'
import {school} from './school.js?v=79'
import {forest} from './forest.js?v=79'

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
 const hall=school(),woods=forest(),people=[],blue=new T.Group(),p=blue.position
 let world=hall,animate,progress=0,held=false,speech=-1,learned=false,started=false,walk=0
 const teacherView=new T.PerspectiveCamera(54,1,.04,40)
 teacherView.position.set(7,1.49,-4.72);teacherView.lookAt(7,1.28,-7.14)
 const shade=new T.Mesh(new T.CircleGeometry(.31,24),new T.MeshBasicMaterial({color:0x211824,transparent:true,opacity:.29,depthWrite:false}))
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
 const walkers=[person(-1.26,-1,'dreamer',0x753c34,0,.89),person(1.5,-15,'resident',0x445984,0,.93)]
 for(let i=0;i<5;i++)person(9+3.9*i,-19+Math.sin(i*6.9)*2,'dreamer',i%2?0xaa482f:0x48658c,-1.5,.91)
 const aim=new T.Vector3(),offset=new T.Vector3()
 function place(s,X,Z,angle,tilt){
  clear();held=false;progress=0;world.scene.add(blue)
  s.x=X;s.z=Z;s.yaw=angle;s.pitch=tilt;blue.rotation.y=angle+Math.PI;p.set(X,0,Z)
 }
 function enter(s){
  started=true;place(s,0,3,0,-.23)
 }
 function capture(){
  const old=renderer.getRenderTarget()
  renderer.setRenderTarget(woods.target);renderer.render(hall.scene,teacherView);renderer.setRenderTarget(old)
 }
 function near(s){
  if(world===woods)return Math.hypot(s.x,s.z)<3.85?'Focus':''
  if(s.z< -22.1&&Math.abs(s.x)<1.85)return 'Forest'
  if(learned&&Math.hypot(s.x-7,s.z+7.14)<3.1)return 'Focus'
  return ''
 }
 function update(s,dt,t,f,r,fast,touch){
  if(!started)enter(s)
  const outside=world===woods
  const time=speech<0?99:t-speech
  const cut=time<praise.duration
  let dist=0
  if(!cut&&(!held||!near(s))){
   const len=Math.max(1,Math.hypot(f,r))
   const step=(fast?5.3:2.93)*dt/len
   const dx=(Math.cos(s.yaw)*r-Math.sin(s.yaw)*f)*step
   const dz=(-Math.cos(s.yaw)*f-Math.sin(s.yaw)*r)*step
   let oldX=s.x,oldZ=s.z
   for(let i=0;i<4;i++){
    if(world.fits(s.x+dx/4,s.z))s.x+=dx/4
    if(world.fits(s.x,s.z+dz/4))s.z+=dz/4
   }
   dist=Math.hypot(s.x-oldX,s.z-oldZ)
   if(dist>.001){
    const d=Math.atan2(dx,dz)-blue.rotation.y
    blue.rotation.y+=Math.atan2(Math.sin(d),Math.cos(d))*(1-Math.exp(-14*dt))
    if(Math.floor(walk/.87)!==Math.floor((walk+dist)/.87))thud(false)
    walk+=dist
   }
  }
  p.set(s.x,0,s.z)
  animate?.(dt,t,Math.min(1,dist/Math.max(dt,.001)/3),0,false,0,0,0,false)
  for(let a of people){
   let n=walkers.indexOf(a),stride=0
   if(n>=0){
    let phase=t*.119+n*2.8
    a.root.position.z=-9+12*Math.sin(phase)
    a.root.rotation.y=Math.cos(phase)>0?0:Math.PI
    stride=.33*Math.sin(t*7+n)
   }
   pose(a,t,stride,false,false,false,0,p)
  }
  if(cut)teacher.head.rotation.x+=.085*Math.sin(time*4.8)
  let action=cut?'':near(s)
  if(!action)held=false
  button.hidden=!action
  button.textContent=action
  progress=T.MathUtils.clamp(progress+dt*(held?(action==='Forest'?3.4:.69):-1.65),0,1)
  const q=T.MathUtils.smootherstep(progress,0,1)
  button.style.background=action?'linear-gradient(to top,#368888 '+progress*100+'%,#13293399 0)':''
  let msg=outside?'Follow the blue light':s.z> -6&&s.x<2?'Courtyard  ·  Through the far doors':''
  if(action==='Forest')msg=touch?'Hold Forest to go outside':'Hold E to enter the forest'
  if(action==='Focus')msg=touch?'Hold Focus':'Hold E to focus'

  if(outside&&learned)msg=action?(touch?'Hold Focus to revisit the classroom':'Hold E to revisit the classroom'):''
  const tilt=T.MathUtils.clamp(s.pitch,-.92,.36)
  aim.set(s.x,.93,s.z)
  offset.set(Math.sin(s.yaw)*Math.cos(tilt),-Math.sin(tilt),Math.cos(s.yaw)*Math.cos(tilt))
  let d=.06
  while(d<3.15&&world.fits(s.x+offset.x*d,s.z+offset.z*d,.065))d+=.05
  cam.position.copy(aim).addScaledVector(offset,Math.max(.045,d-.08))
  cam.position.y=Math.max(.28,cam.position.y)
  if(d<1.59){
   aim.y=1.38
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
  cam.fov=68-q*17-(cut?14:0);cam.updateProjectionMatrix()
  if(progress>=1){
   thud(true)
   if(outside){
    world=hall;place(s,7,-5.84,0,-.16);speech=t;learned=true
   }else{
    world=woods;place(s,0,action==='Forest'?6.45:3.34,0,-.4);speech=-1;capture()
   }
   return update(s,0,t,0,0,false,touch)
  }
  renderer.render(world.scene,cam)
  return msg
 }
 return {update,hold(value){held=value},skip(){speech=-1},get outside(){return world===woods}}
}
