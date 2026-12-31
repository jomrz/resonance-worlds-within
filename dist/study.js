import {shafts,pools} from './air.js?v=90'
import {houseDream} from './houseDream.js?v=73'
import {placeDesk} from './desk.js?v=63'
import {vision} from './resonance.js?v=75'
import {signal,advance,pumpSignal} from './observer.js?v=62'
import {pumps} from './pumps.js?v=76'
import {origin as X,inWing,floor as serviceFloor,passage as serviceCan} from './undertone.js?v=62'
import {atelier,characterDetail} from './atelier.js?v=59'
import {wandering} from './wandering.js?v=74'
import {joinery} from './joinery.js?v=51'
import {sightings} from './messenger.js?v=76'
import {reverie} from './reverie.js?v=56'
import {mansion} from './mansion.js?v=89'
import * as T from 'three'
import {GLTFLoader} from './GLTFLoader.js'
import {rig} from './poses.js?v=32'
import {mergeGeometries} from './BufferGeometryUtils.js'
const {PI,exp,sin,cos,abs,hypot,max,min}=Math,tau=PI*2,V=T.Vector3,$=id=>document.getElementById(id),clamp=T.MathUtils.clamp
const modes=['light','balanced','fine']
const portable=matchMedia('(pointer:coarse)').matches
const requested=new URLSearchParams(location.search).get('quality')
let tier=modes.includes(requested)?modes.indexOf(requested):portable?1:2
$('quality').textContent=['Light','Balanced','Fine'][tier]
$('quality').onclick=()=>{
 setQuality((tier+1)%3)
}
const finishes=new Map(),polished=[]
function physicalFinish(o){
 const m=o.material
 if(![gold,metal,unit,finish.Brass,finish.Jade].includes(m))return
 const brass=m===gold||m===finish.Brass
 const polishedMetal=new T.MeshStandardMaterial({
  color:brass?0xefbb68:m===metal?0x534439:m.color,metalness:brass?.78:m===finish.Jade?.08:.42,
  roughness:brass?.41:m===finish.Jade?.23:.58,roughnessMap:m.specularMap||null,
  envMap:env,envMapIntensity:brass?1.55:.82
 })
 polished.push([o,m,polishedMetal])
}
function setQuality(q){
 for(const [o,original,pbr] of polished)o.material=q===2?pbr:original
 tier=q
 $('quality').textContent=['Light','Balanced','Fine'][tier]
 renderer.setPixelRatio(min([1,1.35,1.9][tier],devicePixelRatio))
 const size=[1024,1536,2048][tier]
 if(size!==sun.shadow.mapSize.x){
  sun.shadow.mapSize.setScalar(size)
  sun.shadow.map?.dispose();sun.shadow.map=null;renderer.shadowMap.needsUpdate=true
 }
 scene.traverse(o=>{
  const m=o.material
  if(!m?.isMeshPhongMaterial||m.transparent)return
  if(!finishes.has(m)&&(m.bumpMap||m.specularMap))finishes.set(m,[m.bumpMap,m.specularMap,m.envMap])
 })
 for(const [m,[b,s,e]] of finishes){
  m.bumpMap=q?b:null;m.specularMap=q?s:null;m.envMap=q?e:null;m.needsUpdate=true
 }
}
const scene=new T.Scene(),cam=new T.PerspectiveCamera(60,1,.08,55),renderer=new T.WebGLRenderer({antialias:tier!==0}),cv=renderer.domElement
document.body.prepend(cv);scene.background=new T.Color(0x221d14);scene.fog=new T.FogExp2(0x52402c,.027)
renderer.setPixelRatio(min([1,1.35,1.9][tier],devicePixelRatio));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true
function resize(){renderer.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<.85?74:60;cam.updateProjectionMatrix()}
window.onresize=resize;resize()
let seed=199
function rand(){return (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296}
function texture(w,h,paint,rx=1,ry=1){
 const a=document.createElement('canvas');a.width=w;a.height=h;let c=a.getContext('2d');paint(c,w,h)
 let m=new T.CanvasTexture(a);m.colorSpace=T.SRGBColorSpace;m.wrapS=m.wrapT=T.RepeatWrapping;m.repeat.set(rx,ry);m.anisotropy=min(8,renderer.capabilities.getMaxAnisotropy());return m
}
function grit(c,w,h,n=32000){for(let i=0;i<n;i++){c.fillStyle=rand()<.5?'#fff2b11a':'#120b0644';c.fillRect(rand()*w,rand()*h,1+rand()*2,1+rand())}}
function wood(c,w,h){
 c.fillStyle='#945632';c.fillRect(0,0,w,h)
 for(let i=0;i<4700;i++){let y=rand()*h,x=rand()*w;c.strokeStyle=rand()<.4?'#fabc7518':'#280a011a';c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+20,y+4,x+40,y-3,x+rand()*230,y);c.stroke()}
 grit(c,w,h,8200)
}
const grain=texture(512,256,wood),floorTex=texture(1024,1024,(c,w,h)=>{
 wood(c,w,h);for(let i=0;i<16;i++){c.fillStyle='rgba(45,15,4,'+rand()*.46+')';c.fillRect(0,64*i,w,64);c.fillStyle='#271b14';c.fillRect(0,64*i,w,2);c.fillRect(rand()*w,i*64,2,64);c.fillStyle='#ffdfa050';c.fillRect(0,64*i+2,w,1)}
},2,3)
const paper=texture(256,512,(c,w,h)=>{
 c.fillStyle='#24472e';c.fillRect(0,0,w,h)
 for(let [x,y] of [[128,255],[0,0],[256,0],[0,512],[256,512]]){
 c.save();c.translate(x,y);c.fillStyle='#9b864c99';c.strokeStyle='#bf965d91';c.lineWidth=2
 c.beginPath();c.moveTo(0,91);c.lineTo(0,-85);c.stroke()
 for(let i=0;i<9;i++)for(let a of [-1,1]){c.save();c.translate(0,65-i*16);c.scale(a*(1-i*.07),1);c.rotate(-.1*i);c.fill(new Path2D('M0 0 Q20 -30 49 -30 Q20 0 0 0'));c.restore()}
 c.fill(new Path2D('M0 -65 Q-15 -98 0 -112 Q15 -98 0 -65'));c.restore()}
 grit(c,w,h,19000)
},18,5)
const carpet=texture(768,1024,(c,w,h)=>{
 let colors=['#2b3839','#b58257','#582d23','#ce9d60','#76362b']
 for(let i=0;i<12;i++){let d=i*9;c.fillStyle=colors[i%5];c.fillRect(d,d,w-d*2,h-d*2)}
 function flower(x,y,r,n){c.save();c.translate(x,y);for(let i=0;i<n;i++){c.rotate(tau/n);c.fillStyle=colors[i%2?0:3];c.beginPath();c.ellipse(0,r*.63,r*.14,r*.35,0,0,tau);c.fill()}c.restore()}
 for(let i=0;i<15;i++)for(let j=0;j<20;j++){flower(26+i*51,26+j*51,21,8)}
 c.save();c.translate(384,512);c.scale(1,1.37)
 for(let j=0;j<4;j++){c.rotate(.7854);c.fillStyle=colors[j];let d=179-j*22;c.fillRect(-d,-d,d*2,d*2)}
 flower(0,0,126,24);c.restore();grit(c,w,h,180000)
})
function mat(color,map,shine=5){return new T.MeshPhongMaterial({color,map:map||null,shininess:shine,specular:shine>20?0xe1b977:0x15100a})}
const walnut=mat(0xa38473,grain),oak=mat(0xefd0a5,grain),dark=mat(0x694b40,grain),metal=mat(0x302820,null,34),gold=mat(0xc18a39,null,65),wall=mat(0xffffff,paper),ink=mat(0x171716),linen=mat(0xe2c18e),green=mat(0x30481d,null,35),glow=color=>new T.MeshBasicMaterial({color}),amber=glow(0xffdf93),white=glow(0xfff6db)
const batches=new Map(),colliders=[]
function obj(g,m,x,y,z,rx=0,ry=0,rz=0){
 if(g.index)g=g.toNonIndexed()
 g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz)));g.translate(x,y,z)
 if(!batches.has(m))batches.set(m,[]);batches.get(m).push(g)
}
const panels=joinery(T,batches)
function box(x,y,z,w,h,d,m=walnut,ry=0){if(!ry)return panels.add(x,y,z,w,h,d,m);obj(new T.BoxGeometry(w,h,d),m,x,y,z,0,ry)}
function cyl(x,y,z,r,h,m,r2=r,N=16){obj(new T.CylinderGeometry(r,r2,h,N),m,x,y,z)}
function ball(x,y,z,a,b,d,m){obj(new T.SphereGeometry(1,20,12).scale(a,b,d),m,x,y,z)}
function rod(a,b,r,m,N=8){let v=new V(...a),u=new V(...b).sub(v),g=new T.CylinderGeometry(r,r,u.length(),N);v.addScaledVector(u,.5);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new V(0,1,0),u.normalize()));obj(g,m,v.x,v.y,v.z)}
function block(x,z,w,d,h,y=0){colliders.push([x-w/2,x+w/2,z-d/2,z+d/2,y,h])}
function disc(x,y,z,r,m){obj(new T.CircleGeometry(r,48),m,x,y,z)}
const soft=texture(128,128,c=>{let g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#ffffff');g.addColorStop(.3,'#ffffff66');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,128,128)})
function aura(x,y,z,r,color,intensity){let o=new T.Sprite(new T.SpriteMaterial({map:soft,color,transparent:true,blending:T.AdditiveBlending,opacity:intensity,depthWrite:false}));o.scale.setScalar(r);o.position.set(x,y,z);scene.add(o);return o}
function shade(x,y,z,w,d){let o=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:soft,color:0x170b05,transparent:true,opacity:.88,depthWrite:false}));o.rotation.x=-PI/2;o.position.set(x,y,z);scene.add(o);return o}
function lamp(x,y,z,col,strength,range){let o=new T.PointLight(col,strength,range,1.7);o.position.set(x,y,z);scene.add(o);return o}
scene.add(new T.HemisphereLight(0xb6cfe3,0x806758,.78))
const sun=new T.DirectionalLight(0xffe2ac,3.6);sun.position.set(-12,10,-5);sun.target.position.set(0,0,1);scene.add(sun,sun.target);sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-11,right:11,top:10,bottom:-10,near:.1,far:36});sun.shadow.mapSize.setScalar([1024,1536,2048][tier]);sun.shadow.normalBias=.018;sun.shadow.bias=-.00016
box(0,8.3,0,14,.2,16,dark)

