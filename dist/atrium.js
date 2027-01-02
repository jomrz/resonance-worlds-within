import {shafts,pools} from './air.js?v=90'
import {garden} from './grove.js?v=88'
import {pavilionPlants} from './pavilion-plants.js?v=106'
import * as T from 'three'
import {pavilionEnvironment,pavilionSurface,pavilionGlass,surfaceKind} from './pavilion-materials.js?v=107'
import {figure,pose} from './cast.js?v=16'
const $=id=>document.getElementById(id), scene=new T.Scene(), cam=new T.PerspectiveCamera(54,1,.04,450)
const renderer=new T.WebGLRenderer({antialias:true})
document.body.prepend(renderer.domElement)
renderer.toneMapping=T.ACESFilmicToneMapping
renderer.toneMappingExposure=1.00
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
renderer.shadowMap.autoUpdate=false
renderer.shadowMap.needsUpdate=true
pavilionEnvironment(renderer,scene)
scene.background=new T.Color(0x22282b)
scene.add(new T.HemisphereLight(0xe3edff,0xa18b78,.66))
const sun=new T.DirectionalLight(0xffe3bc,2.25)
sun.position.set(-48,46,33);sun.target.position.set(-20,0,0);scene.add(sun,sun.target)
sun.castShadow=true
sun.shadow.camera.left=-42;sun.shadow.camera.right=42
sun.shadow.camera.top=39;sun.shadow.camera.bottom=-39
sun.shadow.camera.near=1;sun.shadow.camera.far=112
sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.00016;sun.shadow.normalBias=.045
const bounce=new T.DirectionalLight(0xe1ebff,.30)
bounce.position.set(6,12,-12);bounce.target.position.set(-9,4,0);scene.add(bounce,bounce.target)
const floors=[],shell=[],people=[],blocks=[],deck=[],batches=new Map()
const brass=0xb28b55,cream=0xdccab1,wood=0x664335,ink=0x302d33,stone=0xb7a691
const tint=[1,.95,.88,.80]
const ivory=0xeeeef0,rose=0x823d58
const floorFinish=[ivory,rose,rose,rose]
let group,k
function box(x,y,z,w,h,d,c,angle=0,slope=0,lit=false){
 const kind=lit?'':surfaceKind(c)
 const key=group.id+':'+lit+':'+kind
 if(!batches.has(key))batches.set(key,{group,lit,kind,items:[]})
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
// Keep stone seams continuous across the round lobby and straight hall.
function bow(y,inner,outer,h,c){
 const shape=new T.Shape()
 shape.absarc(0,0,outer,Math.PI/2,3*Math.PI/2,false)
 if(inner)shape.absarc(0,0,inner,3*Math.PI/2,Math.PI/2,true)
 shape.closePath()
 const geo=new T.ExtrudeGeometry(shape,{depth:h,bevelEnabled:false,curveSegments:30})
 const mesh=new T.Mesh(geo,pavilionSurface(surfaceKind(c),{color:new T.Color(c).multiplyScalar(tint[k])}))
 mesh.castShadow=true;mesh.receiveShadow=true
 mesh.rotation.x=-Math.PI/2;mesh.position.set(-14,y-h,0);group.add(mesh)
}
function curve(y){
 bow(y,k?6:0,10,.4,floorFinish[k])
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
const H=4,pi=Math.PI
// Each enclosed wing has two opposing flights and a full-width turning landing.
const S={west:-13.9,start:-11.2,end:-5.4,east:-3.25,inner:10.17,split:12.91,outer:15.68,gap:.18,steps:12}
const run=S.end-S.start,midX=(S.start+S.end)/2
const lanes=[
 {lo:S.inner,hi:S.split-S.gap,rise:1},
 {lo:S.split+S.gap,hi:S.outer,rise:-1}
].map(l=>({...l,z:(l.lo+l.hi)/2,width:l.hi-l.lo}))
const floorY=(n)=>n*H
const inside=(x,a,b)=>x>=a&&x<=b
function stairHeight(x,z,prev){
 const u=Math.abs(z),n=Math.round(prev/H),y=floorY(n),pad=.22
 if(n>=0&&n<=3&&Math.abs(prev-y)<.17){
  // The portal connects the side mezzanine to the west landing.
  if(inside(x,S.west+pad,S.start-pad)&&inside(u,8.95,S.outer-pad))return y
  if(inside(x,S.west+pad,S.start+.065)&&inside(u,S.inner+pad,S.outer-pad))return y
 }
 if(!inside(u,S.inner+pad,S.outer-pad))return
 for(let k=0;k<3;k++){
  const base=floorY(k),mid=base+H/2
  if(inside(x,S.end-.065,S.east-pad)&&Math.abs(prev-mid)<.17)return mid
  if(!inside(x,S.start-.065,S.end+.065))continue
  const f=T.MathUtils.clamp((x-S.start)/run,0,1)
  for(const lane of lanes){
   if(!inside(u,lane.lo+pad,lane.hi-pad))continue
   const h=lane.rise===1?base+f*H/2:base+H-f*H/2
   if(Math.abs(h-prev)<.17)return h
  }
 }
}
function addStairs(y,wing){
 const midZ=(S.inner+S.outer)/2*wing,width=S.outer-S.inner
 const westWidth=S.start-S.west,eastWidth=S.east-S.end
 // Level landing and portal threshold are one continuous slab.
 box((S.west+S.start)/2,y-.18,wing*(10+S.outer)/2,westWidth,.36,S.outer-10,stone)
 box((S.west+S.start)/2,y-.025,wing*(10+S.outer)/2,westWidth,.05,S.outer-10,rose)
 box((S.west+S.start)/2,y+.008,wing*10.05,westWidth-.16,.016,.05,brass)
 if(k===3){
  const lane=lanes[0]
  glass(S.start,y,wing*lane.z,lane.width,pi/2,1.05)
  box(S.start,y+1.07,wing*lane.z,.065,.055,lane.width,0xb5aa98)
  return
 }
 box((S.east+S.end)/2,y+H/2-.19,midZ,eastWidth,.38,width,stone)
 box((S.east+S.end)/2,y+H/2-.024,midZ,eastWidth,.048,width,rose)
 const slope=Math.atan(H/2/run),step=run/S.steps
 for(const lane of lanes){
  const ascending=lane.rise===1,base=y+(ascending?0:H/2),z=wing*lane.z
  for(let j=0;j<S.steps;j++){
   const f=(j+.5)/S.steps,x=S.start+(j+.5)*step
   const h=base+(ascending?f:1-f)*H/2
   box(x,h-.15,z,step+.009,.30,lane.width,stone)
   box(x,h-.023,z,step+.01,.046,lane.width,rose)
   box(x+(ascending?-.5:.5)*step,h+.008,z,.044,.016,lane.width-.05,brass)
  }
  for(const edge of [lane.lo+.055,lane.hi-.055]){
   const ez=wing*edge,angle=slope*lane.rise
   const length=Math.hypot(run,H/2)
   box(midX,base+H/4-.28,ez,length,.30,.14,wood,0,angle)
   // Vertical-edged glass panes follow the pitch of the staircase.
   for(let j=0;j<4;j++){
    const f0=j/4,f1=(j+1)/4,x0=S.start+run*f0+.015,x1=S.start+run*f1-.015
    const h0=base+(ascending?(x0-S.start)/run:1-(x0-S.start)/run)*H/2
    const h1=base+(ascending?(x1-S.start)/run:1-(x1-S.start)/run)*H/2
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute([x0,h0+.075,ez,x1,h1+.075,ez,x1,h1+1.03,ez,x0,h0+1.03,ez],3))
    geo.setIndex([0,1,2,0,2,3]);geo.computeVertexNormals()
    const pane=new T.Mesh(geo,pavilionGlass({side:T.DoubleSide}))
    group.add(pane)
   }
   box(midX,base+H/4+1.065,ez,length,.048,.065,0xbcae96,0,angle)
   for(let j=0;j<=4;j++){
    const f=j/4,x=S.start+run*f,h=base+(ascending?f:1-f)*H/2
    box(x,h+.53,ez,.033,1.06,.045,0x96978f)
   }
  }
 }
 // The two flights share a knee-wall at the center, with the turn open at each end.
 const ez=wing*S.split
 for(const end of [S.start,S.end]){
  const top=end===S.start?y+H:y+H/2
  box(end,top+.55,ez,.055,1.10,.065,0x96978f)
 }
}
// Wayfinding on the hall-facing side of each stairwell portal.
function stairSigns(y,wing){
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=96
 const ctx=canvas.getContext('2d')
 ctx.fillStyle='#4e3b32';ctx.fillRect(0,0,512,96)
 ctx.strokeStyle='#c5a775';ctx.lineWidth=5;ctx.strokeRect(4,4,504,88)
 ctx.fillStyle='#f3e4c7';ctx.textAlign='center';ctx.textBaseline='middle'
 ctx.font='600 43px Georgia';ctx.fillText('STAIRWELL',256,48)
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace
 const sign=new T.Mesh(new T.PlaneGeometry(1.75,.328),new T.MeshBasicMaterial({map:tex}))
 sign.position.set((S.west+S.start)/2,y+3.42,wing*9.87)
 sign.rotation.y=wing===1?pi:0
 group.add(sign)
}
function wingShell(y,wing){
 const w=S.east-S.west,center=(S.east+S.west)/2,z=wing*(S.inner+S.outer)/2
 const exterior=wing*(S.outer+.12),depth=S.outer-10
 const frame=0x9ca19c
 // Full-height curtain wall glazing on all three exterior sides.
 for(const x of [S.west-.08,S.east+.09]){
  for(let j=0;j<3;j++){
   const z0=wing*(10+(j+.5)*depth/3)
   glass(x,y+.14,z0,depth/3-.07,pi/2,3.71)
   box(x,y+2,wing*(10+j*depth/3),.10,4,.095,frame)
  }
  box(x,y+2,wing*S.outer,.10,4,.095,frame)
  for(const h of [.10,3.91])box(x,y+h,wing*(10+S.outer)/2,.13,.14,depth+.20,frame)
 }
 const bays=4,bw=w/bays
 for(let j=0;j<bays;j++){
  const x=S.west+(j+.5)*bw
  glass(x,y+.14,exterior,bw-.075,0,3.71)
  box(S.west+j*bw,y+2,exterior,.085,4,.13,frame)
 }
 box(S.east,y+2,exterior,.085,4,.13,frame)
 for(const h of [.10,3.91])box(center,y+h,exterior,w+.20,.14,.13,frame)
 // Slim metal portal posts leave the connection into the hall open.
 for(const x of [S.west,S.start])box(x,y+1.70,wing*10,.085,3.4,.12,frame)
 box((S.west+S.start)/2,y+3.42,wing*10,S.start-S.west+.12,.09,.15,frame)
 glass((S.west+S.start)/2,y+3.48,wing*10,S.start-S.west-.06,0,.43)
 if(k===3){
  box(center,16.09,wing*(10+S.outer)/2,w+.43,.24,depth+.48,ink)
  box(center,16.36,exterior,w+.48,.55,.25,stone)
  for(const x of [S.west-.19,S.east+.19])box(x,16.36,wing*(10+S.outer)/2,.22,.55,depth+.46,stone)
 }
}
const guestPath=[]
for(let k=0;k<3;k++){
 const y=k*H,xw=S.start-.70,xe=S.end+.9,z0=lanes[0].z,z1=lanes[1].z
 guestPath.push([xw,y,z0],[S.start,y,z0],[S.end,y+2,z0],[xe,y+2,z0],[xe,y+2,z1],[S.end,y+2,z1],[S.start,y+4,z1],[xw,y+4,z1],[xw,y+4,z0])
}
const guestSegments=[]
let guestLength=0
for(let i=1;i<guestPath.length;i++){
 const a=guestPath[i-1],b=guestPath[i],d=Math.hypot(b[0]-a[0],b[2]-a[2])
 if(d>.001){guestSegments.push({a,b,start:guestLength,d});guestLength+=d}
}
function stairGuest(t,wing,phase){
 const cycle=(t*1.18+phase)%(2*guestLength),reverse=cycle>guestLength,q=Math.min(guestLength-.0001,reverse?2*guestLength-cycle:cycle)
 const seg=guestSegments.find(o=>q<o.start+o.d),u=(q-seg.start)/seg.d
 const p=seg.a.map((v,i)=>T.MathUtils.lerp(v,seg.b[i],u));p[2]*=wing
 return {p,yaw:Math.atan2(seg.b[0]-seg.a[0],wing*(seg.b[2]-seg.a[2]))+(reverse?pi:0)}
}
const contactCanvas=document.createElement('canvas');contactCanvas.width=contactCanvas.height=96
const contactCtx=contactCanvas.getContext('2d'),contactGrad=contactCtx.createRadialGradient(48,48,2,48,48,46)
contactGrad.addColorStop(0,'#211916a8');contactGrad.addColorStop(.45,'#21191665');contactGrad.addColorStop(1,'#21191600')
contactCtx.fillStyle=contactGrad;contactCtx.fillRect(0,0,96,96)
const contactTexture=new T.CanvasTexture(contactCanvas)
const seated=[]
function gathering(){
 // Round furniture and the stage share cylinder geometry in each material batch.
 function drum(x,y,z,r,h,c,lit=false){
  const kind=surfaceKind(c),key=group.id+':round:'+lit+':'+kind
  if(!batches.has(key))batches.set(key,{group,lit,kind,round:true,items:[]})
  const m=new T.Matrix4().makeScale(r,h,r).setPosition(x,y,z)
  batches.get(key).items.push([m,new T.Color(c)])
 }
 const sx=3.4,sz=-1.15
 function obstacle(x,z,r){blocks.push({k,x,z,r})}
 obstacle(sx,sz,3.18)
 drum(sx,.28,sz,3.1,.55,0x45212a)
 drum(sx,.06,sz,3.14,.08,brass)
 drum(sx,.55,sz,3.15,.05,0xffca78,true)
 drum(sx,.61,sz,3.18,.09,0x845339)
 drum(sx,.661,sz,2.97,.016,0x68303a)
 for(let i=0;i<96;i++){
  const a=i*pi/48
  drum(sx+3.095*Math.cos(a),.3,sz+3.095*Math.sin(a),.05,.42,0x622935)
 }
 for(const side of [-1,1]){
  const z=sz+side*2.27
  box(4.24,1.29,z,.63,1.23,.62,ink)
  box(3.91,1.29,z,.045,1.12,.55,0x17161b)
  box(3.88,.82,z,.03,.04,.12,brass)
  for(let j=0;j<3;j++){
   const x=5.8+j*.38
   box(x,.48-j*.19,sz,1,.18,1.55,wood)
   box(x+.49,.56-j*.19,sz,.04,.02,1.55,brass)
   obstacle(x,sz,.83)
  }
 }
 drum(2.38,.69,sz,.21,.045,ink)
 drum(2.38,1.42,sz,.021,1.47,ink)
 box(2.4,2.14,sz,.28,.063,.067,ink,0,.32)
 box(2.51,2.18,sz,.11,.09,.09,stone)
 for(let j=-3;j<=3;j++){
  const x=sx-2.85*Math.cos(j*.34),z=sz+2.85*Math.sin(j*.34)
  drum(x,.715,z,.116,.09,ink)
  drum(x,.775,z,.085,.034,0xffdc94,true)
 }
 // Suspended pool of light over the unoccupied microphone.
 const ring=new T.Mesh(new T.TorusGeometry(2.82,.055,8,64),new T.MeshBasicMaterial({color:0xffdf9e}))
 ring.rotation.x=pi/2;ring.position.set(sx,6.65,sz);group.add(ring)
 for(let j=0;j<8;j++){
  const x=sx+2.82*Math.cos(j*pi/4),z=sz+2.82*Math.sin(j*pi/4)
  drum(x,6.55,z,.14,.24,ink);drum(x,6.42,z,.115,.035,0xffe7ab,true)
  if(j%2===0)drum(x,11.3,z,.014,9.3,ink)
 }
 const light=new T.PointLight(0xffc075,32,8)
 light.position.set(2.25,3.25,sz);group.add(light)
 const shadow=new T.MeshBasicMaterial({map:contactTexture,transparent:true,opacity:.72,depthWrite:false})
 const disk=new T.CircleGeometry(1,32)
 function shade(x,z,r){
  const m=new T.Mesh(disk,shadow);m.rotation.x=-pi/2;m.scale.set(r,r*.84,1);m.position.set(x,.023,z);group.add(m)
 }
 shade(sx,sz,3.55)
 const tables=[[-11,-3.9,1],[-10,3.65,2],[-6.8,-2.6,2],[-5.45,3.32,1],[-1.2,5.48,0],[2,-6.7,1],[5.6,6.72,0]]
 tables.forEach(([x,z,count],i)=>{
  shade(x,z,1.12);obstacle(x,z,.74)
  drum(x,.053,z,.36,.074,ink);drum(x,.4,z,.067,.72,brass)
  drum(x,.745,z,.76,.078,wood);drum(x,.794,z,.77,.025,brass)
  drum(x,.818,z,.753,.03,i%2?0xdfc7a1:0xece1ca)
  box(x+.25,.844,z+.17,.25,.016,.15,cream,i*.61)
  box(x+.25,.857,z+.17,.19,.01,.018,wood,i*.61)
  drum(x,.91,z,.1,.16,brass);drum(x,1.06,z,.084,.16,0xffd689,true)
  for(let j=0;j<3;j++){
   const a=pi+.21*Math.sin(i*2)+[0,1.88,-1.88][j],u=Math.cos(a),v=Math.sin(a)
   const X=x+1.12*u,Z=z+1.12*v,angle=pi/2-a
   shade(X,Z,.39);obstacle(X,Z,.305)
   box(X,.45,Z,.52,.12,.5,0x4f313b,angle)
   box(X+u*.23,.72,Z+v*.23,.53,.53,.065,0x693640,angle)
   box(X+u*.23,.996,Z+v*.23,.54,.026,.072,brass,angle)
   for(let p of [-1,1])for(let q of [-1,1])box(X+.2*(p*u-q*v),.2,Z+.2*(p*v+q*u),.03,.4,.03,wood,angle)
   if(j<count){
    seated.push([X,Z,angle+pi])
    drum(x+.51*u,.845,z+.51*v,.15,.023,0xfff8df)
    drum(x+.41*u-.22*v,.906,z+.41*v+.22*u,.052,.145,0x7a9b97)
   }
  }
 })
}
// Furniture is arranged against the perimeter, leaving a continuous gallery aisle.
const cushionGeo=new T.BoxGeometry(1,1,1,6,6,6)
const cushionPos=cushionGeo.attributes.position
for(let i=0;i<cushionPos.count;i++){
 const p=new T.Vector3().fromBufferAttribute(cushionPos,i),core=p.clone().clampScalar(-.365,.365)
 p.sub(core).normalize().multiplyScalar(.135).add(core);cushionPos.setXYZ(i,p.x,p.y,p.z)
}
cushionGeo.computeVertexNormals()
const potGeo=new T.CylinderGeometry(.48,.35,1,24)
const cylinderGeo=new T.CylinderGeometry(1,1,1,24)
function furnish(y){
 const upholstered=[],vessels=[],rounds=[],plants=[],contacts=[]
 const add=(list,x,Y,z,w,h,d,c)=>{
  const m=new T.Matrix4().makeScale(w,h,d).setPosition(x,Y,z);list.push([m,new T.Color(c)])
 }
 const soft=(x,Y,z,w,h,d,c)=>add(upholstered,x,Y,z,w,h,d,c)
 const disk=(x,Y,z,r,h,c)=>add(rounds,x,Y,z,r,h,r,c)
 const block=(x,z,w,d)=>{blocks.push({k,x,z,w,d});contacts.push([x,z,w+.46,d+.41])}
 const shades=[0xc4ad92,0x7e9580,0x9d735f]
 function planter(x,z,size=1,kind='broad'){
  const h=.57*size,r=.37*size,c=0x9f8975
  add(vessels,x,y+h/2,z,r*2,h,r*2,c)
  disk(x,y+h+.008,z,r*.93,.018,0x54463a)
  plants.push([x,y+h,z,size*.94,kind])
  block(x,z,r*2,r*2)
 }
 function couch(x,z,side,c){
  const w=1.92,d=.82
  box(x,y+.17,z,w-.14,.13,d-.08,wood)
  for(const dx of [-.78,.78])for(const dz of [-.28,.28])box(x+dx,y+.09,z+dz,.05,.18,.05,brass)
  soft(x,y+.31,z,w,.23,d,c)
  for(const dx of [-.43,.43])soft(x+dx,y+.46,z-.07*side,.80,.18,.64,c)
  soft(x,y+.70,z+.29*side,w,.68,.23,c)
  for(const dx of [-.89,.89])soft(x+dx,y+.57,z,.19,.37,.77,c)
  soft(x-.50,y+.79,z+.14*side,.34,.31,.16,0xdacdba)
  soft(x+.56,y+.79,z+.14*side,.33,.30,.15,0xa17e63)
  block(x,z,w,d)
 }
 function chair(x,z,side,c){
  for(const dx of [-.26,.26])for(const dz of [-.24,.24])box(x+dx,y+.17,z+dz,.048,.34,.048,wood)
  soft(x,y+.43,z,.72,.20,.68,c)
  soft(x,y+.75,z+.28*side,.72,.56,.19,c)
  for(const dx of [-.33,.33])soft(x+dx,y+.59,z,.10,.22,.55,c)
  block(x,z,.75,.72)
 }
 function table(x,z){
  disk(x,y+.055,z,.245,.075,wood);disk(x,y+.255,z,.065,.38,brass)
  disk(x,y+.475,z,.37,.069,wood);disk(x,y+.517,z,.36,.022,0xe1cdb4)
  box(x+.08,y+.55,z-.065,.20,.045,.14,0x777f6c)
  disk(x-.12,y+.59,z+.10,.07,.13,0xd9d2b9)
  block(x,z,.73,.73)
 }
 function set(x,side,index){
  // Rugs are tucked under the furniture, not across the circulation lane.
  const z=side*8.84,c=shades[(k+index)%shades.length]
  box(x+.62,y+.012,z,3.57,.022,1.45,0x926c65)
  box(x+.62,y+.026,z,3.43,.01,1.31,0xbda08c)
  couch(x-.32,z,side,c);table(x+1.05,z);chair(x+1.94,z,side,c)
 }
 if(k===0){
  for(const [x,z] of [[-3.25,8.95],[6.9,8.9],[-7.4,-8.9],[7.4,-8.9]])planter(x,z,1.23,'broad')
 }else{
  for(const side of [-1,1]){
   if(k<3){
    set(-6.8,side,0);set(2.4,side,1)
    planter(-2.55,side*8.91,1.12,'broad');planter(6.25,side*8.95,1,'fern')
   }else{
    set(2.6,side,1);planter(-1.9,side*8.93,.93,'broad');planter(6.4,side*8.94,1.07,'fern')
   }
  }
 }
 for(const [list,geo] of [[upholstered,cushionGeo],[vessels,potGeo],[rounds,cylinderGeo]]){
  if(!list.length)continue
  const mesh=new T.InstancedMesh(geo,pavilionSurface(geo===cushionGeo?'fabric':geo===potGeo?'ceramic':'general'),list.length)
  list.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)});mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh)
 }
 if(contacts.length){
 const shadows=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:contactTexture,transparent:true,opacity:.72,depthWrite:false}),contacts.length)
 contacts.forEach(([x,z,w,d],i)=>shadows.setMatrixAt(i,new T.Matrix4().makeRotationX(-Math.PI/2).scale(new T.Vector3(w,d,1)).setPosition(x,y+.037,z)))
 group.add(shadows)
 }
 if(plants.length)pavilionPlants(group,plants,514+k*39)
}
for(k=0;k<4;k++){
 const y=k*H
 group=new T.Group();scene.add(group);floors.push(group)
 function slab(x,z,w,d){
  box(x,y-.25,z,w,.44,d,cream);box(x,y-.029,z,w,.058,d,floorFinish[k])
  for(let i=-1;i<=1;i+=2)box(x,y-.16,z+i*d/2,w,.07,.04,brass)
 }
 curve(y)
 if(!k)slab(0,0,28,20)
 else{
  for(let s of [-1,1]){
   slab(0,s*8,28,4);if(s===1)slab(11,0,6,12)
   rail(-3,y,s*6,22,0);if(s===1)rail(s*8,y,0,12,pi/2)
   for(let side of [-1,1])box(0,y+.006,s*8+side*1.42,28,.01,.06,brass)
   // Thin continuous inset warm light channel under the balcony lip.
   box(-3,y-.34,s*6.03,21.7,.045,.065,wood)
   box(-3,y-.368,s*6.03,21.5,.019,.037,0xffd7a2,0,0,true)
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
  if(s===1)for(let i=0;i<=2;i++){
   box(i*5,y+1.47,-9.72,4.65,2.94,.28,wood)
   box(i*5,y+1.32,-9.53,4.18,2.6,.12,ink)
   for(let j=0;j<14;j++)box(i*5,y+.16+j*.177,-9.45,4.15,.025,.035,stone)
   if(k<3)box(i*5,y+3,-9.49,3.9,.045,.06,k===2?0xb89568:0xffdb96,0,0,true)
  }

 }
 if(!k){
  gathering()
  for(let i=0;i<8;i++)box(-12+i*3.3,.009,6.6,1.97,.012,6.2,0xfffcf5,-.22)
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
  // Storage labels, old tape and an unplugged brass desk lamp.
  for(const dz of [-.42,0,.42])box(-10,y+.667,8+dz,1.4,.012,.076,0xc8ac7e)
  box(-10,y+.41,7.441,.44,.24,.014,cream)
  for(let j=0;j<4;j++)box(-10.04,y+.47-j*.043,7.428,.28-j*.031,.012,.015,ink)
  box(10.52,y+.96,7.78,.32,.09,.25,brass)
  box(10.52,y+1.21,7.78,.035,.52,.035,brass)
  box(10.52,y+1.46,7.78,.42,.19,.26,0x466155)
  for(let j=0;j<4;j++){
   box(9.58,y+.93+j*.066,7.8,.48,.059,.31,[wood,stone][j%2],.07*j)
   box(9.58,y+.93+j*.066,7.64,.35,.034,.014,cream,.07*j)
  }
 }
 furnish(y)
 for(const wing of [-1,1])addStairs(y,wing)
 group=new T.Group();scene.add(group);shell.push(group)
 for(const s of [-1,1]){
  box((S.east+14)/2,y+2,10*s,14-S.east,4,.16,cream)
  box((S.west-14)/2,y+2,10*s,S.west+14,4,.16,cream)
  const bw=(S.east-S.start)/3
  for(let j=0;j<3;j++){
   glass(S.start+(j+.5)*bw,y+.1,10*s,bw-.07,0,3.76)
   box(S.start+j*bw,y+2,10*s,.075,4,.10,0x9ca19c)
  }
  box(S.east,y+2,10*s,.075,4,.10,0x9ca19c)
  wingShell(y,s)
  stairSigns(y,s)
 }
 if(k===3)bow(16.2,0,10,.2,ink)
 box(13.96,y+2,0,.12,4,20,wood)
 if(k<2)for(let i=1;i<10;i++){
  if(-12.6+i*2.8<S.east+1.3)continue
  box(-12.6+i*2.8,y+1.86,9.89,2.58,3.3,.08,k?0xdad9c9:0xfff8d8,0,0,true)
  box(-12.6+i*2.8,y+2.83,9.81,2.61,.06,.08,wood)
 }
 if(k===3){
  box(0,16.1,0,28,.2,20,ink)
  for(let i=-12;i<14;i+=2)box(i,15.7,0,.15,.48,20,wood)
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
 vec2 q=abs(vec2(lawn.x+31.,abs(lawn.z)-11.));
 float edge=max(q.x,q.y);
 float shade=smoothstep(3.25,4.35,edge)*(1.-smoothstep(5.9,7.35,edge));
 diffuseColor.rgb*=(.62+.41*fleck)*(.59+.41*beam)*(1.-.62*shade);`)
}
function lawn(x,z,w,d){
 const patch=new T.Mesh(new T.BoxGeometry(w,.065,d),turf);patch.receiveShadow=true
 patch.position.set(x,-.051,z);group.add(patch)
}
for(const [i,{a,b,lo,hi}] of sections.entries()){
 const mid=(a+b)/2
 for(const [s,z] of [[-1,lo],[1,hi]]){
  const width=20.25-Math.abs(z)
  box(mid,-.94,z+s*width/2,b-a,1.8,width,0xa69d8b)
  lawn(mid,z+s*(width+.16)/2,b-a,width-.16)
  box(mid,-.054,z+s*.08,b-a,.08,.16,0xd0c6b3)
  const prev=sections[i-1],old=s<0?prev?.lo:prev?.hi
  if(i&&old!==z){
   const side=Math.abs(old)>Math.abs(z)?1:-1
   box(a+.075*side,-.056,(old+z)/2,.15,.085,Math.abs(old-z),0xd0c6b3)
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
shoulder.lineTo(-14,20.25);shoulder.lineTo(-24,20.25);shoulder.closePath()
for(const side of [-1,1]){
 const wing=new T.Mesh(new T.ShapeGeometry(shoulder,48),turf)
 wing.rotation.x=-Math.PI/2;wing.scale.y=side;wing.position.y=-.015;wing.receiveShadow=true
 group.add(wing)
}
const geo=new T.BufferGeometry()
geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.setIndex(ix);geo.computeVertexNormals()
const concrete=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.79,envMapIntensity:.24})
concrete.onBeforeCompile=s=>{
 s.vertexShader='varying vec3 P;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n P=position;')
 s.fragmentShader='varying vec3 P;\n'+s.fragmentShader.replace('#include <color_fragment>',`
 float grain=fract(sin(dot(floor(P.xz*130.),vec2(12.9898,78.233)))*43758.54);
 float bars=smoothstep(.015,.035,abs(fract((P.x+.28*P.z)/4.)-.5));
 float bands=smoothstep(.01,.035,abs(fract((P.z-.12*P.x)/3.)-.5));
 diffuseColor.rgb=vec3(.74,.69,.59)*(.87+.15*grain)*(.51+.49*bars*bands)*(.79+.21*smoothstep(-1.52,0.,P.y));`)
}
const pathMesh=new T.Mesh(geo,concrete);pathMesh.receiveShadow=true;group.add(pathMesh)
// Broadleaf canopy, palms, understory and flowering beds, staggered away from the concrete path.
garden(group,[
 [-48,-8,7.1],[-31,11,8.3],[-19,14,6.5],
 [-46,5.8,0],[-39,4.1,0],[-41,5.3,0],[-44,-6,0],[-22,-9,0]
])
const treeSites=[[-51,0,7,6.5,'tree'],[-42,0,-10.4,7.2,'tree'],[-36,0,8.8,5.9,'tree'],[-27,0,-12.5,7.7,'tree'],[-20,0,-14,6.1,'tree']]
const gardenPlants=[...treeSites]
const bedGeometry=new T.CircleGeometry(1,32),bedMat=new T.MeshLambertMaterial({color:0x6a5640})
const bedSites=[[-51,7,2.4,2.1],[-42,-10.4,2.7,2.0],[-36,8.8,2.45,2.1],[-27,-12.5,2.65,2.3],[-20,-14,2.0,2.1],[-48,-8,2.0,1.7],[-31,11,2.2,1.9],[-19,14,1.9,1.5],[-46,4.9,1.55,.91],[-39,-5.2,1.65,.95],[-32,5.3,1.6,1.05],[-26,5.4,1.45,.95]]
const beds=new T.InstancedMesh(bedGeometry,bedMat,bedSites.length)
bedSites.forEach(([x,z,rx,rz],i)=>{
 beds.setMatrixAt(i,new T.Matrix4().makeRotationX(-pi/2).scale(new T.Vector3(rx,rz,1)).setPosition(x,.006,z))
 for(let j=0;j<8;j++){
  const a=j*2.399+i,rr=.53+.34*((j*7%9)/9)
  const px=x+Math.cos(a)*rx*rr,pz=z+Math.sin(a)*rz*rr
  const type=['fern','shrub','broad','grass','flower'][j%5],h=type==='shrub'?.66:type==='grass'?.51:type==='flower'?.68:.88
  gardenPlants.push([px,.016,pz,h*(.84+.13*(i%3)),type])
 }
})
beds.receiveShadow=true;group.add(beds)
pavilionPlants(group,gardenPlants,93271)
for(const o of group.children)if(o.isMesh&&!o.material.transparent){o.castShadow=true;o.receiveShadow=true}

group=new T.Group();scene.add(group);shell.push(group)
const frameColor=0x83908b
for(const side of [-1,1]){
 box(-36,18.93,side*20.2,40,.25,.22,frameColor)
 for(let i=0;i<3;i++)glass(-16,0,side*(11.7+i*3.4),3.4,pi/2,19)
}
for(let i=0;i<=10;i++){
 const x=-56+i*4
 for(const s of [-1,1]){
  box(x,9,s*20.25,.16,20,.16,frameColor)
  if(i<10)glass(x+2,-1,s*20.25,4,0,20)
  for(let j=0;j<8;j++){
   const z=(j+.5)*2.53*s,y=24.25-.26*Math.abs(z)
   box(x,y,z,2.62,.21,.13,frameColor,pi/2,s*.254)
   if(i<10){
    box(x+2,y,z,2.62,.035,4,0xbadae6,pi/2,s*.254,'glass')
    box(x+2,y+.35,z-1.265*s,4,.08,.085,frameColor)
   }
  }
 }
}
for(let i=0;i<5;i++)for(let s of [-1,1])box(-36,i*3,s*20.25,40,.09,.1,frameColor)
for(let i=0;i<15;i++)glass(-56,0,-18.9+i*2.7,2.7,pi/2,20)

for(const {group,lit,kind,items,round} of batches.values()){
 const mesh=new T.InstancedMesh(round?new T.CylinderGeometry(1,1,1,32):new T.BoxGeometry(),lit==='glass'?pavilionGlass({color:0xffffff}):lit?new T.MeshBasicMaterial():pavilionSurface(kind||'general'),items.length)
 if(!lit){mesh.castShadow=true;mesh.receiveShadow=true}
 items.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)})
 group.add(mesh)
}

// Roof bays cast onto the entry and soften into the lobby.
const daylightFX=new T.Group();scene.add(daylightFX)
const bays=[],windows=[],footings=[]
for(let i=0;i<6;i++){
 const x=-50+i*5
 bays.push([[x+4,19,-9],[x,-1,3],.65,2.35,.027])
}
for(let x=-12;x<=12;x+=2.8){
 windows.push([[x,3.37,9.8],[x-1.25,-.1,4.4],.67,1.21,.029])
}
for(const x of [-14,-4,8])for(const z of [-6,6])footings.push([x-.21,.029,z-.31,2.36,2.47,.48])
shafts(daylightFX,bays,0xfff1cd);shafts(daylightFX,windows,0xffe3ac)
pools(daylightFX,footings,0x2f1b19)
shafts(daylightFX,[[[3.4,6.6,-1.15],[2.38,.63,-1.15],.22,2.19,.104]],0xffce85)
const wash=new T.PointLight(0xffe4b8,7,12)
wash.position.set(-26,4,0);scene.add(wash)
const sky=new T.PointLight(0xfff4da,38,19)
sky.position.set(-3,3,8);scene.add(sky)
for(const [x,y,z] of [[-8,3.2,-7.7],[3,3.2,7.7],[-7,7.2,7.8],[3,7.2,-7.8],[-4,11.2,7.8]]){
 const l=new T.PointLight(0xffdfb5,5.5,6.5,2);l.position.set(x,y,z);scene.add(l)
}
for(let i=0;i<9+seated.length;i++){
 const role=i>=9?'familiar':i%2?'resident':'dreamer'
 const guest=figure(scene,role,[0x8a4936,0x326b69,0xc08d52,0x434668,0x663549][i%5],i+1)
 people.push({...guest,role,phase:i*1.73})
}
const daylight=new T.Color(0xdce7e3),interior=new T.Color(0x22282b)
const pos=new T.Vector3(),keys=new Set()
let mode=0,level=0,yaw=0,pitch=0,orbit=.39,elevation=.63,zoom=1,dx=0,dz=0,turn,stick,ctx,gain,filter
function height(x,z,prev){
 const n=Math.round(prev/4),az=Math.abs(z)
 const stair=stairHeight(x,z,prev)
 if(stair!=null)return stair
 if(x< -14){
  if(Math.abs(x+14)<.56&&Math.abs(Math.abs(z)-6)<.56)return
  const r=Math.hypot(x+14,z)
  if(prev<=0&&x<=-23.52){
   if(x>=-55.6&&(x<=-24||az<1.79)&&inCut(x,z)&&Math.abs(prev-grade(x))<.1)return grade(x)
   return
  }
  if(r>9.65&&!(prev===0&&az<1.79)||prev>0&&r<6.27||Math.abs(prev-4*n)>.1)return
  return prev
 }
 if(z< -9.11||z>9.65)return
 if(x<=13.6){
  if(Math.abs(prev-4*n)>.2||n&&x<8.28&&Math.abs(z)<6.27)return
  if(blocks.some(b=>b.k===n&&(b.r?Math.hypot(x-b.x,z-b.z)<b.r+.21:Math.abs(x-b.x)<b.w/2+.24&&Math.abs(z-b.z)<b.d/2+.24)))return
  return n*4
 }

}
function mark(id,n){Array.from($(id).children).forEach((b,i)=>b.setAttribute('aria-pressed',i===n))}
let plan=false
function select(m,l){
 if(plan)zoom=1;plan=false;$('plan').setAttribute('aria-pressed',false)
 daylightFX.visible=m===1;mode=m;level=l;mark('modes',m);mark('levels',l)
 pos.set(-12.55,l*4,8.4);yaw=0;pitch=-.17
 floors.forEach((g,i)=>g.visible=m===1||(m===2?i===l:i<=l))
 shell.forEach(g=>g.visible=m===1)
 renderer.shadowMap.needsUpdate=true
 $('pad').hidden=m!==1;$('zoom').hidden=m===1
 $('hint').textContent=m===1?'Drag to look · Joystick or WASD to walk · Use the side stairwells':m===2?'Drag to orbit · Choose a floor to isolate':'Drag to orbit · Select the highest visible floor'
 scene.fog=m===1?new T.FogExp2(0x574940,.031):null
}
Array.from($('modes').children).forEach((b,i)=>b.onclick=()=>select(i,i===0?3:mode===0?0:level))
Array.from($('levels').children).forEach((b,i)=>b.onclick=()=>select(mode,i))
function entrance(){
 select(1,0)
 pos.set(-54,grade(-54),0);yaw=-pi/2;pitch=.095
 $('hint').textContent='Follow the concrete path · Drag to look'
}
$('entrance').onclick=entrance
function showStairs(){
 select(1,0)
 pos.set(S.start-.95,0,lanes[0].z);yaw=-pi/2;pitch=.08
 $('hint').textContent='Side stairwell · Walk up the steps and turn at the landing'
}
$('stairs').onclick=showStairs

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
if(new URLSearchParams(location.search).has('lounge')){
 select(1,1);pos.set(-10,4,7.3);yaw=-pi/2-.115;pitch=-.015
 $('hint').textContent='Mezzanine lounge · Walk along the gallery'
}
else if(new URLSearchParams(location.search).has('stairs'))showStairs()
else if(new URLSearchParams(location.search).has('hall')){
 pos.set(-14.8,0,.65);yaw=-pi/2+.09;pitch=-.005
 $('hint').textContent='Drag to look · Joystick or WASD to walk'
}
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
  cam.rotation.set(pitch,yaw,0,'YXZ');cam.fov=73+12*T.MathUtils.smootherstep(-pos.x,25,46)
  const light=T.MathUtils.smootherstep(-pos.x,13,29)*(1-.68*T.MathUtils.smoothstep(pos.y,3,12))
  scene.background.copy(daylight)
  scene.fog.density=.011-light*.006
  if(pos.x> -23&&$('hint').textContent.startsWith('Follow the concrete'))$('hint').textContent='Stairwells · Both sides of the building'
  scene.fog.color.set(0xb9b5ac).lerp(new T.Color(0x8c8885),pos.y/12).lerp(daylight,light)
 }else{
  scene.background.copy(interior)
  const wide=mode===0||level===0,cx=wide?-21:-11,d=Math.max(wide?65:51,(wide?86:66)/cam.aspect)/zoom,cy=level*(mode===2?4:2)
  cam.position.set(cx+d*Math.sin(orbit)*Math.cos(elevation),cy+d*Math.sin(elevation),d*Math.cos(orbit)*Math.cos(elevation))
  if(plan){
   const portrait=cam.aspect<1
   const distance=Math.max(portrait?48:42,(portrait?40:46)/cam.aspect)/zoom
   cam.position.set(-36,distance,0)
   cam.rotation.set(-pi/2,0,portrait?-pi/2:0,'YXZ')
  }else cam.lookAt(cx,cy,0)
  cam.fov=54
 }
 cam.updateProjectionMatrix()
 if(ctx){
  const distance=mode===1?Math.hypot(pos.x-2.38,pos.z+1.15,pos.y*2):16
  filter.frequency.setTargetAtTime(175+1100*Math.exp(-distance/8),ctx.currentTime,.15)
  gain.gain.setTargetAtTime(.47/(1+distance*.14),ctx.currentTime,.15)
 }
 people.forEach((a,i)=>{
  const p=a.root.position
  let stride=0
  if(i<5){
   const [x,z]=[[-2.6,-3.1],[-1.95,-2.37],[-2.6,-1.83],[-1.36,.68],[-1.91,1.21]][i]
   p.set(x,.022*Math.max(0,Math.sin(5*t+i)),z)
   a.root.rotation.y=Math.atan2(2.38-x,-1.15-z)+.14*Math.sin(t+i)
  }else if(i>=9){
   const [x,z,angle]=seated[i-9]
   p.set(x,.025,z);a.root.rotation.y=angle
  }else if(i<7){
   p.set(7*Math.sin(t*.16+i),4*(i-4),7.2)
   a.root.rotation.y=Math.sign(Math.cos(t*.16+i))*pi/2;stride=.32*Math.sin(t*6+i)
  }else{
   const guest=stairGuest(t,i===7?1:-1,(i-7)*guestLength*.68+4)
   p.set(...guest.p);a.root.rotation.y=guest.yaw;stride=.39*Math.sin(t*7+i)
  }
  a.root.visible=mode===1||floors[Math.floor(p.y/4)].visible
  pose(a,t,stride,false,false,false,0,cam.position)
  if(i<5){
   a.limbs[3].rotation.z=.33+1.91*Math.max(0,Math.sin(t*1.8+i))
   a.lower[3].rotation.x=-1.24+.35*Math.sin(t*5+i)
  }
  if(i>=9)a.head.rotation.y=.51*Math.sin(t*.7+i)
 })
 renderer.render(scene,cam);requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
