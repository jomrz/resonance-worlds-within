import * as T from 'three'

// Keep the simulation rigid. Only the rendered surface and its light move.
export function houseDream(scene,cam,soft,paper,grain,floorTex,still){
 const dial=document.getElementById('houseHz'),panel=dial.parentElement
 const v=new T.Vector3(),lights=[],frames=[]
 let time=0,drift=still?0:1,lastYaw=0,echo=0
 const damp=T.MathUtils.damp
 const mirror=new T.WebGLRenderTarget(320,256,{depthBuffer:true})
 const reflection=new T.PerspectiveCamera(78,1.25,.15,25)
 reflection.position.set(-6.88,3.35,.2)
 const pane=new T.Mesh(new T.PlaneGeometry(5.92,5.52),new T.MeshBasicMaterial({
  map:mirror.texture,transparent:true,opacity:.43,depthWrite:false,blending:T.AdditiveBlending
 }))
 pane.position.set(-7.09,4.33,.2);pane.rotation.y=Math.PI/2
 pane.scale.x=-1;pane.material.side=T.DoubleSide;scene.add(pane)
 let last=-99
 // A second, impossible row of lamps exists only in the glass.
 for(let j=0;j<5;j++){
  const lamp=new T.Sprite(new T.SpriteMaterial({map:soft,color:0xffae59,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
  lamp.position.set(-3+j*.6,3.4+j*.23,-2+j*1.12);lamp.scale.set(1.9,2.9,1);lamp.layers.set(2)
  scene.add(lamp)
 }
 reflection.layers.enable(2)
 for(const z of [20,22.8]){
  const o=new T.Mesh(new T.PlaneGeometry(1.96,3.55),new T.MeshBasicMaterial({color:0xffbf62,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
  o.position.set(-2.38,1.78,z);o.rotation.y=Math.PI/2
  const canvas=document.createElement('canvas');canvas.width=128;canvas.height=256
  const c=canvas.getContext('2d');c.shadowColor='#ffd375';c.shadowBlur=15;c.strokeStyle='#ffdf94';c.lineWidth=3
  for(let k=0;k<3;k++)c.strokeRect(5+k*6,7+k*8,118-k*12,246-k*16)
  o.material.map=new T.CanvasTexture(canvas);scene.add(o);frames.push(o)
 }
 // Screen-space glints lag behind their physical light sources on a turn.
 for(const x of [-2.27,2.27])for(const z of [10,18,24]){
  const o=new T.Sprite(new T.SpriteMaterial({map:soft,color:0xffc676,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
  o.scale.set(1.5,2.8,1);lights.push({o,x,z});scene.add(o)
 }
 return function update(renderer,p,dt,t,yaw,scanning,wing,tier,age,wandering){
  panel.hidden=!scanning||wing
  const hz=+dial.value,lock=Math.exp(-5*(hz-4)**2)
  if(!panel.hidden)panel.lastElementChild.textContent=hz.toFixed(1)+' Hz · '+(wandering?(Math.abs(hz-4)<.21?'Hall held · Study return':'Hold the hall at 4 Hz'):lock>.9?'The west doors glow':'Steady the house at 4 Hz')
  const target=wing||still?0:(1-lock)*(1-.87*Math.exp(-Math.max(0,age)*.86))
  drift=damp(drift,target,3,dt)
  time+=dt*drift
  paper.offset.x=.032*Math.sin(time*.31);paper.offset.y=.016*Math.sin(time*.48)
  grain.offset.x=.028*Math.sin(time*.42);floorTex.offset.y=.012*Math.sin(time*.28)
  const turn=Math.atan2(Math.sin(yaw-lastYaw),Math.cos(yaw-lastYaw))
  lastYaw=yaw;echo=T.MathUtils.clamp(echo*Math.exp(-dt*4)+turn,-.45,.45)
  for(const {o,x,z} of lights){
   o.visible=!still&&!wing&&p.z>6&&p.z<29&&Math.abs(echo)>.006
   if(!o.visible)continue
   v.set(x,2.4,z).sub(cam.position).applyAxisAngle(T.Object3D.DEFAULT_UP,echo*.56)
   o.position.copy(v.add(cam.position));o.material.opacity=Math.abs(echo)*drift*.88
  }
  for(const o of frames){
   o.visible=!wing&&lock>.02&&p.z<30
   o.material.opacity=lock*(.67+.18*Math.cos(time*1.4))
  }
  const seen=cam.getWorldDirection(v).x<-.1&&Math.abs(p.z)<9&&p.x>-7&&!wing
  pane.visible=seen;pane.material.opacity=.26+.21*drift
  if(seen&&t-last>(tier===2?.14:.34)){
   last=t;pane.visible=false
   reflection.lookAt(1,3.1,.2+(p.z-.2)*.55+drift*1.9*Math.sin(time*.39))

   if(Math.cos(time*.48)>.15&&drift>.3)reflection.layers.enable(2);else reflection.layers.disable(2)
   const dest=renderer.getRenderTarget(),dirty=renderer.shadowMap.needsUpdate
   renderer.shadowMap.needsUpdate=false
   renderer.setRenderTarget(mirror);renderer.render(scene,reflection);renderer.setRenderTarget(dest)
   renderer.shadowMap.needsUpdate=dirty;pane.visible=true
  }
  return {hz,drift:still||wing?0:drift,time,lock}
 }
}
