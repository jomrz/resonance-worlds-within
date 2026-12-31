import {court,current} from './court.js?v=89'
import * as T from 'three'
import {kit} from './kit.js'
import {deepBath,ramp} from './deepPlan.js'
const S=6.4,H=4.4,L=S*4.5,{abs,min,max,hypot,round,PI}=Math
export function spiral(scene,rand,water,falls,pos){
 const map=deepBath(),solids=[],spray=[],lamps=[],rooms=[],cells=Array.from({length:81},()=>[])
 scene.fog.density=.016
 const root=new T.Group();scene.add(root)
 const {box,cyl,pillar,arch,finish,tile,gold,ivory,blue,deep,lamp}=kit(root,rand,water.uniforms.clock,-16*H,0)
 const {stone,jar,clipLight}=court(root,water.uniforms.clock,rand,box,cyl,gold,deep)
 const stream=current(water),jars=[]
 const room=()=>rooms[min(16,max(0,round(-pos.y/H)))]
 for(let i=0;i<=16;i++){
 const y=-i*H,r={i,y,x:0,w:L,z0:L,z1:-L,tiers:1,strings:[],posts:[],decks:[],group:i?new T.Group():root}
 rooms.push(r)
 for(let j=0;j<=9;j++)for(let k=0;k<=9;k++){
 const x=j*S-L,z=k*S-L,p={x,z,u:x,r,radius:.55}
 r.posts.push(p);solids.push(p)
 if(i===0){
 pillar(x,-16*H-2,z,16*H+11,.39)
 // Small trailing colonies cling to the damp sides of selected columns.
 if((j*11+k*7)%5===0){
  const side=x>0?-1:1
  for(let n=0;n<3;n++){
   const sy=3.5-((j+2*k)%4)*H-.21*n
   for(let leaf=0;leaf<8+n*2;leaf++){
    const a=leaf*2.4+n,dy=sy-.108*leaf
    const px=x+side*(.405+.053*Math.sin(a)),pz=z+(n-1)*.14
    box(px,dy,pz,.018,.15,.019,0x416351)
    box(px+side*.043,dy-.025,pz+.048*Math.cos(a),.095,.046,.125,leaf%2?0x397765:0x648b63)
   }
  }
 }
 if(j<9&&k%2===0)arch(x+S/2,5.7,z,S/2)
 if(k<9&&j%3===0)arch(x,5.7,z+S/2,S/2,PI/2)
 }
 if(i%2===0)cyl(x,y-.22,z,.51,.13,gold,.51,10)
 }
 if(i%2===0)for(const sign of [-1,1]){
 box(0,y,sign*(L+.36),2*L+1,2*H,.7,stone)
 box(sign*(L+.36),y,0,.7,2*H,2*L+1,stone)
 box(0,y-.5,sign*L,L*2,.12,.16,gold);box(sign*L,y-.5,0,.16,.12,L*2,gold)
 }
 }
 box(0,9.6,0,L*2,.6,L*2);for(const sign of [-1,1]){
 box(0,4.425,sign*L,2*L,.17,.15,gold)
 box(sign*L,4.425,0,.15,.17,2*L,gold)
 box(0,7,sign*(L+.36),2*L+1,5.1,.7)
 box(sign*(L+.36),7,0,.7,5.1,2*L+1)
 }
 for(let j=-4;j<=4;j++)for(let k=-4;k<=4;k++)if((j+k)%2===0){
 lamp(j*S,5.1,k*S,9.4);lamps.push({u:j*S,z:k*S,y:5.1,r:rooms[0]})
 }
 for(let s of [-1,1])for(let j=-4;j<=4;j+=2)for(let y of [6,-10,-27,-44,-61]){
 arch(j*S,y,s*(L-.12),S/2);arch(s*(L-.12),y,j*S,S/2,PI/2)
 }
 const planes=new T.PlaneGeometry(S,S,12,12);planes.rotateX(-PI/2)
 const slabs=[],caps=[],bands=[],marks=[]
 function slab(x,y,z,w,d,sx=0,sz=0,a=0){
 for(const [list,depth,thick,scale] of [[slabs,.49,.82,1],[bands,.115,.085,1.008],[caps,.04,.08,1]]){
 const m=new T.Matrix4().makeRotationY(a).scale(new T.Vector3(w*scale,thick,d*scale))
 m.elements[1]=sx*w*scale;m.elements[9]=sz*d*scale;m.setPosition(x,y-depth,z);list.push(m)
 }}
 for(let i=0;i<map.length;i++){
 const t=parseInt(map[i],16);if(!t)continue
 const f=Math.floor(i/81),r=rooms[f],y=r.y,x=(i%9-4)*S,z=(Math.floor(i/9)%9-4)*S
 const cell={r,t,x,z,y,sx:0,sz:0};cells[i%81].push(cell)
 if(t===1){
 if(i===3||i===14||i%11===0){
 const u=x-2.12,v=z-2.12
 jar(u,y,v);jars.push({x:u,z:v,y})
 }
 for(const a of [-1,1])for(const b of [-1,1]){
 const u=x+a*2.96,v=z+b*2.96
 cyl(u,y-1.07,v,.46,.42,stone,.24,8)
 cyl(u,y-1.29,v,.26,.075,gold,.26,8)
 }
 for(const sign of [-1,1]){
 box(x+sign*3.02,y+.009,z,.052,.018,6.1,gold)
 box(x,y+.009,z+sign*3.02,6.1,.018,.052,gold)
 }
 }
 if(t===2||t===3){
 if(f<16){
 cell.banks=[]
 for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
 const n=map[i+dx+9*dz];if(n==='2'||n==='3')continue
 const h=n==='1'||+n>=7?.21:.62
 const u=x+dx*2.99,v=z+dz*2.99
 cell.banks.push({dx,dz,h})
 box(u,y+(h-.83)/2,v,dx?.4:S,h+.83,dz?.4:S,0x274962)
 box(u,y+h-.12,v,dx?.43:S,.065,dz?.43:S,gold)
 box(u,y+h-.04,v,dx?.49:S,.085,dz?.49:S,stone)
 }
 }
 const o=new T.Mesh(planes,t===2?stream:water);o.renderOrder=-3;o.position.set(x,y,z);root.add(o)
 const outlet=t===2&&(map[i+81]==='2'||f===8&&i%81===24)
 if(f<16&&!outlet)box(x,y-.49,z,S,.71,S)
 if(outlet){
 const grate=(a,b,w,d,h,m,dy)=>box(x+(f%2?b:a),y+dy,z+(f%2?a:b),f%2?d:w,h,f%2?w:d,m)
 for(const sign of [-1,1]){
 grate(sign*1.84,0,2.72,S,.71,tile,-.49)
 grate(0,sign*2.225,.96,1.95,.71,tile,-.49)
 grate(sign*.51,0,.10,2.7,.12,gold,.005)
 grate(0,sign*1.3,1.12,.10,.12,gold,.005)
 }
 for(let j=-6;j<=6;j++)grate(0,j*.2,1,.064,.08,deep,.002)
 const bottom=f===8?16:f+1,h=(bottom-f)*H,w=2.6
 const angle=[PI/2,0,-PI/2,PI][f%4]
 const base=falls(root,x,y-h,z,w,h,angle)
 spray.push({base,x,u:x,z,y:y-h,w,angle,r:rooms[bottom]})
 }
 }else if(t===1)slab(x,y,z,S,S)
 else if(t<=6){
 for(const s of [-1,1])if(t===6||t===(s===1?4:5))slab(x,y,z,S*1.415,2.7,0,0,s*PI/4)
 }
 else if(t<11){
 const dx=[0,-1,0,1][t-7],dz=[1,0,-1,0][t-7]
 Object.assign(cell,{y:y-H/2,sx:-dx*H/S,sz:-dz*H/S})
 for(let j=0;j<20;j++){
 const d=((j+.5)/20-.5)*S
 if(j%3===0)box(x+d*dx,y-H*(j+.5)/20+.012,z+d*dz,dx?.065:S,.024,dz?.065:S,gold)
 slab(x+d*dx,y-H*(j+.5)/20,z+d*dz,dx?S/20:S,dz?S/20:S)
 }
 }else{
 const {drop,slope,dx,dz}=ramp.get(i)
 Object.assign(cell,{y:y-H*(drop+slope/2),sx:-dx*H*slope/S,sz:-dz*H*slope/S})
 slab(x,cell.y,z,S,S,cell.sx,cell.sz)
 for(const a of [-1,1]){
 const m=new T.Matrix4().makeScale(dx?S:.11,.02,dz?S:.11)
 m.elements[1]=cell.sx*S;m.elements[9]=cell.sz*S
 m.setPosition(x+a*dz*2.82,cell.y+.015,z+a*dx*2.82);marks.push(m)
 }
 if(i%4===0){
 const u=x===0?0:abs(x)>25?Math.sign(x)*27.9:x,v=abs(z)>25?Math.sign(z)*27.9:z
 lamp(u,cell.y+2.65,v,cell.y+4);lamps.push({u,y:cell.y+2.65,z:v,r:rooms[0]})
 }
 }
 }
 box(0,-16*H-2.3,0,2*L,.5,2*L)
 finish()
 for(const [list,color] of [[marks,0xffcc63],[slabs,0x435268],[caps,ivory],[bands,gold]]){
 const mesh=new T.InstancedMesh(new T.BoxGeometry(),list===caps?stone:new T.MeshStandardMaterial({color,roughness:.4}),list.length)
 list.forEach((m,i)=>mesh.setMatrixAt(i,m));root.add(mesh)
 }
 function post(x,z){return hypot(x-S*(round(x/S-.5)+.5),z-S*(round(z/S-.5)+.5))}
 function sample(x,z,limit,cam=false){
 const col=cells[min(8,max(0,round(x/S)+4))+9*min(8,max(0,round(z/S)+4))]
 for(const c of col){
 const {t,r}=c,u=x-c.x,v=z-c.z
 if(t>=4&&t<=6&&min(t!==5?abs(u+v):99,t!==4?abs(u-v):99)>1.9)continue
 const y=c.y+c.sx*u+c.sz*v
 if(c.banks)for(const b of c.banks)if(u*b.dx+v*b.dz>2.72&&y+b.h<=limit+.01)return cam?limit<y+b.h+.18:{r,y:y+b.h,wade:false,swim:false,stair:false}
 if(cam){if(limit>y-.92&&limit<y+.15)return true;continue}
 const swim=r.i===16,wade=!swim&&(t===2||t===3)
 if(y<=limit||swim)return {r,y:y-(swim?.66:wade?.13:0),swim,wade,stair:t>=7}
 }
 return false
 }
 function blocked(x,z,y){
 if(jars.some(j=>y>j.y-1.5&&y<j.y+1.5&&hypot(x-j.x,z-j.z)<.85))return true
 if(max(abs(x),abs(z))>L-.45||post(x,z)<.91)return true
 const f=sample(x,z,y+1.96)
 return f.y>y+.92
 }
 clipLight((x,y,z)=>post(x,z)<.61||sample(x,z,y,true)||jars.some(j=>y>=j.y&&y<=j.y+1.6&&hypot(x-j.x,z-j.z)<.56))
 // Check the camera footprint, including trim and props beyond the walkable collision shapes.
 function obstructed(x,y,z){
 if(max(abs(x),abs(z))>L-.58||y>9.02||post(x,z)<.83)return true
 if(jars.some(j=>y>j.y-.23&&y<j.y+1.82&&hypot(x-j.x,z-j.z)<.76))return true
 if(lamps.some(l=>y>l.y-.87&&y<l.y+1.1&&hypot(x-l.u,z-l.z)<.8))return true
 if(y>4.89){
 const archY=max(0,y-5.7)
 const arc=(a,b,step)=>abs(b-(round((b+L)/step)*step-L))<.84&&abs(hypot(a-round(a/S)*S,archY)-S/2)<.87
 if(arc(x,z,S*2)||arc(z,x,S*3))return true
 }
 if(max(abs(x),abs(z))>L-1.05){
 for(const h of [6,-10,-27,-44,-61])if(y>h-.79&&y<h+4)return true
 }
 for(const [a,b] of offsets){
 for(const c of cells[min(8,max(0,round((x+a)/S)+4))+9*min(8,max(0,round((z+b)/S)+4))]){
 const u=x+a-c.x,v=z+b-c.z
 if(c.t>=4&&c.t<=6&&min(c.t!==5?abs(u+v):99,c.t!==4?abs(u-v):99)>1.93)continue
 const h=c.y+c.sx*u+c.sz*v
 let cap=h
 if(c.banks)for(const bank of c.banks)if(u*bank.dx+v*bank.dz>2.7)cap=max(cap,h+bank.h)
 if(y>h-1.23&&y<cap+.32)return true
 }}
 return false
 }
 const offsets=[[0,0],[-.24,-.24],[.24,-.24],[-.24,.24],[.24,.24]]
 const body={ceiling(x,z,y,dy){
 for(let d=.04;d<=dy+.04;d+=.04)if(y+d>7.25||sample(x,z,y+1.83+d,true))return y+max(0,d-.05)
 return y+dy
 },carry(){},floor:(x,z,y)=>sample(x,z,y+.92),
 move(p,dx,dz){
 let hit=false
 if(!blocked(p.x+dx,p.z,p.y))p.x+=dx;else hit=true
 if(!blocked(p.x,p.z+dz,p.y))p.z+=dz;else hit=true
 return hit
 },
 cameraDistance(p,yaw,tilt,d){
 const dx=-Math.sin(yaw)*Math.cos(tilt),dz=Math.cos(yaw)*Math.cos(tilt),dy=Math.sin(tilt)
 for(let j=.06;j<=d+.09;j+=.09){
 const t=min(j,d)
 if(obstructed(p.x+dx*t,max(-69.98,p.y+1.32+t*dy),p.z+dz*t))return max(.04,t-.16)
 }
 return d
 }}
 return {body,room,rooms,first:rooms[0],last:rooms[16],solids,spray,lamps,pads:[],bells:[],drift(){},spawn:[-S,0,-3*S]}
}