for(let side of [-1,1]){
 if(side<0)box(0,4.1,-8.1,14,8.2,.2,wall)
 else {for(let s of [-1,1])box(s*4.18,4.1,8.1,5.64,8.2,.2,wall);box(0,5.88,8.1,2.72,4.64,.2,wall)}
 if(side>0)box(7.1,4.1,0,.2,8.2,16,wall)
 for(let [y,h,a,m] of [[.7,1.4,.08,walnut],[.13,.26,.17,dark],[1.44,.11,.19,oak],[1.54,.035,.17,gold],[7.86,.16,.2,oak],[8.07,.26,.36,walnut]]){
 if(side<0||y>4)box(0,y,side*(8-a/2),14,h,a,m);else for(let s of [-1,1])box(s*4.18,y,side*(8-a/2),5.64,h,a,m);box(side*(7-a/2),y,0,a,h,16,m)}
 for(let i=-7;i<=7;i++){box(side*6.89,.77,i,.09,1.14,.07,dark);if(side<0||abs(i)>1)box(i,.77,side*7.89,.07,1.14,.09,dark)}
}
box(-7.1,4.1,-5.4,.2,8.2,5.2,wall);box(-7.1,4.1,5.6,.2,8.2,4.8,wall)
box(-7.1,7.75,.2,.2,.9,6,wall);box(-7.1,.75,.2,.2,1.5,6,wall)
const sky=texture(512,512,(c,w,h)=>{c.fillStyle='#96bcd5';c.fillRect(0,0,w,h);for(let j=0;j<750;j++){c.fillStyle='#253a4338';c.beginPath();c.arc(rand()*w,rand()**.4*h+90,rand()*27,0,tau);c.fill()}})
const glass=glow(0xffffff);glass.map=sky
box(-7.23,4.4,.2,.06,6,6.2,glass)
for(let i=0;i<=12;i++)box(-6.99,4.4,-2.8+i*.5,.16,5.9,i%4?.038:.15,walnut)
for(let j=0;j<=8;j++)box(-6.97,1.52+j*.72,.2,.18,j%4?.045:.14,6.1,oak)
box(-6.82,1.52,.2,.55,.14,6.4,oak)
lamp(-5.8,3,.1,0xa4d5ff,25,10);aura(-6.75,4,0,10,0xa6d3ff,.27)
const drapes=[]
for(let side of [-1,1]){
 let curtain=new T.PlaneGeometry(1,1,64,40),p=curtain.attributes.position
 for(let i=0;i<p.count;i++){let a=p.getX(i),b=p.getY(i),u=abs(b+.17),w=.37+1.92*u;p.setXYZ(i,-6.45+.15*cos(a*40)*w,b*7.63+3.94,.2+side*(2.83-.59*u)+a*w)}
 curtain.computeVertexNormals();let velvet=mat(0x465023);velvet.side=T.DoubleSide;const cloth=new T.Mesh(curtain,velvet);cloth.receiveShadow=true;scene.add(cloth);drapes.push([cloth,side])
 ball(-6.44,2.63,.2+side*2.83,.16,.07,.29,gold)
}

const bindings=['#50201c','#53321d','#26352a','#563f29','#281e18','#69492f','#342023','#1d3434'].map(x=>mat(x))
function shelf(x,z,y,side){
 const B=(a,b,d,w,h,l,m)=>side?box(x-d,y+b,z+a,l,h,w,m):box(x+a,y+b,z+d,w,h,l,m)
 B(0,1.82,-.31,2,3.64,.08,dark)
 for(let a of [-.96,.96]){B(a,1.82,0,.1,3.64,.71,walnut);B(a,1.82,.37,.06,3.64,.04,oak)}
 B(0,.42,.02,1.9,.84,.66,walnut)
 for(let a of [-.45,.45]){B(a,.42,.36,.82,.65,.05,dark);B(a,.42,.4,.69,.54,.04,walnut)}
 for(let j=0;j<=5;j++){
 let h=.85+j*.55;B(0,h,0,2,.07,.72,oak)
 if(j===5)break
 let a=-.89
 while(a<.77){let w=.055+rand()*.098,b=.28+rand()*.2,d=.23+rand()*.06
 B(a+w/2,h+.04+b/2,d-.14,w-.005,b,.28,bindings[Math.floor(rand()*bindings.length)])
 if(rand()>.25)for(let v of [.1,b-.02])B(a+w/2,h+v,d+.003,w*.9,.009,.006,gold)
 a+=w+.004
 }
 }
}
for(let y of [0,4.1]){
 for(let j=0;j<5;j++)shelf(-2+j*2,-7.55,y,false)
 for(let j=0;j<7;j++)shelf(6.53,-6+j*2,y,true)
}
block(1,-7.52,10,.9,8);block(6.52,0,1,14,8)
const sx=-4.15,sz=-4.02,radius=1.52,span=tau,level=4.1
const turns=24,count=30,rise=level/count,run=.97,entryX=sx+run,arc=span*run
const lead=.74,exit=2.12,length=lead+arc+exit
// Shared centerline for tread boundaries, the handrail and Blue's walk.
function route(s,r=run){
 const a=clamp((s-lead)/run,0,span)
 return new V(sx+r*cos(a),0,sz-r*sin(a)+max(0,lead-s)-max(0,s-lead-arc))
}
function station(j,r=run){
 const p=route(lead+(j<=turns?arc*j/turns:arc+(j-turns)*1.48/(count-turns)),r)
 p.y=j*rise
 return p
}
function buildSteps(){
 // Six faces on each annular wedge, including both radial ends and the underside.
 for(let j=0;j<count;j++){
 const pts=[],n=j<turns?4:1,y=(j+1)*rise
 function corner(k,r,h){
 const p=station(j+k/n,r)
 return [p.x,h,p.z]
 }
 function quad(a,b,c,d){pts.push(...a,...b,...c,...a,...c,...d)}
 for(let k=0;k<n;k++){
 let a=corner(k,.105,y),b=corner(k,radius,y),c=corner(k+1,radius,y),d=corner(k+1,.105,y)
 let A=corner(k,.105,y-rise),B=corner(k,radius,y-rise),C=corner(k+1,radius,y-rise),D=corner(k+1,.105,y-rise)
 quad(a,b,c,d);quad(A,D,C,B);quad(b,B,C,c);quad(a,d,D,A)
 if(!k)quad(a,A,B,b)
 if(k===n-1)quad(c,C,D,d)
 }
 let g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 let uv=[]
 for(let i=0;i<pts.length;i+=3)uv.push(pts[i]*.85,pts[i+2]*.85+pts[i+1])
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();obj(g,walnut,0,0,0)
 const at=(r,dy)=>{let v=station(j,r);v.y=y+dy;return v.toArray()}
 rod(at(.11,-.018),at(radius,-.018),.022,oak)
 rod(at(.15,-.055),at(radius,-.055),.009,gold,6)
 }
 cyl(sx,level/2+.55,sz,.118,level+1.1,metal);ball(sx,level+1.13,sz,.155,.155,.155,gold)
 for(let j=0;j<=turns;j+=3)cyl(sx,j*rise+.04,sz,.145,.075,gold)
 for(const r of [radius-.035,.13]){
 const start=r<1?turns:0
 for(let j=start;j<=count;j++){
 const v=station(j,r),top=v.clone();top.y+=1.06
 rod(v.toArray(),top.toArray(),.027,metal)
 cyl(v.x,v.y+.74,v.z,.047,.084,gold)
 if(j===start||j===count)ball(v.x,top.y,v.z,.084,.084,.084,gold)
 if(j>start){
 const a=station(j-1,r);a.y+=1.06
 rod(a.toArray(),top.toArray(),.054,oak)
 }
 }
 }
}
buildSteps()


