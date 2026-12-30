import * as T from 'three'
const {sin,cos,min,max,abs,hypot,PI}=Math,{clamp,damp}=T.MathUtils
export function membrane(scene,world,blue,hint,wave,fx){
 const p=blue.position,$=id=>document.getElementById(id)
 const pull=new T.Vector3(),dir=new T.Vector3(),motion=new T.Vector3(),last=new T.Vector3()
 const u={stretch:{value:pull},t:{value:0},stress:{value:0},gold:{value:0},opacity:{value:0},echo:{value:0}}
 const film=new T.Mesh(new T.SphereGeometry(1,48,32),new T.ShaderMaterial({
 uniforms:u,transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
 vertexShader:`uniform vec3 stretch;uniform float t,stress,echo;varying float edge;varying vec3 pt;
 void main(){
 pt=position;
 float a=sin(position.y*9.+t*6.)*cos(position.x*7.-t*3.);
 vec3 q=position*(1.+a*(.008+stress*.089)+echo*.064*cos(position.y*8.-t*13.));
 float along=dot(position,stretch);
 q+=stretch*(.64*along-.24+.15*along*along);
 q-=position*.12*dot(stretch,stretch);
 vec4 v=modelViewMatrix*vec4(q,1.);
 edge=1.-abs(dot(normalize(normalMatrix*normal),normalize(-v.xyz)));
 gl_Position=projectionMatrix*v;}`,
 fragmentShader:`uniform float t,stress,gold,opacity,echo;varying float edge;varying vec3 pt;
 void main(){
 float f=clamp(edge,0.,1.);
 float sheen=sin(pt.y*6.+pt.x*3.+t*2.+sin(pt.z*5.));
 vec3 hue=mix(vec3(.06,.97,1.),vec3(.83,.43,1.),.5+.5*sheen);
 hue=mix(hue,vec3(1.,.22,.15),stress);
 hue=mix(hue,vec3(1.,.72,.12),gold);
 float crest=pow(max(0.,cos(pt.y*6.-t*8.)),14.);
 float glow=pow(max(0.,dot(pt,normalize(vec3(-.4,.6,.74)))),55.);
 gl_FragColor=vec4(hue+glow,opacity*(.023+.8*pow(f,2.3)+.12*crest*(echo+.3)+.5*glow));
 }`}))
 film.renderOrder=5;scene.add(film)
 function ring(color){
 const o=new T.Mesh(new T.RingGeometry(.965,1,80),new T.MeshBasicMaterial({color,transparent:true,depthWrite:false,side:T.DoubleSide}))
 o.rotation.x=-PI/2;o.visible=false;scene.add(o);return o
 }
 const outgoing=ring(0x7affff),beat=ring(0xffda73)
 const returns=Array.from({length:4},()=>ring(0x99fffa))
 const halos=returns.map(()=>{
 const m=new T.MeshBasicMaterial({color:0x65fff3,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
 const h=new T.Mesh(new T.TorusGeometry(.57,.045,6,32),m)
 h.rotation.x=-PI/2;h.visible=false;scene.add(h);return h
 })
 const arrow=new T.ArrowHelper(new T.Vector3(0,1,0),p.clone(),2.5,0xffda72,.46,.27)
 for(const child of [arrow.cone,arrow.line]){
 child.renderOrder=8;child.material.transparent=true;child.material.depthWrite=false;child.material.depthTest=false
 }
 arrow.visible=false;scene.add(arrow)
 const sources=world.spray.map(f=>{
 const h=f.y<-60?35.2:4.4
 const o=new T.Mesh(new T.CylinderGeometry(1.6,2,h,24,1,true),new T.MeshBasicMaterial({color:0x52ffed,transparent:true,opacity:.23,depthWrite:false,blending:T.AdditiveBlending}))
 o.position.set(f.x,f.y+h/2,f.z);scene.add(o);o.visible=false
 return {o,f,h}
 })
 let beats=0,boost=0,active=false,observe=false,balance=1,phase=0,age=99,flash=0,echo=0,energy=1,burst=0,lock=0,wet=false,lift=0,zone=''
 const origin=new T.Vector3(),materials=new Map()
 function send(){
 age=0;origin.copy(p);origin.y+=.8;outgoing.position.copy(origin)
 const x=Math.floor(p.x/6.4)*6.4,z=Math.floor(p.z/6.4)*6.4
 returns.forEach((o,i)=>{
 o.position.set(x+(i%2?3.2:-3.2),origin.y,z+(i<2?-3.2:3.2))
 o.userData.d=o.position.distanceTo(origin);o.userData.hit=false
 })
 }
 function vision(on){
 observe=on;$('mode').textContent=on?'Immerse':'Observe'
 $('mode').style.background=on?'#226b78':''
 blue.traverse(o=>{if(!o.isMesh)return
 const m=o.material
 if(!materials.has(m))materials.set(m,{opacity:m.opacity,transparent:m.transparent,depthWrite:m.depthWrite})
 Object.assign(m,on?{opacity:.49,transparent:true,depthWrite:false}:materials.get(m));m.needsUpdate=true})
 for(const {o} of sources)o.visible=on
 if(on){send();hint('Cyan echoes restore balance. Gold marks a strong pulse. Arrow shows burst direction.',4)}
 }
 function reset(){
 pull.setScalar(0);last.setScalar(0);active=false;energy=balance=1;phase=flash=burst=lock=echo=0;age=99;zone='';vision(false)
 }
 function start(v){
 if(lock>0){hint('Reforming...',.4);return false}
 active=true;phase=0;beats=0;send()
 balance=clamp(1-v.length()*.044,.22,1)
 pull.copy(v).clampLength(0,13).multiplyScalar(.068)
 last.copy(v).multiplyScalar(1/7).clampLength(0,1)
 hint(balance<.5?'Fast catch! Pulse to stabilize':navigator.maxTouchPoints?'Drag to aim / Stick forward to fly / Tap Burst to launch':'Look and steer • Click to mend • Space to burst',3)
 return true
 }
 const timed=()=>phase>.74||(beats>0&&phase<.075)
 function pulse(){
 send()
 if(!active)return
 const good=timed()
 balance=min(1,balance+(good?.64:.32))
 flash=good?1:.57;phase=.09
 echo=1;pull.multiplyScalar(good?.7:.88)
 hint(good?'Resonance restored':'Membrane steadied',.75)
 }
 function pop(time,broken=false){
 const stretch=min(1,pull.length())
 dir.copy(pull).normalize()
 const power=broken?2:stretch*(12+boost)
 active=false;lock=broken?.42:.22;burst=1;send()
 wave(p.x,p.z,.9+stretch*1.6);fx.burst(p.x,p.y+.85,p.z,time,true,1.2+stretch*.8)
 hint(broken?'Rupture! Space to catch':stretch>.5?'Launched! Space to catch':'Released',1.1)
 if(broken)dir.set(sin(time*9),-.6,cos(time*9))
 return dir.multiplyScalar(power)
 }
 function step(dt,input,floor,ground,time,vertical,v){

 lock=max(0,lock-dt);age+=dt;flash=max(0,flash-dt*3);burst=max(0,burst-dt*2.4);echo=max(0,echo-dt*3)
 if(ground&&!active){energy=balance=1}
 wet=(floor.swim||floor.wade)&&p.y-floor.y<2.7
 let water=0
 for(const {f,h,o} of sources){
 const d=hypot(f.x-p.x,f.z-p.z)
 if(p.y>f.y-1&&p.y<f.y+h+.6)water=max(water,clamp((4.6-d)/3.6,0,1))
 o.material.opacity=.09+.05*sin(time*4+f.y)
 }
 const cx=p.x-roundCell(p.x),cz=p.z-roundCell(p.z)
 const center=max(0,1-hypot(cx,cz)/2.3)
 const tight=max(0,1-hypot(3.2-abs(cx),3.2-abs(cz))/1.95)
 boost=water*3+center*1.6
 const next=water>.22?'Falls':wet?'Pool':center>.61?'Four columns':tight>.25?'Compression':''
 if(zone!==next&&(active||observe)&&next)hint(({Falls:'Waterfall lift - steer gently',Pool:'Water steadies the membrane','Four columns':'Aligned - stronger echoes',Compression:'Too close - ease away'})[next],1.3)
 zone=next
 if(observe&&age>2.5)send()
 outgoing.visible=age<.88&&(active||observe||burst>0)
 outgoing.scale.setScalar(.2+age*11);outgoing.material.opacity=.84*max(0,1-age/.88)
 for(const [i,o] of returns.entries()){
 const halo=halos[i]
 halo.visible=observe&&age<2.45
 halo.position.copy(o.position)
 halo.position.y+=Math.max(0,age-o.userData.d/11)*1.15
 halo.material.opacity=age<o.userData.d/11?.26:Math.max(0,1.3-age*.57)
 const a=age*11-o.userData.d
 o.visible=a>0&&a<8&&(observe||active)
 o.scale.setScalar(max(.01,a));o.material.opacity=.31*(1-a/8)
 if(a>o.position.distanceTo(p)-.2&&!o.userData.hit&&a<8){
 o.userData.hit=true;echo=1
 if(active)balance=min(1,balance+.025+center*.045)
 }}
 if(active){
 phase+=dt/1.12;if(phase>=1){phase--;beats++}
 motion.set(input.x,vertical,input.y)
 const jerk=min(2,motion.distanceTo(last))
 last.copy(motion)
 const effort=motion.length()
 const rate=.29+.28*wet+.10*center-.44*effort-.39*water-.38*tight
 const before=balance;balance=clamp(balance+dt*rate-.105*jerk,0,1)
 if(before>=.4&&balance<.4)hint('Film thinning - click to mend',1.5)
 const speed=v.length()
 motion.copy(v).multiplyScalar(1/7).clampLength(0,1)
 pull.lerp(motion,1-Math.exp(-dt*(speed<2?3.4:5)))
 }
 const target=max(0,1.05-(p.y-floor.y))*2.7
 lift=vertical*7+target+water*3.35+.16*sin(phase*2*PI)
 const gold=active&&timed()
 energy=balance
 arrow.visible=observe&&active&&pull.length()>.14
 if(arrow.visible){
 arrow.position.copy(p);arrow.position.y+=1.9
 arrow.setDirection(dir.copy(pull).normalize())
 arrow.setLength(1.7+pull.length()*2,.55,.32)
 }
  const radius=active?1.19+.06*sin(phase*PI*2)+flash*.42-tight*.21:1.16
 film.visible=active||observe||burst>0
 film.position.copy(p);film.position.y+=.93
 film.scale.setScalar(radius+2*(1-burst)*burst*4)
 film.rotation.z=0;film.scale.y*=1.04-.43*flash*flash
 u.t.value=time;u.echo.value=echo;u.gold.value=gold&&balance>.4?1:flash;u.stress.value=active?1-balance:0
 u.opacity.value=burst>0?burst:active?(observe?1:.78):.45
 beat.visible=active;beat.position.copy(p);beat.position.y+=.15;beat.scale.setScalar(1.82-phase*.88)
 beat.material.color.setHex(gold?0xffc636:0x78faff)
 beat.material.opacity=.45+.5*phase
 beat.geometry.setDrawRange(0,6*Math.ceil(80*energy))
 $('pulse').style.boxShadow=gold?'0 0 24px 6px #ffd863,inset 0 0 14px #ffc340':''
 $('pulse').lastChild.nodeValue=balance<.4?' Mend!':' Pulse'
 $('rise').textContent=active?'Burst':'Bubble'
 $('jump').style.display=active?'none':''; $('jump').lastChild.nodeValue='Jump'
 $('jump').firstChild.textContent=active?String.fromCodePoint(9675):String.fromCodePoint(8593)
 for(const o of blue.children)if(o.isGroup)o.rotation.z=active?(.13*input.x+.27*(1-balance)*sin(time*7)):0
 }
 function roundCell(v){return Math.round(v/6.4)*6.4}
 // Use the same return points for the bubble rings and the Observer field.
 function echoes(s){
  const nearest=returns.slice().sort((a,b)=>a.userData.d-b.userData.d).slice(0,3)
  s.voices=nearest.map(o=>{
   const elapsed=age-o.userData.d/11
   const power=elapsed<0?0:Math.exp(-1.35*elapsed)
   return {...o.position,power,answer:power*.72,drift:0,hold:power,held:o.userData.hit&&power>.3}
  })
 }
 return {start,step,reset,pulse,pop,vision,echoes,get broken(){return active&&balance<=0},get active(){return active},get observe(){return observe},get lift(){return lift},get burst(){return burst}}
}
