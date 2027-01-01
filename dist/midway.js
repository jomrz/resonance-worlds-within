import {ripples} from './ripples.js?v=24';
import * as T from 'three';
import {mergeGeometries} from './BufferGeometryUtils.js';
const {PI,sin,cos}=Math;
export function midway({rings,group,solid,box,cyl,sign,light,wall,post,glow,aqua}){
 const ink=0x19334a, brass=0xc58948, cream=0xffe0b5, red=0xb53751;
 const coral=light(0xff6078), pearl=light(0xfff3c7);
 const area=new T.Group();group.add(area);
 // Pack each moving part into a single vertex-coloured mesh.
 const wheel=new T.Group();wheel.position.set(-35,10.8,-34);area.add(wheel);wheel.rotation.y=-.14;
 const rotor=new T.Group();wheel.add(rotor);
 const parts=[];
 function piece(g,x,y,z,color,angle=0){
  if(g.index)g=g.toNonIndexed();
  g.rotateZ(angle);g.translate(x,y,z);
  const c=new T.Color(color),a=new Float32Array(g.attributes.position.count*3);
  for(let i=0;i<a.length;i+=3)c.toArray(a,i);
  g.setAttribute('color',new T.BufferAttribute(a,3));parts.push(g)
 }
 const rod=(x,y,z,w,h,d,c,a)=>piece(new T.BoxGeometry(w,h,d),x,y,z,c,a);
 const bead=(x,y,z,r,c)=>piece(new T.OctahedronGeometry(r),x,y,z,c);
 const ring=(r,d,z,c)=>piece(new T.TorusGeometry(r,d,6,80),0,0,z,c);
 function pack(parent,lit=false){
  const m=new T.Mesh(mergeGeometries(parts.splice(0)),lit?new T.MeshBasicMaterial({vertexColors:true}):new T.MeshStandardMaterial({vertexColors:true}));
  parent.add(m);return m
 }
 for(const s of [-1,1]){
  for(const side of [-1,1]){
   rod(side*2.75,-5.4,s*1.42,.46,12.2,.5,ink,side*.47);
   rod(side*2.75,-5.4,s*1.71,.083,12,.06,0xffc071,side*.47)
  }
  rod(0,-8.4,s*1.42,8.8,.27,.48,brass);
  for(const r of [8,7.46])ring(r,.108,s*.72,ink)
 }
 // Move the two rims with the truss.
 const rims=parts.splice(12,2).concat(parts.splice(5,2));pack(wheel);
 parts.push(...rims);
 for(let j=0;j<16;j++){
  const a=j*PI/8;
  for(const s of [-1,1]){
   rod(-4*sin(a),4*cos(a),.68*s,.083,8,.08,brass,a);
   rod(-3.9*sin(a+.114),3.9*cos(a+.114),.68*s,.047,7.55,.05,cream,a-.105);
  }
  rod(-8*sin(a),8*cos(a),0,.16,.16,1.92,ink,a);
  const b=a+PI/16; rod(-7.73*sin(b),7.73*cos(b),0,.12,.12,1.48,brass,b);
 }
 pack(rotor);
 for(const s of [-1,1]){
  ring(8.13,.048,s*.78,0xffb674);ring(7.38,.043,s*.78,0x83fff5);
  ring(1.37,.073,s*1.94,0xffc87a);
  for(let i=0;i<128;i++){
   const a=i*PI/64;
   bead(-7.77*sin(a),7.77*cos(a),s*.81,.099,i%4?0xfff6d5:0xff6188)
  }
 }
 for(let i=0;i<16;i++){
  const a=i*PI/8;
  rod(-4.37*sin(a),4.37*cos(a),.77,.042,5.92,.04,i%2?0xffde84:0xffa491,a);
  rod(-.74*sin(a),.74*cos(a),2,.13,1.08,.16,0xffd887,a)
 }
 bead(0,0,2.11,.59,0xfff9ca);
 const bulbs=pack(rotor,true);
 piece(new T.CylinderGeometry(1.22,1.22,3.84,32).rotateX(PI/2),0,0,0,red);pack(wheel);
 const cabins=[];
 for(let k=0;k<4;k++){
  const c=[red,0x278692,0xe2883a,0x725987][k];
  piece(new T.CylinderGeometry(.86,.64,.66,10),0,-.89,0,c);
  piece(new T.CylinderGeometry(.9,.9,.075,10),0,-.57,0,cream);
  piece(new T.CylinderGeometry(.39,.96,.33,10),0,.54,0,c);
  piece(new T.CylinderGeometry(.94,.94,.088,10),0,.36,0,cream);
  for(let j=0;j<6;j++)rod(.79*sin(j*PI/3),-.11,.79*cos(j*PI/3),.062,1,.062,ink);
  const cabin=pack(rotor);
  // Open-sided gondolas with actual seats, floor and a suspension pivot.
  rod(0,-.54,0,1.13,.13,.96,ink);
  for(const side of [-1,1]){
   rod(0,-.28,side*.48,1.15,.12,.29,0x694539);
   rod(0,-.04,side*.65,1.18,.48,.09,c);
  }
  rod(0,.79,0,.16,.38,.17,ink);
  piece(new T.CylinderGeometry(.12,.12,1.95,12).rotateX(PI/2),0,.99,0,brass);
  pack(cabin);
  for(let i=k;i<16;i+=4){
   const o=i===k?cabin:cabin.clone();rotor.add(o);o.position.set(-8*sin(i*PI/8),8*cos(i*PI/8),0);cabins.push(o)
  }
 }
 // A substantial steel-and-timber pier carries the ride rather than floating over the sea.
 const steel=0x34434b, concrete=0x8d8981;
 box(-35,-.42,-34,19,1.0,8.8,steel);
 box(-35,.13,-34,19,.16,8.8,concrete);
 box(-35,.42,-34,15,.85,5,ink);box(-35,.88,-34,15,.1,5,brass);
 for(const x of [-43,-39,-35,-31,-27]){
  for(const z of [-30.4,-37.6]){
   cyl(x,-2.2,z,.46,4.4,steel);
   cyl(x,-.24,z,.65,.35,concrete);
  }
  box(x,-.8,-34,.28,.65,8.7,steel);
 }
 for(const z of [-37.9,-30.1])box(-35,-.26,z,19,.42,.18,brass);
 // Connect the existing approach to the ride foundation.
 box(-38.5,-.25,-29.1,6.5,.55,3.6,steel);
 for(const x of [-41.5,-35.5])cyl(x,-1.7,-29.1,.33,3.4,steel);
 for(const x of [-41,-29])for(const z of [-35.6,-32.4]){
  box(x,.98,z,1.1,.2,1.1,concrete);
  for(const dx of [-.36,.36])for(const dz of [-.36,.36])cyl(x+dx,1.11,z+dz,.055,.1,brass);
 }
 // Visible structural fascia and pilings beneath the public boardwalk.
 for(const z of [-22.94,-17.06]){
  box(-31.8,-.18,z,32.5,.42,.19,steel);
  for(let x=-18;x>=-47;x-=4.5)cyl(x,-1.65,z,.23,3.3,steel);
 }
 for(const x of [-41.97,-35.03]){
  box(x,-.17,-16,.18,.43,23.3,steel);
  for(let z=-26;z<=-6;z+=5)cyl(x,-1.65,z,.26,3.3,steel);
 }
 // Guardrails along exposed approach edges, leaving the crossing open.
 for(const z of [-22.86,-17.14]){
  const spans=z<-20?[[-47,-42.2],[-34.8,-16]]:[[-47,-42.2],[-34.8,-16]];
  for(const [a,b] of spans){
   box((a+b)/2,1.08,z,b-a,.09,.11,brass);
   box((a+b)/2,.53,z,b-a,.055,.07,steel);
   for(let x=a;x<=b+.01;x+=1.1)box(x,.55,z,.075,1.05,.075,steel);
  }
 }
 box(-38.5,.21,-29.62,5,.47,4,ink);
 for(let j=0;j<5;j++)box(-38.5,.12+j*.17,-27.96-j*.76,5,.24+j*.17,.78,brass);
 for(const x of [-40.95,-36.05])for(let j=0;j<=4;j++)box(x,.58+j*.17,-27.96-j*.76,.11,1.34,.11,glow);
 // Timber seams, staggered joins and paired nail heads.
 const wood=[0xa76746,0x935137,0x97583a,0xb37650,0x915139];
 for(let j=0;j<93;j++){
  const x=-15.675-.35*j;
  const d=x< -35&&x> -42?23.28:5.86,z=d>10?-16:-20;
  box(x,.061,z,.343,.046,d,wood[(j*13+Math.floor(j/4))%5]);
  for(let t=z-d/2+.6+(j%3)*.87;t<z+d/2;t+=3.84){
   box(x,.085,t,.345,.005,.019,ink);
   for(const s of [-1,1])box(x+.096*s,.086,t+.062,.023,.006,.026,brass)
  }
 }
 for(const z of [-17.1,-22.9]){
  for(const x of [-17,-23,-29,-35,-42,-47]){
   post(x,z,.093,3.83,ink);
   for(const y of [.32,1.05,3.78])cyl(x,y,z,.15,.15,brass);
   solid(new T.SphereGeometry(.185,10,6),pearl,x,4,z)
  }
  for(const end of [-17,-23,-29,-42]){
   const span=end===-42?5:6;
   const path=[];
   for(let j=0;j<=16;j++){
    const x=end-span*j/16,y=3.82-.79*sin(PI*j/16);
    path.push(new T.Vector3(x,y,z));
    if(j%2){
     box(x,y-.08,z,.04,.16,.04,ink);
     solid(new T.SphereGeometry(.113,8,6),[glow,coral,pearl,aqua][(j-1)/2%4],x,y-.19,z)
    }
   }
   solid(new T.TubeGeometry(new T.CatmullRomCurve3(path),16,.026,4,false),ink,0,0,0)
  }
 }
 // Striped ticket kiosk opposite the wheel, facing the main promenade.
 const x=-31,z=-15.92;
 wall(x,z,3.48,2.18,red,1.19);
 box(x,1.21,z,3.86,.14,2.53,cream);box(x,2.14,z+.89,3.47,1.91,.22,ink);
 for(const s of [-1,1])box(x+s*1.6,2.08,z-.93,.12,1.84,.12,brass);
 for(let i=0;i<13;i++){
  const c=i%2?cream:red,u=x+(i-6)*.31;
  box(u,3.27,z,.31,.16,2.99,c,.22);box(u,2.84,z-1.45,.31,.28,.13,c);
  box(u,.63,z-1.104,.046,1.04,.048,brass);
  solid(new T.SphereGeometry(.062,7,5),glow,u,2.87,z-1.53)
 }
 sign('TICKETS',x,3.72,z-1.19,3.65,.85,PI,'#972846');
 box(x,1.64,z-1.17,1.13,.73,.08,ink);
 for(let i=0;i<5;i++)box(x,1.42+i*.1,z-1.22,.76-i*.05,.039,.03,glow);
 for(const u of [-40.95,-36.05]){
  for(let k=0;k<6;k++)box(u,1.56,-29.1-.46*k,.085,1.38,.085,ink);
  box(u,2.27,-30,.14,.1,3.2,glow)
 }
 for(let k=0;k<=10;k++)box(-40.95+.49*k,1.43,-31.55,.065,1.13,.08,ink);box(-38.5,2.04,-31.55,5,.11,.19,glow);
 // The return entrance is also the backdrop seen from the pavilion.
 for(const y of [5.7,9.75,10.12]){
  box(-15.76,y,-16,.34,.16,23.9,brass);
  box(-15.95,y,-16,.06,.057,23.9,glow)
 }
 for(let k=0;k<6;k++){
  const z=-26+k*4;
  box(-15.73,7.65,z,.15,3.75,3.91,ink);
  for(let j=0;j<6;j++){
   box(-15.86,7.57,z-1.54+j*.61,.1,3.29,.53,j%3?0x387785:0x235061);
   box(-15.94,7.57,z-1.54+j*.61,.064,3.29,.042,j%3?brass:glow)
  }
  if(k===1||k===2)continue;
  box(-15.78,2.6,z,.23,5.2,3.69,ink);
  box(-15.97,2.06,z,.18,3.59,2.86,0x2c6777);
  solid(new T.TorusGeometry(1.38,.074,6,22,PI).rotateY(PI/2),glow,-16.09,3.79,z);
  for(const s of [-1,1])box(-16.09,2,z+s*1.38,.09,3.62,.12,brass);
  for(let j=0;j<6;j++)box(-16.09,1.19+j*.39,z,.03,.071,2.45-j*.27,glow)
 }
 box(-16.48,5.47,-20,2,.24,8.22,ink);
 for(let j=0;j<22;j++)solid(new T.SphereGeometry(.085,6,5),pearl,-17.48,5.39,-23.87+j*.37);
 for(let k=0;k<8;k++){
  const x=-17.6-k*4;
  box(x,8.81,-4.32,3.93,1.7,.26,ink);
  for(let j=0;j<5;j++)box(x-1.5+j*.75,8.8,-4.49,.64,1.32,.08,(k+j)%3?0x417985:glow);
  if(k===5||k===6)continue;
  box(x,3.96,-4.32,3.9,7.86,.18,0x23445c);
  for(const s of [-1,1])box(x+s*1.78,3.89,-4.48,.102,7.81,.12,brass);
  for(let j=0;j<5;j++)box(x,4.14+j*.39,-4.49,.31+j*.44,.095,.08,j%2?aqua:glow);
  box(x,2.31,-4.49,.083,3.46,.09,glow)
 }
 // Share the sky model with the water so the city and sun track the view.
 const horizon=`
 float hash(float x){return fract(sin(x*37.13)*4137.89);}
 vec3 dusk(vec3 ray){
  float h=max(0.,ray.y);
  vec3 col=mix(vec3(1.,.35,.17),vec3(.42,.125,.295),smoothstep(.025,.34,h));
  col=mix(col,vec3(.025,.033,.143),smoothstep(.25,.82,h));
  float sun=length(ray-normalize(vec3(-.69,.215,-1.)));
  col+=vec3(.42,.19,.046)*exp(-6.*sun)+vec3(1.,.74,.38)*(1.-smoothstep(.107,.109,sun));
  float u=atan(ray.x,ray.z)*18.;
  for(int k=0;k<2;k++){
   float x=u+float(k)*6.5;
   float id=floor(x);
   float top=.024+hash(id)*(.132-.071*float(k));
   if(h<top){
    col=k==0?vec3(.28,.096,.175):vec3(.064,.043,.108);
    vec2 grid=vec2(x*5.,h*122.);
    if(h>.004&&fract(grid.x)<.43&&fract(grid.y)<.49&&hash(floor(grid.x)+floor(grid.y)*71.)>.66)col+=vec3(.81,.35,.13);
   }
  }
  return col;
 }`;
 const vertexShader=`varying vec3 p;void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
 const clock={value:0},pulse={value:0};
 function surface(geo,body,water=false){
  const mesh=new T.Mesh(geo,new T.ShaderMaterial({vertexShader:water?ripples+vertexShader.replace('gl_Position=', 'waterMotion(p);wake*=smoothstep(-62.,-54.,p.x)*smoothstep(-40.,-33.,p.z);gl_Position='):vertexShader,uniforms:{clock,pulse,waves:{value:rings}},side:T.DoubleSide,
  fragmentShader:`${water?'varying vec3 wake;':''} varying vec3 p;uniform float clock,pulse;
  ${horizon}
  void main(){vec3 ray=normalize(p-cameraPosition);
  ${body}
  gl_FragColor=vec4(color,1.);
  #include <colorspace_fragment>
  }`}));
  area.add(mesh);return mesh
 }
 const sky=surface(new T.SphereGeometry(105,32,20),'vec3 color=dusk(ray);');
 sky.material.side=T.BackSide;sky.position.set(-40,0,-20);
 // Concentrate vertices around the walkable section and leave the horizon coarse.
 const grid=new T.PlaneGeometry(150,95,112,82);
 const points=grid.attributes.position;
 for(let i=0;i<points.count;i++){
  const col=i%113,row=Math.floor(i/113);
  points.setXY(i,col===0?-75:75-(112-col)*.42,row===0?47.5:-47.5+(82-row)*.44)
 }
 const sea=surface(grid,`
  if(p.x>-15.5||p.z> -4.4)discard;
  vec2 q=p.xz;
  float wave=sin(q.x*3.+sin(q.y*5.+clock))+sin(q.y*7.2-clock*1.5+sin(q.x*2.2));
  float ripple=wave*.026+sin(q.y*37.+wave*3.+clock)*.011;
  vec3 r=normalize(vec3(ray.x+ripple+wake.x,-ray.y+ripple+.28*wake.y,ray.z+ripple*.4+wake.y));
  vec3 light=mix(dusk(r),vec3(.23,.091,.17),smoothstep(9.,39.,distance(p,cameraPosition))*.94);
  if(r.z<-.01&&p.z> -34.){
   vec2 uv=p.xy+r.xy*(-34.-p.z)/r.z-vec2(-35.,10.8);
   float rad=length(uv);
   light+=vec3(1.,.52,.17)*(1.+pulse)*exp(-2.6*abs(rad-8.));
   light+=vec3(.1,.72,.71)*exp(-3.*abs(rad-7.3));
  }
  vec3 color=mix(vec3(.009,.068,.112),light,.12+.65*pow(1.-clamp(-ray.y,0.,1.),4.));
  color+=vec3(.018,.05,.062)*(.5+wave*.23)+vec3(.27,.43,.45)*wake.z;
 `,true);
 sea.rotation.x=-PI/2;sea.position.set(-90,.038,-51.9);
 return (t,flare,p)=>{
  area.visible=p.x< -9&&p.z<3||p.x< 3&&Math.abs(p.z+20)<6;
  if(!area.visible)return;
  clock.value=t;pulse.value=Math.exp(-1.25*Math.max(0,t-flare));
  bulbs.material.color.setScalar(1+1.6*pulse.value);
  rotor.rotation.z=t*.069-.32*(t-flare)*pulse.value;
  for(const o of cabins)o.rotation.z=-rotor.rotation.z+.038*sin(t*1.7+o.position.x)
 }
}
