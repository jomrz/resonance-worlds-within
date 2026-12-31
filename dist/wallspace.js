// Behind the lath. Both routes share the timber at the foot of the old ramp.
export function wallspace({T,scene,box,obj,rod,mat,texture,glow,soft,block,grit,L}){
 const {PI,sin,cos,max,min,abs}=Math,clamp=T.MathUtils.clamp
 let state=941
 const rnd=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
 const between=(v,a,b)=>v>=a&&v<=b
 const rise=z=>L*clamp((z-15.35)/11.65,0,1)
 const pitch=Math.atan2(L,11.65)
 // Sawn grain, wind checks, nail stains and occasional knots.
 function timber(vertical){
  return texture(768,768,(c,w,h)=>{
   if(vertical){c.translate(w,0);c.rotate(PI/2)}
   c.fillStyle='#94765a';c.fillRect(0,0,w,h)
   const knots=Array.from({length:3},()=>[95+rnd()*570,55+rnd()*650,10+rnd()*16])
   for(let j=0;j<1750;j++){
    let x=rnd()*1040-255,y=rnd()*h,l=18+rnd()*410
    c.beginPath()
    for(let u=x;u<x+l;u+=9){
     let v=y+2*sin(u*.016+y*.04)+1.7*sin(u*.042+y*.008)+rnd()*1.1
     for(let [a,b,r] of knots)v+=(y-b)*1.7*Math.exp(-((u-a)**2/4300+(y-b)**2/(r*r*3)))
     c.lineTo(u,v)
    }
    c.strokeStyle=j%4?'#1e171228':'#fce0b72e';c.lineWidth=.34+rnd()*1.35;c.stroke()
   }
   for(let [a,b,r] of knots){
    for(let i=10;i>=1;i--){
     c.beginPath();c.ellipse(a,b,r*.29*i,r*.112*i,-.06,0,PI*2)
     c.fillStyle=i<4?'#281a1577':'#33231815';c.fill()
    }
   }
   for(let i=0;i<34;i++){
    let x=rnd()*w,y=rnd()*h
    c.fillStyle='#21191188';c.beginPath();c.moveTo(x,y);c.lineTo(x+180*rnd(),y+2);c.lineTo(x-90*rnd(),y+2);c.fill()
   }
   grit(c,w,h,62000)
   const g=c.createLinearGradient(0,0,0,h)
   for(let [f,color] of [[0,'#19140fd9'],[.06,'#1e191430'],[.6,'#e8dab214'],[.93,'#19140f2a'],[1,'#14100cb9']])g.addColorStop(f,color)
   c.fillStyle=g;c.fillRect(0,0,w,h)
  })
 }
 const plank=timber(false),upright=timber(true)
 const raw=mat(0x978779,plank),post=mat(0x706559,upright),bleached=mat(0xd1bc9c,plank),joist=mat(0x594f46,upright)
 const iron=mat(0x312725),cord=mat(0x221d1b),rust=mat(0x614132),black=mat(0x100f13)
 const plaster=mat(0xa39985,texture(512,512,(c,w,h)=>{
  c.fillStyle='#887d69';c.fillRect(0,0,w,h)
  for(let j=0;j<1200;j++){
   c.fillStyle=j%2?'#443a2a11':'#ede0bd09';c.beginPath();c.arc(rnd()*w,rnd()*h,1+rnd()*26,0,PI*2);c.fill()
  }
  grit(c,w,h,74000)
 },2,2))
 const chalk=mat(0x928372),ash=mat(0x5c5041)
 function wall(x,z,w,d,top,bottom=-.1,m=post){
  box(x,(top+bottom)/2,z,w,top-bottom,d,m);block(x,z,w,d,top,bottom)
 }
 function slice(x,z,w,d,h,ang=0,m=raw){
  obj(new T.BoxGeometry(w,.22,d),m,x,h-.11,z,-ang)
 }
 function splitWall(x,lo,hi,openings,m){
  let last=lo
  for(let [a,b,lintel] of openings){
   if(a>last)wall(x,(a+last)/2,.21,a-last,8.5,-.35,m)
   wall(x,(a+b)/2,.21,b-a,8.5,lintel,m)
   last=b
  }
  if(hi>last)wall(x,(last+hi)/2,.21,hi-last,8.5,-.35,m)
 }
 function wire(a,b,sag,r,m){
  const p=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-sag*4*t*(1-t),a[2]+(b[2]-a[2])*t]
  for(let j=0;j<14;j++)rod(p(j/14),p((j+1)/14),r,m,6)
 }
 function spike(x,y,z,size,dir){
  const end=[x+dir*size,y-.066,z+.02],tip=[x+dir*size*1.23,y-.095,z+.035]
  rod([x,y,z],end,.027,rust);rod(end,tip,.012,iron)
 }
 // The first opening leads to a fork, not a finished hallway.
 box(-12.9,-.11,14,20.2,.22,2.7,raw)
 wall(-12.9,12.55,20.2,.2,8.5,-.1,plaster)
 wall(-6.8,15.45,8,.2,3.55,-.1,plaster)
 box(-8.36,3.29,14,11.28,.26,3,joist)
 splitWall(-14.08,12.65,30.4,[[12.65,15.35,3.13],[23,25.6,2.49],[27.42,30.18,7.13]],post)
 // Short opening below the original plank, separate from the landing above.
 wall(-14.08,28.8,.21,2.76,L,-.32)
 splitWall(-10.78,15.35,26.99,[[23,25.6,2.49]],plaster)
 for(let i=0;i<3;i++)slice(-13.45+1.075*i,21.175,1.076,Math.hypot(11.65,L)+.06,L/2,pitch,i===1?raw:joist)
 obj(new T.BoxGeometry(3.5,.23,12.7),post,-12.4,L/2+3.24,21.175,-pitch)
 for(let z of [16.18,18.92,22.54,26.1]){
  const y=rise(z)
  for(let s of [-1,1])box(-12.39+s*1.49,y+1.52,z,.22,3.38,.32,post)
  box(-12.39,y+2.98,z,3.25,.32,.32,raw)
 }
 wire([-13.61,3,15.2],[-13.55,5.53,22.8],.67,.036,cord)
 wire([-13.55,5.53,22.8],[-13.66,7.01,27.2],.31,.033,cord)
 for(let x of [-4.1,-6.82,-10.34]){
  box(x,1.56,12.76,.22,3.2,.23,post);box(x,3,14,.29,.28,2.9,raw)
 }
 // West cavity. The two edges are passable, the centre falls away.
 box(-18.54,8.56,21.4,9.26,.24,18.3,joist)
 box(-18.54,-6.68,21.4,9.26,.25,18.3,black)
 // A room just beyond the broken lath. Leave a deep reveal at both holes.
 block(-23.1,21.5,.2,18,8.6,-7)
 for(const [lo,hi] of [[-7,1.48],[4.12,4.42],[6.93,8.6]])box(-23.1,(hi+lo)/2,21.5,.2,hi-lo,18,black)
 for(const [lo,hi,y,h] of [[12.5,16.7,2.8,2.64],[19.58,30.5,2.8,2.64],[12.5,23,5.675,2.51],[25.86,30.5,5.675,2.51]])
  box(-23.1,y,(lo+hi)/2,.2,h,hi-lo,black)
 const velvet=mat(0x23473e),brass=mat(0xa57941,plank,24)
 const sky=glow(0xd4f1fc),shade=glow(0xffbe69)
 box(-27,4,21.5,.2,8.6,18,velvet)
 for(let z of [12.57,30.4])box(-25,4,z,4,8.6,.15,black)
 for(let y of [.06,8.25])box(-25,y,21.5,4,.2,18,post)
 box(-26.84,3.38,18.2,.06,5.22,4.5,sky)
 for(let z of [15.92,17.45,18.94,20.48])box(-26.71,3.38,z,.16,5.42,.094,post)
 for(let y of [.72,2.19,3.5,4.78,6.04])box(-26.67,y,18.2,.1,.085,4.65,raw)
 for(let s of [-1,1])for(let j=0;j<7;j++){
  const z=18.2+s*(1.57+j*.16)
  rod([-26.3+.13*sin(j*2),.3,z+s*.51],[-26.32+.13*sin(j*2),6.28,z],.15,j%2?velvet:joist,9)
 }
 box(-25.35,4.44,24.31,2.84,.22,5.46,raw)
 rod([-25,4.5,24.52],[-25,5.8,24.52],.062,brass)
 for(let [y,r,h] of [[5.11,.39,.11],[5.21,.24,.13],[5.8,.13,.14],[6.78,.066,.14]])
  obj(new T.CylinderGeometry(r*.83,r,h,22),brass,-25,y-.5,24.52)
 obj(new T.CylinderGeometry(.34,.78,.71,28),shade,-25,5.84,24.52)
 for(let y of [6,6.68])obj(new T.TorusGeometry(y===6?.78:.34,.029,6,28),brass,-25,y-.5,24.52,PI/2)
 for(let j=0;j<5;j++){
  box(-24.76,4.66+j*.215,23.21,1.06,.208,1.38,j%2?rust:velvet,j*.07)
  box(-24.22,4.66+j*.215,23.21,.024,.135,1.17-j*.022,chalk,j*.07)
 }
 // A silhouette crosses the far side of the window, never entering the passage.
 const visitor=new T.Group()
 for(let [y,r,h] of [[3.54,.31,.41],[3.15,.205,.36],[2.65,.55,.39]]){
  const shape=new T.Mesh(new T.SphereGeometry(1,14,10),black)
  shape.scale.set(r,h,r);shape.position.y=y;visitor.add(shape)
 }
 for(let [y,r,h] of [[3.77,.58,.055],[3.91,.35,.26]]){
  const hat=new T.Mesh(new T.CylinderGeometry(r*.89,r,h,24),black)
  hat.position.y=y;hat.rotation.x=-.09;visitor.add(hat)
 }
 const coat=new T.Mesh(new T.CylinderGeometry(.53,.71,2.53,18),black)
 coat.position.y=1.38;visitor.add(coat);scene.add(visitor)
 const spill=new T.PointLight(0xffc17a,0,4.8,1.6)
 scene.add(spill)

 wall(-18.57,30.45,9.2,.21,8.6,-7,plaster)
 box(-18.52,-3.24,15.42,9,.17+6.4,.18,joist)
 box(-18.53,-3.23,27.05,9.01,6.3,.16,joist)
 const length=Math.hypot(11.65,L)
 slice(-21.65,21.175,2.7,length+.07,L/2,pitch,joist)
 obj(new T.BoxGeometry(2.67,.51,length),post,-21.65,L/2-.44,21.175,-pitch)
 box(-18.54,L-.16,28.69,9.12,.32,3.38,raw)
 box(-15.72,-.17,20.49,3.13,.34,10.3,joist)
 box(-10.34,-.16,24.3,7.72,.32,2.6,raw)
 wall(-10.38,22.9,7.78,.2,2.52,-.25,plaster)
 wall(-11.45,25.7,5.26,.2,2.52,-.25,raw)
 wall(-6.37,24.47,.22,3.16,2.57,-.1,joist)
 wall(-9.1,25.87,.2,.55,2.57,-.1,post)
 box(-8.51,2.62,24.39,4.27,.24,3.3,post)
 box(-11.96,-.4,21.1,4,.14,3.49,black)
 box(-15.68,1.3,25.73,3.15,2.66,.24,raw)
 box(-15.69,2.69,24.33,3.25,.22,2.85,joist)
 // Old lath: a few broken ends reveal the light behind the plaster.
 for(let j=0;j<29;j++){
  const y=-2.62+j*.388
  const split=(j>=11&&j<=17)||(j>=19&&j<=24)
  const middle=j<19?18.14:24.43,missing=split?.54+1.18*sin(PI*(j<19?(j-11)/6:(j-19)/5))+.86*rnd():0
  const a=middle-missing*.49,b=middle+missing*.51
  for(const [l,r] of [[12.6,a],[b,30.35]]){
   if(r-l>.1)box(-22.88,y,(l+r)/2,.14,.313+rnd()*.058,r-l,rnd()>.44?raw:joist)
  }

  if(!split&&j%4===0)box(-22.97,y-.181,21,.02,.052,14.2,plaster)
 }
 for(let z of [13.2,15.48,19.61,22.52,26.29,29.73]){
  box(-22.65,.96,z,.38,15.07,.43,post)
  if(z>15&&z<27)spike(-22.43,rise(z)+1.52,z,.36,1)
 }
 for(const z of [15.9,19.97,23.31,26.41]){
  box(-18.61,.94,z,.45,15,.5,post)
  box(-18.64,7.99,z,8.53,.53,.42,joist)
  box(-18.65,-1.17,z,8.55,.52,.58,joist)
 }
 for(let j=0;j<3;j++){
  let z=16.12+j*3.48
  rod([-18.61,-1.23,z],[-18.6,5.93,z+3.72],.144,raw,4)
 }
 // Crumbling plaster keys, bare wire and an iron waste pipe.
 for(let j=0;j<59;j++){
  let z=15.5+rnd()*11.4
  box(-14.217,rnd()*4.12+3.9,z,.076,.055+rnd()*.078,.19+rnd()*.99,plaster)
 }
 for(let j=0;j<2;j++){
  let x=-18.15+j*.28
  wire([x,7.76,13],[x,4.18,20],1.26+j*.34,.041,cord)
  wire([x,4.18,20],[x,7.6,29.9],.74+j*.28,.042,j?rust:cord)
 }
 rod([-19.4,-6.5,24.4],[-19.4,8.46,24.4],.279,iron,14)
 for(let y of [-2,.25,4.1,7.7])rod([-19.4,y,24.4],[-19.4,y+.21,24.4],.35,rust,14)
 wire([-14.6,5.4,17.5],[-14.6,3.25,22.8],.77,.048,iron)
 for(let j=0;j<4;j++)spike(-14.19,1.24+j*.14,18.72+j*.23,.3+rnd()*.24,-1)

 // Broken plaster and end grain collect along the edges, leaving long quiet stretches.
 for(let i=0;i<146;i++){
  const high=i<73,z=15.54+rnd()*10.96,y=high?rise(z):0
  const x=high?-22.44+rnd()*.58:-14.35-rnd()*.66
  const scale=(.024+.125*rnd()**3)*(1+.54*sin(z*2.72))
  const g=new T.DodecahedronGeometry(scale,0).scale(1,.35+rnd()*.45,1.2)
  obj(g,[ash,chalk,raw,plaster][i%4],x,y+.011,z,-.09,rnd()*3,rnd()*.37)
 }
 for(let i=0;i<41;i++){
  let x=-13.68+rnd()*10.24,z=12.77+rnd()*.4
  obj(new T.BoxGeometry(.04+rnd()*.42,.047,.055),i%4?ash:chalk,x,.02,z,.1,rnd()*2.8,.1)
 }
 // Strands sag between the timber and joist ends.
 const threads=[]
 function web(x,y,z,s,dir){
  let ends=[]
  for(let i=0;i<10;i++){
   const f=i/9
   const end=[x+s*f*dir,y-s*(1-f)*1.19,z+.21*sin(PI*f)]
   ends.push(end);threads.push(x,y,z,...end)
  }
  for(let j=1;j<7;j++)for(let i=0;i<9;i++){
   if(rnd()<.32)continue
   const pt=k=>ends[k].map((v,n)=>[x,y,z][n]+(v-[x,y,z][n])*j/7)
   threads.push(...pt(i),...pt(i+1))
  }
 }
 web(-22.39,7.64,26.21,2.27,1);web(-14.23,2.54,22.88,.92,-1)
 web(-10.18,2.99,12.88,1.21,1);web(-18.35,7.68,19.97,1.9,1)
 const lines=new T.BufferGeometry()
 lines.setAttribute('position',new T.Float32BufferAttribute(threads,3))
 const webs=new T.LineSegments(lines,new T.LineBasicMaterial({color:0xc0bcaa,transparent:true,opacity:.18,depthWrite:false}))
 scene.add(webs)
 // Occlusion along the sills and in the stray piles of plaster.
 const occlusion=new T.MeshBasicMaterial({map:soft,color:0x0d0705,transparent:true,depthWrite:false,opacity:.69})
 function contact(x,z,w,d,y=0,slope=0){
  obj(new T.PlaneGeometry(w,d),occlusion,x,y+.014,z,-PI/2-slope)
 }
 for(let i=0;i<18;i++){
  const z=15.88+i*.54
  contact(-14.58,z,1.47,1.66)
  contact(-22.36,z,1.18,1.85,rise(z),pitch)
 }
 for(const x of [-4.1,-6.82,-10.34,-12.1,-15.8])contact(x,13.12,3.6,1.46)
 for(let x=-13.5;x< -7;x+=1.2)contact(x,23.31,3.3,.98)
 // A lost four-hole coat button with its thread still attached.
 const enamel=mat(0x4f6560,null,28),floss=mat(0xc9ab83)
 const bx=-16.3,bz=14.9
 contact(bx,bz,1.68,1.46)
 obj(new T.CylinderGeometry(.447,.426,.087,36),enamel,bx,.049,bz)
 obj(new T.TorusGeometry(.392,.044,8,36),enamel,bx,.099,bz,PI/2)
 for(let u of [-1,1])for(let v of [-1,1])
  obj(new T.CircleGeometry(.055,12),black,bx+u*.105,.095,bz+v*.105,-PI/2)
 const strand=points=>obj(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),42,.014,5,false),floss,0,0,0)
 strand([[bx-.105,.096,bz-.105],[bx,.13,bz],[bx+.105,.096,bz+.105]])
 strand([[bx-.105,.096,bz+.105],[bx,.146,bz],[bx+.105,.096,bz-.105],[bx+.34,.15,bz-.23],[-15.55,.025,14.19],[-15.18,.023,14.42],[-15.66,.022,14.52],[-15.82,.022,13.96],[-15.28,.021,13.61]])
 for(let [x,z] of [[-14.74,20.42],[-8.21,23.48],[-11.72,13.06]]){
  contact(x,z,1.25,.72)
  rod([x,.005,z],[x,.081,z],.123,rust,12)
  rod([x,.082,z],[x,.103,z],.099,brass,12)
  box(x,.105,z,.18,.01,.023,iron,.68)
 }
 // Oblique shafts terminate on the board. Fade out at both ends.
 const veil=texture(128,128,(c,w,h)=>{
  for(let j=0;j<h;j++){
   let g=c.createLinearGradient(0,0,w,0)
   for(let k of [0,.22,.48,.8,1])g.addColorStop(k,'rgba(255,255,255,'+(sin(PI*k)*sin(PI*j/h)**.6)+')')
   c.fillStyle=g;c.fillRect(0,j,w,1)
  }
 })
 // Slits of light, projected onto the pitched board only.
 const beamMat=(color,opacity)=>new T.MeshBasicMaterial({map:soft,color,opacity,transparent:true,blending:T.AdditiveBlending,depthWrite:false})
 for(let [z,color] of [[18.14,0xb2d9f4],[24.43,0xffd085]]){
  const ray=beamMat(color,.145);ray.map=veil;ray.side=T.DoubleSide
  const g=new T.PlaneGeometry(1,1),pos=g.attributes.position
  for(let i=0;i<4;i++){
   const front=i<2,a=z+(i%2?1:-1)*(front?.54:.91)+(front?0:.27)
   pos.setXYZ(i,front?-22.78:-20.46,rise(a)+(front?1.87:.045),a)
  }
  scene.add(new T.Mesh(g,ray))
  for(let i=-2;i<=2;i++){
   const a=z+i*.206,w=1.4+rnd()*.92
   let spot=new T.Mesh(new T.PlaneGeometry(w,.14+rnd()*.29),beamMat(color,.39))
   spot.rotation.x=-PI/2-pitch;spot.position.set(-21.71,rise(a)+.02,a);scene.add(spot)
  }
  const halo=new T.Sprite(new T.SpriteMaterial({map:soft,color,blending:T.AdditiveBlending,opacity:.32,depthWrite:false}))
  halo.position.set(-22.69,rise(z)+1.44,z);halo.scale.set(3.4,3.74,1);scene.add(halo)
 }
 const coords=[]
 for(let i=0;i<610;i++){
  let z=13+rnd()*16
  coords.push(-22.55+rnd()*7.93,rnd()*7.7,z)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(coords,3))
 const motes=new T.Points(geo,new T.PointsMaterial({size:.042,transparent:true,opacity:.57,map:soft,color:0xefd6ad,depthWrite:false}))
 scene.add(motes)
 function tick(t,p){
  const phase=(t+1)%19
  visitor.visible=p.x< -7&&phase<4.8
  visitor.position.set(-26.06,.07*sin(t*6),15.13+phase*1.29)
  const warm=p.z>21.3
  spill.position.set(-22.48,warm?5.19:2.58,warm?24.43:18.14)
  spill.color.setHex(warm?0xffb855:0xb4dfff)
  spill.intensity=6.2*T.MathUtils.smoothstep(-p.x,15,20)*min(1,abs(p.z-21.3)*.65)*(warm?1+.034*sin(t*4):1)
  motes.visible=webs.visible=p.x< -2
  motes.position.set(.18*sin(t*.24),.28*sin(t*.16),.19*cos(t*.34))
 }
 // At the crossing the same coordinates have two different floors.
 const below=(x,z,y)=>x< -6.43&&x> -17.36&&between(z,22.65,26.02)&&y<1.58
 const outer=(x,z)=>x< -13.56&&z<=30.39
 function floor(x,z,y){
  if(below(x,z,y))return 0
  if(x< -14)return x< -19||z>=27?rise(z):0
  return null
 }
 function contains(x,z,y,r){
  const rect=(a,b,c,d)=>between(x,a+r,b-r)&&between(z,c+r,d-r)
  if(below(x,z,y))return rect(-17.28,-6.48,23,25.6)||rect(-8.93,-6.48,23,27)||rect(-17.28,-14.19,12.65,25.6)
  if(!outer(x,z))return null
  return rect(-22.66,-12.4,12.65,15.35)||
   rect(-22.46,-20.31,12.65,30.31)||
   rect(-17.28,-14.19,12.65,25.6)||
   (y>3.12&&rect(-22.66,-12.5,27,30.31))
 }
 function clips(x,y,z){
  if(below(x,z,y)||between(z,22.94,25.69)&&between(x,-17.29,-6.46)&&y<2.5){
   if(x> -14.18&&x< -10.63&&y>rise(z)-.34)return true
   return y<.15||y>2.31||contains(x,z,0,.09)===false
  }
  if(!outer(x,z))return null
  if(y<.16||y>7.9||x< -22.34||z>30.12||z<12.91)return true
  if(z>=27&&y<L+.13)return true
  if(x< -20.18&&y<rise(z)+.16)return true
  if(x> -14.25&&between(z,15.35,27.4)&&y<2.65)return true
  return false
 }
 return {contains,floor,clips,tick,below}
}
