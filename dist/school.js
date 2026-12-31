import {campus,floorAt,surfaces} from './campus.js?v=89'
import * as T from 'three'
import {mergeGeometries} from './BufferGeometryUtils.js'
export function school(){
 const scene=new T.Scene(),groups=new Map()
 scene.background=new T.Color(0xfff6d9)
 scene.fog=new T.FogExp2(0xffedcc,.019)
 const color=new T.Color()
 const suites=new T.Group()
 const lockers=[]
 const stone=new T.Color(0xe2c9a6)
 const doors=new T.MeshPhongMaterial({color:0x905135})
 const trim=new T.MeshStandardMaterial({color:0xe2ad65,metalness:.4})
 scene.add(suites)
 function suite(z){
  for(const [x,y,w,h,d,mat] of [[-2.41,1.26,.2,2.52,1.5,doors],[-2.29,1.04,.09,.23,.09,trim],[-2.29,2.45,.08,.04,1.56,trim]]){
   const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),mat)
   mesh.position.set(x,y,z)
   suites.add(mesh)
  }
 }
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
  if(x< -1.95&&x> -2.51&&d<.5&&y<=2.1&&z> -24&&z<6)lockers.push(g)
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
 const wood=0xa97043,frame=0x493c32,tile=0xa85640
 for(const z of [3.25,-21.25]){
  box(-2.66,1.8,z,.2,3.6,7.5,0xebe0c7)
  box(-2.54,.6,z,.06,1.2,7.5,0x81a69b)
 }
 box(-2.66,1.8,-9,.2,3.6,9,0xebe0c7)
 box(-2.66,3.3,-9,.2,.6,19,0xa97448)
 box(-2.66,5.8,-9,.2,4.4,19,0xe6cfac)
 box(0,3.64,-9,5.4,.12,32,0xeee6d6)
 box(0,-.06,-9,5.4,.1,32,0x5c3731)
 for(let j=0;j<40;j++){
  const z=6.6-j*.8
  for(let i=-3;i<=3;i++)box(i*.8,-.014,z,.789,.028,.789,Math.abs(i)===2?0x873e31:((i+j)%2?tile:0xb56247))
  box(0,3.57,z,5.3,.02,.016,0x928e7f)
 }
 for(let i=-3;i<=3;i++)box(i*.8,3.57,-9,.016,.02,32,0x928e7f)
 for(let j=0;j<5;j++){
  let z=4-j*6.4
  box(0,3.53,z,.88,.11,2.6,frame)
  box(0,3.46,z,.8,.04,2.5,glow)
  box(0,3.42,z,.035,.05,2.5,0xddd6ba)
  if(j===1||j===3)continue
  box(-2.48,1.15,z-1.3,.18,2.3,1.42,frame)
  box(-2.36,1.12,z-1.3,.09,2.24,1.28,wood)
  box(-2.3,1.57,z-1.3,.04,.85,.85,frame)
  box(-2.27,1.57,z-1.3,.03,.77,.77,0x9bb8ad)
  box(-2.25,.96,z-.89,.16,.05,.19,0xdfbb7a)
  sign('ROOM '+(101+j),-2.32,2.56,z-1.3,1.12,.28,Math.PI/2)
  for(let n=0;n<9;n++){
   const l=z-2.45-n*.48
   if(Math.abs(Math.abs(l+9)-6)<2.3)continue
   box(-2.32,1.02,l,.47,2,.475,0x265050)
   box(-2.07,1.04,l,.06,1.89,.454,[0x528782,0x588984,0x467c7b][n%3])
   for(let k=0;k<5;k++)box(-2.034,1.8-k*.049,l,.015,.021,.27,0x183838)
   box(-2.025,1,l+.14,.04,.22,.08,frame)
   box(-1.995,1,l+.14,.03,.12,.034,0xb9b7a6)
  }

  for(let k=0;k<5;k++)box(.14,.005,z-3+k*.94,4.12,.005,.83,sun,.3)
 }
 const glass=new T.MeshPhongMaterial({color:0x8bc2cb,transparent:true,opacity:.17,depthWrite:false,shininess:85})
 surfaces(glass,true)
 const obstacles=[]
 for(let j=0;j<4;j++){
  const z=2-7*j,gym=j===3,w=gym?9.46:9,c=2.54+w/2,h=gym?13:3.6
  box(c,-.07,z,w,.13,7,gym?0xd49351:0xb69c7c)
  box(c,h+.05,z,w,.1,7,0xeee5cd)
  for(let side of [-1,1]){
   const open=(j===0&&side<0)||(j===1&&side>0)
   if(open){
    box(6.22,h/2,z+side*3.5,7.36,h,.13,0xe5dbbc)
    box(10.72,3.18,z+side*3.5,1.64,.84,.13,frame)
   }else box(c,h/2,z+side*3.5,w,h,.13,0xe5dbbc)
  }
  if(!gym)box(2.54+w,h/2,z,.12,h,7,0xede2c2)
  for(let side of [-1,1]){
   box(2.54,1.8,z+side*2.22,.032,3.6,2.54,glass)
   for(let k=0;k<=2;k++)box(2.54,1.8,z+side*(.95+k*1.27),.104,3.6,.055,frame)
   for(let y of [.05,2.78,3.55])box(2.54,y,z+side*2.22,.12,.072,2.54,frame)
  }
  box(2.54,3.18,z,.14,.84,1.9,frame)
  sign(gym?'GYMNASIUM':'ROOM '+(201+j),2.46,3.16,z,1.62,.405,-Math.PI/2)
  for(let k=0;k<4;k++){
   if(!gym)box(2.46+w,h*.56,z-2.4+k*1.6,.09,h*.64,1.46,glow)
   box(3.65+w*k/4,h-.08,z,1.1,.07,3.8,glow)
  }
  if(gym){
   box(2.54,8.3,z,.16,9.4,7,0xe4d5b8)
   continue
  }
  box(7,1.67,z-3.39,5.8,1.78,.1,wood)
  box(7,1.67,z-3.32,5.63,1.64,.06,0x194342)
  // Chalk ledge, eraser, pinned assignments and an analog clock.
  box(7,.855,z-3.22,5.78,.061,.18,frame)
  box(7.94,.925,z-3.19,.28,.08,.1,wood)
  box(6.1,.908,z-3.19,.15,.03,.029,0xf4eacd)
  for(let i=0;i<5;i++){
   const x=8.06+(i%3)*.47,y=i<3?2.08:1.52
   box(x,y,z-3.274,.399,.48,.021,[0xefe2bc,0xcbdadd,0xd9bb9e][i%3])
   box(x,y+.2,z-3.246,.04,.04,.028,0x9d3832)
   for(let l=0;l<4;l++)box(x-.02,y+.081-l*.06,z-3.26,.275-l*.024,.01,.012,0x6a756e)
  }
  const clock=new T.Mesh(new T.CircleGeometry(.245,32),new T.MeshBasicMaterial({color:0xfff4d7}))
  clock.position.set(7,2.94,z-3.37);scene.add(clock)
  for(let i=0;i<12;i++)box(7+.203*Math.cos(i*.524),2.94+.203*Math.sin(i*.524),z-3.36,.022,.022,.025,frame)
  box(7.058,2.94,z-3.35,.13,.022,.025,frame)
  box(7,3.02,z-3.35,.016,.17,.025,frame)
  if(j!==1)sign('ROOM '+(201+j),7,1.7,z-3.27,2.25,.56)
  else for(let n=0;n<4;n++){
   const ring=new T.Mesh(new T.RingGeometry(.13+n*.122,.14+n*.122,56),new T.MeshBasicMaterial({color:0xbed7bf}))
   ring.position.set(5.34,1.68,z-3.26);scene.add(ring)
  }
  for(let x of [4.55,7,9.45])for(let dz of [.28,1.96]){
   box(x,.79,z+dz,1.47,.09,.66,wood)
   for(let s of [-1,1])box(x+.62*s,.39,z+dz,.05,.78,.44,frame)
   box(x,.47,z+dz+.61,.57,.09,.54,0x2e6c67)
   box(x,.72,z+dz+.86,.57,.54,.065,0x2e6c67)
   box(x,.25,z+dz+.63,.08,.5,.08,frame)
   box(x+.24,.855,z+dz,.42,.034,.29,0xfff3d8,.14)
   if((Math.round(x)+j+Math.floor(dz))%3){
    box(x-.39,.87,z+dz,.38,.071,.3,[0x854737,0x305a65,0xb58441][j],-.09)
    box(x-.39,.91,z+dz,.358,.023,.281,0xffebc5,-.09)
    box(x+.24,.881,z+dz,.3,.018,.018,0xd58a32,.32)
   }
   obstacles.push([x,z+dz])
  }
 }
 box(2.54,1.8,6.25,.12,3.6,1.5,frame)
 box(2.54,1.8,-23.75,.12,3.6,2.5,frame)
 for(const [z,s] of [[-24.9,1],[6.9,-1]]){
  box(0,1.8,z,5.3,3.6,.2,0xe3d7ba)
  box(0,1.25,z+s*.12,2.65,2.5,.18,frame)
  for(let x of [-.63,.63]){
   box(x,1.2,z+s*.23,1.2,2.38,.1,wood)
   box(x,1.72,z+s*.3,.85,.91,.05,glow)
   box(x,1,z+s*.35,1.1,.075,.12,frame)
  }
  sign(s===1?'COURTYARD':'WEST HALL',0,2.88,z+s*.3,1.78,.44,s===1?0:Math.PI)
 }
 const dream=new T.Group()
 const water=new T.Mesh(new T.PlaneGeometry(8.5,6.5),new T.MeshPhongMaterial({color:0x54bbb4,transparent:true,opacity:.76}))
 water.rotation.x=-Math.PI/2
 water.position.set(7,.16,-12)
 dream.add(water)
 for(let i=0;i<7;i++){
  const step=new T.Mesh(new T.BoxGeometry(1.28,.09,.79),new T.MeshLambertMaterial({color:0xf3d5ae}))
  step.position.set(3.55+i*1.1,.22,-13.24+Math.sin(i)*.46)
  dream.add(step)
 }
 dream.visible=false
 scene.add(dream)
 for(const z of [1.18,-5.6,-7.54,-10.45,-12.35,-18.1,-20,-22,-23.9])suite(z)
 const resort=campus(scene,box,sign,glow)
 for(let z of [-3,-15])sign('COMMONS',-2.41,3.26,z,2.1,.45,Math.PI/2)
 for(let j=0;j<3;j++){
  for(let k=0;k<5;k++)box(3.7+k*.55,1.8,-1.6-7*j,.42,.6,.024,[0xcf7655,0x618c84,0xdbb656][k%3],.06)
 }
 for(let [tag,parts] of groups){
  if(tag==='wall'){
   const set=new Set(lockers)
   for(const g of parts){
    const pos=g.attributes.position
    const target=pos.clone(),tint=g.attributes.color.clone()
    for(let i=0;i<pos.count;i++){
     if(set.has(g))target.setX(i,-2.63)
     if(Math.abs(pos.getY(i))<.04&&Math.abs(pos.getX(i))<3){
      tint.setXYZ(i,stone.r,stone.g,stone.b)
     }
    }
    g.morphAttributes.position=[target]
    g.morphAttributes.color=[tint]
   }
  }
  scene.add(new T.Mesh(mergeGeometries(parts),tag==='wall'?surfaces(new T.MeshPhongMaterial({vertexColors:true,specular:0x39302a,shininess:33})):tag))
  parts.forEach(g=>g.dispose())
 }
 scene.add(new T.HemisphereLight(0xfff8e6,0xaaa7a0,1.65))
 let light=new T.DirectionalLight(0xffe6bc,1.65);light.position.set(6,5,-2);scene.add(light)
 function fits(x,z,r=.23){
  if(x>11.8&&z< -15.5){
   if(x<12.12+r)return Math.abs(z+19)<3.35-r
   return x<57.85-r&&z> -35.85+r&&z< -2.15-r
  }
  if(x>12.12+r&&x<57.85-r&&z>=-15.5&&z< -2.15-r)return true
  if(x< -2+r){
   const side=Math.abs(z+9)
   if(x> -2.8-r)return Math.abs(side-6)<1.46-r
   if(x< -16.98+r||side>9.23-r)return false
   if(Math.abs(side-3.3)<.41+r&&Math.abs(x+10)<2+r)return false
   return true
  }
  if(z< -24.5+r||z>6.45-r)return false
  if(x<2.46-r)return true
  const j=Math.round((2-z)/7),dz=Math.abs(z-(2-j*7))
  if(x>9.97+r&&x<11.35-r&&Math.abs(z+1.5)<.6)return true
  if(j<0||j>3||dz>3.4-r||x>(j===3?12.6:11.35)-r)return false
  if(x<2.62+r&&dz>.94-r)return false
  if(j===1&&Math.hypot(x-7,z+7.14)<.32+r)return false
  return !obstacles.some(([a,b])=>Math.abs(a-x)<.74+r&&z>b-.34-r&&z<b+.94+r)
 }
 function canStep(x,z,X,Z,previous){
  return fits(X,Z)&&Math.abs(floorAt(X,Z,previous)-floorAt(x,z,previous))<.13
 }
 const walls=scene.children.find(m=>m.morphTargetInfluences?.length)
 const warm=new T.Color(0xffb966)
 const day=light.color.clone()
 let amount=0
 const ease=T.MathUtils.smootherstep
 const evening=new T.Color(0xffe4be)
 const morning=scene.fog.color.clone()
 function transform(dt,active,t){
  amount=Math.min(1,amount+(active?dt/12:0))
  const wash=ease(amount,0,.74)
  walls.morphTargetInfluences[0]=ease(amount,.15,.84)
  suites.visible=amount>.32
  // Door faces emerge through the wall at different times, at full height.
  suites.children.forEach((mesh,i)=>{
   const phase=.32+Math.floor(i/3)*.032
   const reveal=ease(amount,phase,phase+.4)
   mesh.visible=reveal>0
   mesh.position.x=[-2.41,-2.29,-2.29][i%3]-.8*(1-reveal)
  })
  light.color.copy(day).lerp(warm,wash)
  light.intensity=1.65+wash*.88
  scene.fog.color.copy(morning).lerp(evening,wash)
  scene.fog.density=.019+.007*wash
  poolRipple(t)
  const flood=dream.visible?1:ease(amount,.42,.92)
  dream.visible=flood>0
  dream.position.y=-.65*(1-flood)
  water.material.opacity*=flood
  resort.children[0].material.transparent=true
  resort.children[0].material.opacity=wash*.75
 }
 function poolRipple(t){
  water.position.y=.16+.025*Math.sin(t*1.4)
  water.material.opacity=.67+.09*Math.sin(t*2)
 }
 return {scene,fits,canStep,resort,dream,transform,get amount(){return amount}}
}
const sun=new T.MeshBasicMaterial({color:0xffcf98,transparent:true,opacity:.17,blending:T.AdditiveBlending,depthWrite:false})
