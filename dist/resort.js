import {shafts,pools} from './air.js?v=90'
import * as T from 'three'
import {mergeGeometries} from './BufferGeometryUtils.js'
import {figure,pose} from './cast.js?v=16'
import {progress} from './undertone.js?v=62'

export function terrace(){
 const scene=new T.Scene()
 scene.background=new T.Color(0xffe9c9)
 scene.fog=new T.FogExp2(0xffe4be,.026)
 const pieces=[],stone=0xe6caa0,brass=0xb57b39,teak=0x79462a,blue=0x197677
 const maroon=0xa5687f,maroonDark=0x744a63,frame=0x435c58
 function piece(g,color){
  const rgb=new T.Color(color),values=new Float32Array(g.attributes.position.count*3)
  for(let i=0;i<values.length;i+=3)rgb.toArray(values,i)
  g.setAttribute('color',new T.BufferAttribute(values,3))
  pieces.push(g)
 }
 function box(x,y,z,w,h,d,color,angle=0){
  const g=new T.BoxGeometry(w,h,d)
  g.rotateY(angle);g.translate(x,y,z);piece(g,color)
 }
 function beam(a,b,w,d,color=frame){
  const start=new T.Vector3(...a),end=new T.Vector3(...b)
  const v=end.clone().sub(start),g=new T.BoxGeometry(w,v.length(),d)
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()))
  const center=start.add(end).multiplyScalar(.5)
  g.translate(center.x,center.y,center.z);piece(g,color)
 }
 function sign(label,x,y,z,width,angle=0){
  const c=document.createElement('canvas')
  c.width=768;c.height=128
  const ctx=c.getContext('2d')
  ctx.fillStyle='#123e40';ctx.fillRect(0,0,768,128)
  ctx.strokeStyle='#eed094';ctx.lineWidth=4;ctx.strokeRect(6,6,756,116)
  ctx.fillStyle='#ffeac2';ctx.textAlign='center';ctx.font='52px Georgia'
  ctx.fillText(label,384,82,730)
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
  const m=new T.Mesh(new T.PlaneGeometry(width,width/6),new T.MeshBasicMaterial({map}))
  m.position.set(x,y,z);m.rotation.y=angle;scene.add(m)
 }
 const time={value:0}
 const water=new T.Mesh(new T.PlaneGeometry(32,25,110,90),new T.ShaderMaterial({
  uniforms:{time},vertexShader:`
  varying vec2 p;uniform float time;
  void main(){
   p=position.xy;
   vec3 v=position;
   v.z=.046*sin(p.x*2.+time)*cos(p.y*1.6+time*.72);
   gl_Position=projectionMatrix*modelViewMatrix*vec4(v,1.);
  }`,
  fragmentShader:`
  varying vec2 p;uniform float time;
  void main(){
   float a=sin(p.x*3.+sin(p.y*2.+time))+cos(p.y*3.+sin(p.x*2.-time));
   float glint=pow(1.-min(1.,abs(a)),7.);
   float stripe=pow(max(0.,cos(p.x*1.35+a*.19)),14.);
   gl_FragColor=vec4(vec3(.06,.52,.56)+vec3(.12,.26,.24)*glint+stripe*.13+.05*a,1.);
  }`
 }))
 water.rotation.x=-Math.PI/2;water.position.set(0,-.76,1.5);scene.add(water)
 box(0,-1.44,0,60,.25,64,blue)
 for(let side of [-1,1]){
  for(let level=0;level<5;level++){
   const y=level*3.6
   box(side*17,y-1,-3,4,.38,39,stone)
   box(side*19,y+.8,-3,.4,3.6,39,0xe4b47f)
   for(let j=0;j<10;j++){
    const z=-20+3.8*j
    box(side*18.71,y+.58,z,.18,2.8,2.89,blue)
    box(side*15,y+.75,z,.35,3.6,.38,stone)
    box(side*15,y-.3,z,.08,.05,3.8,brass)
    box(side*15,y-.05,z,.08,.05,3.8,brass)
   }
  }
  for(let i=0;i<5;i++){
   const z=-9+i*5
   box(side*12,.12,z,2.3,2,2.3,stone)
   const tree=new T.Mesh(new T.CylinderGeometry(.12,.28,8,10),new T.MeshLambertMaterial({color:teak}))
   tree.position.set(side*12,5,z);scene.add(tree)
   for(let j=0;j<10;j++){
    const a=j*2.4+i
    const leaf=new T.Mesh(new T.SphereGeometry(1,10,5),new T.MeshLambertMaterial({color:j%2?0x42734b:0x27594a}))
    leaf.scale.set(.52,.09,2.3);leaf.position.set(side*12+Math.sin(a)*1.75,9+.4*Math.sin(j),z+Math.cos(a)*1.75)
    leaf.rotation.set(.28*Math.sin(j),a,0,'YXZ');scene.add(leaf)
   }
  }
 }
 box(0,5.76,9,20,.48,6,stone)
 box(0,5.76,-9,21,.48,6,maroon)
 for(let i=0;i<12;i++){
  if([2,3,6,7,8].includes(i))continue
  box(0,5.88,5.5-i,2.9,.24,.97,0xffe7b9)
  for(const side of [-1,1]){
   box(side*1.4,6.44,5.5-i,.045,.92,.045,brass)
   box(side*1.4,6.91,5.5-i,.065,.065,1,teak)
  }
 }
 // The two stairways descend beneath the glass roof from the same landing.
 for(const side of [-1,1]){
  const x=side*8
  for(let i=0;i<24;i++){
   const z=-12.2-i*.4,y=(z+21.6)*.625
   box(x,y-.10,z,3,.20,.4,maroon)
   box(x,y+.01,z-.172,2.94,.024,.064,brass)
   box(x,y-.12,z-.185,2.94,.16,.035,maroonDark)
   if(i%3===0)for(const edge of [-1,1])box(x+edge*1.45,y+.51,z,.065,1.02,.065,frame)
  }
  for(const edge of [-1,1]){
   const u=x+edge*1.45
   for(const h of [.35,1.0])beam([u,6+h,-12],[u,h,-21.6],.085,.09,h>0.5?brass:frame)
   beam([u,5.72,-12],[u,-.28,-21.6],.24,.35,maroonDark)
  }
  for(const z of [-14.4,-17.8,-20.6]){
   const y=(z+21.6)*.625
   for(const edge of [-1,1]){
    const u=x+edge*1.12
    box(u,(y-1.25)/2-.12,z,.28,y+1.26,.32,frame)
    box(u,-1.15,z,.52,.29,.55,stone)
   }
  }
  sign(side===1?'CRYSTAL MALL':'BATHS  /  SERVICE',x,7.75,-11.85,3.7)
  box(x,8.22,-12,4,.24,.54,teak)
  for(const j of [-1,1])box(x+1.83*j,7.06,-12,.15,2.2,.15,teak)
 }
 for(const [a,b] of [[-10.5,-9.5],[-6.5,6.5],[9.5,10.5]]){
  box((a+b)/2,7,-11.97,b-a,.1,.1,brass)
  box((a+b)/2,6.40,-11.97,b-a,.065,.07,frame)
  for(let x=a+.08;x<b;x+=1.08)box(x,6.5,-11.97,.065,1,.065,frame)
 }
 // A glazed conservatory around the stair hall. The roof and its trusses span both stairs.
 const span=14.65,eave=11.9,ridge=15.6,front=-27.48,back=-6,roofY=x=>ridge-(ridge-eave)*Math.abs(x)/span
 const panes=[],roofAngle=Math.atan((ridge-eave)/span)
 function pane(g,x,y,z){g.translate(x,y,z);panes.push(g)}
 const bays=7,depth=(back-front)/bays
 for(const side of [-1,1]){
  for(let i=0;i<=bays;i++){
   const z=front+i*depth
   beam([side*span,-1.25,z],[side*span,eave,z],.23,.27)
   beam([side*span,eave,z],[0,ridge,z],.18,.22)
   beam([side*span,eave-.65,z],[side*1.1,ridge-.86,z],.09,.11,brass)
   if(i<bays){
    const center=z+depth*.5
    for(let y=2.3;y<eave;y+=3.1){
     const h=Math.min(3.02,eave-(y-1.51))
     if(h>.05){const g=new T.PlaneGeometry(depth-.09,h);g.rotateY(Math.PI/2);pane(g,side*span,y-1.51+h*.5,center)}
    }
   }
  }
  for(const y of [.8,3.9,7,10.1,11.9])beam([side*span,y,front],[side*span,y,back],.11,.12)
  for(let i=0;i<7;i++){
   const x=side*i*span/7
   beam([x,roofY(x),front],[x,roofY(x),back],.105,.12)
   const mid=side*(i+.5)*span/7
   for(let j=0;j<bays;j++){
    const g=new T.PlaneGeometry(Math.hypot(span/7,(ridge-eave)/7)-.08,depth-.08)
    g.rotateX(-Math.PI/2);g.rotateZ(-side*roofAngle);pane(g,mid,roofY(mid),front+(j+.5)*depth)
   }
  }
 }
 beam([0,ridge,front],[0,ridge,back],.21,.22)
 // Tall glazed façade above the existing destination doors.
 for(let i=0;i<=14;i++){
  const x=-span+i*span/7
  beam([x,4.25,front],[x,roofY(x),front],.13,.18)
  if(i<14){
   const mid=x+span/14,w=span/7-.10
   for(let y=4.25;y<11.55;y+=2.44){
    const h=Math.min(2.36,11.8-y)
    pane(new T.PlaneGeometry(w,h),mid,y+h/2,front)
   }
   const h=Math.min(roofY(x),roofY(x+span/7))-11.85
   if(h>.05)pane(new T.PlaneGeometry(w,h),mid,11.85+h/2,front)
  }
 }
 for(const y of [4.25,6.69,9.13,11.8])box(0,y,front,span*2,.14,.23,frame)
 const glass=new T.Mesh(mergeGeometries(panes),new T.MeshStandardMaterial({
  color:0xb6dadd,transparent:true,opacity:.23,depthWrite:false,side:T.DoubleSide,roughness:.25,metalness:.18
 }))
 scene.add(glass);panes.forEach(g=>g.dispose())
 const reflectingBasin=new T.Mesh(new T.PlaneGeometry(28.8,10.2,72,30),water.material)
 reflectingBasin.rotation.x=-Math.PI/2;reflectingBasin.position.set(0,-.76,-16.9);scene.add(reflectingBasin)
 // Planting islands occupy the open water between the two flights.
 for(const side of [-1,1]){
  const x=side*3.25,z=-17.2
  box(x,-.43,z,2.6,.70,2.8,stone)
  box(x,-.065,z,2.33,.12,2.53,0x5e5035)
  const trunk=new T.CylinderGeometry(.12,.24,6.8,12)
  trunk.translate(x,3.4,z);piece(trunk,teak)
  for(let j=0;j<14;j++){
   const a=j*2.4
   const leaf=new T.SphereGeometry(1,12,7)
   leaf.scale(.46,.095,2.1);leaf.rotateX(.32*Math.sin(j));leaf.rotateY(a)
   leaf.translate(x+Math.sin(a)*1.4,6.66+.37*Math.sin(j*2),z+Math.cos(a)*1.4)
   piece(leaf,j%3===0?0x719854:j%2?0x42734b:0x27594a)
  }
 }
 box(0,-.16,-24.5,30,.32,6,stone)
 for(let i=-14;i<=14;i++)box(i,.002,-24.5,.014,.006,6,brass)
 box(0,2.13,-27.5,31,4.26,.24,teak)
 for(let x of [-12,12]){
  box(x,1.65,-27.3,3.8,3.3,.14,blue)
  box(x,1.65,-27.17,.07,3.3,.08,brass)
  sign(x<0?'SUNKEN BATHS':'CRYSTAL MALL',x,3.83,-27.2,4.5)
 }
 for(let i=-4;i<=4;i++){
  box(i*2.1,2,-27.25,1.94,3.7,.14,i>0?0x65b3bb:0x285358)
  box(i*2.1,4,-27,2,.2,.9,i%2?brass:stone)
 }
 box(0,7.7,12.1,18,3.5,.28,teak)
 sign('SCHOOL',0,7.55,11.9,3.5,Math.PI)
 const travertine=new T.MeshPhongMaterial({vertexColors:true,shininess:47,specular:0x34302b})
 travertine.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 spa;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n spa=position;')
  s.fragmentShader='varying vec3 spa;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   vec2 q=spa.xz;
   float grain=fract(sin(dot(floor(q*120.),vec2(46.3,87.6)))*2894.);
   float ripple=sin(q.y*2.17+sin(q.x*3.11)+grain*.18);
   float tile=min(abs(fract(q.x*.69)-.5),abs(fract(q.y*.86)-.5));
   float edge=smoothstep(.001,.011,tile);
   if(abs(spa.y-6.)<.01||abs(spa.y)<.01){
    outgoingLight*=.75+.21*edge+.04*grain-.09*pow(abs(ripple),18.);
    outgoingLight*=.74+.26*smoothstep(0.,1.25,abs(spa.z-12.));
   }
   outgoingLight+=vec3(.006,.077,.089)*smoothstep(-1.,2.,spa.y)*(1.-smoothstep(3.,7.,spa.y))*(.6+.4*ripple);
   #include <opaque_fragment>`)
 }
 scene.add(new T.Mesh(mergeGeometries(pieces),travertine))
 shafts(scene,[[[-11,17,2],[1,-1,-4],1,3.4,.115],[[-7,17,6],[5,-1,0],.5,1.65,.08]],0xffedbf)
 pools(scene,[-8,8].map(x=>[x,6.015,-11.35,5.1,1.3,.33]),0x423144)
 pieces.forEach(g=>g.dispose())
 scene.add(new T.HemisphereLight(0xfff2d9,0xa9d0d3,1.65))
 const light=new T.DirectionalLight(0xffd093,2.1)
 light.position.set(-10,15,7);scene.add(light)
 const guests=[0,1,2].map(i=>{
  const role=i===1?'resident':'shopper'
  return {...figure(scene,role,[0xcf7956,0x25988b,0xf2ba58][i],i+2),role,phase:i*2}
 })
 const reveal=new T.Mesh(new T.PlaneGeometry(2.8,12),new T.MeshBasicMaterial({color:0x9ffff7,transparent:true,opacity:.13,depthWrite:false}))
 reveal.rotation.x=-Math.PI/2;reveal.position.y=5.975;scene.add(reveal)
 let lucid=false
 function fits(x,z,r=.23){
  const a=Math.abs(x)
  if(z>=6)return z<12-r&&a<10-r
  if(z> -6)return a<1.4-r
  if(z>=-12)return a<10.5-r
  if(z> -21.6)return Math.abs(a-8)<1.45-r
  return z> -27.1+r&&a<14.48-r
 }
 function height(z){return T.MathUtils.clamp((z+21.6)*.625,0,6)}
 function action(s){
  if(s.z>9.65)return 'School'
  if(!lucid&&s.z<=6.1&&s.z>3.8&&Math.abs(s.x)<1.6)return 'Trust'
  if(s.z< -24.9&&Math.abs(s.x)>10)return s.x>0?'Mall':'Baths'
  return ''
 }
 function update(t,p){
  time.value=t
  reveal.visible=lucid
  reveal.material.opacity=.085+.045*Math.sin(t*2)
  for(let i=0;i<guests.length;i++){
   const a=guests[i],u=t*.17+i*2.094
   a.root.position.set(i*.76-.76,6,9*Math.sin(u))
   a.root.rotation.y=Math.atan2(.035,Math.cos(u))
   pose(a,t,.38*Math.sin(t*7+i),false,false,false,0,p)
  }
  if(p.z>6)return 'Follow the guests across the pool'
  if(!lucid)return 'Hold Trust to cross the gap'
  if(p.z> -6)return ''
  if(p.z>=-12)return '← Baths     ·     Crystal Mall →'
  if(p.z< -24.9&&p.x< -10&&progress()!=='crossed')return 'Tune the Pump Room in Observer to enter the Baths'
  return p.z< -21.6?'Baths on the left  ·  Mall on the right':''
 }
 return {scene,fits,height,action,update,trust(){lucid=true},canStep(x,z){return fits(x,z)&&(lucid||z>=4.16)}}
}
