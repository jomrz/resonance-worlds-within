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
 let seed=1,decorationSeed=1
 const layouts=[]
 const pick=n=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return floor(n*seed/4294967296)}
 const entrance=new T.Group(),extension=new T.Group(),view=new T.Vector3()
 let shifted=false,extended=false,steady=false,seen=false,away=0,notice='',until=0

 const ray=new T.MeshBasicMaterial({map:soft,transparent:true,depthWrite:false,blending:T.AdditiveBlending,color:0xa2d8ff,opacity:.28,side:T.DoubleSide})
 const velvet=mat(0x61263b,grain)
 const top=1.32
 function height(x){
  const run=x-route.at(-1)[0]+size+h
  return Math.max(0,Math.min(top,run*top/size))
 }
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
 function wall(x,z,dx,dz,m,kind,level=0){
  const angle=Math.atan2(-dx,-dz)
  function put(g,u,v,b,material){add(g,material,x+dx*(h-b)-dz*u,v+level,z+dz*(h-b)+dx*u,angle)}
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
   // Gathered velvet curtains, brass tiebacks and light falling on the runner.
   for(const side of [-1,1]){
    for(let j=0;j<5;j++){
     const u=side*(1.02+j*.092)
     B(u,2.85,.34+.068*cos(j*PI),.11,2.94,.115,velvet)
     B(u,4.19,.38,.12,.095,.155,gold)
    }
    B(1.2*side,2.08,.39,.48,.085,.23,gold)
   }
   put(new T.PlaneGeometry(3.1,3.7).rotateX(-PI/2),0,.044,1.91,ray)
   put(new T.PlaneGeometry(3.4,4.4).rotateX(-.65),0,1.94,1.65,ray)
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
 // Two connected side galleries branch off the first crossroads.
 const fork=origin+size,mid=14
 const blue=new T.MeshBasicMaterial({color:0x83e3ff})
 const rose=new T.MeshBasicMaterial({color:0xff7963})
 const runners=[mat(0x467798,carpet),mat(0xa73536,carpet)]
 const edges=[]
 function galleries(){
  edges.length=0
  for(const side of [-1,1]){
   const cold=side<0,tint=cold?blue:rose,runner=runners[cold?0:1]
   const a=mid+side*size,b=mid+2*side*size
   edges.push([fork,mid,fork,b],[fork,a,fork+size,a],[fork+size,a,fork+size,mid])
   for(const [x,z] of [[fork,a],[fork,b],[fork+size,a]]){
    box(x,-.095,z,size,.19,size,floorMat)
    box(x,4.71,z,size,.18,size,dark)
    box(x,.012,z,3.8,.024,3.8,runner)
    for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
     const open=x===fork?(z===a?(dx===1||dx===0):dz===-side):(dx===-1||dz===-side)
     if(open){
      box(x+dx*(h-.15),.012,z+dz*(h-.15),dx?.3:3.8,.024,dz?.3:3.8,runner)
      continue
     }
     const exit=z===b&&dz===side
     wall(x,z,dx,dz,wallpapers[cold?2:1],exit?'end':dx===-1||dz===side?(cold?'glass':'portrait'):'lamp')
    }
    box(x,4.13,z,.045,1,.045,gold)
    add(new T.SphereGeometry(.22,16,10),tint,x,3.62,z)
    add(new T.CylinderGeometry(.26,.34,.1,16),gold,x,3.82,z)
   }
   // The colored inlay runs across the threshold and continues to each door.
   for(const x of [fork,fork+size]){
    const z=mid+side*h
    box(x,.012,z-side*.15,3.8,.024,.3,runner)
    box(x,4.25,z,4.4,.73,.32,walnut)
    box(x,3.88,z,4.4,.06,.36,gold)
    for(const sign of [-1,1]){
     box(x+sign*2.09,1.93,z,.21,3.86,.32,oak)
     box(x+sign*2.09,2.55,z,.225,.42,.34,tint)
     for(const y of [2.33,2.77])box(x+sign*2.09,y,z,.28,.065,.39,gold)
     box(x+sign*2.09,2.55,z,.23,.028,.35,walnut)
    }
    box(x,.035,mid+side*1.33,.064,.015,1.72,tint)
    for(const sign of [-1,1])add(new T.BoxGeometry(.064,.015,.59),tint,x+.19*sign,.036,mid+side*1.55,-side*sign*.74)
   }
   for(const sign of [-1,1])box(fork+sign*1.26,.035,mid+side*5.35,.04,.016,6.28,tint)
   add(new T.TorusGeometry(.55,.045,8,36),tint,fork,2.44,b+side*1.68,side<0?0:PI)
  }
  for(const x of [fork,fork+size]){
   add(new T.TorusGeometry(.55,.035,8,44).rotateX(-PI/2),gold,x,.05,mid)
   box(x+1.34,.035,mid,1.6,.015,.06,amber)
  }
  flush(root)
 }
 function build(z){
  stop()
  entry=z;shifted=extended=steady=seen=false;away=until=0;notice=''
  seed=floor(random()*4294967296)
  decorationSeed=seed
  let key
  do{
   route=[[origin,14]]
   function leg(dx,dz,n){
    for(let i=0;i<n;i++){let [x,z]=route.at(-1);route.push([x+dx*size,z+dz*size])}
   }
   leg(1,0,3)
   const bends=2+pick(3)
   for(let i=0;i<bends;i++){leg(0,pick(2)?1:-1,2+pick(2));leg(1,0,2+pick(2))}
   key=JSON.stringify(route)
  }while(key===signature)
  signature=key
  end=(last+1+pick(last<0?4:3))%4
  const base=route
  // Mirror the unseen turns and move the first corner two bays farther away.
  const other=base.slice(0,3).concat([[origin+3*size,14],[origin+4*size,14]],base.slice(3).map(([x,b])=>[x+2*size,28-b]))
  for(const path of [base,other]){
   route=path
   const group=new T.Group()
   layouts.push({path,group})
   root.add(group);group.visible=path===base
   furnish(group,path===other)
  }
  // Cache the two optional bays and the detachable entrance before walking.
  root.add(entrance,extension);entrance.visible=true;extension.visible=false
  wall(origin,14,-1,0,wallpapers[pick(3)],'start')
  flush(entrance)
  route=[[origin-2*size,14],[origin-size,14],...base]
  furnish(extension,false,2)
  galleries()
  route=base;active=true
 }
 function furnish(group,alternate,offset=0){
  seed=decorationSeed
  let style=pick(3)
  for(let i=0;i<(offset||route.length);i++){
   const [x,z]=route[i],prev=route[i-1],next=route[i+1]
   const turn=prev&&next&&abs(prev[0]-next[0])>1&&abs(prev[1]-next[1])>1
   if(turn)style=(style+1+pick(2))%3
   const stair=i===route.length-2,landing=i===route.length-1
   const level=landing?top:0
   if(stair){
    for(let j=0;j<12;j++){
     const a=x-h+(j+.5)*size/12,y=top*(j+1)/12
     box(a,y/2-.01,z,size/12,y+.02,size,oak)
     box(a,y+.012,z,size/12,.024,2.3,rug)
     box(a-size/24+.018,y+.027,z,.035,.014,2.36,gold)
    }
    for(const side of [-1,1]){
     for(let j=0;j<=6;j++){
      const a=x-h+j*size/6,y=j*top/6
      box(a,y+.51,z+side*1.75,.065,1.06,.065,gold)
     }
     add(new T.BoxGeometry(Math.hypot(size,top),.08,.1).rotateZ(Math.atan2(top,size)),oak,x,1.05+top/2,z+side*1.75)
    }
   }else box(x,level-.095,z,size,.19,size,floorMat)
   box(x,4.71+level,z,size,.18,size,dark)
   if(landing)box(x-h,4.62+top/2,z,.18,top,size,walnut)
   if(!stair)box(x,.012+level,z,size-.6,.024,size-.6,rug)
   for(let [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
    if(!offset&&(i===1||i===2)&&dz)continue
    if([prev,next].some(a=>a&&abs(a[0]-x-dx*size)<.01&&abs(a[1]-z-dz*size)<.01)){
     if(!stair)box(x+dx*(h-.15),.012+level,z+dz*(h-.15),dx?.3:3.8,.024,dz?.3:3.8,rug)
     continue
    }
    if(!offset&&!prev&&dx<0){
     box(x-h+.15,.012,z,.3,.024,3.8,rug);continue
    }
    let detail=!prev&&dx<0?'start':!next&&dx>0?'end':turn||pick(3)===0?'lamp':pick(3)?'portrait':'glass'
    if(!offset&&i===3&&dx===1)detail='glass'
    if(alternate&&i===5&&dx===1)detail='portrait'
    if(stair)detail='lamp'
    if(landing&&dz)detail='portrait'
    wall(x,z,dx,dz,wallpapers[style],detail,level)
   }
   if(!stair&&!landing&&(turn||(i-offset)%3===0)){
    box(x,4.17,z,.034,.9,.034,gold)
    add(new T.SphereGeometry(.245,14,9),amber,x,3.69,z)
    add(new T.CylinderGeometry(.37,.44,.1,16),gold,x,3.87,z)
   }
  }
  flush(group)
 }
 function flush(group){
  for(const [m,parts] of data){group.add(new T.Mesh(mergeGeometries(parts),m));for(const g of parts)g.dispose()}
  data.clear()
 }
 function can(x,z,r=.49){
  const w=h-r
  if(x>route.at(-1)[0]-size-h-r&&x<route.at(-1)[0]-h+r&&abs(z-route.at(-1)[1])>1.77-r)return false
  for(const [a,b,c,d] of edges)if(abs(x-(a+c)/2)<=w+abs(a-c)/2&&abs(z-(b+d)/2)<=w+abs(b-d)/2)return true
  return route.some(([a,b],i)=>{
   const [c,d]=route[i+1]||[a,b]
   return abs(x-(a+c)/2)<=w+abs(a-c)/2&&abs(z-(b+d)/2)<=w+abs(b-d)/2
  })
 }
 function stop(){
  edges.length=0;root.traverse(o=>o.geometry?.dispose());layouts.length=0;entrance.clear();extension.clear()
  root.clear();lamp.intensity=0;active=false
 }
 function exit(p){
  if(abs(p.x-fork)<1.18&&abs(p.z-mid)>2*size+1.22){
   return p.z<mid?[-11.65,4.1,34,0]:[0,0,27.9,PI]
  }
  if(p.x<route[0][0]-1.22)return [0,0,entry,PI/2]
  const [x,z]=route.at(-1)
  if(p.x<=x+1.22)return
  if(steady)end=0
  last=end
  return [[.76,0,3.86,-.187],[-11.65,4.1,34,0],[0,0,27.9,PI],[-12,0,14,-PI/2]][end]
 }
 function update(t,dt,p,cam,hz){
  if(!active)return
  steady=abs(hz-4)<.21
  door.color.setHex(steady?0x92fff1:0xffdfa0)
  if(steady){away=until=0;return}
  cam.getWorldDirection(view)
  if(view.x>.65&&p.x<origin+5)seen=true
  // Only change bays behind the camera plane. Never move the current floor.
  const blind=abs(p.z-mid)<1.9&&seen&&!extended&&!shifted&&p.x<origin+5&&view.x<-.88&&cam.position.x<origin+5.7
  away=blind?away+dt:0
  if(away>.24){
   shifted=true;layouts[0].group.visible=false;layouts[1].group.visible=true
   route=layouts[1].path
   notice='The far window has vanished';until=t+2.2
  }
  if(!extended&&p.x>origin+9&&view.x>.75&&cam.position.x>origin+4.6){
   extended=true
   // The player is past the first two bays. Move the entry and replace its door with an open corridor.
   entrance.visible=false;extension.visible=true
   route=[[origin-2*size,14],[origin-size,14],...route]
   notice='The door seems farther away';until=t+2.3
  }
 }
 function hint(t,p){
  if(p.x<fork+size+h&&p.x>origin-h){
   if(abs(p.z-mid)>2.05)return p.z<mid?'Blue gallery · Round Window':'Red gallery · Grand Stair Hall'
   if(t>=until)return 'Blue · Window  /  Gold · Stairs  /  Red · Hall'
  }
  if(t<until&&!steady)return notice
  if(p.x>route.at(-1)[0]-size*1.7)return steady?'The stairs return to the Green Study':'The stairs lead somewhere familiar'
  if(steady)return '4 Hz · The hall holds still'
  if(!extended&&!shifted&&p.x<origin+2)return 'Look back at the door, then turn around'
  return ''
 }
 function tick(t,p,flash){
  sky.color.setRGB(.55+flash,.64+flash,.78+flash)
  if(!active)return
  ray.opacity=.24+.055*sin(t*.81)+flash*.19
  lamp.position.set(p.x,3.04,p.z)
  lamp.intensity=7+.31*sin(t*7)+.17*cos(17*t)+flash*7
 }
 return {height,update,hint,get active(){return active},get path(){return route},build,can,exit,stop,tick}
}