box(.58,3.97,-6.75,12.84,.26,2.5);box(5.75,3.97,1.25,2.5,.26,13.5)
function post(x,y,z){cyl(x,y+.5,z,.036,1,walnut);for(let k of [.15,.75])cyl(x,y+k,z,.066,.085,oak);cyl(x,y+.48,z,.061,.42,walnut,.035)}
function rail(x,z,x2,z2){
 let n=Math.ceil(hypot(x-x2,z-z2)/.24)
 for(let i=0;i<=n;i++)post(x+(x2-x)*i/n,level,z+(z2-z)*i/n)
 rod([x,5.12,z],[x2,5.12,z2],.078,oak)
 rod([x,3.93,z],[x2,3.93,z2],.04,gold)
}
rail(sx+radius,-5.51,4.5,-5.51);rail(4.5,-5.51,4.5,7.9);rail(-5.83,-7.9,-5.83,-5.51);rail(-5.83,-5.51,sx+.13,-5.51)

for(let i of [0,1]){let x=-4.4+i*2.75
 box(x,1.28,-7.84,1.42,2.56,.16,walnut);for(let y of [.65,1.86])box(x,y,-7.72,1.12,1,.12,dark)
}
const descentSign=texture(512,112,c=>{
 c.fillStyle='#152326';c.fillRect(0,0,512,112);c.strokeStyle='#ccbd97';c.lineWidth=4;c.strokeRect(6,6,500,100)
 c.fillStyle='#fff6df';c.textAlign='center';c.font='48px Georgia';c.fillText('THE DESCENT',256,74)
})
obj(new T.PlaneGeometry(1.26,.276),new T.MeshBasicMaterial({map:descentSign}),-4.4,1.68,-7.62)
lamp(-4.4,.22,-7.4,0xbbeeff,1.8,2.5)
const mallSign=texture(512,112,c=>{
 c.fillStyle='#152634';c.fillRect(0,0,512,112);c.strokeStyle='#d9b97b';c.lineWidth=5;c.strokeRect(6,6,500,100)
 c.fillStyle='#cdfaff';c.textAlign='center';c.font='bold 51px Georgia';c.fillText('CRYSTAL MALL',256,74,470)
})
obj(new T.PlaneGeometry(1.26,.276),new T.MeshBasicMaterial({map:mallSign}),-1.65,1.68,-7.62)
lamp(-1.65,.22,-7.4,0x78ddff,1.5,2.5)
const port=new V(.05,.56,-7.08)
disc(port.x,port.y,port.z,.29,amber)
obj(new T.TorusGeometry(.31,.047,8,40),gold,port.x,port.y,port.z)
box(port.x,port.y,-7.06,.025,.58,.027);box(port.x,port.y,-7.06,.58,.025,.027)
lamp(.05,.6,-6.78,0xffad44,1.15,2.6);aura(.05,.56,-6.96,1.6,0xffbd51,.5)
function desk(){
 box(3.28,1.18,.83,4.1,.16,1.86,oak);box(3.28,1.095,.83,4.14,.045,1.9,walnut)
 box(3.28,1.061,.83,4.09,.023,1.87,gold)
 box(3.28,1.06,.83,4,.13,1.76,dark)
 for(let x of [1.85,4.71]){
 box(x,.52,.83,.95,1.04,1.62)
 for(let y of [.21,.53,.85]){box(x,y,1.66,.84,.27,.07,oak);box(x,y,1.706,.75,.20,.035,walnut)
 for(let side of [-1,1])rod([x+side*.114,y+.04,1.715],[x+side*.114,y+.04,1.78],.025,gold)
 for(let k=0;k<8;k++){
 const handle=i=>[x+.114*cos(i*PI/8),y+.04-.09*sin(i*PI/8),1.781]
 rod(handle(k),handle(k+1),.012,gold)
 }}
 }
 block(3.28,.83,4.1,1.86,1.28);shade(3.28,.028,.83,6,3)
 block(3.16,2.43,1.23,.95,1.31)
 shade(3.16,.016,2.43,1.94,1.47)
 shade(4.93,1.268,1.41,.55,.48)
 let x=2.43,z=.42

 lamp(x,2.01,z,0xffad56,5.2,4.6);aura(x,2.17,z+.2,1.5,0xffb53c,.26)
 const page=texture(512,320,(c,w,h)=>{
 c.fillStyle='#D3B880';c.fillRect(0,0,w,h);grit(c,w,h,9000)
 for(let x of [30,284])for(let j=0;j<14;j++){
 let y=30+j*20;if(x>50&&j<10)continue
 c.strokeStyle='#553423';c.lineWidth=1.6;c.beginPath()
 for(let i=0;i<175;i+=2)c.lineTo(x+i,y+4*sin(i*.83)+rand()*4-4)
 c.stroke()}
 for(let j=0;j<8;j++){c.beginPath();c.ellipse(373,107,79,32,j*PI/8,0,tau);c.stroke()}
 c.fillStyle='#46261b40';c.fillRect(252,0,8,h)
 })
 box(2.7,1.285,1.22,1.02,.045,.72,dark)
 box(2.7,1.331,1.22,.98,.054,.68,linen)
 const sheets=new T.PlaneGeometry(.99,.684,44,10),pv=sheets.attributes.position
 for(let i=0;i<pv.count;i++){
  const x=pv.getX(i),v=pv.getY(i),u=abs(x)*2
  pv.setZ(i,.052*sin(PI*u)**.63+.011*u+.01*v*sin(11*x))
 }
 sheets.computeVertexNormals()
 obj(sheets,mat(0xffedcf,page),2.7,1.361,1.22,-PI/2)
 for(let i=0;i<6;i++)box(2.7,1.309+i*.009,1.56,.975,.002,.003,oak)
 rod([2.24,1.434,1.44],[2.65,1.434,1.28],.019,ink)
 rod([2.63,1.434,1.29],[2.72,1.434,1.25],.014,gold)
 for(let [a,b,w,h] of [[1.7,.87,.9,.74],[2.43,.42,1.26,1.15],[4,.62,2.65,1.62],[2.68,1.22,1.72,1.13]])shade(a,1.269,b,w,h)

}
desk()
const env=texture(512,256,(c,w,h)=>{
 let g=c.createLinearGradient(0,0,0,h);['#372419','#89704a','#221b14','#734321','#231714'].forEach((col,i)=>g.addColorStop(i/4,col))
 c.fillStyle=g;c.fillRect(0,0,w,h)
 for(let x of [15,241,412])for(let i=0;i<4;i++)for(let j=0;j<5;j++){c.fillStyle=x===241?'#ffdf99':'#fffbec';c.fillRect(x+i*13,44+j*19,11,17)}
},1,1)
env.mapping=T.EquirectangularReflectionMapping
const bulb=new T.MeshPhongMaterial({color:0x979082,envMap:env,combine:T.AddOperation,reflectivity:.94,transparent:true,opacity:.31,depthWrite:false})
const unit=mat(0x29211b,null,24)
box(4.03,1.69,.59,1.83,.84,.92,unit)
for(let x of [3.32,3.64,3.96]){
 const glassShell=new T.Mesh(new T.CapsuleGeometry(.082,.26,5,16),bulb)
 glassShell.position.set(x,2.396,.54);scene.add(glassShell)
 cyl(x,2.345,.54,.049,.155,metal)
 for(let side of [-1,1]){
 rod([x+side*.029,2.22,.56],[x+side*.029,2.51,.56],.005,gold)
 rod([x+side*.029,2.51,.56],[x,2.36,.599],.006,amber)}
 aura(x,2.43,.59,.58,0xff8324,.45)

}
let meter=texture(256,128,c=>{c.fillStyle='#f7d497';c.fillRect(0,0,256,128);c.translate(128,120);c.strokeStyle='#423120';for(let i=-10;i<=10;i++){c.save();c.rotate(i*.11);if(i%5===0){c.fillStyle='#423120';c.font='bold 14px Georgia';c.textAlign='center';c.fillText(String((i+10)*5),0,-61)}c.lineWidth=i%5?2:5;c.beginPath();c.moveTo(0,-95);c.lineTo(0,-83);c.stroke();c.restore()}})
let mm=glow(0xe4ca9e);mm.map=meter
obj(new T.PlaneGeometry(.76,.36),mm,3.63,1.84,1.061)
const needle=new T.Mesh(new T.BoxGeometry(.012,.266,.012).translate(0,.133,0),ink);scene.add(needle);needle.position.set(3.63,1.68,1.072)
disc(4.45,1.72,1.06,.36,metal)
let screen=texture(256,256,()=>{}),crt=glow(0xffffff);crt.map=screen;disc(4.45,1.72,1.071,.307,crt)
lamp(4.45,1.73,1.27,0x72ff65,.4,1.5)
function trace(t,k){
 const c=screen.image.getContext('2d');c.fillStyle='#10341f';c.fillRect(0,0,256,256);c.fillStyle='#255334'
 for(let i=0;i<256;i+=24){c.fillRect(0,i,256,1);c.fillRect(i,0,1,256)}
 c.strokeStyle='#a2ff80';c.lineWidth=4;c.shadowColor='#83ff48';c.shadowBlur=8;c.beginPath()
 for(let i=0;i<256;i++)c.lineTo(i,128+sin(i*.11+t*4)*(12+k*76))
 c.stroke();screen.needsUpdate=true
}

