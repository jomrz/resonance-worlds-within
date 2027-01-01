import {ripples} from './ripples.js?v=24';
import {midway,pierWaterline} from './midway.js?v=98';
import {matinee} from './matinee.js?v=17';
import {extensions} from './extensions.js?v=18';
import * as T from 'three';
import {buildTidalClub, poolBounds, insidePool, poolFloor} from './tidalClub.js?v=95';
const {abs,PI,hypot,sin}=Math;
const mint=0x89fff1, gold=0xffcd78, dark=0x222139, wine=0x803952;
export function wings({rings,group,box,cyl,solid,sign,light,seed}){
 const walls=[],details=[],doors=[],reflections=[];
 const glow=light(gold),aqua=light(mint);
 const paths=[12,-20], arch=(u,z)=>paths.some(v=>abs(v-z)<3.48);
 const offset=seed%2?0:6;
 function rect(x,z,w,d,c,h=0,y=0,solid=false){
  box(x,y+h/2,z,w,h||.024,d,c);
  if(solid)walls.push({x,z,w,d,h});
  if(!solid||h<4)details.push({x,z,w,d,c})
 }
 function cutDeck(left,right,near,far,color,height,y){
  const {west,east,north,south}=poolBounds;
  for(const [x1,x2,z1,z2] of [[left,west,near,far],[east,right,near,far],[west,east,near,north],[west,east,south,far]]){
   rect((x1+x2)/2,(z1+z2)/2,x2-x1,z2-z1,color,height,y);
  }
 }
 function wall(x,z,w,d,c=dark,h=10){rect(x,z,w,d,c,h,0,true)}
 function post(x,z,r,h,c){
  cyl(x,h/2,z,r,h,c);walls.push({x,z,w:r*2,d:r*2,h});details.push({x,z,w:r*2,d:r*2,c})
 }
 const names=[['LUNA CINEMA','WEST PIER'],['TIDAL CLUB','RESIDENCES']];
 for(const [i,s] of [-1,1].entries()){
  const color=i?0x275865:0x553148;
  if(s>0)cutDeck(14,48,-28,20,color,.3,-.31);
  else{
   rect(-31,7.8,34,24.4,color,.3,-.31);
   rect(-14.75,-16.2,1.5,23.6,color,.3,-.31);
  }
  for(const [j,z] of paths.entries()){
   sign(names[i][j],12.59*s,4.4,z,7,1.16,-s*PI/2,i?'#1c5459':'#762f47');
   sign('CRYSTAL MALL',15.68*s,4.4,z,7,1,s*PI/2);
   for(const k of [-1,1]){
    box(14*s,1.9,z+k*3.72,2.7,3.8,.33,glow);
    box(14*s,.012,z+k*3,4,.02,.07,aqua)
   }
   box(14*s,4.68,z,2.7,1.86,8,color);
   box(15.25*s,7.8,z,.3,4.4,8,color);
   rect(14*s,z,3,7.3,color,.02,.016)
  }
  for(const [z,d] of [[18,4],[-4,24],[-26,4]])wall(15.36*s,z,.55,d,color);
  wall(31.5*s,20,33,.45,color);

  wall(25*s,-4,20,.45,color);wall(45*s,-4,6,.45,color);
  for(let z of [-3.7,-4.3])sign(z>-4?names[i][1]:names[i][0],38.5*s,4.25,z,7,1,z>-4?0:PI);
  box(38.5*s,7,-4,7,6,.45,color);
  for(const [z,d] of (i?[[16,8],[-10,36]]:[[16,8],[2,12]]))wall(48*s,z,.44,d,color);
  // A narrow annex opens to a pair of matching voices.
  rect(55*s,10,14,12,dark,.32,-.33);
  wall(55*s,4,14,.4);wall(55*s,16,14,.4);wall(62*s,10,.4,12);
  box(48*s,7,10,.44,6,4,color);
  const gate=new T.Mesh(new T.BoxGeometry(.42,4,4),new T.MeshStandardMaterial({color:0x94745f}));
  gate.position.set(48*s,2,10);group.add(gate);
  doors.push({s,gate,open:false});
  sign(i?'ARCHIVE':'MUSEUM',47.65*s,4.75,10,4,.75,-s*PI/2);
  for(let k=0;k<3;k++){
   const x=s*(51+4*k);
   for(const z of [6,14]){
    post(x,z,.78,1.12,gold);
    if(i){box(x,1.66,z,1.35,1.08,1.4,0x946251);box(x,2.24,z,1.4,.1,1.44,glow)}
    else {const a=new T.Mesh(new T.OctahedronGeometry(.77),new T.MeshNormalMaterial());a.position.set(x,2.1,z);group.add(a);reflections.push(a)}
   }
  }
  for(let k=0;k<6;k++)box(s*(18+k*5),8.8,8,.18,.13,23,i?aqua:glow);
  if(s<0)box(31.5*s,9.2,8,33,.32,24,color);
  else{
   for(const [z,d] of [[-.0,8],[17,6]])box(31.5,9.2,z,33,.32,d,color);
   for(const [x,w] of [[19,8],[43,10]])box(x,9.2,8.5,w,.32,11, color);
   box(30.5,9.38,8.5,15,.08,11,light(0xb9d9e7));
   for(const x of [23,26,29,32,35,38])box(x,9.16,8.5,.16,.24,11,gold);
   for(const z of [3,5.75,8.5,11.25,14])box(30.5,9.16,z,15,.22,.14,gold);
  }
  box(55*s,8,10,14,.25,12,color);
  for(const z of [12,-20])for(let k=0;k<5;k++)box((17+k*1.6)*s,.044,z,.86,.035,.1,glow)
 }
 // Velvet seats and a film that follows the dreamer's pulse.
 rect(-31,8,31,23,0x52233c,.02);
 for(let row=0;row<4;row++)for(let k=0;k<7;k++){
  const x=-20-2*k,z=6-row*2.25;
  wall(x,z,1.4,1.15,wine,.54);walls.at(-1).h=1.36;box(x,.88,z-.52,1.42,.96,.22,0xba5662)
 }
 for(let x of [-18,-34])box(x,4.3,19,2,8.6,1.6,wine);
 box(-26,4.55,19.6,14,6.8,.15,light(0xffcaa2));
 const project=matinee(group);
 for(let j=0;j<18;j++)box(-34.5,.04,18-j*1.2,.18,.04,.13,glow);
 const showPier=midway({rings,group,solid,box,cyl,sign,light,wall,post,glow,aqua});
 // Pool gallery and apartments.
 cutDeck(15.5,46.5,-3.5,19.5,0xd6ccb6,0,0);
 buildTidalClub({box,cyl,solid,sign,light,wall});
 for(let x of [21,37])for(let z of [0,6,12]){
  post(x,z,.54,9,0x42799a);
  for(const h of [.19,.82,5.21,5.42,8.3])cyl(x,h,z,.61,.095,glow);
  cyl(x,5.66,z,.58,.42,0xd6ccb6,.85);cyl(x,.44,z,.6,.67,0x204461);
  for(const side of [-1,1])box(x+.525*side,3,z,.04,4.24,.083,gold)
 }
 // A vaulted colonnade frames the pool without crossing the swimming lane.
 for(const x of [21,37])for(const z of [3,9]){
  for(const [radius,depth,mat] of [[3,.25,0xd6ccb6],[2.69,.045,glow],[3.28,.09,0x163d53]]){
   const curve=new T.TorusGeometry(radius,depth,6,24,PI);curve.rotateY(PI/2);solid(curve,mat,x,5.35,z)
  }
  cyl(x,7.45,z,.024,3.15,gold);
  solid(new T.SphereGeometry(.26,12,8),glow,x,5.84,z)
 }
 for(const z of [-1.28,13.28]){
  box(29,.042,z,16.8,.063,.49,0x1b4557);
  for(let k=0;k<32;k++)box(21.25+k*.5,.081,z,.11,.015,.28,gold)
 }
 for(const x of [20.7,37.3])box(x,.046,6,.5,.062,15,0x1b4557);
 for(let k=0;k<7;k++){
  const x=17.7+4.67*k;
  box(x,4.05,19.69,4.22,7.9,.13,0x1b485d);
  box(x,3.88,19.59,3.82,7.34,.1,0x407e8a);
  box(x,2.45,19.48,3.23,4.55,.12,0x204461);
  const arch=new T.TorusGeometry(1.6,.095,6,24,PI);solid(arch,glow,x,4.6,19.33);
  for(const d of [-1,1])box(x+d*1.6,2.39,19.33,.12,4.47,.14,gold);
  solid(new T.CylinderGeometry(.81,.81,.12,32),aqua,x,4.07,19.21,PI/2);
  for(let j=0;j<9;j++)box(x,3.8-j*.22,19.06,1.8-.13*j,.062,.08,j%2?glow:aqua)
 }
 for(let j=0;j<7;j++)box(32,.026,15+j*.68,31,.02,.08,0x4e8895);
 rect(31.5,-16,32,23,0x97655d);
 rect(31.5,-20,32,4.6,wine,.045);
 box(31.5,7,-16,33,.4,24,0x523748);
 for(let k=0;k<6;k++){
  const x=18.5+5*k;
  if(k===1||k===3){box(x,6.6,-20,1.6,.18,1.6,glow);continue}
  box(x,1.94,-27.7,3,3.88,.24,0x432c3e);
  box(x+1,1.7,-27.5,.15,.15,.15,glow);
  sign('0'+(k+1+offset),x,2.8,-27.53,1,.48);
  box(x,6.6,-20,1.6,.18,1.6,glow)
 }
 extensions({wall,rect,post,box,cyl,solid,glow,aqua,sign,walls});
 // Blend moving highlights over the tiled basin and its submerged steps.
 const water=new T.ShaderMaterial({
  transparent:true, depthWrite:false, side:T.DoubleSide,
  uniforms:{clock:{value:0},waves:{value:rings}},
  vertexShader:`${ripples} varying vec3 place;
   void main(){place=(modelMatrix*vec4(position,1.)).xyz;
    waterMotion(place);place.y=clamp(place.y,-.045,.032);
    gl_Position=projectionMatrix*viewMatrix*vec4(place,1.);}`,
  fragmentShader:`varying vec3 wake,place; uniform float clock;
   void main(){
    vec2 p=place.xz+clamp(wake.xy,vec2(-.3),vec2(.3))*.55;
    float ripple=sin(p.x*3.4+sin(p.y*2.4+clock))+cos(p.y*3.1-clock*.79);
    float shimmer=pow(max(0.,.5+.5*sin(p.y*5.7+ripple*1.7+clock)),10.);
    vec3 ray=normalize(place-cameraPosition);
    float grazing=pow(1.-abs(ray.y),3.);
    vec2 roof=p+ray.xz*8./max(.18,abs(ray.y));
    float reflection=exp(-6.*abs(mod(roof.x-23.+1.5,3.)-1.5));
    float tileGlow=.09*shimmer+.19*reflection*grazing;
    vec3 color=mix(vec3(.021,.32,.34),vec3(.21,.55,.63),grazing);
    color+=vec3(.46,.74,.68)*(tileGlow+.48*wake.z);
    gl_FragColor=vec4(color,clamp(.24+.4*grazing+.13*shimmer+.27*wake.z,.24,.91));
    #include <colorspace_fragment>
   }`
 });
 const detailed=new T.PlaneGeometry(16,14,88,76),distant=new T.PlaneGeometry(16,14);
 const surface=new T.Mesh(distant,water);
 surface.rotation.x=-PI/2;surface.position.set(29,-.025,6);surface.renderOrder=2;group.add(surface)
 const sea=(x,z)=>x> -48&&x< -15.5&&z< -4.4&&!(abs(x+38.5)<3.5||abs(z+20)<2.89||abs(x+31)<2.25&&abs(z+16.3)<1.75);
 function deck(x,z){
  if(x< -36&&x> -41&&z< -27.5)return .084+Math.min(.82,(-27.5-z)*.224);
  if(x< -48&&z< -10)return .084+Math.min(3,(-48-x)*.3);
  if(x< -15.5&&z< -4.4&&!sea(x,z))return .084;
  return 0
 }
 function blocked(x,z,y,cam=false){
  const u=abs(x),pad=cam?.13:.34;
  if(u<=(cam?12.9:12.46))return false;
  if(cam&&x>15.7&&z>-3.5&&z<19.5&&!insidePool(x,z)&&y<.06)return true;
  if(u<15.7&&(!arch(u,z)||y>(cam?3.52:2.2)))return true;
  if(x< -47.4&&z< -10){
   if(x< -69.42)return true;
   if(abs(z+20)>(x< -58.42?6.96:2.41))return true;
   if(cam&&(y<deck(x,z)+.08||x< -58&&y>7.02))return true
  }else if(z< -27.4&&x<0){
   if(abs(x+38.5)>2.02||z< -31.08)return true
  }else if(z< -27.4&&x>0){
   if(x<19.55||x>38.45||z< -43.12)return true;
   if(z> -28.62&&(Math.min(abs(x-23.5),abs(x-33.5))>1.08||y>(cam?3.65:2.23)))return true;
   if(cam&&y>5.31)return true
  }else if(u>47.4){
   const door=doors[x>0?1:0];
   if(u<48.7&&(!door.open||abs(z-10)>1.53||y>(cam?3.75:2.3)))return true;
   if(u>61.45||z<4.55||z>15.45)return true
  }else if(z< -27.4||z>19.4)return true;
  if(abs(z+4)<.6&&u>34.5&&u<42.5&&y>(cam?3.8:2.3))return true;
  if(cam&&!(x< -47&&z< -10)&&y>(u>48?7.65:z> -4?8.8:x>0?6.5:24))return true;
  return walls.some(w=>abs(x-w.x)<w.w/2+pad&&abs(z-w.z)<w.d/2+pad&&(!cam||y<w.h+.15))
 }
 let flare=-10;
 function tick(t,p,observe,voices,note){
  surface.geometry=p.x>4&&p.z<23&&p.z> -15?detailed:distant;
  water.uniforms.clock.value=t;showPier(t,flare,p);
  project(t,flare,p);
  reflections.forEach((a,i)=>{a.rotation.y=t+i;a.position.y=2.4+.37*sin(t*2+i)});
  for(const d of doors){
   if(!d.open&&observe&&voices.some(v=>v.actor?.role==='keeper'&&v.power>.55&&v.x*d.s>0)&&hypot(p.x-45*d.s,p.z-10)<7){d.open=true;note(6)}
   d.gate.visible=!d.open
  }
 }
 return {deck,blocked,tick,doors,details,walls,names,sea,seaFloor:pierWaterline-.17,poolFloor,pulse(t){flare=t}}
}