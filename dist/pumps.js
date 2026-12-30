import {origin as X,floor,inWing,resonance} from './undertone.js?v=61'

export function pumps({T,scene,box,rod,cyl,obj,mat,glow,grain,floorTex,oak,walnut,dark,gold,metal,amber,soft}){
 const {PI,sin,cos,abs,hypot,min,max}=Math
 const state=resonance()
 const tile=mat(0x466a69),stone=mat(0xac9980,floorTex),wood=mat(0x916c47,grain)
 const teal=glow(0x83f4e1),ice=glow(0xc9fffa),black=mat(0x121e22),rust=mat(0x9d5536)
 const B=(x,y,z,w,h,d,m)=>box(X+x,y,z,w,h,d,m)
 const pipe=(x,y,z,end,r,m)=>rod([X+x,y,z],[X+x,y,end],r,m,12)
 const rim=(x,y,z,r,m,w=.055)=>obj(new T.TorusGeometry(r,w,8,40),m,X+x,y,z)
 // The brass hatch lies flush with the shared timber, off the ramp.
 box(-15.7,.024,14,2.04,.042,1.86,metal)
 for(let i=-3;i<=3;i++)box(-15.7+i*.27,.052,14,.25,.04,1.7,oak)
 for(let x of [-16.47,-14.93])box(x,.088,14,.1,.035,1.76,gold)
 obj(new T.TorusGeometry(.28,.037,8,32),gold,-15.7,.12,14,PI/2)
 for(let i=0;i<4;i++)box(-15.7,.104,13.87+i*.095,.28,.02,.028,teal)
 // The run of luminous tacks follows the messenger under the skirting.
 for(let i=0;i<23;i++)box(-2.55-i*.55,.045,14+.13*sin(i*1.7),.09,.032,.052,amber)
 const root=new T.Group();scene.add(root)
 function mesh(g,m,x,y,z){
  const o=new T.Mesh(g,m);root.add(o);o.position.set(X+x,y,z);return o
 }
 const halo=new T.SpriteMaterial({map:soft,color:0xffb661,transparent:true,opacity:.44,depthWrite:false,blending:T.AdditiveBlending})
 function lantern(x,y,z){
  cyl(X+x,y,z,.14,.44,amber)
  for(let k of [-1,1])cyl(X+x,y+k*.24,z,.2,.06,metal)
  const h=new T.Sprite(halo);h.position.set(X+x,y,z);h.scale.setScalar(2.4);root.add(h)
 }
 // Crawlspace. Light leaks through gaps in the boards overhead.
 B(0,-.18,12.5,4.6,.36,9,dark);B(0,1.65,7.9,4.6,3.4,.2,wood)
 for(let i=0;i<17;i++){
  B(0,.012,8.26+i*.53,4.36,.045,.51,i%3?wood:walnut)
  B(0,3.32,8.26+i*.53,4.6,.13,.49,dark)
  B(0,3.43,8.26+i*.53,4.6,.04,.54,amber)
 }
 for(let s of [-1,1]){
  B(s*2.34,1.5,12.5,.25,3.8,9,black)
  pipe(s*1.91,1.04,8,17,.085,gold)
  for(let z=8.3;z<17;z+=1.6){
   B(s*2.1,1.6,z,.24,3.3,.25,wood);B(s*1.94,1,z,.17,.36,.1,metal)
   if(s===1)B(0,3,z,4.35,.32,.24,wood)
   for(let j=0;j<5;j++)B(s*2.2,.32+j*.57,z,.09,.43,1.56,walnut)
  }
  B(s*1.98,-.15,21,.23,7.6,8.1,tile)
  rod([X+s*1.63,1,17],[X+s*1.63,-2.6,25],.063,gold)
  for(let i=0;i<=8;i+=2)cyl(X+s*1.63,floor(17+i)+.5,17+i,.055,1,metal)
  for(let z of [10,15.8,20,24])lantern(s*1.55,floor(z)+2.14,z)
 }
 for(let i=0;i<20;i++){
  const z=17+i*.4,y=floor(z)
  B(0,y-.13,z+.2,3.8,.26,.4,stone);B(0,y+.01,z+.37,3.68,.025,.045,gold)
  B(0,y+3.73,z+.2,3.96,.25,.4,wood)
 }
 // Cistern, with an aisle of cast-iron ribs and a backlit circular sluice.
 for(let z of [27,40.5])B(0,-3.9,z,12,.6,z===27?4:7,stone)
 B(0,5.42,34.5,12.4,.4,19.3,black)
 B(0,.3,44.15,12.4,10.8,.3,tile)
 B(0,3.25,25,12,4.3,.24,tile)
 for(let s of [-1,1]){
  B(3.98*s,-1.85,25,4.16,6,.2,tile)
  B(6.14*s,0,34.5,.28,11,19,tile)
  for(let j=0;j<4;j++)pipe(5.58*s,.6+j*.53,25,44,.19,j===1?gold:rust)
  for(let z=26;z<=43;z+=4){
   B(5.81*s,0,z,.6,10.5,.56,stone)
   B(0,4.94,z,12,.54,.44,dark)
   for(let i=0;i<=6;i++){
    const a=i*PI/12,b=a+PI/12
    rod([X+s*5.65*cos(a),-.6+4.75*sin(a),z],[X+s*5.65*cos(b),-.6+4.75*sin(b),z],.17,metal)
   }
   cyl(X+5.56*s,-2.22,z,.31,3.3,metal)
   lantern(5.17*s,-.83,z)
  }
  for(let z of [29,37]){
   B(3.8*s,-3.52,z,4.34,.23,.21,metal)
   B(3.8*s,-3.39,z,4.34,.046,.17,teal)
  }
  for(let j=0;j<4;j++){
   const x=s*(2.65+.65*j),top=.1+j*.66
   cyl(X+x,(top-3.6)/2,43.5,.25,top+3.6,rust)
   for(let y of [-3,top-.18])cyl(X+x,y,43.5,.29,.13,gold)
   rim(x,top-.68,43.21,.17,amber,.025)
  }
 }
 for(let i=0;i<4;i++)rim(0,-1.53,43.66-i*.11,2.24-i*.16,[metal,gold,metal,teal][i],.11)
 obj(new T.CircleGeometry(1.8,48),black,X,-1.53,43.6,0,PI)
 for(let i=-4;i<=4;i++)B(i*.32,-1.53,43.46,.04,2*Math.sqrt(2.75-(i*.32)**2),.08,gold)
 const aperture=mesh(new T.CircleGeometry(1.73,48),ice,0,-1.53,43.15)
 aperture.rotation.y=PI
 const pool=mesh(new T.PlaneGeometry(12,8,50,44),new T.MeshPhongMaterial({color:0x115363,emissive:0x073842,shininess:85,flatShading:true}),0,-4.52,33)
 pool.rotation.x=-PI/2
 // Four warm ripples travel from the messenger toward Blue. The cyan
 // response comes from the near edge and settles as the waves coincide.
 const ripples=[]
 for(let i=0;i<4;i++){
  const arc=mesh(new T.RingGeometry(.96,1,48,1,0,PI),new T.MeshBasicMaterial({
   color:0xffbf69,transparent:true,depthWrite:false,side:T.DoubleSide
  }),0,-4.39,37)
  arc.rotation.x=-PI/2;ripples.push(arc)
 }
 const slabs=[],waves=[]
 for(let i=0;i<8;i++){
  const slab=mesh(new T.BoxGeometry(3.1,.34,.99),tile,0,-5,29.5+i)
  const strip=new T.Mesh(new T.BoxGeometry(3.06,.022,.037),teal)
  strip.position.set(0,.18,.42);slab.add(strip);slabs.push(slab)
 }
 for(let i=0;i<2;i++){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.BufferAttribute(new Float32Array(129*3),3))
  const line=new T.Line(g,new T.LineBasicMaterial({color:i?0xffca71:0x6ffff6,depthTest:false}))
  line.renderOrder=8;line.frustumCulled=false;root.add(line);waves.push(line)
 }
 const dial=document.getElementById('frequency'),panel=document.getElementById('receiver')
 const target=document.getElementById('target'),reading=document.getElementById('reading')
 dial.oninput=()=>state.tune(+dial.value)
 let run=-1
 function cue(p,t){
  if(inWing(p)&&p.z>=21&&!state.open)return {x:X,y:-3.6,z:38.6,angle:PI,fold:0,stride:0,fade:1}
  if(state.called&&run<0)return null
  if(abs(p.z-14)>6||p.x>3||p.x< -18||p.y>.75)return null
  const u=run<0?0:t-run
  if(u>3.7){run=-1;return null}
  return {x:-2.1-min(13.6,max(0,u-.45)*5),fold:min(1,u*2.5),stride:max(0,u-.45)*12,fade:1-max(0,u-3.17)/.53}
 }
 function action(p){
  if(inWing(p)){
   if(state.observing)return 'Back'
   if(p.z<10.1)return 'Climb out'
   if(p.z>=25.3&&p.z<29&&!state.stable)return 'Observe'
   if(state.open&&p.z>40.4&&abs(p.x-X)<2.3)return 'Baths'
  }else if(p.y<.6){
   if(!state.called&&abs(p.z-14)<.94&&abs(p.x+2.1)<4.6)return 'Call'
   if(state.called&&hypot(p.x+15.7,p.z-14)<1.65)return 'Hatch'
  }
 }
 function hint(p,a,t){
  if(inWing(p)){
   if(state.observing)return ''
   if(a==='Climb out')return 'Climb back to the walls'
   if(p.z<17)return 'Follow the pipes to the service stairs'
   if(p.z<25.3)return 'Follow the amber light below'
   if(!state.open)return state.stable?'The crossing is rising':'Observe the water to find the cat’s rhythm'
   return p.z<37?'Cross the lit stones':a==='Baths'?'Enter the Sunken Baths':'Walk into the circle of light'
  }
  if(a==='Call')return 'Send a pulse to the cat'
  if(a==='Hatch')return 'Lift the brass ring'
  if(p.y<.65&&abs(p.z-14)<1.55&&p.x< -2.8&&p.x> -21)
   return state.called?'Follow the brass tacks to the hatch':'Call the cat at the hall opening first'
  if(p.y<.65&&abs(p.x)<2.7&&p.z>7.5&&p.z<18)return state.called?'Follow the brass tacks into the wall':'Find the cat beside the wall opening'
  if(p.z<7.5&&p.z>0&&abs(p.x)<3&&t>4&&!state.crossed)return 'Turn toward the Long Hall to find the cat'
 }
 function tick(p,t,dt){
  root.visible=inWing(p)
  if(root.visible)state.step(dt)
  panel.hidden=!state.observing
  document.body.classList.toggle('observing',state.observing)
  if(!root.visible)return
  aperture.visible=state.open
  const h=state.hz,match=Math.exp(-3*(h-4)**2)
  if(state.observing){
   dial.value=h;reading.textContent=h.toFixed(1)+' Hz'
   target.textContent=state.stable?'The stones rise':state.hold?'Hold the match…':'Match the amber wave  ·  4 Hz'
  }
  for(let i=0;i<8;i++){
   const slab=slabs[i],lift=state.stable?min(1,max(0,state.raised*1.6-i*.08)):0
   slab.position.y=-3.77-(1-lift)*(1.13-.82*match+.21*sin(i*1.6+t*3))
   slab.rotation.x=(1-lift)*.12*sin(i+t*3)
   slab.visible=state.stable||state.observing
  }
  ripples.forEach((o,i)=>{
   const u=(t*.42+i/4)%1
   o.visible=!state.stable
   o.scale.set(2.7*u+.12,7.7*u+.05,1)
   o.material.opacity=.84*(1-u)
  })
  const pos=pool.geometry.attributes.position
  for(let i=0;i<pos.count;i++){
   const u=pos.getY(i)/8+.5
   const response=state.observing?.1*sin(PI*h*u+t*2):0
   pos.setZ(i,(1-.78*state.raised)*(.065*sin(u*PI*4+t*2)+.034*cos(pos.getX(i)*3+t)+response))
  }
  pos.needsUpdate=true
  waves.forEach((line,j)=>{
   line.visible=state.observing&&!state.stable
   if(!line.visible)return
   const attr=line.geometry.attributes.position
   for(let i=0;i<=128;i++){
    const u=i/128
    attr.setXYZ(i,X+(j?.08:-.08)+1.4*sin(PI*(j?4:h)*u+t*2),-3.21,29+8*u)
   }
   attr.needsUpdate=true
  })
 }
 return {state,action,hint,tick,cue,call(t){run=t;state.call()},
  clips(x,y,z){return z<8.15||z>43.85||abs(x-X)>(z<25?1.72:5.38)||y<floor(z)+.19||y>(z<25?floor(z)+2.83:4.55)}}
}