// Reading corner
const leather=texture(256,256,(c,w,h)=>{
 c.fillStyle='#bd9270';c.fillRect(0,0,w,h);grit(c,w,h,46000)
 for(let j=0;j<450;j++){let x=rand()*w,y=rand()*h;c.strokeStyle='#ffe3bf40';c.beginPath();c.moveTo(x,y);c.lineTo(x+rand()*10,y+rand()*3);c.stroke()}
},3,3)
const finish={
 Hide:mat(0x9b5737,leather,24),Oxblood:mat(0x73371f,leather,20),Welt:mat(0x522317),Rosewood:dark,
 Brass:mat(0xbf8339,null,47),Black:mat(0x201d17,null,28),Jade:mat(0x104519,null,58),Opal:amber
}
for(let [name,refl] of Object.entries({Hide:.013,Oxblood:.009,Brass:.39,Jade:.24,Black:.09})){
 Object.assign(finish[name],{envMap:env,combine:T.AddOperation,reflectivity:refl})
}
finish.Hide.specular.setHex(0x211208)
new GLTFLoader().loadAsync('./writing-desk.glb?v=63').then(({scene:group})=>{
 placeDesk(group,env)
 scene.add(group)
 renderer.shadowMap.needsUpdate=true
}).catch(error=>console.warn('Desk furnishings unavailable',error))
const fittings=new GLTFLoader().loadAsync('./fittings.glb').then(({scene:pieces})=>{
 pieces.traverse(o=>{
 if(!o.isMesh)return
 o.material=finish[o.name]
 if(!o.material)throw Error(o.name)
 if(o.material.map){
 const g=o.geometry,v=g.attributes.position,uv=[]
 for(let i=0;i<v.count;i++)uv.push(v.getX(i)*.74+v.getZ(i),v.getY(i)+.51*v.getX(i))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 }
 physicalFinish(o);o.receiveShadow=true;o.castShadow=o.name!=='Opal'
 })
 scene.add(pieces);renderer.shadowMap.needsUpdate=true
})

for(let x of [-6.22,-5.06])for(let z of [3.05,4.55])shade(x,.009,z,.66,.58)
shade(-5.77,.011,1.55,1.97,1.89)
shade(-5.77,1.176,1.55,.94,.93)
block(-5.7,3.8,1.9,2,2);shade(-5.6,.032,3.8,4,3.6)
cyl(-5.77,1.12,1.55,.74,.1,oak);cyl(-5.77,.54,1.55,.1,1.1,walnut);cyl(-5.77,.08,1.55,.51,.15,walnut)
block(-5.77,1.55,1.4,1.4,1.75)
new GLTFLoader().loadAsync('./study-lights.glb?v=64').then(({scene:lights})=>{
 const readingLamp=lights.getObjectByName('Lamp')
 readingLamp.position.set(-5.77,1.171,1.55)
 readingLamp.scale.setScalar(2.1)
 readingLamp.rotation.y=.65
 const candle=lights.getObjectByName('Candle')
 candle.position.set(1.58,1.262,1.44)
 candle.scale.setScalar(1.95)
 lights.traverse(o=>{
  if(!o.isMesh)return
  o.receiveShadow=true
  o.castShadow=!o.material.transparent
  if(o.material.transparent)o.material.depthWrite=false
 })
 scene.add(lights)
 lamp(-5.77,2.13,1.56,0xffb573,6,4.4)
 aura(-5.77,2.04,1.55,1.4,0xffae58,.18)
 renderer.shadowMap.needsUpdate=true
}).catch(error=>console.warn('Study lamps unavailable',error))
const studyLight=atelier({T,scene,renderer,texture,grain,paper,carpet,floorTex,env,mat,box,rod,obj,cyl,ball,shade,walnut,oak,dark,gold,metal,green,wall,ink,linen,finish,unit,glass,soft,tier})
const house=mansion({T,box,ball,rod,cyl,obj,mat,texture,grit,block,shade,lamp,glow,aura,oak,walnut,dark,gold,metal,amber,linen,grain,floorTex,carpet,paper,soft,scene})
const lower=pumps({T,GLTFLoader,scene,box,rod,cyl,obj,mat,glow,grain,floorTex,oak,walnut,dark,gold,metal,amber,soft})
const tuning=lower.state
const lensLayer=document.createElement('canvas')
lensLayer.style.pointerEvents='none'
lensLayer.hidden=true
document.body.append(lensLayer)
const fronts=Array.from({length:3},()=>new T.Vector4(0,0,0,-99))
let lens,scanning=false,blend=0,mode='',fieldTone=signal(),lastBeat=-5,locked=false
function toggleView(){
 if(tuning.observing||(!scanning&&lower.action(p)==='Observe')){scanning=false;action();return}
 scanning=!scanning
}
$('observe').onclick=toggleView
function drawField(dt){
 const flux=houseState(renderer,p,dt,t,yaw,scanning,inWing(p),tier,t-beat,maze.active)
 if(!inWing(p))amber.color.g+=.067*flux.drift*sin(flux.time*.78)
 const next=tuning.observing?'pump':scanning?'house':''
 if(next!==mode){
  mode=next;fieldTone=signal();locked=tuning.stable
  if(mode)fieldTone.age=.35
 }
 blend=T.MathUtils.damp(blend,mode?1:0,10,dt)
 lensLayer.hidden=blend<.01
 if(beat!==lastBeat){
  lastBeat=beat
  if(beat>=0&&mode)fronts.unshift(fronts.pop().set(p.x,p.y+.8,p.z,t))
 }
 if(lensLayer.hidden&&(inWing(p)||still||tier===0))return false
 if(lensLayer.width!==innerWidth||lensLayer.height!==innerHeight){
  lensLayer.width=innerWidth;lensLayer.height=innerHeight
 }
 lens??=vision(renderer,scene,cam,lensLayer)
 if(mode==='pump'){
  pumpSignal(fieldTone,p,X,tuning,dt)
  if(!locked&&tuning.stable){locked=true;fieldTone.releaseAge=0}
 }else {advance(fieldTone,dt,yaw,flux.hz);fieldTone.calm=flux.lock}
 lens(p,t,fieldTone,blend,fronts,t,flux)
 return true
}
const title=document.querySelector('h1')
panels.flush()
for(let [m,gs] of batches){let o=new T.Mesh(mergeGeometries(gs),m);physicalFinish(o);o.receiveShadow=true;o.castShadow=!m.isMeshBasicMaterial;scene.add(o)}
batches.clear()
const wing=new T.Group();scene.add(wing)
const dream=reverie({sun,T,box,ball,rod,cyl,obj,mat,texture,grit,block,shade,glow,aura,oak,walnut,dark,gold,metal,amber,linen,grain,floorTex,carpet,paper,soft,scene,renderer})
panels.flush()
for(let [m,gs] of batches)wing.add(new T.Mesh(mergeGeometries(gs),m))
batches.clear()
const dustG=new T.BufferGeometry(),arr=[]
for(let i=0;i<1350;i++)arr.push(rand()*13-6.5,rand()*7.1,rand()*14-7)
dustG.setAttribute('position',new T.Float32BufferAttribute(arr,3))
const dust=new T.Points(dustG,new T.PointsMaterial({size:.033,color:0xffeac3,map:soft,transparent:true,opacity:.63,depthWrite:false}));scene.add(dust)
const stir=new Float32Array(arr.length),dustPositions=dustG.attributes.position
function stirDust(dt){
 if(still||!tier||p.z>10||p.x< -9)return
 for(let j=0;j<arr.length;j+=3){
  const dx=arr[j]-p.x,dz=arr[j+2]-p.z,dy=arr[j+1]-p.y-1
  const strength=max(0,1-(dx*dx+dz*dz+dy*dy)*.47)*gait
  const decay=exp(-1.32*dt)
  stir[j]=(stir[j]+dt*dx*strength)*decay
  stir[j+1]=(stir[j+1]+dt*strength*.52)*decay
  stir[j+2]=(stir[j+2]+dt*dz*strength)*decay
  dustPositions.setXYZ(j/3,arr[j]+stir[j],arr[j+1]+stir[j+1],arr[j+2]+stir[j+2])
 }
 dustPositions.needsUpdate=true
}
const blue=new T.Group(),p=blue.position,shadow=shade(0,.036,0,1.42,.86)
scene.add(blue)
const poolLight=shade(-3.6,.037,1,9,10);poolLight.material.color.setHex(0xa7d9ff);poolLight.material.blending=T.AdditiveBlending;poolLight.material.opacity=.14
const ring=new T.Mesh(new T.RingGeometry(.97,1,96),new T.MeshBasicMaterial({transparent:true,color:0xffec98,side:T.DoubleSide,depthWrite:false}));ring.rotation.x=-PI/2;scene.add(ring)
// Rain runs on the far side of the mullions, never in front of Blue.
const rainMap=texture(512,512,(c,w,h)=>{
 for(let j=0;j<480;j++){
  const x=rand()*w,y=rand()*h,len=4+rand()**3*52
  const g=c.createLinearGradient(x,y,x,y+len)
  g.addColorStop(0,'#e2faff00');g.addColorStop(1,'#e2faffb0')
  c.fillStyle=g;c.fillRect(x,y,.4+rand()*1.15,len)
 }
})
const rain=new T.MeshBasicMaterial({map:rainMap,transparent:true,opacity:.65,depthWrite:false})
const pane=new T.Mesh(new T.PlaneGeometry(5.96,5.6),rain)
pane.position.set(-7.115,4.33,.2);pane.rotation.y=PI/2;scene.add(pane)
const maze=wandering({T,scene,mergeGeometries,mat,paper,grain,floorTex,carpet,oak,walnut,dark,gold,amber,soft,rain,sky})
const shadeMap=texture(256,512,c=>{
 c.filter='blur(9px)';c.fillStyle='#000'
 c.beginPath();c.ellipse(125,100,39,56,0,0,tau);c.fill()
 c.beginPath();c.ellipse(129,75,78,10,-.08,0,tau);c.fill()
 c.fillRect(86,28,80,48)
 c.beginPath();c.moveTo(98,136);c.lineTo(48,183);c.lineTo(17,503);c.lineTo(237,503);c.lineTo(202,188);c.lineTo(151,135);c.fill()
})
const stranger=new T.Mesh(new T.PlaneGeometry(1.96,3.85),new T.MeshBasicMaterial({map:shadeMap,transparent:true,depthWrite:false}))
stranger.rotation.y=-PI/2;scene.add(stranger)
const stillRoom=new V(0,0,0)
const still=matchMedia('(prefers-reduced-motion: reduce)').matches
// Let the sconces spill onto the runner without adding six point lights.
const lamplight=new T.Group();scene.add(lamplight)
const amberPools=[],corners=[],cones=[]
for(const side of [-1,1]){
 for(const z of [10,18,24]){
  amberPools.push([side*1.98,.042,z,2.83,3.74,.177])
  cones.push([[side*2.24,2.25,z],[side*1.95,-.15,z],.13,1.13,.081])
 }
 for(const z of [27,31,37,42.8])corners.push([side*6.24,.028,z,2.82,2.22,.36])
}
pools(lamplight,amberPools,0xffab4c,true)
pools(lamplight,corners,0x110d15)
shafts(lamplight,cones,0xffb457)
shafts(lamplight,[[[-8.4,8.2,32.5],[2,-.4,36],1.45,2.52,.072],[[-8.4,8.2,35],[2,-.4,38],.55,1.1,.055]],0xaac2cc)
oak.shininess=21;oak.specular.setHex(0x4a3120)
walnut.shininess=16;walnut.specular.setHex(0x36221a)
gold.shininess=83;gold.specular.setHex(0xffda8c)
const houseState=houseDream(scene,cam,soft,paper,grain,floorTex,still)
let nextBolt=9+Math.random()*9,bolt=-10
function weather(){
 if(t>nextBolt){bolt=t;nextBolt=t+21+Math.random()*31}
 const flash=still?0:exp(-((t-bolt-.7)**2)/.13)*.72
 rainMap.offset.y=t*(still?.035:.48)%1
 glass.color.setRGB(.69+flash,.79+flash,.94+flash)
 sun.intensity+=flash*2.2
 amber.color.setRGB(1,.7+.043*sin(7*t)+.025*sin(16*t),.29+.029*sin(t*11))
 const f=(t+3)%23/7
 stranger.visible=!maze.active&&p.z>7&&p.z<26&&f<1
 stranger.position.set(2.415,2.04,10.5+f*13.1)
 stranger.material.opacity=.54*sin(PI*f)**2
 for(const [cloth,s] of drapes)if(!still)cloth.rotation.z=.005*sin(t*.79+s)*(.5+.5*cos(t*.39))
 studyLight(p,t,tier);maze.tick(t,p,flash)
}
function threshold(){
 if(!maze.active)return
 const dest=maze.exit(p)
 if(dest){maze.stop();crossDoor(dest)}
}
function crossDoor(dest){
 const [x,y,z,a]=dest
 clear();viewing=false;up=false;climb=null;speed=0;beat=-6
 p.set(x,y,z);yaw=a;pitch=.11;blue.rotation.y=PI-a;boom=1.65
 cv.animate([{opacity:.05},{opacity:1}],{duration:480})
}

