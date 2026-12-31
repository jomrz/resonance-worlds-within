import {messengerRig} from './messenger.js?v=51'
import * as T from 'three'
import {GLTFLoader} from './GLTFLoader.js'
const $=id=>document.getElementById(id),{sin,cos,PI}=Math,clamp=T.MathUtils.clamp
const scene=new T.Scene(),cam=new T.OrthographicCamera(-2,2,2,-2,.01,50)
const renderer=new T.WebGLRenderer({alpha:true,antialias:true}),cv=renderer.domElement
renderer.setPixelRatio(Math.min(devicePixelRatio,2));document.body.prepend(cv)
let aspect=1
function resize(){aspect=innerWidth/innerHeight;renderer.setSize(innerWidth,innerHeight)}
resize();window.onresize=resize
scene.add(new T.HemisphereLight(0xfff6eb,0xcbbbae,1.52))
function key(x,y,z,c,s){let l=new T.DirectionalLight(c,s);l.position.set(x,y,z);scene.add(l)}
key(-4,6,4,0xffecd6,2.05);key(2,3,-3,0xffda9d,4.8);key(4,2,3,0xadc9ff,1.1)
let az=.25,el=.04,zoom=1,playing=false,turn=false,wire=false,bones=false,face=false,phase=0
let cat,helper,perform,demo=null,elapsed=0
const mats=new Set()
const plane=document.createElement('canvas');plane.width=plane.height=128
const pen=plane.getContext('2d'),g=pen.createRadialGradient(64,64,0,64,64,64)
g.addColorStop(0,'#41302080');g.addColorStop(1,'#41302000');pen.fillStyle=g;pen.fillRect(0,0,128,128)
const shadow=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({transparent:true,map:new T.CanvasTexture(plane),depthWrite:false}))
shadow.rotation.x=-PI/2;scene.add(shadow)
function pose(){
 const k=+$('fold').value/100
 const lean=demo==='peek'?(.64-.36*cos(elapsed*2.96)):0
 perform(k,elapsed,lean,demo==='run'?1:0,elapsed*13.67,lean*.42)
 cat.updateMatrixWorld(true)
 const tall=1.79-1.03*k,center=new T.Vector3(0,tall,.38*k)
 if(face==='paws'){cat.getObjectByName('Foot1').getWorldPosition(center);center.x=0;center.z+=.06;center.y+=.065}
 else if(face==='tail')cat.getObjectByName('Tail4').getWorldPosition(center)
 else if(face)cat.getObjectByName('Head').localToWorld(center.set(0,.30,-.05))
 const half=face?(face==='tail'?1.13:face==='paws'?.53:.66)/Math.min(1,aspect)/zoom:Math.max(2.84-1.19*k,(1.27+1.06*k)/aspect)/zoom
 const offset=half*(innerHeight<500?.13:.07)
 cam.top=half-offset;cam.bottom=-half-offset;cam.left=-half*aspect;cam.right=half*aspect;cam.updateProjectionMatrix()
 cam.position.copy(center).add(new T.Vector3(sin(az)*cos(el),sin(el),cos(az)*cos(el)).multiplyScalar(10));cam.lookAt(center)
 shadow.scale.set(1.6,1.16+k*2.9,1);shadow.position.z=.32*k
}
function flag(id,on){$(id).setAttribute('aria-pressed',on)}
function preview(id){
 demo=id;elapsed=0
 for(let name of ['peek','run'])flag(name,name===id)
}
for(let id of ['peek','run'])$(id).onclick=()=>{
 setPlay(false);setSpin(false);focusPart(false);zoom=1
 if(demo===id){preview(null);return}
 preview(id);az=id==='peek'?.1:-1.33;el=.04;$('fold').value=id==='run'?100:0
}
function setPlay(b){playing=b;flag('play',b);$('play').textContent=b?'Pause':'Play transition'}
function setSpin(b){turn=b;flag('spin',b)}
for(let [id,a] of [['front',0],['side',-PI/2],['back',PI]])$(id).onclick=()=>{az=a;el=0;focusPart(false);zoom=1;setSpin(false)}
function focusPart(id){face=id;for(const part of ['face','paws','tail'])flag(part,id===part)}
for(const [id,yaw,pitch] of [['face',.13,0],['paws',.43,.31],['tail',2.62,.18]])$(id).onclick=()=>{focusPart(face===id?false:id);zoom=1;az=yaw;el=pitch;setSpin(false)}
$('wire').onclick=()=>{wire=!wire;flag('wire',wire);for(let m of mats)m.wireframe=wire}
$('bones').onclick=()=>{bones=!bones;flag('bones',bones);if(helper)helper.visible=bones;for(let m of mats){m.transparent=bones;m.opacity=bones?.35:1;m.needsUpdate=true}}
$('play').onclick=()=>{preview(null);phase=Math.acos(1-+$('fold').value/50);setPlay(!playing)}
$('spin').onclick=()=>setSpin(!turn)
$('fold').oninput=()=>{preview(null);setPlay(false)}
let pointers=new Map(),distance=()=>{let [a,b]=pointers.values();return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)}
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);pointers.set(e.pointerId,e);setSpin(false)}
cv.onlostpointercapture=e=>pointers.delete(e.pointerId)
cv.onpointermove=e=>{let old=pointers.get(e.pointerId);if(!old)return
 if(pointers.size===2){let d=distance();pointers.set(e.pointerId,e);zoom=clamp(zoom*distance()/Math.max(1,d),.6,3);return}
 az-=(e.clientX-old.clientX)*.012;el=clamp(el+(e.clientY-old.clientY)*.009,-1.3,1.3);pointers.set(e.pointerId,e)}
cv.onwheel=e=>{zoom=clamp(zoom*Math.exp(-.001*e.deltaY),.6,3)}
let last=0
function frame(now){let dt=Math.min(.05,(now-last)/1000);last=now
 if(demo)elapsed+=dt
 if(playing){phase+=dt*1.4;$('fold').value=50-50*cos(phase)}
 if(turn)az+=dt*.6
 pose();renderer.render(scene,cam);requestAnimationFrame(frame)}
new GLTFLoader().load('./messenger.glb?v=46',r=>{
 cat=r.scene;scene.add(cat);perform=messengerRig(r)
 cat.traverse(o=>{if(o.isMesh){o.frustumCulled=false;o.material.side=T.DoubleSide;mats.add(o.material);if(o.material.name==='Honey')o.material.emissive.setHex(0x884207)}})
 helper=new T.SkeletonHelper(cat);helper.material.depthTest=false;helper.renderOrder=50;helper.visible=bones;scene.add(helper)
 $('status').remove();requestAnimationFrame(frame)
},undefined,()=>$('status').textContent='Could not load the Cat.')
