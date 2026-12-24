import * as T from 'three'
import {GLTFLoader} from './GLTFLoader.js'
const {PI,sin,cos,abs,min,max}=Math, smooth=T.MathUtils.smoothstep

// Sample the authored fold, then pose in character space. Capture the unmodified
// pose because the mixer skips constant tracks while the fold is held.
export function messengerRig(model){
 const root=model.scene, mixer=new T.AnimationMixer(root),clip=model.animations[0]
 const action=mixer.clipAction(clip)
 action.setLoop(T.LoopOnce,1);action.clampWhenFinished=true;action.play()
 const bones={},base=[]
 root.traverse(o=>{
  if(o.isBone){bones[o.name]=o;base.push([o,o.quaternion.clone(),o.position.clone()])}
  if(o.isMesh){
   o.frustumCulled=false;o.material.side=T.DoubleSide
   if(o.material.name==='Honey')o.material.emissive.setHex(0xff960b)
  }
 })
 const joint=new T.Quaternion(),q=new T.Quaternion(),e=new T.Euler(),world=new T.Quaternion()
 function turn(name,x,y,z){
  const b=bones[name]
  b.parent.getWorldQuaternion(joint)
  joint.premultiply(world)
  q.setFromEuler(e.set(x,y,z)).multiply(joint)
  b.quaternion.premultiply(q.premultiply(joint.invert()))
 }
 // A handful of sole samples keep the paws grounded through the fold.
 const samples=[],point=new T.Vector3()
 const body=root.getObjectByName('Velvet')
 if(body?.isSkinnedMesh){
  const g=body.geometry,ids=g.attributes.skinIndex
  for(let i=0;i<ids.count;i+=3){
   const b=body.skeleton.bones[ids.getX(i)]
   if(/^(Foot|Wrist)/.test(b.name))samples.push(i)
  }
 }
 return function pose(fold,time,lean=0,run=0,stride=0,look=0){
  for(const [b,r,p] of base){b.quaternion.copy(r);b.position.copy(p)}
  mixer.setTime(fold*(clip.duration-.00001))
  for(const [b,r,p] of base){r.copy(b.quaternion);p.copy(b.position)}
  root.getWorldQuaternion(world).invert()
  root.position.y=0
  const upright=1-fold,gather=sin(stride),lift=max(0,-cos(stride))
  turn('Spine',.06*run*gather,.045*sin(time*3),-.28*lean)
  turn('Chest',-.092*run*gather,.1*lean,-.18*lean)
  turn('Head',.06*upright+.055*sin(time*3.6),look+.08*sin(time*2),.27*lean)
  turn('Key',.21*run*sin(stride-.8),0,.19*lean+.11*sin(4*time))
  for(const s of [-1,1]){
   const flick=max(0,cos(time*4+s*.5))**14
   turn('Ear'+s,.21*flick+.37*run,0,-s*.12*flick)
   const f=stride+s*.65,h=stride+PI+s*.62
   const front=sin(f),rear=sin(h)
   const tuck=max(0,-cos(f)),kick=max(0,-cos(h))
   turn('Arm'+s,-.53*front*run-.09*upright,0,-s*.42*upright+.29*lean)
   turn('Elbow'+s,(-.23*front+.63*tuck)*run-.24*upright,0,.11*lean)
   turn('Wrist'+s,(.49*front-.32*tuck)*run,0,0)
   turn('Thigh'+s,(-.7*rear-.29*kick)*run,0,0)
   turn('Shin'+s,(.46*kick+.12*rear)*run,0,0)
   turn('Foot'+s,(.46*rear-.44*kick)*run,0,0)
   turn('Coat'+s,.12*run*(1+sin(f-.61)),.09*run*s,.06*lean)
  }
  for(let j=0;j<8;j++){
   turn('Tail'+j,.095*run*sin(stride-.47*j),.108*sin(time*3.1-j*.43),.042*cos(time*3-j*.6))
  }
  root.updateMatrixWorld(true)
  if(samples.length){
   let low=Infinity
   for(const i of samples){
    body.getVertexPosition(i,point);point.applyMatrix4(body.matrixWorld)
    low=min(low,point.y)
   }
   root.position.y=(root.parent.position.y-low)/root.parent.scale.y+.095*run*lift
   root.updateMatrixWorld(true)
  }
 }
}