const messenger=sightings(scene,shade)
let balconyPreview=new URLSearchParams(location.search).has('balcony')
if(balconyPreview)cv.addEventListener('pointerdown',()=>{balconyPreview=false},{once:true})
let calledAt=-10
let viewing=false,returnLook
let yaw=0,pitch=.14,t=0,beat=-5,up=false,climb=null,drag=null,stick=null,anim,manual=0,speed=0
const keys=new Set(),move=new T.Vector2(),joy=$('joy')
const touch=navigator.maxTouchPoints>0,help=touch?'Left thumb to walk / Drag to look / Tap Pulse':'WASD to walk / Drag to look / Space to pulse'
const heading=new T.Vector2()
let pace=0,turnLean=0,gait=0
function reset(){
 transition=null;stairView=0;boom=3.55;nearFade=1;gait=0
 scanning=false;maze.stop();messenger.reset();tuning.observe(false)
 viewing=false;up=false;climb=null;p.set(.76,0,3.86);yaw=-.187;pitch=.095;blue.rotation.y=PI-yaw;manual=0;beat=-6;clear()
 if(new URLSearchParams(location.search).has('cat')){p.set(-.91,0,20.05);yaw=PI-.08;pitch=.235;blue.rotation.y=0}
}
function clear(){pace=0;turnLean=0;keys.clear();move.set(0,0);drag=stick=null;$('nub').style.transform=''}
function inNook(){return !up&&p.y>3.95&&p.x< -9&&p.x> -13.65&&p.z>27&&p.z<37}
function doorway(){
 clear();viewing=false;p.set(-12.36,level,27);yaw=0;pitch=.16;blue.rotation.y=PI;boom=2.3
}
function nearby(){
 const pick=lower.action(p)
 if(pick)return pick
 if(inWing(p))return 'Pulse'
 if(maze.active)return 'Pulse'
 if(!up&&p.x<-.55&&p.x> -2.5&&p.z>18.96&&p.z<23.87)return 'Open'
 if(viewing)return 'Back'
 if(p.z>76.12&&abs(p.x)<2.6)return 'Through'
 if(climb)return 'Turn back'
 if(p.x< -10&&p.x> -12.7&&abs(p.z-34)<1.65)return 'Look'
 if(!up&&p.x< -3.12&&hypot(p.x+4.4,p.z+6.68)<1.46)return 'Below'
 if(!up&&p.x<-.82&&hypot(p.x+1.65,p.z+6.68)<1.65)return 'Mall'
 if(!up&&hypot(p.x-port.x,p.z+6.68)<1.62)return 'Enter'
 if(abs(p.x-entryX)<1.04&&(up?p.z< -5.85&&p.z> -7.25:p.z>sz&&p.z<sz+1.95))return up?'Descend':'Climb'
 return 'Pulse'
}
function startStairs(auto,v=new T.Vector2(0,-1)){
 pace=0
 const offset=p.clone().sub(route(up?length:0));offset.y=0
 climb={offset,dir:up?-1:1,s:up?length:0,auto,axis:v.clone().normalize()}
 manual=0
}
function action(){
 const a=nearby()
 if(a==='Below'){location.href='./descent.html?v=81&seed='+encodeURIComponent(new URLSearchParams(location.search).get('seed')||'221332');return}
 if(a==='Mall'){location.href='./?world=mall&from=study&v=77&seed='+encodeURIComponent(new URLSearchParams(location.search).get('seed')||'221332');return}
 if(a==='Call'){
  clear();speed=0
  calledAt=t;lower.call(t);beat=t;ring.position.copy(p);ring.position.y+=.06
  yaw=-PI/2;pitch=.14;return
 }
 if(a==='Hatch'){crossDoor([X,0,10.4,PI]);return}
 if(a==='Climb out'){crossDoor([-15.7,0,14,PI/2]);return}
 if(a==='Observe'){scanning=false;clear();speed=0;tuning.observe(true);return}
 if(a==='Back'&&tuning.observing){clear();tuning.observe(false);return}
 if(a==='Baths'&&tuning.enter()){
  const seed=new URLSearchParams(location.search).get('seed')||'221332'
  location.href='./?world=baths&seed='+encodeURIComponent(seed)+'&v=62'
  return
 }
 if(a==='Open'){
  maze.build(p.z<21.4?20:22.8);crossDoor([111.25,0,14,PI/2]);return
 }
 if(a==='Through'){
  p.set(-11.7,level,34);yaw=PI/2;pitch=.05;blue.rotation.y=PI/2;clear();beat=-6
  cv.animate([{opacity:.04},{opacity:1}],{duration:620});return
 }
 if(a==='Back'){viewing=false;[yaw,pitch]=returnLook;clear();return}
 if(a==='Look'){returnLook=[yaw,pitch];viewing=true;yaw=PI/2;pitch=.06;clear();return}
 if(a==='Enter'){location.href='./nook.html?from=study&v=41';return}
 if(climb){climb.dir*=-1;climb.auto=true;climb.axis.set(0,-1);return}
 if(a!=='Pulse'){clear();startStairs(true);return}
 beat=t;ring.position.copy(p);ring.position.y+=.05
}
$('action').onclick=action;$('home').onclick=()=>inNook()?doorway():reset()
$('look').onclick=()=>{yaw=PI-blue.rotation.y;pitch=.19}
window.onkeydown=e=>{
 if(scanning&&e.code==='Escape'){scanning=false;return}
 if(scanning&&['ArrowLeft','ArrowRight'].includes(e.code)){
  e.preventDefault();const d=$('houseHz');d.value=+d.value+(e.code==='ArrowLeft'?-.1:.1);return
 }
 if(e.code==='KeyO'){if(!e.repeat)toggleView();return}
 if(tuning.observing){
  e.preventDefault()
  if(['ArrowLeft','ArrowDown','KeyA','KeyS'].includes(e.code))tuning.tune(tuning.hz-.1)
  if(['ArrowRight','ArrowUp','KeyD','KeyW'].includes(e.code))tuning.tune(tuning.hz+.1)
  if(!e.repeat&&['Escape','Space','KeyE','KeyF'].includes(e.code))action()
  return
 }
 keys.add(e.code);if(['KeyE','Space','KeyF'].includes(e.code)){e.preventDefault();if(!e.repeat)action()}if(e.code==='KeyC')$('look').click()}
