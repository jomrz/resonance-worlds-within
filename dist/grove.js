import * as T from 'three'
// Seeded, batched foliage. One mesh for the entire planted area.
export function garden(parent,sites,seed=8723){
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const V=T.Vector3,P=[],C=[],I=[],tau=2*Math.PI
 function point(v,color,f=1){
  P.push(v.x,v.y,v.z);C.push(color.r*f,color.g*f,color.b*f)
  return P.length/3-1
 }
 function strip(a,b){I.push(a,b,a+1,b,b+1,a+1)}
 function trunk(x,z,h){
  const bend=rand()-.5
  let top
  for(let j=0;j<=40;j++){
   const t=j/40,r=(.16+.12*(1-t)**5)*(j%2?.92:1)
   top=new V(x+bend*t*t,h*t,z+.19*Math.sin(t*4))
   const bark=new T.Color(j%2?0x78583a:0x947150)
   for(let i=0;i<=9;i++){
    const a=tau*i/9,n=point(top.clone().add(new V(r*Math.cos(a),0,r*Math.sin(a))),bark,.65+.35*t)
    if(i<9&&j)strip(n-10,n)
   }
  }
  return top
 }
 function frond(origin,a,len,rise,fall,large){
  const D=new V(Math.cos(a),0,Math.sin(a)),W=new V(-D.z,0,D.x)
  const tint=new T.Color().setHSL(.19+rand()*.08,.32+rand()*.24,.19+rand()*.14)
  const at=t=>origin.clone().addScaledVector(D,t*len).add(new V(0,t*(rise-t*fall)*len,0))
  const count=large?23:10
  for(let i=0;i<=count;i++){
   const t=i/count,v=at(t),w=(1.05-t)*len*.009
   const n=point(v.clone().addScaledVector(W,-w),tint,1.6)
   point(v.clone().addScaledVector(W,w),tint)
   if(i)strip(n-2,n)
   if(i<2||i===count)continue
   for(const s of [-1,1]){
    const span=len*(.17+.08*rand())*Math.sin(Math.PI*t)**.68
    const tip=v.clone().addScaledVector(W,s*span).addScaledVector(D,span*.67)
    tip.y+=span*(large?-.74+rand()*.36:.12)
    const mid=v.clone().lerp(tip,.5);mid.y+=span*.16
    const b=point(v,tint,.6)
    point(mid.clone().addScaledVector(D,-len*.028),tint,.89)
    point(mid.clone().addScaledVector(D,len*.028),tint,1.19)
    point(tip,tint,1.37);I.push(b,b+1,b+2,b+2,b+1,b+3)
   }
  }
 }
 const canvas=document.createElement('canvas');canvas.width=canvas.height=128
 const c=canvas.getContext('2d'),fade=c.createRadialGradient(64,64,1,64,64,64)
 fade.addColorStop(0,'#16190ed9');fade.addColorStop(1,'#16190e00')
 c.fillStyle=fade;c.fillRect(0,0,128,128)
 const shade=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:new T.CanvasTexture(canvas),transparent:true,depthWrite:false}),sites.length)
 sites.forEach(([x,z,h],i)=>{
  const size=h?6:3.1
  shade.setMatrixAt(i,new T.Matrix4().makeRotationX(-Math.PI/2).scale(new V(size,size,1)).setPosition(x,.015,z))
  if(h){
   const o=trunk(x,z,h)
   for(let j=0;j<19;j++){
    const u=j/19
    frond(o,2.4*j+i,2.8*(1-.6*u)*(.92+.26*rand()),.58+1.84*u,1.35-.61*u,true)
   }
  }
  for(let j=0;j<4;j++){
   const o=new V(x+.61*Math.cos(j*2.4),.03,z+.61*Math.sin(j*2.4))
   for(let f=0;f<9;f++)frond(o,f*.7+j,.51+.48*rand(),1+rand(),.92,false)
  }
 })
 const geom=new T.BufferGeometry()
 geom.setAttribute('position',new T.Float32BufferAttribute(P,3));geom.setAttribute('color',new T.Float32BufferAttribute(C,3))
 geom.setIndex(I);geom.computeVertexNormals()
 parent.add(shade,new T.Mesh(geom,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})))
}
