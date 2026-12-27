// Reuse the mansion's materials. Each visit replaces only the corridor geometry.
export function wandering({T,scene,mergeGeometries,mat,paper,grain,floorTex,carpet,oak,walnut,dark,gold,amber,soft,rain,sky:skyMap}){
 const {sin,cos,PI,abs,random,floor}=Math
 const root=new T.Group()
 scene.add(root)
 const wallpapers=[0x658776,0x704253,0x435d72].map(c=>mat(c,paper))
 const floorMat=mat(0xad9482,floorTex),rug=mat(0xcda57c,carpet),ink=mat(0x151115)
 const sky=new T.MeshBasicMaterial({map:skyMap,color:0x819eb3}),door=new T.MeshBasicMaterial({color:0xffdfa0})
 const glow=new T.MeshBasicMaterial({map:soft,transparent:true,depthWrite:false,color:0xffad52,blending:T.AdditiveBlending,opacity:.56})
 const lamp=new T.PointLight(0xffc889,0,7,1.7)
 scene.add(lamp)
 const pick=n=>floor(random()*n)
 const size=4.4,h=size/2,origin=110
 let route=[],end=0,last=-1,signature='',entry=20,active=false
 const data=new Map()
 function add(g,m,x,y,z,angle=0){
  if(g.index)g=g.toNonIndexed()
  g.rotateY(angle);g.translate(x,y,z)
  if(!data.has(m))data.set(m,[])
  data.get(m).push(g)
 }
 function box(x,y,z,w,b,d,m){add(new T.BoxGeometry(w,b,d),m,x,y,z)}
 function wall(x,z,dx,dz,m,kind){
  const angle=Math.atan2(-dx,-dz)
  function put(g,u,v,b,material){add(g,material,x+dx*(h-b)-dz*u,v,z+dz*(h-b)+dx*u,angle)}
  const B=(u,v,b,w,t,d,c)=>put(new T.BoxGeometry(w,t,d),u,v,b,c)
  B(0,2.31,-.075,size,4.62,.15,m)
  B(0,.64,.045,size,1.28,.09,walnut)
  for(const [y,t,d,c] of [[.1,.2,.18,dark],[1.27,.13,.19,oak],[1.37,.023,.21,gold],[4.44,.24,.24,oak],[4.25,.044,.19,gold]])
   B(0,y,d/2,size,t,d,c)
  for(let i=-2;i<=2;i++)B(i*.89,.68,.107,.056,.97,.04,dark)
  if(kind==='end'||kind==='start'){
   B(0,1.72,.14,2.61,3.44,.18,dark)
   B(0,1.61,.25,2.21,3.22,.05,kind==='end'?door:walnut)
   for(let s of [-1,1]){
    B(1.12*s,1.65,.31,.08,3.3,.11,gold)
    B(.55*s,1.61,.32,1.02,3.13,.08,kind==='end'?ink:oak)
    for(let y of [.87,2.36])B(.55*s,y,.381,.81,1.28,.055,walnut)
    put(new T.SphereGeometry(.083,10,7),s*.16,1.45,.48,gold)
   }
   B(0,3.38,.23,2.88,.16,.31,oak)
   B(0,3.62,.12,1.25,.2,.09,kind==='end'?door:amber)
   if(kind==='end'){
    put(new T.PlaneGeometry(2.8,4),0,1.61,.51,glow)
    put(new T.CircleGeometry(.4,36),0,2.44,.427,door)
    put(new T.TorusGeometry(.427,.054,8,36),0,2.44,.446,gold)
    B(0,2.44,.47,.04,.8,.04,oak);B(0,2.44,.47,.8,.04,.04,oak)
    B(0,.05,.428,2.22,.08,.05,door)
   }
  }else if(kind==='glass'){
   B(0,2.73,.12,2.68,2.62,.16,dark)
   B(0,2.73,.21,2.45,2.4,.03,sky)
   put(new T.PlaneGeometry(2.44,2.38),0,2.73,.228,rain)
   for(let i=-2;i<=2;i++)B(i*.45,2.73,.245,.046,2.44,.05,walnut)
   for(let i=-1;i<=1;i++)B(0,2.73+i*.67,.26,2.49,.055,.042,oak)
   B(0,1.48,.23,2.94,.14,.48,oak)
  }else if(kind==='portrait'){
   B(0,2.76,.084,1.69,2.14,.15,oak)
   B(0,2.76,.18,1.55,2,.06,gold)
   B(0,2.76,.23,1.47,1.92,.05,ink)
   put(new T.SphereGeometry(.38,16,10).scale(.84,1.18,.24),.07,3,.26,walnut)
   put(new T.SphereGeometry(.54,16,10).scale(1,.78,.16),0,2.27,.26,walnut)
  }else{
   B(0,2.26,.13,.21,.86,.22,oak)
   B(0,2.12,.34,.088,.08,.52,gold)
   put(new T.CylinderGeometry(.14,.25,.47,12),0,2.55,.51,amber)
   for(let y of [2.29,2.82])B(0,y,.51,.34,.054,.34,gold)
   put(new T.PlaneGeometry(3,3),0,2.53,.81,glow)
  }
 }
 function build(z){
  entry=z
  let key
  do{
   route=[[origin,14]]
   function leg(dx,dz,n){
    for(let i=0;i<n;i++){let [x,z]=route.at(-1);route.push([x+dx*size,z+dz*size])}
   }
   leg(1,0,1+pick(2))
   const bends=2+pick(3)
   for(let i=0;i<bends;i++){leg(0,pick(2)?1:-1,2+pick(2));leg(1,0,2+pick(2))}
   key=JSON.stringify(route)
  }while(key===signature)
  signature=key
  end=(last+1+pick(last<0?4:3))%4
  let style=pick(3)
  for(let i=0;i<route.length;i++){
   const [x,z]=route[i],prev=route[i-1],next=route[i+1]
   const turn=prev&&next&&abs(prev[0]-next[0])>1&&abs(prev[1]-next[1])>1
   if(turn)style=(style+1+pick(2))%3
   box(x,-.095,z,size,.19,size,floorMat)
   box(x,4.71,z,size,.18,size,dark)
   box(x,.012,z,size-.6,.024,size-.6,rug)
   for(let [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
    if([prev,next].some(a=>a&&abs(a[0]-x-dx*size)<.01&&abs(a[1]-z-dz*size)<.01)){
     box(x+dx*(h-.15),.012,z+dz*(h-.15),dx?.3:3.8,.024,dz?.3:3.8,rug)
     continue
    }
    const kind=!prev&&dx<0?'start':!next&&dx>0?'end':turn||pick(3)===0?'lamp':pick(3)?'portrait':'glass'
    wall(x,z,dx,dz,wallpapers[style],kind)
   }
   if(turn||i%3===0){
    box(x,4.17,z,.034,.9,.034,gold)
    add(new T.SphereGeometry(.245,14,9),amber,x,3.69,z)
    add(new T.CylinderGeometry(.37,.44,.1,16),gold,x,3.87,z)
   }
  }
  for(const [m,parts] of data){root.add(new T.Mesh(mergeGeometries(parts),m));for(const g of parts)g.dispose()}
  data.clear();active=true
 }
 function can(x,z,r=.49){
  const w=h-r
  return route.some(([a,b],i)=>{
   const [c,d]=route[i+1]||[a,b]
   return abs(x-(a+c)/2)<=w+abs(a-c)/2&&abs(z-(b+d)/2)<=w+abs(b-d)/2
  })
 }
 function stop(){
  for(const o of root.children)o.geometry.dispose()
  root.clear();lamp.intensity=0;active=false
 }
 function exit(p){
  if(p.x<origin-1.22)return [0,0,entry,PI/2]
  const [x,z]=route.at(-1)
  if(p.x<=x+1.22)return
  last=end
  return [[.76,0,3.86,-.187],[-11.65,4.1,34,0],[0,0,27.9,PI],[-12,0,14,-PI/2]][end]
 }
 function tick(t,p,flash){
  sky.color.setRGB(.55+flash,.64+flash,.78+flash)
  if(!active)return
  lamp.position.set(p.x,3.04,p.z)
  lamp.intensity=7+.31*sin(t*7)+.17*cos(17*t)+flash*7
 }
 return {get active(){return active},get path(){return route},build,can,exit,stop,tick}
}