export function sightings(scene,shade){
 const actor=new T.Group(),shadow=shade(0,.04,0,1.4,.75)
 actor.scale.setScalar(.79);scene.add(actor);shadow.visible=actor.visible=false
 const spots=[
  // Door jamb, floor, approach distance, direction of escape
  {x:0,z:26.94,y:0,edge:1.78,side:1,range:9.8},
  {x:7.3,z:45.12,y:4.1,edge:1.33,side:-1,range:6.4,turn:true},
  {x:-7.3,z:45.12,y:4.1,edge:1.33,side:1,range:6.4,turn:true},
  {x:7.3,z:57.36,y:4.1,edge:2.94,side:1,range:9},
  {x:-7.3,z:57.36,y:4.1,edge:2.94,side:-1,range:9}
 ]
 let pose,active=null,cooldown=0
 const gaze=new T.Vector3(),target=new T.Vector3()
 const ready=new GLTFLoader().loadAsync('./messenger.glb?v=46').then(model=>{
  actor.add(model.scene);pose=messengerRig(model)
 }).catch(error=>console.warn('Messenger unavailable',error))
 function reset(){
  active=null;cooldown=0;actor.visible=shadow.visible=false
  for(const spot of spots)spot.seen=false
 }
 function update(dt,t,p,cam,age){
  if(!pose)return
  cooldown-=dt
  if(!active&&cooldown<=0){
   cam.getWorldDirection(gaze)
   for(const s of spots){
    const dz=s.z-p.z
    if(s.seen){
     if(abs(dz)>15)s.seen=false
     continue
    }
    if(dz<2.7||dz>s.range||abs(p.x-s.x)>2.8||abs(s.y-p.y)>.35)continue
    target.set(s.x,s.y+1.84,s.z).sub(cam.position).normalize()
    if(gaze.dot(target)<.83)continue
    s.seen=true;active={s,time:0,escape:-1};break
   }
  }
  if(!active)return
  const a=active,s=a.s,d=s.side
  a.time+=dt
  const u=a.time,near=s.z-p.z
  if(a.escape<0&&(near<(s.turn?3.2:4.55)||age<.32||u>3.25||abs(p.x-s.x)>3.6))a.escape=max(.66,u)
  const r=a.escape<0?0:max(0,u-a.escape)
  const peek=smooth(u,0,.47)-.27*smooth(u,.94,1.14)+.27*smooth(u,1.2,1.53)
  const fold=smooth(r,0,.39),run=smooth(r,.18,.44),dash=max(0,r-.24)
  const distance=5.65*dash*smooth(dash,0,.26)
  const start=s.edge+.84-peek*(s.turn?1.04:1.23)
  const bend=s.turn?smooth(distance,.05,1.4):0
  let x=s.x+d*(start-(s.turn?min(distance,.95):distance)),z=s.z+max(0,distance-.75)*bend
  if(s.turn)x=T.MathUtils.lerp(x,s.x,bend)
  const facing=PI+d*(PI/2*smooth(r,0,.3)+bend*PI/2)
  const hidden=s.turn?distance>9.1:distance>s.edge+start+2.18
  if(hidden||near<-.5||abs(p.y-s.y)>1.2){
   active=null;cooldown=2.8;actor.visible=shadow.visible=false;return
  }
  actor.position.set(x,s.y+.035,z);actor.rotation.y=facing
  actor.visible=shadow.visible=true
  const fade=s.turn?1-smooth(distance,6,9):1-smooth(distance,s.edge+start+.82,s.edge+start+2.16)
  pose(fold,u,d*peek*(1-fold),run,distance*2.42,(1-fold)*T.MathUtils.clamp((x-p.x)/max(near,1),-.62,.62))
  shadow.position.set(x,s.y+.042,z);shadow.rotation.z=facing
  shadow.scale.set(1.7,.92+fold*2.33,1)
  shadow.material.opacity=.81*fade
  if(actor.userData.fade!==fade){
   actor.userData.fade=fade
   actor.traverse(o=>{if(o.isMesh){o.material.opacity=fade;o.material.transparent=fade<1;o.material.depthWrite=fade===1}})
  }
 }
 return {ready,update,reset}
}