window.onkeyup=e=>keys.delete(e.code);window.onblur=clear
document.onvisibilitychange=clear
function steer(e){let b=joy.getBoundingClientRect();move.set(e.clientX-b.left-b.width/2,e.clientY-b.top-b.height/2);move.setLength(clamp((move.length()-5)/29,0,1));$('nub').style.transform='translate('+move.x*27+'px,'+move.y*27+'px)'}
// Each control has one owner. A fresh press can reclaim it if the
// browser or an overlay swallowed an earlier release.
function release(id){
 if(drag?.id===id)drag=null
 if(stick===id){
  stick=null;move.set(0,0);$('nub').style.transform=''
 }
}
function begin(e){
 if(tuning.observing)return
 if(e.pointerType==='mouse'&&e.button!==0)return
 const el=e.currentTarget,id=e.pointerId
 e.preventDefault()
 release(id)
 if(el===joy){
  if(stick!==null)release(stick)
  stick=id;steer(e)
 }else{
  drag={id,x:e.clientX,y:e.clientY}
 }
 // Window listeners still receive gestures on browsers without capture.
 try{el.setPointerCapture(id)}catch{}
}
for(const el of [cv,joy]){
 el.addEventListener('pointerdown',begin)
 el.addEventListener('contextmenu',e=>e.preventDefault())
 el.addEventListener('lostpointercapture',e=>{
  if(!el.hasPointerCapture(e.pointerId))release(e.pointerId)
 })
}
window.addEventListener('pointermove',e=>{
 if(e.pointerType==='mouse'&&!(e.buttons&1)){release(e.pointerId);return}
 if(stick===e.pointerId)steer(e)
 if(drag?.id!==e.pointerId)return
 yaw+=(e.clientX-drag.x)*.006;pitch=clamp(pitch+(e.clientY-drag.y)*.005,-1.18,1.14);manual=t+2
 drag.x=e.clientX;drag.y=e.clientY
},true)
for(const name of ['pointerup','pointercancel'])window.addEventListener(name,e=>release(e.pointerId),true)
window.addEventListener('pagehide',clear)
window.addEventListener('pageshow',clear)
window.addEventListener('pointerout',e=>{
 if(!e.relatedTarget&&e.pointerType==='mouse'&&!(e.buttons&1))release(e.pointerId)
})
function hits(x,y,z,a){return colliders.some(([l,r,b,f,top,lo])=>x>l-a&&x<r+a&&z>b-a&&z<f+a&&y<top&&y>=lo)}
// Static solids are registered during construction. Include the player radius at cell edges.
const cells=new Map()
for(const solid of colliders){
 const [l,r,b,f]=solid
 for(let i=Math.floor((l-.34)/3);i<=Math.floor((r+.34)/3);i++)
 for(let j=Math.floor((b-.34)/3);j<=Math.floor((f+.34)/3);j++){
  const key=i*1024+j
  if(!cells.has(key))cells.set(key,[])
  cells.get(key).push(solid)
 }
}
function bodyHits(x,y,z){
 const local=cells.get(Math.floor(x/3)*1024+Math.floor(z/3))
 if(!local)return false
 // Circle against the closest point on each solid. Keep the camera's wider box test.
 const r=.32
 for(const [l,right,b,f,top,lo] of local){
  if(y<lo||y>=top||x<=l-r||x>=right+r||z<=b-r||z>=f+r)continue
  const dx=x-clamp(x,l,right),dz=z-clamp(z,b,f)
  if(dx*dx+dz*dz<r*r)return true
 }
 return false
}
function can(x,z){
 if(inWing(p))return serviceCan(x,z,tuning.open)
 if(maze.active)return maze.can(x,z)
 if(!up&&z>7.4){
  if(z>43.42)return p.y>4&&dream.can(x,z)&&!bodyHits(x,p.y+.15,z)
  if(z<7.5)return abs(x)<.96
  return house.can(x,z,p.y)&&!bodyHits(x,p.y+.15,z)
 }
 if(x>5.59&&abs(z)<7.3||z< -6.62&&x> -3.4||abs(x)>6.46||abs(z)>7.44||bodyHits(x,p.y+.1,z))return false
 if(!up&&hypot(x-sx,z-sz)<radius+.27&&!(abs(x-entryX)<.66&&z>=sz+.49))return false
 if(up)return (z< -5.91&&x> -5.46)||x>4.89
 return true
}
function delta(x){return Math.atan2(sin(x),cos(x))}
function walk(dt){
 if(tuning.observing){speed=0;return}
 const key=k=>+keys.has(k)
 let v=new T.Vector2(key('KeyD')-key('KeyA')+key('ArrowRight')-key('ArrowLeft'),key('KeyS')-key('KeyW')+key('ArrowDown')-key('ArrowUp'))
 const usingStick=!v.lengthSq()
 if(usingStick)v.copy(move)
 turnLean=0
 v.clampLength(0,1)
 if(viewing&&v.lengthSq()>.025){viewing=false;[yaw,pitch]=returnLook}
 // Walk into either mouth. Keep the entry direction as the forward input
 // so holding a diagonal or a thumbstick doesn't reverse at the first bend.
 const world=v.clone().rotateAround(new T.Vector2(),yaw)
 if(!climb&&abs(p.x-entryX)<.66&&
    (up?p.z>=-6.23&&world.y>.15:p.z<=sz+lead+.14&&p.z>sz&&world.y<-.15)){
   startStairs(false,v)
 }
 if(climb){
 const a=climb
 if(v.lengthSq()>.015)a.auto=false
 let intent=a.auto?1:v.dot(a.axis)
 if(abs(intent)<.08)intent=0
 const vel=intent*a.dir*(key('ShiftLeft')?3.05:2.1)
 a.s=clamp(a.s+dt*vel,0,length)
 let u=clamp((a.s-lead)/arc,0,1)
 let step=clamp(u*turns+max(0,a.s-lead-arc)*(count-turns)/1.48,0,count)
 let frac=step%1
 const progress=up?length-a.s:a.s
 p.copy(route(a.s)).addScaledVector(a.offset,1-T.MathUtils.smoothstep(progress,0,1.12));p.y=rise*(Math.floor(step)+T.MathUtils.smoothstep(frac,0,.65))
 const facing=-span*u+(a.dir<0?PI:0)
 if(vel)blue.rotation.y+=delta(PI-facing+(intent<0?PI:0)-blue.rotation.y)*min(1,dt*15)
 speed=abs(vel)
 if(!drag&&manual<=t){yaw+=delta(facing-yaw)*min(1,dt*10);pitch+=(.23-pitch)*min(1,dt*5)}
 if((a.s===0&&vel<0)||(a.s===length&&vel>0)){
 up=a.s===length;climb=null;pitch=.14
 // Leave facing out of the staircase, preserving held forward/backward motion.
 yaw=(up?0:PI)+(intent<0?PI:0)-Math.atan2(a.axis.x,-a.axis.y)
 }
 return
 }


 const input=v.length()
 const sprint=stick!==null&&usingStick?T.MathUtils.smoothstep(input,.68,1):+key('ShiftLeft')
 const target=input*(2.52+1.88*sprint)
 // Integrate speed in seconds. Releasing the stick brakes along the last heading.
 if(input>.001)heading.copy(world).normalize()
 const previous=pace,rate=target>pace?19:32
 pace=target+(pace-target)*exp(-rate*dt)
 if(pace<.012&&!target)pace=0
 v.copy(heading).multiplyScalar(target*dt+(previous-pace)/rate)
 const start=p.clone()
 const steps=Math.ceil(v.length()/.055)
 for(let i=0;i<steps;i++){
  const dx=v.x/steps,dz=v.y/steps
  if(can(p.x+dx,p.z+dz)){p.x+=dx;p.z+=dz}
  else slide(dx,dz)
  if(maze.active)p.y=maze.height(p.x)
  else if(inWing(p))p.y=serviceFloor(p.z)
  else if(!maze.active&&!up&&p.z>=7.4)p.y=house.height(p.x,p.z,p.y)
 }
 function slide(dx,dz){
  const major=abs(dx)>abs(dz)
  const axis=major?'x':'z',side=major?'z':'x'
  const a=major?dx:dz,b=major?dz:dx
  const open=(u,w)=>major?can(p.x+u,p.z+w):can(p.x+w,p.z+u)
  // Project onto the free axis. A doorway cue may never oppose the stick.
  if(open(a,0)){p[axis]+=a;return}
  if(abs(b)>.16*abs(a)&&open(0,b)){p[side]+=b;return}
  if(!up&&!maze.active&&!inWing(p)&&target){
   const center=house.jamb(p,axis,a)
   if(center!==null){
    const step=clamp(center-p[side],-abs(a)*.96,abs(a)*.96)
    if(step*b>=-1e-10&&step&&open(0,step)){p[side]+=step;return}
   }
  }
  if(b&&open(0,b))p[side]+=b
 }
 const mx=p.x-start.x,mz=p.z-start.z
 speed=hypot(mx,mz)/max(.0001,dt)
 if(speed>.05){
  const angle=delta(Math.atan2(mx,mz)-blue.rotation.y)
  blue.rotation.y+=angle*(1-exp(-16*dt))
  turnLean=clamp(angle,-1,1)*min(1,speed/2)
 }

}
let boom=3.55,passage=0
let stairView=0,transition=null,nearFade=1
const blueMaterials=new Set()
let details
function camera(dt=.016){
 const follow=climb?(!drag&&manual<=t?1:2):0
 if(follow!==stairView){
  stairView=follow
  transition={from:cam.position.clone(),rot:cam.quaternion.clone(),elapsed:0}
 }
 aimCamera(dt)
 if(transition){
  const a=transition
  a.elapsed+=dt
  const w=1-T.MathUtils.smoothstep(a.elapsed,0,.34)
  cam.position.lerp(a.from,w);cam.quaternion.slerp(a.rot,w)
  if(!w)transition=null
 }
 const separation=hypot(cam.position.x-p.x,cam.position.z-p.z,cam.position.y-p.y-1.1)
 // See the courier through Blue while looking down the narrow passage.
 const u=t-calledAt
 const followInk=!inWing(p)&&abs(yaw+PI/2)<.23&&abs(p.z-14)<1.3&&p.x>-5
  ?T.MathUtils.smoothstep(u,0,.14)*(1-T.MathUtils.smoothstep(u,.78,1.04)):0
 const opacity=viewing?0:T.MathUtils.smoothstep(separation,.68,1.66)*(1-followInk)
 nearFade=opacity<nearFade?opacity:nearFade+(opacity-nearFade)*(1-exp(-15*dt))
 if(nearFade>.997)nearFade=1
 blue.visible=nearFade>.01
 for(const m of blueMaterials){m.opacity=nearFade;m.depthWrite=nearFade>.9}
}
function aimCamera(dt=.016){
 if(tuning.observing){
  if(cam.fov!==73){cam.fov=73;cam.updateProjectionMatrix()}
  cam.position.set(X,3.83,26.65);cam.lookAt(X,-3.68,33.3);blue.visible=true;return
 }
 if(viewing){
  yaw=clamp(yaw,.63,2.51);pitch=clamp(pitch,-.78,.91)
  cam.position.set(-10.5,6.18,33.76);cam.lookAt(-10.5+sin(yaw)*cos(pitch),6.18-sin(pitch),33.76-cos(yaw)*cos(pitch))
  blue.visible=false;return
 }
 passage+=((!up&&p.z<30&&p.z>11?T.MathUtils.smoothstep(-p.x,6,11):0)-passage)*(1-exp(-7*dt))
 const targetFov=(cam.aspect<.85?74:60)+(maze.active?9:climb?20:p.z>40?10:17*passage)
 if(abs(cam.fov-targetFov)>.01){cam.fov+=(targetFov-cam.fov)*(1-exp(-10*dt));cam.updateProjectionMatrix()}
 let eye=p.clone();eye.y+=1.11+.35*passage+(maze.active?.24:T.MathUtils.smoothstep(p.z,39,44))*(.24+max(0,-pitch)*1.4)
 let dir=new V(-sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch))
 if(climb&&!drag&&manual<=t){
 // Follow the bend rather than putting the camera outside the railing.
 const a=climb,behind=route(a.s-a.dir*1.43,1.19)
 behind.y=p.y+1.98
 cam.position.copy(behind);cam.lookAt(p.x,p.y+.9,p.z);blue.visible=true;return
 }
 const peek=inWing(p)?0:T.MathUtils.smoothstep(-p.x,20.68,21.28)*T.MathUtils.smoothstep(dir.x,.5,.78)*(1-T.MathUtils.smoothstep(min(abs(p.z-18.14),abs(p.z-24.43)),.94,1.62))
 let d=climb?1.58:3.55-3.47*peek
 // Anticipate the central post and gallery lip while freely orbiting the staircase.
 if(climb){
  const radial=hypot(p.x-sx,p.z-sz)
  const inward=-((p.x-sx)*dir.x+(p.z-sz)*dir.z)/max(.01,radial)
  d=min(d,1.58+(max(.35,radial-.34)-1.58)*T.MathUtils.smoothstep(inward,.38,.89))
  if(dir.z<0)d=min(d,(eye.z+7.48)/-dir.z)
 }
 for(let a=.14;a<=d;a+=.065){
 let q=eye.clone().addScaledVector(dir,a)
 if(inWing(p)){
  if(lower.clips(q.x,q.y,q.z)){d=max(.06,a-.09);break}
  continue
 }
 if(maze.active){
  if(!maze.can(q.x,q.z,.39)||q.y<maze.height(q.x)+.18||q.y>4.08+maze.height(q.x)){d=max(.06,a-.1);break}
  continue
 }
 if(!up&&q.z>7.52){
   if(q.z>8.4&&q.z<25.95&&q.x>2.23&&p.x<2.48){d=max(.06,a-.12);break}
   if((q.z>43.52?(p.y<4||dream.clips(q.x,q.y,q.z)):house.clips(q.x,q.y,q.z))||hits(q.x,q.y,q.z,.19)){d=max(.06,a-.09);break}
   continue
  }
  if(!climb&&hypot(q.x-sx,q.z-sz)<1.56&&q.y<level||abs(q.x)>6.57||q.x>5.88&&abs(q.z)<7.14||q.z< -6.88&&q.x> -3.18||abs(q.z)>7.56||q.y<.21||q.y>7.86||(!climb&&hits(q.x,q.y,q.z,.16))||(q.z< -5.39||q.x>4.37)&&q.y>3.68&&q.y<4.24||climb&&hypot(q.x-sx,q.z-sz)<.22){d=max(.06,a-.09);break}
 }
 // Retract before contact, ease back out as the doorframe clears.
 if(!climb){
  boom=min(d,boom+(d-boom)*(1-exp(-11*dt)))
  d=boom
 }
 if(up&&!climb){const close=1-T.MathUtils.smoothstep(d,.55,1.65);eye.y+=.54*close;d+=(.065-d)*close}
 cam.position.copy(eye).addScaledVector(dir,d);cam.lookAt(eye.x-dir.x,eye.y-dir.y-.075+.08*passage,eye.z-dir.z)
}
const perfHUD=document.createElement('output')
perfHUD.style.cssText='position:fixed;left:4%;top:17%;z-index:4;padding:6px;background:#051214cf;color:#fcf4d9;pointer-events:none;font:12px monospace'
perfHUD.hidden=!new URLSearchParams(location.search).has('fps')
document.body.append(perfHUD)
window.addEventListener('keydown',e=>{if(e.code==='KeyP'&&!e.repeat)perfHUD.hidden=!perfHUD.hidden})
let resolutionWindow=0,renderFrames=0,qualityHold=3
function adaptResolution(ms){
 if(!portable||!tier||ms>220||ms<=0||t<qualityHold)return
 resolutionWindow+=ms;renderFrames++
 if(resolutionWindow<2200)return
 const fps=renderFrames*1000/resolutionWindow,ratio=renderer.getPixelRatio()
 const cap=min(tier===2?1.9:1.35,devicePixelRatio)
 const next=clamp(ratio+(fps<29?-.16:fps>52?.08:0),min(.85,cap),cap)
 if(abs(next-ratio)>.01){renderer.setPixelRatio(next);qualityHold=t+2}
 resolutionWindow=renderFrames=0
}
let last=0,sample=0,frameCount=0,slow=0
function frame(now){
 if(last)adaptResolution(now-last)
 if(!perfHUD.hidden&&last){
  const ms=now-last
  sample+=ms;frameCount++;slow=max(slow,ms)
  if(sample>=600){
   perfHUD.textContent=Math.round(frameCount*1000/sample)+' fps | slowest '+Math.round(slow)+' ms | speed '+speed.toFixed(1)
   sample=frameCount=slow=0
  }
 }
 let dt=min(.05,(now-last)*.001);last=now;t+=dt
 walk(dt)
 threshold()
 lower.tick(p,t,dt)
 camera(dt)
 if(maze.active)maze.update(t,dt,p,cam,+$('houseHz').value)
 if(balconyPreview){
  if(speed>.03||drag||scanning||abs(p.z-33)>.1)balconyPreview=false
  else{
   cam.position.set(3.75,3.65,cam.aspect<.85?38.6:36.65)
   cam.lookAt(3.95,3.13,27.65);blue.visible=false
  }
 }
 const label=inNook()?'To doorway':'Reset'
 if($('home').textContent!==label)$('home').textContent=label
 let room=maze.active?'The Wandering Hall':house.zone(p,t)
 if(inWing(p))room=tuning.observing?'Observer':p.z<17?'Between the Floors':p.z<25?'The Service Stair':'The Pump Room'
 const observe=$('observe')
 observe.hidden=lower.action(p)==='Observe'&&!scanning
 if(observe.textContent!==(scanning?'Immerse':'Observe'))observe.textContent=scanning?'Immerse':'Observe'
 if(observe.getAttribute('aria-pressed')!==String(scanning))observe.setAttribute('aria-pressed',String(scanning))
 if(title.textContent!==room)title.textContent=room
 let age=t-beat,k=exp(-age*1.7),a=nearby(),b=climb?'Turn back':a
 if($('action').textContent!==b)$('action').textContent=b
 wing.visible=!inWing(p)&&!maze.active&&p.z>24
 dream.update(t,age,maze.active||inWing(p)?stillRoom:p,ring.position);weather()
 messenger.update(dt,t,p,cam,age,lower.cue(p,t),balconyPreview)
 house.portraits?.(cam,t,still||inWing(p))
 let msg=maze.active?maze.hint(t,p):a==='Open'?'The Wandering Hall / Tap Open or press E':a==='Through'?'Step through to the little round window':p.z>55&&age>5?'Pulse to call the pages':climb?(climb.auto?'Spiral staircase':'Forward to continue / Back to reverse'):viewing?'Drag to look around / Move to return':a==='Look'?'Look through the round window':a==='Enter'?'The Round Window / Enter the scribble lab':a!=='Pulse'?'Walk onto the stairs or tap '+a:t<7?help:p.z<7.4&&!up&&t<16?'The Long Hall is behind the starting spot':age<2&&p.z<8?'The instrument answers':up?'Upper gallery':''
 if(!maze.active)msg=lower.hint(p,a,t)??msg
 if(a==='Below')msg='The Descent / Tap Below or press E'
 if(a==='Mall')msg='Crystal Mall / Tap Mall or press E'
 if(balconyPreview)msg='Tap to leave the preview'
 document.body.classList.toggle('balconyPreview',balconyPreview)
 if($('msg').textContent!==msg)$('msg').textContent=msg
 $('msg').hidden=!msg||scanning
 needle.rotation.z=.34+.07*sin(t*2)-k*1.25;trace(t,k)
 ring.visible=age<1.7;ring.scale.setScalar(.2+age*4);ring.material.opacity=max(0,1-age/1.7)
 dust.position.y=sin(t*.36)*.16;dust.position.x=sin(t*.17)*.37
 gait+=(speed-gait)*(1-exp(-20*dt))
 stirDust(dt)
 details.undo()
 anim(dt,t,gait,0,false,max(0,1-age*2),max(0,1-age*3),0,false,0,0,turnLean,0,0,0)
 details.pose(dt,t,blue,gait,climb,turnLean,still)
 shadow.rotation.y=maze.active&&p.y>0&&p.y<1.32?-Math.atan(.3):0;shadow.rotation.x=-PI/2-(maze.active?0:inWing(p)?(p.z>17&&p.z<25?-Math.atan(.45):0):p.z>15.35&&p.z<27&&(p.x< -20||p.x< -10.7&&p.x> -14&&p.y>.01)?Math.atan2(4.1,11.65):0);shadow.visible=!climb&&blue.visible;shadow.material.opacity=.88*nearFade;shadow.position.set(p.x,p.y+(p.z>71?.055:.035),p.z)
 lamplight.visible=!maze.active&&!inWing(p)&&blend<.08
 if(!drawField(dt))renderer.render(scene,cam)
 requestAnimationFrame(frame)
}
reset()

