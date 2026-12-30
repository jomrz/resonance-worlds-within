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
 // Solve the two leg segments in the sagittal plane. Keep the exported
 // lateral stance and preserve the paw's pitch during ground contact.
 const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),inv=new T.Matrix4()
 function leg(s,front,phase,weight,drop){
  const top=(front?'Arm':'Thigh')+s,mid=(front?'Elbow':'Shin')+s,end=(front?'Wrist':'Foot')+s
  bones[top].getWorldPosition(a).applyMatrix4(inv)
  bones[mid].getWorldPosition(b).applyMatrix4(inv)
  bones[end].getWorldPosition(c).applyMatrix4(inv)
  const len1=Math.hypot(a.y-b.y,a.z-b.z),len2=Math.hypot(b.y-c.y,b.z-c.z)
  const step=2*PI/(2.42*.79),stance=front?.256:.31
  const t=((phase/(2*PI)+stance/2)%1+1)%1
  const swing=max(0,(t-stance)/(1-stance))
  const flex=sin(PI*swing)**2
  const offset=step*(stance/2-t+smooth(swing,0,1))
  const z=(front?1.11:-.24-.32*flex)+offset
  const y=(front?.275:.154)+flex*(front?.34:.24)+drop
  const reach=T.MathUtils.clamp(Math.hypot(z-a.z,a.y-y),abs(len1-len2)+.001,len1+len2-.002)
  const angle=Math.atan2(a.z-z,a.y-y)
  const bend=front?1:-1
  const upper=angle+bend*Math.acos(T.MathUtils.clamp((len1*len1+reach*reach-len2*len2)/(2*len1*reach),-1,1))
  const lower=angle-bend*Math.acos(T.MathUtils.clamp((len2*len2+reach*reach-len1*len1)/(2*len2*reach),-1,1))
  const da=upper-Math.atan2(a.z-b.z,a.y-b.y),db=lower-Math.atan2(b.z-c.z,b.y-c.y)
  turn(top,da*weight,0,0)
  turn(mid,(db-da)*weight,0,0)
  turn(end,(-db+flex*.51*cos(swing*PI))*weight,0,0)
 }
 return function pose(fold,time,lean=0,run=0,stride=0,look=0,glide=0,reach=0){
  for(const [b,r,p] of base){b.quaternion.copy(r);b.position.copy(p)}
  mixer.setTime(fold*(clip.duration-.00001))
  for(const [b,r,p] of base){r.copy(b.quaternion);p.copy(b.position)}
  root.getWorldQuaternion(world).invert()
  root.position.y=0;root.updateMatrixWorld(true)
  const upright=1-fold,weight=run*smooth(fold,.9,1)
  const compress=cos(2*stride-.35),drop=.128+.05*compress
  const alert=sin(time*2.7)*.021*upright
  turn('Spine',.108*weight*sin(stride-.56)+alert,.04*sin(time*2.2),-.28*lean)
  turn('Chest',-.15*weight*sin(stride-.83),.105*lean,-.18*lean)
  turn('Head',.08*upright+.036*sin(time*3.6)-.06*weight*cos(stride),look+.06*sin(time*2),.31*lean)
  turn('Key',.24*weight*sin(stride-1),0,.19*lean+.09*sin(4*time))
  inv.copy(root.matrixWorld).invert()
  for(const s of [-1,1]){
   const flick=max(0,cos(time*4+s*.5))**14
   turn('Ear'+s,.21*flick+.43*run+.35*glide,0,-s*.12*flick)
   turn('Arm'+s,-.09*upright,0,-s*.42*upright+.29*lean)
   turn('Elbow'+s,-.24*upright,0,.11*lean)
   if(weight){
    leg(s,true,stride+s*.44,weight,drop)
    leg(s,false,stride+PI+s*.36,weight,drop)
   }
   turn('Coat'+s,.095*run*(1+sin(stride-.8+s*.37)),.061*run*s,.06*lean)
  }
  for(let j=0;j<8;j++){
   turn('Tail'+j,.078*run*sin(stride-.43*j)+.065*glide*sin(time*7-.53*j),.085*sin(time*3.1-j*.43),.035*cos(time*3-j*.6))
  }
  root.updateMatrixWorld(true)
  // Extend the torso in the travel direction, leaving paws and face full size.
  if(reach>0){
   a.set(0,0,1).applyQuaternion(root.parent.quaternion)
   for(const [joint,fraction] of [[bones.Spine,.4],[bones.Chest,.6]]){
    inv.copy(joint.parent.matrixWorld).invert()
    b.copy(a).multiplyScalar(reach*fraction).applyMatrix4(inv)
    c.set(0,0,0).applyMatrix4(inv)
    joint.position.add(b.sub(c))
    joint.updateMatrixWorld(true)
   }
  }
  if(samples.length){
   let low=Infinity
   for(const i of samples){
    body.getVertexPosition(i,point);point.applyMatrix4(body.matrixWorld)
    low=min(low,point.y)
   }
   const grounded=(root.parent.position.y-low)/root.parent.scale.y
   root.position.y=T.MathUtils.lerp(grounded,-drop,weight)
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
 // Two translucent poses share geometry and textures with the messenger.
 const echoes=[]
 function smear(amount,extended=false){
  if(!extended)actor.scale.set(.79,.79*(1-.22*amount),.79*(1+2.15*amount))
  if(amount<.025)return
  if(!echoes.length){
   for(let i=1;i<=2;i++){
    const ghost=actor.clone(),pairs=[],copies=new Map()
    function pair(a,b){
     pairs.push([a,b]);copies.set(a,b)
     a.children.forEach((c,k)=>pair(c,b.children[k]))
    }
    pair(actor,ghost)
    for(const [a,b] of pairs){
     if(a.isSkinnedMesh){
      b.skeleton=a.skeleton.clone()
      b.skeleton.bones=a.skeleton.bones.map(bone=>copies.get(bone))
      b.bind(b.skeleton,a.bindMatrix)
     }
     if(a.isMesh){
      b.material=a.material.clone();b.material.transparent=true;b.material.depthWrite=false
     }
    }
    scene.add(ghost);echoes.push({ghost,pairs,i})
   }
  }
  for(const {ghost,pairs,i} of echoes){
   for(const [a,b] of pairs){
    b.position.copy(a.position);b.quaternion.copy(a.quaternion);b.scale.copy(a.scale)
    if(a.isMesh)b.material.opacity=a.material.opacity*amount*(i===1?.17:.065)
   }
   ghost.translateZ(-i*.58*amount);ghost.visible=true
  }
 }
 let pose,active=null,cooldown=0
 const gaze=new T.Vector3(),target=new T.Vector3()
 const ready=new GLTFLoader().loadAsync('./messenger.glb?v=46').then(model=>{
  actor.add(model.scene);pose=messengerRig(model)
 }).catch(error=>console.warn('Messenger unavailable',error))
 function reset(){
  active=null;cooldown=0;actor.visible=shadow.visible=false
  for(const spot of spots)spot.seen=false
 }
 let guiding=false
 function update(dt,t,p,cam,age,guide){
  if(!pose)return
  for(const e of echoes)e.ghost.visible=false
  actor.scale.setScalar(.79)
  if(guide){
   guiding=true;active=null
   actor.position.set(guide.x,guide.y||0,guide.z||14)
   actor.rotation.y=guide.angle??(PI/2+PI*guide.fold)
   shadow.position.set(guide.x,actor.position.y+.016,actor.position.z)
   shadow.scale.set(1.65,1.1,1)
   shadow.material.opacity=.78*guide.fade
   actor.visible=shadow.visible=true
   if(actor.userData.fade!==guide.fade){
    actor.userData.fade=guide.fade
    actor.traverse(o=>{if(o.isMesh){o.material.opacity=guide.fade;o.material.transparent=guide.fade<1;o.material.depthWrite=guide.fade===1}})
   }
   const streak=guide.stretch||0
   pose(guide.fold,t,.1*sin(2*t),0,0,.25*sin(t)*(1-streak),streak,guide.reach||0)
   smear(streak,true)
   shadow.position.x-=(guide.reach||0)/2
   shadow.scale.x+=guide.reach||0
   return
  }
  if(guiding){guiding=false;actor.visible=shadow.visible=false}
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
  const peek=smooth(u,0,.56)-.24*smooth(u,.96,1.24)+.24*smooth(u,1.28,1.73)-.13*sin(PI*min(1,r/.22))
  const fold=smooth(r,.045,.34),dash=max(0,r-.34)
  const span=s.turn?9.2:2*s.edge+1.9
  const a1=min(1,dash/.44),a2=min(1,max(0,dash-.53)/.51)
  const ease=v=>v-sin(2*PI*v)/(2*PI)
  const distance=span*(.46*ease(a1)+.54*ease(a2))
  const streak=sin(PI*a1)**2+sin(PI*a2)**2
  const start=s.edge+.84-peek*(s.turn?1.04:1.23)
  const bend=s.turn?smooth(distance,.05,1.4):0
  let x=s.x+d*(start-(s.turn?min(distance,.95):distance)),z=s.z+max(0,distance-.75)*bend
  if(s.turn)x=T.MathUtils.lerp(x,s.x,bend)
  const facing=PI+d*(PI/2*smooth(r,0,.3)+bend*PI/2)
  const hidden=s.turn?distance>9.1:distance>s.edge+start+2.18
  if(hidden||near<-.5||abs(p.y-s.y)>1.2){
   active=null;cooldown=2.8;actor.visible=shadow.visible=false;return
  }
  actor.position.set(x,s.y+(s.turn?.026:.002),z);actor.rotation.y=facing
  actor.visible=shadow.visible=true
  const fade=s.turn?1-smooth(distance,6,9):1-smooth(distance,s.edge+start+.82,s.edge+start+2.16)
  pose(fold,u,d*peek*(1-fold),0,0,(1-fold)*T.MathUtils.clamp((x-p.x)/max(near,1),-.62,.62),streak)
  shadow.position.set(x,s.y+(s.turn?.033:.009),z);shadow.rotation.z=facing
  smear(streak)
  shadow.scale.set(1.7,(.92+fold*2.33)*(1+2*streak),1)
  shadow.material.opacity=.81*fade
  if(actor.userData.fade!==fade){
   actor.userData.fade=fade
   actor.traverse(o=>{if(o.isMesh){o.material.opacity=fade;o.material.transparent=fade<1;o.material.depthWrite=fade===1}})
  }
 }
 return {ready,update,reset}
}
