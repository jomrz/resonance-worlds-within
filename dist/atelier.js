// Study finishes. Static maps use their own seed so the house layout stays stable.
export function atelier({T,scene,renderer,texture,grain,paper,carpet,floorTex,env,mat,box,rod,obj,cyl,ball,shade,walnut,oak,dark,gold,metal,green,wall,ink,linen,finish,unit,glass,soft,tier}){
 const {PI,sin,cos,abs,min,max}=Math
 let seed=4162
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)

 // A distant ridge and dark silhouettes through the old glass.
 const landscape=texture(1024,1024,(c,w,h)=>{
  const gradient=c.createLinearGradient(0,0,0,h)
  ;['#324860','#b5d2e2','#f9e5c9','#65839b'].forEach((s,i)=>gradient.addColorStop([0,.5,.78,1][i],s))
  c.fillStyle=gradient;c.fillRect(0,0,w,h)
  for(let i=0;i<175;i++){
   let x=rand()*w,y=rand()*600
   const g=c.createRadialGradient(x,y,0,x,y,130)
   g.addColorStop(0,i%2?'#d7e5fa22':'#26344912');g.addColorStop(1,'#758cad00')
   c.fillStyle=g;c.fillRect(x-130,y-130,260,260)
  }
  for(let j=0;j<4;j++){
   c.fillStyle=['#91a7b4','#6e8c9f','#49677c','#244357'][j]
   for(let x=0;x<w;x++){
    let y=614+j*95+69*sin(x*.006+j*2)+19*cos(x*.02+j)+rand()*13
    c.fillRect(x,y,1,h-y)
   }
  }
  function tree(x,y,s,col){
   c.save();c.translate(x,y);c.scale(s,s);c.fillStyle=col
   c.fillRect(-3,-497,6,500)
   for(let j=0;j<105;j++){
    let a=-500+j*4.2,b=(j%2?1:-1)*(.3+rand()*.7)*(6+j*.79)
    c.beginPath();c.moveTo(0,a-13);c.lineTo(b,a+abs(b)*.54)
    for(let k=1;k<=10;k++)c.lineTo(b*(1-k*.1),a+abs(b)*.54*(1-k*.1)+rand()*13)
    c.fill()
   }
   c.restore()
  }
  for(let i=0;i<110;i++)tree(rand()*w,1060,.23+rand()*.61,'#284658b0')
  for(let [x,s] of [[105,1.89],[247,1.33],[742,1.14],[926,1.72]])tree(x,1080,s,'#142c39')
  for(let i=0;i<2900;i++){
   let x=rand()*w,y=rand()*h,r=rand()**4*2.8+.24
   c.fillStyle='#273b504a';c.beginPath();c.ellipse(x,y,r,r*1.48,0,0,PI*2);c.fill()
   c.fillStyle='#e3faff78';c.fillRect(x-r*.5,y+r*.55,r,.85)
  }
 })
 glass.map=landscape
 // Turn height variation into distinct surface relief and finish.
 const wear=texture(512,512,(c,w,h)=>{
  c.fillStyle='#bababa';c.fillRect(0,0,w,h)
  for(let i=0;i<15000;i++){
   c.fillStyle=i%3?'#4e4e4e21':'#ffffff31'
   c.fillRect(rand()*w,rand()*h,rand()*33,.32+rand())
  }
  for(let i=0;i<70;i++){
   const x=rand()*w,y=rand()*h
   c.strokeStyle='#ffffff68';c.beginPath();c.moveTo(x,y);c.lineTo(x+rand()*61,y+rand()*7-3);c.stroke()
  }
 })
 wear.colorSpace=T.NoColorSpace
 {
  for(const [m,bump,n] of [[walnut,grain,.022],[oak,grain,.019],[dark,grain,.014],[wall,paper,.017],[finish.Hide,finish.Hide.map,.012],[finish.Oxblood,finish.Oxblood.map,.013]]){
   m.bumpMap=bump;m.bumpScale=n
  }
  for(const m of [walnut,oak,dark]){
   m.shininess=31;m.specular.setHex(0x46372a);m.specularMap=wear
  }
  for(const [m,strength] of [[gold,.52],[metal,.17],[green,.13],[unit,.073]]){
   m.envMap=env;m.combine=T.AddOperation;m.reflectivity=strength;m.specularMap=wear
  }
 }
 // Finite window reflected in the boards. Trace a ray to the pane so the
 // highlight tracks the eye, with a wider blurred lobe at grazing angles.
 function surface(floor){
  const map=floor?floorTex:carpet
  const m=mat(floor?0xe9d6c3:0xe4d4c1,map,floor?32:4)
  {m.bumpMap=floor?map:wear;m.bumpScale=floor?.023:.028}
  m.onBeforeCompile=s=>{
   s.vertexShader='varying vec3 roomPoint;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nroomPoint=(modelMatrix*vec4(transformed,1.)).xyz;')
   s.fragmentShader='varying vec3 roomPoint;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   vec2 P=roomPoint.xz;
   float edge=min(7.-abs(P.x),8.-abs(P.y));
   float skirt=min(6.04-P.x,P.y+7.);
   float contact=smoothstep(.0,1.4,min(edge,skirt));
   float underDesk=length(max(abs(P-vec2(3.28,.83))-vec2(1.75,.68),vec2(0.)));
   float underSeat=length(max(abs(P-vec2(-5.7,3.8))-vec2(.8,.76),vec2(0.)));
   outgoingLight*= (.44+.56*contact)*(.35+.65*smoothstep(0.,1.12,min(underSeat,underDesk)));
   vec2 pane=vec2((P.x+7.)*.89,P.y-.2-(P.x+7.)*.26);
   vec2 frame=abs(pane-vec2(4.36,0.));
   float light=(1.-smoothstep(2.64,3.09,frame.x))*(1.-smoothstep(2.3,2.97,frame.y));
   vec2 bars=abs(fract((pane-vec2(1.52,-3.))/vec2(.72,.5))-.5);
   light*=1.-.62*smoothstep(.31,.49,max(bars.x,bars.y));
   outgoingLight+=light*vec3(.076,.16,.235)*diffuseColor.rgb;
   ${floor?`
   vec3 ray=reflect(normalize(roomPoint-cameraPosition),vec3(0.,1.,0.));
   vec2 hit=roomPoint.yz+ray.yz*(P.x+7.)/max(.01,-ray.x)-vec2(4.4,.2);
   float refl=(1.-smoothstep(2.1,3.4,abs(hit.x)))*(1.-smoothstep(1.9,3.35,abs(hit.y)));
   vec2 grid=abs(fract(hit/vec2(.72,1.)+.5)-.5);
   refl*=.53+.47*smoothstep(.015,.16,min(grid.x,grid.y));
   outgoingLight+=vec3(.082,.162,.25)*refl*contact*(1.-ray.y)*(.4+diffuseColor.r);
   `:''}
   #include <opaque_fragment>`)
  }
  m.customProgramCacheKey=()=>floor?'study-boards':'study-rug'
  return m
 }
 box(0,-.09,0,14,.18,16,surface(true))
 box(-.5,.012,1,6.6,.022,8.8,surface(false))
 // Recessed ceiling and suspended opaline schoolhouse lamp.
 for(let i=-2;i<=2;i++){
  const x=i*3,z=i*3.5
  box(x,8.03,0,.19,.31,16,walnut);box(x,7.86,0,.24,.042,16,oak)
  box(0,8,z,14,.29,.2,dark);box(0,7.82,z,14,.056,.28,oak)
 }
 const ring=(x,y,z,r,t,m)=>obj(new T.TorusGeometry(r,t,7,40),m,x,y,z,PI/2)
 for(const [y,r] of [[7.76,.61],[7.66,.39],[7.59,.18],[6.29,.21],[6.18,.36],[6.04,.78],[5.68,.16]])
  ring(0,y,0,r,.04,gold)
 rod([0,7.78,0],[0,6.04,0],.032,metal)
 for(let i=0;i<6;i++){
  const a=i*PI/3
  rod([.15*cos(a),7.59,.15*sin(a)],[.76*cos(a),6.04,.76*sin(a)],.011,gold,6)
 }
 ball(0,5.98,0,.76,.32,.76,new T.MeshBasicMaterial({color:0xffdb9b}))
 ball(0,5.59,0,.092,.13,.092,gold)
 // Corded brass trim, leather blotter and a stopped bottle of ink.
 for(const x of [1.85,4.71]){
  for(let side of [-1,1]){
   const a=x+.405*side
   cyl(a,.53,1.716,.038,.94,walnut)
   for(let y of [.08,.13,.96,1.01])cyl(a,y,1.716,.051,.029,gold)
   for(let y of [.21,.53,.85])obj(new T.CylinderGeometry(.046,.046,.013,14),gold,x+.114*side,y+.04,1.735,PI/2)
  }
  box(x,.074,.86,1.08,.126,1.78,dark)
  box(x,.149,.86,1.027,.035,1.705,oak)
  shade(x,.038,.86,2.4,3.1)
 }
 box(2.59,1.262,1.2,1.65,.006,.93,mat(0x16332c))
 for(let z of [.757,1.643])box(2.59,1.266,z,1.61,.002,.006,gold)
 for(let x of [1.79,3.39])box(x,1.266,1.2,.006,.002,.885,gold)
 cyl(1.943,1.37,1.13,.099,.2,ink,.133,8)
 cyl(1.943,1.493,1.13,.061,.053,gold)
 cyl(1.943,1.536,1.13,.05,.04,dark)
 shade(1.943,1.27,1.13,.51,.46)
 // Bakelite knobs and engraved index marks.
 for(let x of [3.36,3.65,3.94]){
  const dial=(r,z,d,m)=>obj(new T.CylinderGeometry(r,r,d,24),m,x,1.471,z,PI/2)
  dial(.102,1.063,.019,gold);dial(.081,1.111,.092,ink)
  dial(.057,1.161,.012,metal)
  box(x,1.515,1.17,.009,.051,.004,linen)
  for(let i=-4;i<=4;i++){
   const a=i*.45
   rod([x+sin(a)*.109,1.471+cos(a)*.109,1.058],[x+sin(a)*.128,1.471+cos(a)*.128,1.058],.0037,linen,4)
  }
 }
 for(let x of [3.16,4.9])for(let y of [1.313,2.062]){
  obj(new T.CylinderGeometry(.022,.022,.014,10),gold,x,y,1.06,PI/2)
  box(x,y,1.069,.026,.005,.003,ink,.04)
 }
 for(let x of [3.32,3.64,3.96]){
  cyl(x,2.147,.54,.111,.071,ink)
  for(let y of [2.135,2.181])ring(x,y,.54,.099,.009,gold)
 }
 {
  // Frayed warp and brass carpet binding.
  for(let i=0;i<350;i++){
   let x=-3.78+i*.0188
   for(let s of [-1,1]){
    const z=1+s*4.4
    rod([x,.016,z],[x+rand()*.046-.023,.008,z+s*(.03+rand()*.095)],.006,i%4?linen:oak,3)
   }
  }
  for(let i=0;i<22;i++){
   let x=-3+i*.42
   shade(x,.029,-7.03,1.25,1.36)
  }
 }
 // Window recess, pane hardware and pleated valance.
 for(let z of [-2.83,3.23]){
  box(-6.91,4.41,z,.29,6.2,.16,oak)
  box(-6.745,4.41,z,.056,6.2,.044,gold)
 }
 rod([-6.39,7.64,-3.77],[-6.39,7.64,4.17],.044,gold)
 for(let s of [-1,1]){
  ball(-6.39,7.64,.2+s*4.01,.109,.109,.178,gold)
  for(let i=0;i<9;i++)obj(new T.TorusGeometry(.076,.014,6,14),gold,-6.39,7.605,.2+s*(1.68+i*.257))
 }
 // Local bounce under the ceiling and soft pools by the shelving.
 const bounce=new T.PointLight(0xffbf73,tier===2?14:10,9,1.65)
 bounce.position.set(0,5.45,0);scene.add(bounce)
 const haze=new T.Sprite(new T.SpriteMaterial({map:soft,color:0xffca78,opacity:.31,blending:T.AdditiveBlending,depthWrite:false}))
 haze.scale.set(3.3,2.6,1);haze.position.set(0,5.96,0);scene.add(haze)
 return (p,t,tier)=>{
  bounce.intensity=(tier===2?14:10)*(1-T.MathUtils.smoothstep(p.z,7,12))*(1+.015*sin(t*2.6))
 }
}

