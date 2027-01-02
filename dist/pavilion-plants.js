import * as T from 'three'
// Seeded botanical meshes, batched by surface for the mobile renderer.
export function pavilionPlants(parent,sites,seed=6714){
 const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
 const V=T.Vector3,PI=Math.PI,tau=2*PI
 const bark={p:[],c:[],i:[]},leaf={p:[],c:[],i:[]}
 const greens=[0x35522e,0x45683b,0x54793d,0x6a884c,0x7f9b59,0x466443].map(x=>new T.Color(x))
 const barks=[0x554333,0x78604a,0x89705a,0x6b5944].map(x=>new T.Color(x))
 const vec=(x,y,z)=>new V(x,y,z)
 function put(g,v,c,m=1){const i=g.p.length/3;g.p.push(v.x,v.y,v.z);g.c.push(c.r*m,c.g*m,c.b*m);return i}
 function branch(a,b,r0,r1){
  const axis=b.clone().sub(a).normalize(),u=vec(0,1,0).cross(axis)
  if(u.lengthSq()<.001)u.set(1,0,0);else u.normalize()
  const v=axis.clone().cross(u),N=7,n=bark.p.length/3
  for(let j=0;j<2;j++)for(let i=0;i<N;i++){
   const t=i/N*tau,r=j?r1:r0,o=j?b:a
   put(bark,o.clone().addScaledVector(u,Math.cos(t)*r).addScaledVector(v,Math.sin(t)*r),barks[i%4],.86+rand()*.23)
  }
  for(let i=0;i<N;i++){const j=(i+1)%N;bark.i.push(n+i,n+j,n+N+i,n+j,n+N+j,n+N+i)}
 }
 function blade(base,tip,width,c,roll=0){
  const d=tip.clone().sub(base),u=vec(-d.z,roll,d.x).normalize(),m=base.clone().lerp(tip,.49),n=leaf.p.length/3
  put(leaf,base,c,.77);put(leaf,m.clone().addScaledVector(u,-width),c,.85)
  put(leaf,m.clone().add(vec(0,width*.27,0)),c,1.12);put(leaf,m.clone().addScaledVector(u,width),c,1.0);put(leaf,tip,c,1.08)
  leaf.i.push(n,n+1,n+2,n,n+2,n+3,n+1,n+4,n+2,n+2,n+4,n+3)
 }
 function crown(o,rx,ry,rz,count,scale){
  for(let i=0;i<count;i++){
   const a=rand()*tau,b=rand()*2-1,r=Math.cbrt(rand()),u=Math.sqrt(1-b*b)
   const p=o.clone().add(vec(Math.cos(a)*u*r*rx,b*r*ry,Math.sin(a)*u*r*rz))
   const q=rand()*tau,l=scale*(.75+rand()*.75)
   const tip=p.clone().add(vec(Math.cos(q)*l,(rand()-.4)*l*.8,Math.sin(q)*l))
   blade(p,tip,l*(.28+rand()*.19),greens[Math.floor(rand()*greens.length)],(rand()-.5)*l)
  }
 }
 function tree(o,h){
  const baseR=h*.039,knots=[o]
  for(let j=1;j<=11;j++){
   const f=j/11,p=o.clone().add(vec(Math.sin(f*3.9)*h*.055,h*f,Math.sin(f*5)*h*.027))
   branch(knots[j-1],p,baseR*(1-(j-1)/11)**.68+.012,baseR*(1-f)**.68+.009);knots.push(p)
  }
  for(let j=0;j<10;j++){
   const a=j*2.399+rand()*.38,root=knots[4+Math.floor(j*.6)],len=h*(.20+rand()*.15)*(1-j*.038)
   const d=vec(Math.cos(a),0,Math.sin(a)),mid=root.clone().addScaledVector(d,len*.51).add(vec(0,h*.11,0))
   const end=mid.clone().addScaledVector(d,len*.5).add(vec(0,h*(.07+rand()*.095),0))
   branch(root,mid,h*.016*(1-j*.045),h*.009);branch(mid,end,h*.009,.011)
   for(const turn of [-1,1]){
    const q=a+turn*(.7+rand()*.3),tip=mid.clone().add(vec(Math.cos(q)*len*.65,h*.18,Math.sin(q)*len*.65))
    branch(mid,tip,h*.006,.008)
    crown(tip,h*.155,h*.11,h*.145,155,h*.055)
   }
   crown(end,h*.19,h*.13,h*.17,280,h*.057)
  }
  crown(knots[11],h*.16,h*.13,h*.15,325,h*.052)
 }
 function foliage(o,h,kind){
  const leafy=kind==='fern'||kind==='grass'?12:15
  for(let j=0;j<leafy;j++){
   const a=j*2.399+rand()*.5,d=vec(Math.cos(a),0,Math.sin(a)),W=vec(-d.z,0,d.x)
   const length=h*(.65+rand()*.4),up=h*(.56+rand()*.45)
   const at=t=>o.clone().addScaledVector(d,length*t).add(vec(0,up*(1.9*t-1.34*t*t),0))
   const c=greens[(j+Math.floor(rand()*greens.length))%greens.length]
   if(kind==='fern'){
    for(let k=1;k<=11;k++){
     const t=k/12,p=at(t),w=length*.25*Math.sin(PI*t)**.7
     for(const s of [-1,1])blade(p,p.clone().addScaledVector(W,s*w).addScaledVector(d,w*.72).add(vec(0,-w*.19,0)),w*.23,c)
    }
   }else if(kind==='grass'){
    for(let k=1;k<6;k++){const p=at((k-1)/5),q=at(k/5);blade(p,q,h*.025*(1-k/6),c)}
   }else{
    const pivot=at(.38),end=at(1);branch(o,pivot,h*.009,h*.007);blade(pivot,end,h*.13,c,.15*h)
    const b=at(.28);for(const s of [-1,1])blade(b,at(.73).addScaledVector(W,s*h*.17),h*.095,c)
   }
  }
 }
 const shadow=document.createElement('canvas');shadow.width=shadow.height=64
 const cx=shadow.getContext('2d'),g=cx.createRadialGradient(32,32,0,32,32,30)
 g.addColorStop(0,'#182313b0');g.addColorStop(.5,'#18231362');g.addColorStop(1,'#18231300');cx.fillStyle=g;cx.fillRect(0,0,64,64)
 const shades=sites.filter(a=>a[4]==='tree'||a[4]==='shrub')
 const shade=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:new T.CanvasTexture(shadow),transparent:true,depthWrite:false}),shades.length)
 shades.forEach(([x,y,z,h,kind],i)=>{
  const s=kind==='tree'?h*.95:h*2
  shade.setMatrixAt(i,new T.Matrix4().makeRotationX(-PI/2).scale(vec(s,s,1)).setPosition(x,y+.011,z))
 })
 if(shades.length)parent.add(shade)
 for(const [x,y,z,h,kind] of sites){
  const o=vec(x,y,z)
  if(kind==='tree')tree(o,h)
  else if(kind==='shrub'){
   for(let j=0;j<5;j++){const a=j*2.399,p=o.clone().add(vec(Math.cos(a)*h*.22,h*.44,Math.sin(a)*h*.22));branch(o,p,h*.024,.012);crown(p,h*.42,h*.45,h*.41,150,h*.16)}
  }else if(kind==='flower'){
   foliage(o,h*.65,'grass')
   const colors=[0xe6c3a9,0xeadbb8,0xbb899a].map(x=>new T.Color(x))
   for(let j=0;j<13;j++){
    const a=j*2.4,r=h*.23*rand(),b=o.clone().add(vec(Math.cos(a)*r,0,Math.sin(a)*r)),t=b.clone().add(vec(Math.cos(a)*h*.13,h*(.54+rand()*.38),Math.sin(a)*h*.13))
    branch(b,t,.009,.006)
    for(let f=0;f<5;f++){const q=f*tau/5;blade(t,t.clone().add(vec(Math.cos(q)*h*.10,h*.025,Math.sin(q)*h*.10)),h*.043,colors[j%3])}
   }
  }else foliage(o,h,kind)
 }
 for(const [data,mat] of [[bark,new T.MeshLambertMaterial({vertexColors:true})],[leaf,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})]]){
  if(!data.i.length)continue
  const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(data.p,3));geometry.setAttribute('color',new T.Float32BufferAttribute(data.c,3));geometry.setIndex(data.i);geometry.computeVertexNormals();parent.add(new T.Mesh(geometry,mat))
 }
}
