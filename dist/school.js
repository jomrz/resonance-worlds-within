import * as T from 'three'
import {mergeGeometries} from './BufferGeometryUtils.js'
export function school(){
 const scene=new T.Scene(),groups=new Map()
 scene.background=new T.Color(0xfff6d9)
 scene.fog=new T.FogExp2(0xffedcc,.033)
 const color=new T.Color()
 function box(x,y,z,w,h,d,tint,angle=0){
  const g=new T.BoxGeometry(w,h,d)
  g.rotateY(angle);g.translate(x,y,z)
  const tag=typeof tint==='number'?'wall':tint
  if(tag==='wall'){
   let a=[]
   color.set(tint)
   for(let i=0;i<24;i++)a.push(color.r,color.g,color.b)
   g.setAttribute('color',new T.Float32BufferAttribute(a,3))
  }
  if(!groups.has(tag))groups.set(tag,[])
  groups.get(tag).push(g)
 }
 function sign(text,x,y,z,w,h,angle=0){
  let c=document.createElement('canvas');c.width=640;c.height=160
  let p=c.getContext('2d');p.fillStyle='#193e42';p.fillRect(0,0,640,160)
  p.fillStyle='#fff3ce';p.textAlign='center';p.font='bold 77px Arial';p.fillText(text,320,106,594)
  let map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}))
  m.position.set(x,y,z);m.rotation.y=angle;scene.add(m)
 }
 const glow=new T.MeshBasicMaterial({color:0xfff9df})
 const wood=0xa97043,frame=0x3e4946,tile=0xdecfae
 for(const s of [-1,1]){
  box(s*2.66,1.8,-9,.2,3.6,32,0xebe0c7)
  box(s*2.54,.6,-9,.06,1.2,32,0x81a69b)
  box(s*2.5,.09,-9,.1,.18,32,frame)
  box(s*2.5,1.23,-9,.1,.055,32,wood)
 }
 box(0,3.64,-9,5.4,.12,32,0xeee6d6)
 box(0,-.06,-9,5.4,.1,32,0x736f64)
 for(let j=0;j<40;j++){
  const z=6.6-j*.8
  for(let i=-3;i<=3;i++)box(i*.8,-.014,z,.795,.028,.795,Math.abs(i)===2?0x78a59e:((i+j)%2?tile:0xe2d4b9))
  box(0,3.57,z,5.3,.02,.016,0x928e7f)
 }
 for(let i=-3;i<=3;i++)box(i*.8,3.57,-9,.016,.02,32,0x928e7f)
 for(let j=0;j<5;j++){
  let z=4-j*6.4
  box(0,3.53,z,.88,.11,2.6,frame)
  box(0,3.46,z,.8,.04,2.5,glow)
  box(0,3.42,z,.035,.05,2.5,0xddd6ba)
  box(-2.48,1.15,z-1.3,.18,2.3,1.42,frame)
  box(-2.36,1.12,z-1.3,.09,2.24,1.28,wood)
  box(-2.3,1.57,z-1.3,.04,.85,.85,frame)
  box(-2.27,1.57,z-1.3,.03,.77,.77,0x9bb8ad)
  box(-2.25,.96,z-.89,.16,.05,.19,0xdfbb7a)
  sign('ROOM '+(201+j),-2.32,2.56,z-1.3,1.12,.28,Math.PI/2)
  for(let n=0;n<9;n++){
   const l=z-2.45-n*.48
   box(-2.32,1.02,l,.47,2,.475,0x265050)
   box(-2.07,1.04,l,.06,1.89,.454,[0x528782,0x588984,0x467c7b][n%3])
   for(let k=0;k<5;k++)box(-2.034,1.8-k*.049,l,.015,.021,.27,0x183838)
   box(-2.025,1,l+.14,.04,.22,.08,frame)
   box(-1.995,1,l+.14,.03,.12,.034,0xb9b7a6)
  }
  box(2.48,2.18,z-1,.13,2.35,4.9,frame)
  box(2.4,2.18,z-1,.05,2.2,4.72,glow)
  box(2.27,1.07,z-1,.5,.11,5,wood)
  for(let k=-2;k<=2;k++)box(2.32,2.18,z-1+k*.94,.13,2.3,.045,frame)
  box(2.31,2.72,z-1,.12,.05,4.86,frame)
  for(let k=0;k<5;k++)box(.14,.005,z-3+k*.94,4.12,.005,.83,sun,.3)
 }
 for(const [z,s] of [[-24.9,1],[6.9,-1]]){
  box(0,1.8,z,5.3,3.6,.2,0xe3d7ba)
  box(0,1.25,z+s*.12,2.65,2.5,.18,frame)
  for(let x of [-.63,.63]){
   box(x,1.2,z+s*.23,1.2,2.38,.1,wood)
   box(x,1.72,z+s*.3,.85,.91,.05,glow)
   box(x,1,z+s*.35,1.1,.075,.12,frame)
  }
  sign(s===1?'ASSEMBLY':'WEST HALL',0,2.88,z+s*.3,1.78,.44,s===1?0:Math.PI)
 }
 for(let [tag,parts] of groups){
  scene.add(new T.Mesh(mergeGeometries(parts),tag==='wall'?new T.MeshLambertMaterial({vertexColors:true}):tag))
  parts.forEach(g=>g.dispose())
 }
 scene.add(new T.HemisphereLight(0xfff8e6,0xaaa7a0,1.65))
 let light=new T.DirectionalLight(0xffe6bc,1.65);light.position.set(6,5,-2);scene.add(light)
 return scene
}
const sun=new T.MeshBasicMaterial({color:0xffda94,transparent:true,opacity:.29,blending:T.AdditiveBlending,depthWrite:false})