// Additive pose layer, after the authored walk. Undo it before the next mixer sample.
export function characterDetail(T,model,shade){
 const feetShadows=[shade(0,0,0,.68,.65),shade(0,0,0,.68,.65)]
 const rimMaterials=new Set()
 model.scene.traverse(o=>{
  if(!o.isMesh)return
  for(const m of [].concat(o.material)){
   if(rimMaterials.has(m)||!m.isMeshStandardMaterial)continue
   rimMaterials.add(m)
   m.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
      float edge=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.4);
      float rim=clamp(dot(normal,vec3(-.72,.59,.1))+.21,0.,1.);
      outgoingLight+=diffuseColor.rgb*.087+vec3(.14,.24,.31)*edge*rim;
      #include <opaque_fragment>`)
   }
   m.needsUpdate=true
  }
 })
 const bones={},saved=[]
 model.scene.traverse(o=>{
  if(o.isBone){
   bones[o.name.replace(/[^a-z]/gi,'')]=o
   saved.push([o,o.position.clone(),o.quaternion.clone()])
  }
 })
 const {sin,cos,PI,exp,abs,min,max,atan2,hypot}=Math
 const damp=T.MathUtils.damp,clamp=T.MathUtils.clamp
 let look=0,lift=0,balance=0,sway=0,force=0,last=0,idle=0
 const feet=[0,0],tilts=[0,0],world=new T.Vector3(),local=new T.Vector3()
 const targets=[[2.43,2.12,.42],[4.45,1.74,1.07],[.05,.56,-7.08],[-5.7,2,1.55],[-9,5.97,34],[-16.3,.1,14.9],[-22.9,2.6,18.14],[-22.9,5.5,24.4]]
 function undo(){
  for(const [b,v,q] of saved){b.position.copy(v);b.quaternion.copy(q)}
 }
 function pose(dt,t,blue,speed,climb,turn,reduced){
  for(const [b,v,q] of saved){v.copy(b.position);q.copy(b.quaternion)}
  const p=blue.position,dir=blue.rotation.y
  const slope=p.z>15.35&&p.z<27&&(p.x< -20||p.x< -10.7&&p.x> -14&&p.y>.01)
  const beam=p.z>15.32&&p.z<27&&(p.x< -20||p.x> -17.4&&p.x< -14.25)
  balance=damp(balance,beam?.73:climb?.42:0,5,dt)
  idle=damp(idle,speed<.09&&!climb?1:0,3,dt)
  const accel=clamp((speed-last)/max(.008,dt),-16,16)
  last=speed
  force+=(accel*.79-85*sway-10*force)*dt;sway+=force*dt
  let aim=0,pitch=0,nearest=4.3
  if(!climb&&!beam)for(const [x,y,z] of targets){
   const dx=x-p.x,dz=z-p.z,d=hypot(dx,dz)
   const angle=atan2(dx*cos(dir)-dz*sin(dir),dx*sin(dir)+dz*cos(dir))
   if(d>nearest||abs(angle)>1.42)continue
   nearest=d;aim=angle*.4;pitch=atan2(p.y+1.55-y,d)*.47
  }
  const breath=sin(2.3*t),drift=sin(.92*t+.45*sin(.54*t))
  const focus=1-T.MathUtils.smoothstep(nearest,2,4.3)
  const rest=reduced?0:idle
  look=damp(look,aim*focus+rest*.21*drift*(1-focus)+.12*turn,5,dt)
  lift=damp(lift,pitch*focus+rest*.042*breath+(beam?.19:0),4,dt)
  bones.Crown.rotateY(look);bones.Crown.rotateX(lift-sway*.72)
  bones.Belly.rotateX(sway);bones.Belly.rotateZ(.038*drift*rest)
  bones.Belly.position.y+=.019*breath*rest
  blue.updateWorldMatrix(true,true)
  for(const [i,s] of [[0,1],[1,-1]]){
   const side=s>0?'L':'R',foot=bones['Foot'+side]
   bones['Wing'+side].rotateZ(-s*(balance+.056*rest*(1+breath))+.08*balance*sin(3*t))
   bones['Fan'+side].rotateX(-sway*.64+.058*rest*sin(t*2-.56))
   foot.getWorldPosition(world)
   const grade=slope?4.1/11.65:0
   const rise=climb?climb.dir*.5:grade*cos(dir)
   const offset=climb?rise*((world.x-p.x)*sin(dir)+(world.z-p.z)*cos(dir)):grade*(world.z-p.z)
   feet[i]=damp(feet[i],clamp(offset,-.081,.106),22,dt)
   tilts[i]=damp(tilts[i],climb?0:-Math.atan(rise),14,dt)
   if(abs(feet[i])>.0001){
    local.copy(world);local.y+=feet[i]
    foot.parent.worldToLocal(local)
    foot.position.copy(local)
   }
   foot.rotateX(tilts[i])
   const shadow=feetShadows[i]
   shadow.visible=blue.visible&&!climb
   shadow.rotation.x=-PI/2-Math.atan(grade)
   shadow.position.set(world.x,p.y+offset+.032,world.z)
   shadow.material.opacity=.74*(1-T.MathUtils.smoothstep(world.y-p.y,.21,.44))
  }
 }
 return {undo,pose}
}