if(new URLSearchParams(location.search).has('shifting')){
 maze.build(20);crossDoor([111.25,0,14,PI/2])
}
if(balconyPreview){p.set(3.55,0,33);yaw=0;pitch=-.17}
if(new URLSearchParams(location.search).has('lamp')){
 p.set(-3.48,0,2.68);yaw=-1.1;pitch=.09;blue.rotation.y=PI-yaw
}
if(new URLSearchParams(location.search).has('desk')){
 p.set(2.15,0,3.54);yaw=.43;pitch=.11;blue.rotation.y=PI-yaw
}
if(new URLSearchParams(location.search).has('window')){p.set(-11.65,level,34);yaw=0;pitch=.16;blue.rotation.y=PI}
if(new URLSearchParams(location.search).has('walls')){p.set(-11.87,0,14);yaw=-PI/2;pitch=.08;blue.rotation.y=-PI/2}
if(location.search.includes('dream')){p.set(7.3,level,42.56);yaw=PI;pitch=.04;blue.rotation.y=0}
if(location.search.includes('wander')){p.set(-1,0,20);yaw=-PI/2;pitch=.1;blue.rotation.y=-PI/2}
if(location.search.includes('hall')){p.set(0,0,11.75);yaw=PI;blue.rotation.y=0}

if(new URLSearchParams(location.search).has('shadow')){p.set(-.9,0,14);yaw=-PI/2;pitch=.13;blue.rotation.y=PI/2}
if(new URLSearchParams(location.search).has('spiral')){p.set(-4.4,0,-6.34);yaw=0;pitch=.12;blue.rotation.y=PI}
if(new URLSearchParams(location.search).has('mallDoor')){p.set(-1.65,0,-5.67);yaw=0;pitch=.14;blue.rotation.y=PI}
if(location.search.includes('return')){p.set(.05,0,-6.21);yaw=PI;blue.rotation.y=0}
if(new URLSearchParams(location.search).has('observer')){
 if(tuning.called){crossDoor([X,-3.6,27.5,PI]);tuning.observe(true)}
 else scanning=true
}
if(location.search.includes('cistern=1')&&tuning.called)crossDoor([X,-3.6,26.5,PI])
if(location.search.includes('pump=1')&&tuning.crossed)crossDoor([X,-3.6,40,0])
Promise.all([new GLTFLoader().loadAsync('./blue.glb'),fittings]).then(([model])=>{
 model.scene.traverse(o=>{
  if(o.isMesh)for(const m of [].concat(o.material)){m.transparent=true;blueMaterials.add(m)}
 })
 model.scene.scale.setScalar(.49);blue.add(model.scene);anim=rig(model);details=characterDetail(T,model,shade);setQuality(tier);$('load').remove();requestAnimationFrame(frame)
}).catch(e=>{console.error(e);$('load').textContent='Could not load the study. Refresh to try again.'})
