import {wallspace} from './wallspace.js?v=56'
// The west wall of the stair hall doubles as the inside of the mouse room.
export function mansion({T,box,ball,rod,cyl,obj,mat,texture,grit,block,shade,lamp,glow,aura,oak,walnut,dark,gold,metal,amber,linen,grain,floorTex,carpet,paper,soft,scene}){
 const {PI,sin,cos,abs,min,max,floor}=Math,L=4.1,tau=2*PI,clamp=T.MathUtils.clamp
 const floorMat=mat(0xc3a486,floorTex,14),pine=mat(0xe3c18a,grain),green=mat(0x29504a),wine=mat(0x762d27),cream=mat(0xd4bc90),rug=mat(0xd8af97,carpet)
 const pattern=paper.clone();pattern.repeat.set(9,3);pattern.needsUpdate=true
 const silk=mat(0xd9c6ac,pattern),plaster=mat(0xb69d79),light=glow(0xffebbc)
 function solid(x,y,z,w,h,d,m){box(x,y,z,w,h,d,m);block(x,z,w,d,y+h/2,y-h/2)}
 function arch(x,y,z,w,h,m=oak){
  for(let s of [-1,1]){
   box(x+s*w/2,y+h/2,z,.19,h,.31,m)
   box(x+s*w/2,y+.27,z,.29,.54,.39,dark)
   box(x+s*w/2,y+h-.16,z,.36,.16,.43,gold)
  }
  box(x,y+h,z,w+.43,.26,.4,m);box(x,y+h+.15,z,w+.62,.07,.48,gold)
 }
 function sideWall(x,a,b,y,h,sign,m=silk){
  let z=(a+b)/2,d=b-a
  solid(x,y+h/2,z,.2,h,d,m)
  for(let [dy,t,w,mt] of [[.7,1.4,.15,walnut],[.12,.24,.29,dark],[1.39,.13,.29,oak],[1.49,.03,.32,gold],[h-.15,.3,.32,oak],[h-.35,.06,.38,gold]])
   box(x+sign*.09,y+dy,z,w,t,d,mt)
  for(let i=a+.22;i<b;i+=1.05)box(x+sign*.19,y+.77,i,.09,1.09,.075,dark)
 }
 function glowPool(x,y,z,w,d,col,opacity){
  let o=shade(x,y,z,w,d);o.material.color.setHex(col);o.material.opacity=opacity;o.material.blending=T.AdditiveBlending
 }
 function lantern(x,y,z){
  cyl(x,y,z,.146,.39,amber,.18,8)
  for(let s of [-1,1])cyl(x,y+s*.22,z,.187,.055,gold)
  cyl(x,y-.42,z,.036,.39,metal);aura(x,y,z,1.65,0xffb15a,.37)
 }
 // Study doorway and runner
 arch(0,0,8,2.76,3.55)
 for(let s of [-1,1]){
  solid(s*2.1,1.8,8.14,1.5,3.6,.2,walnut)
  solid(s*2.8,2.45,26,2.1,4.9,.2,silk)
  for(let [a,b] of s<0?[[8,12.65],[15.35,26]]:[[8,26]])sideWall(s*2.8,a,b,0,5,-s)
  for(let z of [10,18,24]){
   rod([s*2.6,1.97,z],[s*2.27,1.97,z],.045,gold);lantern(s*2.27,2.4,z)
  }
 }
 box(0,-.11,17,5.6,.22,18,floorMat);box(0,5.1,17,5.7,.2,18,dark)
 solid(0,4.29,8.15,5.6,1.42,.21,walnut)
 solid(0,4.55,26,3.61,.9,.2,silk);arch(0,0,26,3.55,4.05)
 for(let s of [-1,1]){
  for(let i=0;i<60;i++){
   const z=8.2+i*.296
   box(s*1.17,.034,z,.056,.009,.22,i%5?wine:gold)
  }
  for(let i=0;i<15;i++){
   const z=8.6+i*1.14
   box(s*2.55,4.72,z,.26,.17,.44,oak)
   box(s*2.53,4.61,z,.29,.046,.46,gold)
  }
 }
 for(let z of [10.25,14.75,19.25,23.75]){
  box(0,.015,z,2.46,.03,4.5,rug);box(0,4.83,z,5.6,.26,.24,oak)
  for(let s of [-1,1])box(s*2.52,4.5,z,.23,.9,.24,oak)
 }
 // Framed cameos along the east wall
 const cameo=texture(256,384,(c,w,h)=>{
  c.fillStyle='#36221d';c.fillRect(0,0,w,h);c.fillStyle='#b99963'
  c.beginPath();c.ellipse(128,192,109,171,0,0,tau);c.fill()
  c.fillStyle='#29201e';c.fill(new Path2D('M43 277 Q55 246 103 235 L104 216 Q57 173 76 124 C102 62 181 96 179 144 L195 172 L181 177 Q185 214 150 212 L156 233 Q198 241 210 284 Q128 402 43 277'));grit(c,w,h,16000)
 })
 const portraits=[]
 function changePortraits(camera,time,disabled){
  if(disabled)return
  for(const q of portraits){
   const screen=q.point.copy(q.o.position).project(camera)
   const away=screen.z>1||Math.abs(screen.x)>1.55
   if(!away){q.since=time;continue}
   if(time-q.since>6){
    q.o.scale.x*=-1
    q.o.material.color.setHex(q.o.scale.x<0?0x92dcd7:0xffffff)
    q.since=time
   }
  }
 }
 for(let z of [11.8,16,20.3,22.1]){
  box(2.64,2.85,z,.14,2,1.38,dark);box(2.55,2.85,z,.06,1.89,1.28,gold)
  const o=new T.Mesh(new T.PlaneGeometry(1.15,1.74),mat(0xffffff,cameo))
  o.material.side=T.DoubleSide;o.position.set(2.51,2.85,z);o.rotation.y=-PI/2;scene.add(o)
  portraits.push({o,point:new T.Vector3(),since:z%5})
 }
 for(let z of [12.6,15.4])box(-2.71,1.59,z,.34,3.18,.21,oak)
 solid(-2.8,4.06,14,.2,1.88,2.8,walnut)
 for(let z of [20,22.8]){
  box(-2.64,1.77,z,.18,3.54,2.14,dark)
  for(let y of [.89,2.53])box(-2.51,y,z,.1,1.41,1.84,walnut)
  ball(-2.36,1.33,z+.72,.089,.089,.089,gold)
 }
 // A paired set of shallow letter cabinets against the hall wall.
 for(const z of [28.9,40.64]){
  const x=8.47
  solid(x,.61,z,.65,1.16,2.64,walnut)
  box(x,1.24,z,.81,.11,2.8,oak)
  box(x,1.18,z,.75,.025,2.77,gold)
  for(let i=-2;i<=2;i++)for(let j=0;j<3;j++){
   const y=.32+j*.33,v=z+i*.5,open=(i===1&&j===2)?.11:0
   box(8.12-open,y,v,.11+open*2,.293,.464,oak)
   box(8.054-open*2,y,v,.03,.094,.176,gold)
   box(8.034-open*2,y,v,.012,.063,.143,linen)
  }
  for(let i=0;i<6;i++){
   const h=1.34+i*.07
   box(8.42,h,z-.77+.014*i,.42,.062,.56,[green,cream,wine][i%3],i*.036)
   box(8.21,h,z-.77+.014*i,.023,.04,.49,linen)
  }
  for(let i=0;i<3;i++)box(8.41,1.31+i*.009,z+.46+i*.09,.31,.007,.46,linen,.17*i)
  shade(x,.02,z,1.35,3.35)
 }
 // Three-storey central volume and upper walk
 box(0,-.15,35,18,.3,18,floorMat)
 solid(0,6.25,44,11.96,12.5,.2,silk)
 for(let s of [-1,1]){
  solid(8.83*s,6.25,44,.34,12.5,.2,silk)
  solid(7.32*s,2.05,44,2.68,4.1,.2,silk)
  solid(7.32*s,10,44,2.68,5,.2,silk)
  box(7.3*s,L+.013,43.99,2.72,.026,.31,oak);arch(7.3*s,L,43.87,2.61,3.42)
 }
 for(let s of [-1,1]){
  if(s>0)solid(s*6.38,6.25,26,5.24,12.5,.2,plaster)
  else{
   solid(-5.12,6.25,26,2.72,12.5,.2,plaster)
   solid(-7.74,7.45,26,2.52,10.1,.2,plaster)
   box(-7.74,2.37,26,2.53,.16,.31,walnut)
   for(let x of [-8.92,-6.56])box(x,1.15,26,.15,2.3,.3,dark)
   box(-7.74,-.11,25.8,2.52,.22,.4,walnut)
  }
  box(s*7.56,L-.16,32.5,2.88,.32,13,walnut)
  for(let z of [27,31,37,42.8]){
   let x=s*6.24
   solid(x,6.2,z,.42,12.4,.42,walnut)
   for(let y of [.2,3.76,4.23,8.14,11.94])box(x,y,z,.67,.32,.67,oak)
   for(let y of [.42,3.58,4.44,7.92,11.73])box(x,y,z,.7,.04,.7,gold)
   shade(x,.015,z,2,2)
  }
  for(let y of [3.88,8.05,12.12]){
   box(s*6.26,y,35,.42,.39,18,walnut);box(s*6.26,y-.2,35,.5,.056,18,gold)
   if(s===1)box(0,y,43.63,18,.36,.54,oak)
  }
 }
 solid(0,8.63,26,7.55,7.34,.21,plaster)
 sideWall(9,26,44,0,12.5,-1)
 sideWall(-9,26,44,0,L,1)
 sideWall(-9,26,27.4,L,8.4,1);sideWall(-9,30.2,31,L,8.4,1);sideWall(-9,37,44,L,8.4,1)
 solid(-9,9.85,28.8,.2,5.3,2.8,oak)
 box(0,L-.16,41.5,18,.32,5,walnut)
 function bal(x,z,X,Z,y=L,Y=L){
  let n=Math.ceil(Math.hypot(X-x,Z-z)/.32)
  for(let i=0;i<=n;i++){
   let a=i/n,b=y+a*(Y-y),u=x+a*(X-x),v=z+a*(Z-z)
   cyl(u,b+.53,v,i%5?.027:.057,1.06,metal,.047,7)
   cyl(u,b+.76,v,.063,.083,gold,.047,7)
  }
  rod([x,y+1.06,z],[X,Y+1.06,Z],.079,oak)
  rod([x,y+.1,z],[X,Y+.1,Z],.044,gold)
 }
 for(let s of [-1,1]){
  bal(s*6.13,26.3,s*6.13,39);bal(s*6.13,39,s*2.21,39)
  bal(s*2.21,30,s*2.21,39,0,L)
  for(let [z,y] of [[30,0],[39,L]]){
   let x=s*2.21;box(x,y+.58,z,.29,1.16,.29,walnut);ball(x,y+1.24,z,.155,.155,.155,gold)
  }
 }
 for(let j=0;j<27;j++){
  let z=30+(j+.5)/3,y=(j+1)*L/27
  box(0,(y-.052)/2,z,4.42,y-.052,1/3,oak);box(0,y-.026,z,4.49,.052,.37,walnut)
  box(0,y+.013,z,2.51,.026,.342,wine);box(0,y-L/54,z-.17,2.51,L/27,.022,wine)
  for(let s of [-1,1])box(1.14*s,y+.03,z,.036,.008,.34,gold)
  rod([-1.31,y+.031,z+.137],[1.31,y+.031,z+.137],.023,gold)
 }

 // A leaded sunburst above the landing
 const jewel=texture(768,768,(c,w,h)=>{
  c.translate(384,384)
  for(let j=0;j<32;j++)for(let i=0;i<6;i++){
   let a=j*tau/32,b=(j+1)*tau/32
   c.beginPath();c.arc(0,0,64*i,a,b);c.arc(0,0,64*(i+1),b,a,true);c.closePath()
   c.fillStyle=['#f7be62','#93cacc','#f4da98','#497782','#b16546','#fff4c4'][(j%2+i*3+(i===3?1:0))%6]
   c.fill();c.lineWidth=5;c.strokeStyle='#332823';c.stroke()
  }
  c.fillStyle='#fff7cd';c.beginPath();c.arc(0,0,66,0,tau);c.fill()
  grit(c,w,h,10000)
 })
 let pane=glow(0xffffff);pane.map=jewel
 obj(new T.CircleGeometry(2.44,64),pane,0,8.72,43.23,0,PI)
 obj(new T.TorusGeometry(2.49,.12,8,64),gold,0,8.72,43.25)
 for(let x of [-4.4,4.4]){
  box(x,8.1,43.32,1.16,6.21,.13,light)
  for(let i=-4;i<=4;i++)box(x,8.1+i*.69,43.2,1.32,.056,.09,oak)
  box(x,8.1,43.2,.07,6.25,.09,oak)
 }
 box(0,12.56,35,18,.16,18,dark)
 box(0,12.41,35,7.9,.1,10,light)
 for(let i=-4;i<=4;i++){
  box(i,12.28,35,.13,.2,10.3,oak)
  box(0,12.28,35+i*1.25,8.2,.22,.13,oak)
 }
 cyl(0,10.14,34,.05,4.6,metal)
 for(let i=0;i<12;i++){
  let a=i*tau/12,x=1.68*cos(a),z=34+1.68*sin(a)
  rod([0,8.83,34],[x,7.37,z],.023,gold)
  rod([x,7.37,z],[1.68*cos(a+tau/12),7.37,34+1.68*sin(a+tau/12)],.055,gold)
  cyl(x,7.58,z,.074,.39,linen);ball(x,7.87,z,.07,.15,.07,light);aura(x,7.87,z,.86,0xffc667,.51)
 }
 ball(0,7.51,34,.43,.65,.43,amber)
 for(let i=0;i<6;i++){
  let z=27.6+i*2.74
  box(8.83,7.5,z,.07,5.9,2.2,light)
  for(let j=-2;j<=2;j++)box(8.74,7.5+j*1.18,z,.12,.06,2.23,oak)
  box(8.74,7.5,z,.12,6,.08,oak)
  glowPool(4.21,.043,z,5,2.7,0xffcc70,.32)
 }
 lamp(0,7.04,34,0xffb765,45,12);lamp(0,8,42.7,0xffdda0,31,10)
 for(let z of [11,18,24])glowPool(0,.052,z,6,6,0xff9947,.29)
 const ramp=z=>L*clamp((z-15.35)/11.65,0,1)
 const voids=wallspace({T,scene,box,obj,rod,mat,texture,glow,soft,block,grit,L})
 // A real circular aperture, lined with oak and brass.
 box(-11.53,L-.12,32,5.06,.24,10,floorMat)
 solid(-14.07,6.22,33.75,.2,4.38,6.7,walnut)
 solid(-11.51,6.22,37.1,5.12,4.38,.2,silk)
 solid(-9.93,6.22,26.94,1.9,4.38,.18,oak)
 box(-11.53,8.31,32,5.06,.22,10,dark)
 const cy=L+1.87,cz=34,r=1.34
 let shape=new T.Shape();shape.moveTo(-3,-1.87);shape.lineTo(3,-1.87);shape.lineTo(3,6.53);shape.lineTo(-3,6.53);shape.closePath()
 let hole=new T.Path();hole.absarc(0,0,r,0,tau,true);shape.holes.push(hole)
 obj(new T.ExtrudeGeometry(shape,{depth:.22,bevelEnabled:false,curveSegments:40}),oak,-9.11,cy,cz,0,PI/2)
 block(-9,cz,.23,6,12.5,L)
 for(let s of [-1,1]){
  for(let [rad,w,m] of [[1.49,.155,walnut],[1.34,.048,gold],[1.64,.036,gold]])
   obj(new T.TorusGeometry(rad,w,9,64),m,-9+s*.146,cy,cz,0,PI/2)
 }
 box(-9,cy,cz,.084,2*r,.045,gold);box(-9,cy,cz,.084,.045,2*r,gold)
 solid(-9.61,L+.21,34,1.13,.42,3.86,walnut)
 box(-9.68,L+.465,34,1.27,.094,4.03,pine)
 for(let z of [33.16,34.84])ball(-9.78,L+.539,z,.55,.132,.91,green)
 box(-11.77,L+.015,33.42,3.16,.03,4.68,rug)
 for(let i=0;i<5;i++){
  let y=L+.08+i*.168,x=-13.32+.048*sin(4*i)
  box(x,y,34.7,.91,.14,1.28,linen);box(x,y+.074,34.7,1,.032,1.36,i%2?wine:green)
  box(x+.48,y,34.7,.062,.172,1.36,i%2?wine:green)
 }
 block(-13.31,34.7,1.06,1.43,L+.91,L)
 cyl(-13.24,L+1.19,34.65,.098,.64,gold);cyl(-13.24,L+1.66,34.65,.27,.51,amber,.52,32)
 aura(-13.24,L+1.59,34.65,2,0xffac58,.39)
 lamp(-12.84,L+1.48,34.48,0xffaf5f,6,5)
 // Oversized spool and thread
 for(let y of [.06,1.26])cyl(-13.21,L+y,31.47,.65,.12,pine)
 cyl(-13.21,L+.65,31.47,.51,1.1,wine)
 for(let i=0;i<17;i++)cyl(-13.21,L+.15+i*.061,31.47,.527,.024,wine)
 block(-13.21,31.47,1.26,1.26,L+1.34,L)
 glowPool(-11,L+.04,34,4,3,0xffcd86,.47)

 const fill=lamp(0,3,12,0xffc080,12,8)
 function height(x,z,y){
  const f=voids.floor(x,z,y);if(f!==null)return f
  if(z>43.42)return L
  if(x< -9)return ramp(z)
  if(z<26)return 0
  if(abs(x)<=2.21&&z>=30&&z<=39)return L*(z-30)/9
  return y>3.98?L:0
 }
 function can(x,z,y){
  const allowed=voids.contains(x,z,y,.34);if(allowed!==null)return allowed
  if(z>43.44||x>8.48||x< -13.58||z<7.5)return false
  if(z<8.64)return abs(x)<.96
  if(x< -9){
   if(z<12.98||z>36.52||z>14.99&&z<27.38&&x> -11.29)return false
   return z<26||y>3.6
  }
  if(z<26)return abs(x)<2.33||x<0&&abs(z-14)<.96
  let a=abs(x)
  if(y>3.98&&(z>=39.4||a>=6.51))return true
  if(y>3.98&&z<39.4&&a>1.8)return false
  if(a<2.58&&z>=29.58&&z<39.4){
   if(a>1.8)return false
   if(z>38.51&&y<3.6)return false
  }
  if(a<2.2&&z>=39&&y<3.98)return false
  if(a<6.51&&a>1.8&&z>=38.5&&y<3.98)return false
  return true
 }
 function clips(x,y,z){
  const stop=voids.clips(x,y,z);if(stop!==null)return stop
  if(y<.16||z>43.59||x< -13.7||x>8.55)return true
  if(z<8.42)return abs(x)>1.16||y>3.34
  if(x< -9)return y<ramp(z)+.15||y>ramp(z)+(z<27?2.96:4)||z>36.77
  if(z<26)return y>(x< -2.78?3:4.7)
  return y>12.15||((abs(x)>6||z>38.9)&&y>3.54&&y<4.3)||abs(x)<2.35&&z>30&&z<39&&y<height(x,z,y)+.17
 }
 function zone(p,t){
  voids.tick(t,p)
  let {x,z,y}=p
  fill.position.set(x,Math.min(y+2.57,Math.max(2.6,z<26?6.7:9)),z+.6)
  const rampLight=T.MathUtils.smoothstep
  const hidden=rampLight(-x,2,4)*(1-rampLight(z,25,28))
  fill.intensity=rampLight(z,6,9)*(8+3*rampLight(z,24,28)+4*rampLight(z,54,58)-3*hidden)
  const cavity=rampLight(-x,4,12)*(1-rampLight(z,27,31)*rampLight(x,-17,-13))
  fill.color.setRGB(1-.32*cavity,.53+.12*cavity,.22+.34*cavity)
  fill.intensity*=.46+.22*cavity
  // Let the hall pendants brighten the runner as Blue passes through their pools.
  if(z>8&&z<26&&x> -2.8)fill.intensity+=3.8*(1-rampLight(min(abs(z-11),abs(z-18),abs(z-24)),0,3))*(1-rampLight(abs(x),1.2,2.8))
  if(voids.below(x,z,y))return 'Under the Floorboards'
  if(x< -14)return x< -19?'The Sloping Beam':'The Wall Cavity'
  if(z>44)return z<56?(x>0?'The Growing Hall':'The Diminishing Hall'):z<71?'The Drowned Library':'The Other Side of the Window'
  return z<8?'The Green Study':x< -9&&z>30?'The Round Window':x< -2.71&&z<26||x< -9?'Between the Walls':z<26?'The Long Hall':y>=4?'The Upper Landing':'The Grand Stair Hall'
 }
 function jamb(p,axis,amount){
  // The spool, books and seat all flank the same open aisle.
  if(p.y>3.95&&axis==='z'&&p.x< -9&&p.x> -13.65&&p.z>27&&p.z<36.49){
   if(amount<0||p.z<35.9)return p.z<29&&amount<0?-12.36:-11.56
  }
  if(p.y>3.95&&axis==='x'&&amount>0&&p.x< -9&&p.x> -10.3&&abs(p.z-28.8)<2.05)return 28.8
  // Catch the lip of a beam even when the player aims just outside it.
  if(p.x< -9.25&&p.z<31.6){
   if(axis==='z'&&amount>0&&abs(p.z-15.35)<.69){
    for(const x of [-15.74,-21.39,-12.42])if(abs(p.x-x)<2.25)return x
   }
   if(axis==='x'){
    if(abs(p.z-14)<2.21&&p.y<.49)return 14
    if(abs(p.z-24.3)<2.06&&p.y<1)return 24.3
    if(abs(p.z-28.8)<2.35&&p.y>3.4)return 28.8
   }
  }
  // Door plane, opening centre, approach depth and lateral reach.
  const doors=axis==='z'?[[26,-7.73,.86,1.33],[8,0,.84,1.37],[26,0,.68,1.82],[30,0,.63,2.12]]:
   [[-2.8,14,.7,1.38],[-9,28.8,.65,1.3]]
  if(p.y>3.5&&axis==='z'&&abs(p.z-44)<.85&&abs(abs(p.x)-7.3)<1.36&&(44-p.z)*amount>0)return Math.sign(p.x)*7.3
  if(p.y>3.5&&axis==='z'||p.y<3.5&&axis==='x'&&p.z>26)return null
  for(const [plane,center,depth,width] of doors){
   const along=plane-p[axis],cross=p[axis==='x'?'z':'x']-center
   if(along*amount>0&&abs(along)<depth&&abs(cross)<width)return center
  }
  return null
 }
 return {portraits:changePortraits,can,height,clips,zone,jamb}
}
