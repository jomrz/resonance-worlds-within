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
 return function pose(fold,time,lean=0,run=0,stride=0,look=0,glide=0){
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
 // The trail follows the route backwards in time, not the camera.
 const ink=new T.Group(),pads=[],eyes=[],embers=[]
 scene.add(ink)
 // Feathered edge around a negative silhouette keeps it readable on black wood.
 const mask=document.createElement('canvas');mask.width=256;mask.height=192
 const brush=mask.getContext('2d')
 const outline=new Path2D('M14 174 Q54 139 83 106 L69 29 Q104 46 114 61 Q132 56 149 61 L190 21 L179 104 Q204 135 244 171 Q143 207 14 174')
 brush.shadowColor='rgba(159,139,215,.48)';brush.shadowBlur=13;brush.fillStyle='#060414'
 brush.fill(outline);brush.shadowBlur=4;brush.fill(outline)
 brush.globalCompositeOperation='destination-in'
 const edge=brush.createLinearGradient(0,0,0,192)
 edge.addColorStop(0,'white');edge.addColorStop(.58,'white');edge.addColorStop(1,'transparent')
 brush.fillStyle=edge;brush.fillRect(0,0,256,192)
 const map=new T.CanvasTexture(mask);map.colorSpace=T.SRGBColorSpace
 const crest=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false,fog:false}))
 ink.add(crest)
 const disc=new T.PlaneGeometry(1,1)
 for(let i=0;i<24;i++){
  const m=shadow.material.clone()
  m.fog=false;m.color.setHex(0x040211);m.transparent=true;m.depthWrite=false;m.side=T.DoubleSide
  const o=new T.Mesh(disc,m);pads.push(o);ink.add(o)
  if(i%3===0){
   const ember=new T.Sprite(new T.SpriteMaterial({map:shadow.material.map,color:0xab95ed,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
   ember.scale.setScalar(.19);embers.push(ember);ink.add(ember)
  }
 }
 for(const side of [-1,1]){
  const o=new T.Sprite(new T.SpriteMaterial({map:shadow.material.map,color:0xffd683,transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
  o.scale.set(.19,.105,1);eyes.push(o);ink.add(o)
 }
 function apparition(alpha,height=1){
  actor.scale.set(.79,.79*height,.79)
  actor.visible=alpha>.01
  shadow.material.opacity=.68*alpha
  if(actor.userData.fade===alpha)return
  actor.userData.fade=alpha
  actor.traverse(o=>{
   if(!o.isMesh)return
   const m=o.material,soft=alpha<1
   if(m.transparent!==soft){m.transparent=soft;m.needsUpdate=true}
   m.opacity=alpha;m.depthWrite=!soft
  })
 }
 function flow(time,duration,path,fade,blink=false){
  ink.visible=true
  const liquid=path===hallPath&&hallStart< -2.2?1:smooth(time,0,.42)

  apparition((1-liquid)*fade,1-.96*liquid)
  const q=path(time)
  crest.position.set(q.x,q.y+.32+q.lift,q.z)
  crest.material.opacity=liquid*fade*(blink?1-smooth(time,.45,.7):1)
  crest.material.rotation=.21*sin(6*time)+q.tilt*.44
  crest.scale.set(1.06+.15*sin(5*time),.92+.14*cos(8*time),1)
  actor.position.set(q.x,q.y,q.z);shadow.position.set(q.x,q.y+.04,q.z)
  shadow.scale.set(1.6,1.15,1)
  for(let i=0;i<pads.length;i++){
   // Stretch along the path, then draw the tail in as the cat reforms.
   const f=i/(pads.length-1),sample=time-f*.94
   const v=path(sample),ahead=path(sample+.035),behind=path(sample-.035)
   const dx=ahead.x-behind.x,dz=ahead.z-behind.z
   const o=pads[i],w=(1-f*.68)*(.95+.09*sin(time*8-f*9))
   o.position.set(v.x,v.y+.067+v.lift,v.z)
   o.rotation.x=-PI/2+v.tilt
   o.rotation.z=-Math.atan2(dz,dx)
   o.scale.set(w*1.55+Math.hypot(dx,dz)*1.7,w*1.36,1)
   if(i%3===0){
    const spark=embers[i/3]
    spark.position.copy(o.position)
    spark.position.y+=.12+.15*Math.sin(f*9+time*7)
    spark.position.z+=.25*Math.sin(time*5+f*6)
    spark.material.opacity=liquid*fade*(1-f)*(blink?0:.21)
   }
   o.material.opacity=liquid*fade*(.68-.44*f)*(blink?1-smooth(time,.45,.7):1)
  }
  for(const eye of eyes)eye.material.opacity=0
 }
 // Short glimpses retreat behind the jamb. Longer transfers retain a readable lead.
 const seconds=distance=>Math.min(1.04,.29+distance*.046)
 let glimpse=-1,hallStart=-2.1,calling=false
 function retreat(time){
  const v=smooth(time,.29,2.05)
  return {x:-2.1-3.35*v,y:0,z:14+.57*v,lift:0,tilt:0}
 }
 function hallPath(u){
  const v=smooth(u,.34,2.2),x=hallStart+(-12.35-hallStart)*v
  const climb=smooth(v,.21,.36)*(1-smooth(v,.52,.69))
  const turn=smooth(u,2.04,2.71)
  return {x,y:turn*.59,z:14+2.84*turn+1.27*climb+.26*sin(v*PI*4)*(1-climb),lift:.92*climb,tilt:1.5*climb}
 }

 // A continuous strip follows the floor, the near face of the post and the upper walk.
 const route72=[
  [1.18,.045,26.94],[2.6,.045,27.38],[3.9,.045,27.72],[5.3,.045,27.5],
  [6.24,.045,27.38],[6.24,.4,27.38],[6.24,.54,27.24],[6.24,3.42,27.24],
  [6.24,3.56,27.39],[6.24,4.39,27.39],[6.12,4.48,27.4],[6.06,5.19,27.52],
  [6.22,5.24,27.53],[6.31,4.14,27.63],[6.47,4.14,28.48]
 ].map(v=>new T.Vector3(...v))
 const path=new T.CurvePath()
 for(let i=1;i<route72.length;i++)path.add(new T.LineCurve3(route72[i-1],route72[i]))
 const strip=new T.PlaneGeometry(1,1,1,160),pos=strip.attributes.position
 const pathPoints=Array.from({length:161},(_,i)=>path.getPoint(i/160))
 const ribbon=new T.Mesh(strip,new T.MeshBasicMaterial({color:0x080518,side:T.DoubleSide,transparent:true,depthWrite:false,fog:false,opacity:.93}))
 ribbon.frustumCulled=false;ribbon.visible=false;scene.add(ribbon)
 const from=route72[0],to=route72.at(-1)
 let transfer=-1,visited=false,previewStart=-1
 const crossing=seconds(path.getLength())
 function crossShadow(elapsed,t){
  const r=elapsed<0?elapsed:elapsed<crossing?elapsed*1.2/crossing:1.2+elapsed-crossing
  const front=smooth(r,0,.45),back=smooth(r,.84,1.2)
  const melt=smooth(r,.60,.85),rise=smooth(r,.89,1.2),arrived=r>=.85
  const weight=arrived?rise:1-melt,fade=1-smooth(r,2.05,2.42)
  const anchor=arrived?to:from
  actor.position.set(anchor.x,anchor.y-.04,anchor.z)
  actor.rotation.y=arrived?-.64:.58
  shadow.position.copy(anchor);shadow.scale.set(1.65,1.12,1);shadow.visible=true
  pose(0,t,.04*sin(t*3),0,0,arrived?-.17:.38)
  apparition(weight*fade,.035+.965*weight)
  ribbon.visible=front>back
  if(ribbon.visible){
   const pulse=smooth(r,.60,.92)
   for(let i=0;i<=160;i++){
    const f=i/160,v=pathPoints[i],vertical=smooth(v.y,.055,.38)*(1-smooth(f,.86,.93))
    const wave=Math.exp(-((f-pulse)**2)*170)*smooth(r,.6,.69)*(1-smooth(r,.9,1))
    const width=(.25+.045*sin(f*39+t*5)+.026*cos(f*73-t*9)+.17*wave+.12*(1-vertical))
      *smooth(f,back-.015,back+.055)*(1-smooth(f,front-.06,front))
    const offset=.038*sin(f*29-t*4)
    for(let j=0;j<2;j++){
     const w=offset+(j?width:-width)
     pos.setXYZ(2*i+j,v.x+w*vertical,v.y,v.z+w*(1-vertical))
    }
   }
   pos.needsUpdate=true
  }
  ink.visible=true
  pads.forEach(o=>o.visible=false);embers.forEach(o=>o.visible=false)
  crest.position.set(to.x,4.36,to.z);crest.scale.set(1.05,.76,1);crest.material.rotation=0
  crest.material.opacity=smooth(r,.36,.45)*(1-rise)
  for(let i=0;i<2;i++){
   const o=eyes[i]
   o.position.set(to.x-.1+(i-.5)*.23,6.17,to.z+.19)
   o.scale.set(.2,.12,1);o.material.opacity=smooth(r,.82,.86)*(1-smooth(r,1.09,1.2))
  }
 }
 let pose,active=null,cooldown=0
 const gaze=new T.Vector3(),target=new T.Vector3()
 const ready=new GLTFLoader().loadAsync('./messenger.glb?v=46').then(model=>{
  actor.add(model.scene);pose=messengerRig(model)
 }).catch(error=>console.warn('Messenger unavailable',error))
 function reset(){
  glimpse=-1;calling=false;transfer=previewStart=-1;visited=false;ribbon.visible=false
  ink.visible=false;active=null;cooldown=0;actor.visible=shadow.visible=false
  for(const spot of spots)spot.seen=false
 }
 let guiding=false
 function update(dt,t,p,cam,age,guide,preview=false){
  if(!pose)return
  ribbon.visible=false
  ink.visible=false
  actor.scale.setScalar(.79)
  if(preview){
   if(previewStart<0)previewStart=t
   crossShadow((t-previewStart)%(crossing+2.05)-.65,t);return
  }
  if(previewStart>=0){previewStart=-1;visited=true;actor.visible=shadow.visible=false}
  if(p.z<23||p.z>43)visited=false
  if(!visited&&!guide&&p.y<.5&&p.z>29&&p.z<39&&p.x>-.8&&p.x<6){
   cam.getWorldDirection(gaze)
   if(gaze.z<-.65&&[from,to].every(v=>{
    target.copy(v);target.y+=1;target.project(cam)
    return target.z<1&&abs(target.x)<.93&&abs(target.y)<.93
   })){visited=true;transfer=t;active=null}
  }
  if(transfer>=0){
   const r=t-transfer-.45
   if(!guide&&r<crossing+1.22&&p.z>25&&p.z<43){crossShadow(r,t);return}
   transfer=-1;actor.visible=shadow.visible=false;cooldown=2
  }
  if(!pads[0].visible){pads.forEach(o=>o.visible=true);embers.forEach(o=>o.visible=true)}
  if(!guide||guide.y!==undefined){glimpse=-1;calling=false}
  if(guide){
   guiding=true;active=null
   actor.position.set(guide.x,guide.y||0,guide.z||14)
   actor.rotation.y=guide.angle??PI/2
   shadow.position.set(guide.x,actor.position.y+.016,actor.position.z)
   shadow.scale.set(1.65,1.1,1)
   actor.visible=shadow.visible=true
   if(guide.journey!==undefined){
    actor.rotation.y=PI/2
    pose(0,t,.04*sin(t),0,0,.2*sin(t))
    if(!calling){
     const elapsed=glimpse<0?0:Math.max(0,t-glimpse-.78)
     hallStart=retreat(2.12*elapsed/seconds(3.35)).x
     calling=true
    }
    const phase=guide.journey/seconds(12.35+hallStart+2.84)
    flow(2.71*min(1,phase),2.71,hallPath,guide.fade*(1-smooth(phase,.84,1)))
   }else if(guide.y===undefined){
    cam.getWorldDirection(gaze)
    target.set(guide.x,1.3,14).sub(cam.position).normalize()
    if(glimpse<0&&gaze.dot(target)>.74&&p.z>9.5)glimpse=t
    const v=glimpse<0?0:max(0,t-glimpse-.78)/seconds(3.35)
    if(v>=1){actor.visible=shadow.visible=false;return}
    pose(0,t,.05*sin(t),0,0,.22*sin(t))
    flow(v*2.12,2.12,retreat,1-smooth(v,.75,1))
    if(!v)ink.visible=false

   }else{
    apparition(guide.fade)
    pose(guide.fold,t,.08*sin(t),0,0,.25*sin(t))
   }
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
  if(a.escape<0&&(near<(s.turn?3.2:4.55)||age<.32||u>1.1||abs(p.x-s.x)>3.6))a.escape=max(.66,u)
  const progress=a.escape<0?0:max(0,u-a.escape)/seconds(s.turn?5.3:s.edge*2+1.3)
  const r=progress*2.12
  const peek=smooth(u,0,.56)-.24*smooth(u,.96,1.24)+.24*smooth(u,1.28,1.73)-.13*sin(PI*min(1,r/.22))
  const start=s.edge+.84-peek*(s.turn?1.04:1.23)
  const blink=s.z===57.36&&d<0
  function route(time){
   const v=smooth(time,.32,1.69)
   const bend=s.turn?smooth(v,0,.38):0
   return {x:s.x+d*(s.turn?start*(1-bend):start-(start+s.edge+1.22)*v),y:s.y+.012,
    z:s.z+(s.turn?5*v*bend:.4*sin(PI*2*v)),lift:0,tilt:0}
  }
  if(progress>=1||near<-.5||abs(p.y-s.y)>1.2){
   active=null;cooldown=2.8;actor.visible=shadow.visible=false;return
  }
  const q=route(r)
  actor.position.set(q.x,q.y,q.z);actor.rotation.y=PI
  actor.scale.setScalar(.79);shadow.visible=true
  pose(0,u,d*peek*(1-smooth(r,0,.35)),0,0,T.MathUtils.clamp((q.x-p.x)/max(near,1),-.5,.5))
  flow(r,2.12,route,1-smooth(progress,.8,1),blink)
 }
 return {ready,update,reset}
}
