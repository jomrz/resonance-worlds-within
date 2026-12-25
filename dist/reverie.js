// The entire wing rests on the same datum as the upper landing.
export function reverie({sun,T,box,ball,rod,cyl,obj,mat,texture,grit,block,shade,glow,aura,oak,walnut,dark,gold,metal,amber,linen,grain,floorTex,carpet,paper,soft,scene,renderer}){
 const {abs,min,max,sin,cos,PI}=Math,D=4.1,tau=PI*2
 const pine=mat(0xf1d2aa,grain),boards=mat(0xd2b49d,floorTex),verdigris=mat(0x164b46),berry=mat(0x642135),night=mat(0x1c2539),ink=mat(0x122128),jade=mat(0x12604d,null,36),ivory=mat(0xdac499)
 const wallpaper=paper.clone();wallpaper.repeat.set(11,5);wallpaper.needsUpdate=true
 const print=mat(0x97baba,wallpaper),runner=mat(0xac8b89,carpet)
 const skins=[berry,verdigris,night],edge=glow(0xffd590)
 function chair(x,y,z,k,sign,seat){
  const at=(a,b,c,w,h,d,m)=>box(x+k*a,y+sign*k*b,z+k*c,w*k,h*k,d*k,m)
  for(let a of [-.37,.37]){
   for(let b of [-.37,.37])at(a,.41,b,.087,.82,.087,oak)
   at(a,1.26,.41,.089,1.02,.089,oak)
   at(0,1.39+a*.67,.41,.78,.085,.093,oak)
  }
  for(let j=-2;j<=2;j++)at(j*.12,1.38,.41,.036,.54,.043,gold)
  at(0,.77,0,.91,.1,.91,walnut);at(0,.855,0,.89,.1,.86,seat)
 }
 function volume(x,y,z,w,d,h,m){
  box(x,y-h/2,z,w-.12,h*.8,d-.14,ivory)
  for(let phase of [.05,.95]){
   box(x,y-h*phase,z,w,h*.1,d,m)
  }
  box(x-w/2+.055,y-h/2,z,.12,h,d,m)
  for(let s of [-1,1]){
   box(x+s*(w/2-.17),y+.004,z,.022,.009,d-.26,gold)
   box(x,y+.004,z+s*(d/2-.14),w-.32,.009,.022,gold)
   box(x-w/2+.054,y-h/2,z+s*d*.37,.14,h+.018,.045,gold)
  }
 }
 // Objects keep changing scale while the runner stays the same width.
 for(let s of [-1,1]){
  let x=7.3*s
  box(x,D-.16,50.05,6.2,.32,11.9,boards)
  box(x,11.2,50,6.2,.25,12,dark)
  box(x,D+.012,50.05,2.26,.024,11.9,runner)
  for(let side of [-1,1]){
   let u=x+side*3
   box(u,7.6,50,.24,7.2,12,print)
   for(let y of [4.27,5.38,10.86])box(u,y,50,.41,.2,12,oak)
   box(x+side*2.53,7.6,44.16,1.35,7,.26,walnut)
  }
  for(let i=0;i<5;i++){
   const j=s>0?i:4-i,z=45.3+i*2.29,k=[.31,.57,1,1.55,2.23][j],a=x+s*1.99
   chair(a,D,z,k,1,berry);shade(a,D+.02,z,k*1.89,k*1.81)
   block(a,z,.89*k,.9*k,D+1.77*k,D-.1)
   let b=x-s*2.04
   box(b,D+.91*k,z,.16*k,1.82*k,.16*k,gold)
   cyl(b,D+.08*k,z,.24*k,.16*k,gold,.33*k)
   cyl(b,D+1.8*k,z,.23*k,.51*k,amber,.41*k)
   aura(b,D+1.68*k,z,1.54*k,0xffbb68,.33)
   block(b,z,.59*k,.59*k,D+2.1*k,D-.1)
   box(x,11,z,6,.21,.18,oak)
  }
 }
 box(0,4,56,8.56,30,.36,night)
 for(let s of [-1,1])box(s*13.1,4,56,5.8,30,.36,night)
 box(0,15,56,32,7.8,.36,night)
 // Two parallel rows of leather-bound volumes across black water
 box(0,D-.47,58.4,24,.94,4.8,boards)
 box(0,D-.46,75.5,25,.92,9,boards)
 for(let s of [-1,1]){
  box(0,3.8,s<0?60.8:71,24,.1,.1,gold)
  for(let j=0;j<5;j++){
   const z=61.82+j*2.04,x=s*(7.3+.42*sin(j*1.48))
   volume(x,D,z,4.23,2.036,.56+.18*cos(j*2),skins[(j+1+(s>0?1:0))%3])
   for(let i=0;i<3;i++)obj(new T.TorusGeometry(.54,.011,4,30).scale(1.92,1,1),gold,x,D+.012,z,PI/2,0,(i-1)*.43)
   obj(new T.CircleGeometry(.121,24),edge,x,D+.014,z,-PI/2)
   for(let a of [-1,1]){
    obj(new T.TorusGeometry(.105,.013,5,18),gold,x+a*1.72,D+.014,z,PI/2)
   }
  }
 }
 // A giant handwritten field journal on the desk.
 const handwriting=texture(1024,768,(c,w,h)=>{
  c.fillStyle='#e2c185';c.fillRect(0,0,w,h);grit(c,w,h,34000)
  c.strokeStyle='#694035';c.lineWidth=2
  for(let i=0;i<18;i++){
   for(let j=0;j<2;j++){
    if(j&&i<11)continue
    let y=61+i*38;c.beginPath()
    for(let n=0;n<395;n+=2)c.lineTo(63+j*504+n,y+sin(n*.3+i)*6+sin(n*.105)*4+sin(n*.041+i)*4)
    c.stroke()
   }
  }
  for(let i=0;i<15;i++){c.beginPath();c.ellipse(762,226,172,74,PI*i/15,0,tau);c.stroke()}
  let g=c.createLinearGradient(476,0,548,0);g.addColorStop(0,'#69311200');g.addColorStop(.5,'#48251995');g.addColorStop(1,'#69311200');c.fillStyle=g;c.fillRect(476,0,72,h)
 })
 box(0,D+.016,75.56,10.8,.032,7.86,berry)
 obj(new T.PlaneGeometry(10.4,7.6),mat(0xffffff,handwriting),0,D+.035,75.56,-PI/2,PI,0)
 for(let s of [-1,1]){
  let x=s*9.6
  for(let j=0;j<4;j++)volume(x+.36*cos(j),D+(j+1)*.91,76,4.51,4.97,.91,skins[j%3])
  block(x,76,5.14,5,8,4)
  // Reading lamps surround the room like lighthouses
  x=s*12.46
  cyl(x,2.6,65,.27,12,gold)
  for(let y of [1,7.8,8.21])cyl(x,y,65,.56,.21,gold,.61)
  cyl(x,9.55,65,1.44,2.75,jade,2.87,36)
  cyl(x,8.15,65,2.91,.15,gold,2.91,36)
  cyl(x,8.04,65,2.76,.09,amber,2.76,36)
  ball(x,7.93,65,.61,.65,.61,amber);aura(x,7.4,65,7,0xffc75d,.55)
 }
 // Inverted dining room and its setting, directly above the crossing
 box(0,18.3,68,32,.4,24,boards)
 box(0,18.04,67,14,.1,18,runner)
 box(0,15,67,4.86,.49,11.1,oak)
 for(let s of [-1,1]){
  for(let a of [-1,1]){
   cyl(s*2,16.56,67+a*4.95,.21,2.87,walnut,.35)
   cyl(s*2,15.55,67+a*4.95,.39,.21,gold)
  }
  for(let z of [62.9,65.64,68.39,71.13]){
   chair(s*3.84,18,z,2.35,-1,verdigris)
   cyl(s*1.62,14.67,z,.58,.1,linen,.51)
   cyl(s*1.62,14.59,z,.42,.06,gold)
   rod([s*.73,14.76,z],[s*.73,13.81,z],.083,ivory)
   ball(s*.73,13.7,z,.075,.2,.075,amber)
  }
 }
 for(let s of [-1,1]){
  box(s*16,7.5,68,.41,22,24,print)
  for(let j=0;j<=6;j++){
   let z=56+4*j
   box(15.72*s,7.5,z,.64,22,.5,walnut)
   for(let y of [3,12,17.4])box(s*15.46,y,z,.95,.49,.89,oak)
   if(j<6){
    box(s*15.75,6.9,z+2,.18,17,3.51,night)
    for(let y=0;y<=15;y+=1.5){
     box(s*15.22,y,z+2,1.2,.12,3.65,oak)
     for(let k=0;k<7;k++)box(s*15.22,y+.66,z+.49+k*.49,.78,1.16+.24*sin(k+j+y),.43,skins[(j+k)%3])
    }
   }
  }
 }
 box(0,7,80.29,32,23,.48,print)
 for(let y of [3.2,14.64,17.4])box(0,y,79.71,32,.51,.86,oak)
 // The round window looks back into the actual nook. Capture it once,
 // without Blue, then use the texture as the glass.
 const target=new T.WebGLRenderTarget(768,768),lens=new T.PerspectiveCamera(69,1,.04,30)
 lens.position.set(-9.47,5.94,34);lens.lookAt(-13.2,5.54,33.65)
 const glass=new T.MeshBasicMaterial({map:target.texture,fog:false})
 obj(new T.CircleGeometry(4.64,80),glass,0,8.94,79.5,0,PI)
 for(let [r,w,m] of [[4.81,.26,oak],[4.56,.081,gold],[5.11,.09,gold],[5.43,.046,edge]])
  obj(new T.TorusGeometry(r,w,9,84),m,0,8.94,79.42)
 for(let i=0;i<60;i++){
  let a=i*tau/60,h=i%5?.14:.36
  rod([5.5*sin(a),8.94+5.5*cos(a),79.4],[(5.5+h)*sin(a),8.94+(5.5+h)*cos(a),79.4],.031,gold)
 }
 for(let s of [-1,1]){
  box(0,8.94,79.3,s<0?.087:9.14,s<0?9.14:.087,.1,gold)
 }

 const water=new T.Mesh(new T.PlaneGeometry(32,24),new T.ShaderMaterial({
  uniforms:{time:{value:0},wave:{value:0},origin:{value:new T.Vector2()}},
  vertexShader:`varying vec3 wp;void main(){vec4 p=modelMatrix*vec4(position,1.);wp=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
  fragmentShader:`varying vec3 wp;uniform float time,wave;uniform vec2 origin;
   void main(){
    vec2 p=wp.xz;float d=length(p-origin);
    float n=sin(3.*p.x+time+sin(1.7*p.y))+sin(7.*p.y+time*.8+sin(p.x*4.))+sin(p.y*17.-time*1.3);
    n+=wave*3.*sin(5.*d-time*13.);
    vec3 ray=normalize(wp-cameraPosition);ray.y=abs(ray.y);ray.xz+=.017*vec2(n,cos(n*2.));
    vec2 uv=p+ray.xz*(6./max(ray.y,.05));
    float sheen=pow(max(0.,cos(n*1.14)),13.);
    float h=exp(-.17*length(vec2(abs(uv.x)-12.46,uv.y-65.)));
    vec3 col=vec3(.017,.09,.14)+vec3(.04,.22,.24)*(.46+.21*n)+h*vec3(1.,.62,.21)*(.43+sheen);
    col+=vec3(.41,.72,.71)*sheen*(.1+.45*wave)+vec3(.65,.37,.14)*exp(-abs(uv.x)*.25)*.36;
    gl_FragColor=vec4(col,1.);
   }`
 }))
 water.rotation.x=-PI/2;water.position.set(0,1.84,68);scene.add(water)
 // A school of loose pages. Pulse pulls them into an orbit.
 let paperMat=mat(0xffedbc,handwriting);paperMat.side=T.DoubleSide
 const page=new T.PlaneGeometry(.79,.56,8,4)
 const pos=page.attributes.position
 for(let i=0;i<pos.count;i++)pos.setZ(i,pos.getX(i)**2*.74+.04*sin(8*pos.getY(i)))
 page.computeVertexNormals()
 const leaves=new T.InstancedMesh(page,paperMat,68),tmp=new T.Object3D()
 leaves.frustumCulled=false;scene.add(leaves)
 const warm=new T.Color(0xffe2ac),moon=new T.Color(0x94c3ff),tea=new T.Color(0x52402c),mist=new T.Color(0x254562)
 const lights=scene.children.filter(o=>o.isPointLight&&o.position.z<8).slice(0,3)
 const saved=lights.map(o=>[o.position.clone(),o.color.clone(),o.intensity,o.distance])
 let ready=false,clock=0,moved=false
 function update(t,age,p,origin){
  const near=p.z>29
  const blend=T.MathUtils.smoothstep(p.z,49,59)
  sun.color.lerpColors(warm,moon,blend);sun.intensity=3.6-1.97*blend
  scene.fog.color.lerpColors(tea,mist,blend);scene.fog.density=.027+.013*blend
  if(blend>0||moved){
   moved=blend>0
   lights.forEach((o,i)=>{
    const [home,tint,power,range]=saved[i]
    if(!moved){o.position.copy(home);o.color.copy(tint);o.intensity=power;o.distance=range;return}
    o.position.set(i===2?0:i?12:-12,i===2?6.5:7,i===2?78:65)
    o.color.setHex(i===2?0xffc071:0xffaf49);o.distance=16;o.intensity=blend*(i===2?39:55)
   })
  }
  leaves.visible=water.visible=near
  if(!near)return
  if(!ready){
   const old=renderer.getRenderTarget()
   renderer.setRenderTarget(target);renderer.render(scene,lens);renderer.setRenderTarget(old);ready=true
  }
  const wave=age>=0&&age<4?sin(PI*age/4)**2:0
  const u=water.material.uniforms;u.time.value=t;u.wave.value=wave;u.origin.value.set(origin.x,origin.z)
  clock=t*.21
  for(let j=0;j<68;j++){
   const a=j*2.4+clock+wave*1.7,b=j*.71+clock
   const r=5+2.2*sin(j*1.78),h=7.8+4.97*cos(b)
   tmp.position.set(cos(a)*r*(1-wave)+wave*5.8*sin(a),h*(1-wave)+wave*(8.94+5.8*cos(a)),66+sin(a)*6+wave*(12-6*sin(a)))
   tmp.rotation.set(.3+cos(b),a,.4*sin(a*3)+wave*((j*2.4)%tau))
   tmp.updateMatrix();leaves.setMatrixAt(j,tmp.matrix)
  }
  leaves.instanceMatrix.needsUpdate=true
 }
 function can(x,z){
  let a=abs(x)
  if(z<44.56)return abs(a-7.3)<.94
  if(z<56.45)return abs(a-7.3)<2.47
  if(z<60.46)return a<11.59
  if(z<71.34){
   const j=min(4,max(0,Math.floor((z-60.8)/2.04)))
   return abs(a-(7.3+.42*sin(j*1.48)))<1.62
  }
  return a<12.02&&z<78.76
 }
 function clips(x,y,z){
  const a=abs(x)
  if(z<44.43)return abs(a-7.3)>1.14||y>7.35||y<4.28
  if(z<56.36)return abs(a-7.3)>2.64||y<4.32||y>10.81
  return a>14.34||z>79.01||y<4.32||y>14
 }
 return {can,clips,update}
}
