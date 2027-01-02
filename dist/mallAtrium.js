import * as T from 'three';
import {mergeGeometries} from './BufferGeometryUtils.js';

const {abs,PI,sin,cos,atan,hypot}=Math;
const ramp={inner:2.08,outer:5.04,top:20,bottom:36,landing:18};
const grade=6/(ramp.bottom-ramp.top);
const entryZ=40,plazaEnd=51;
const bands=[
 {end:41.6,y:-.08,width:7.2},
 {end:43.4,y:-.16,width:6.6},
 {end:45.3,y:-.24,width:5.9},
 {end:47.4,y:-.32,width:5.2},
 {end:51,y:-.40,width:4.6}
];
export const atriumSpawn=[0,-.32,46.2];
const inRamp=(x,z)=>abs(x)>=ramp.inner&&abs(x)<=ramp.outer&&z>=ramp.top&&z<=ramp.bottom;
const onLanding=(x,z)=>abs(x)>=ramp.inner&&abs(x)<=5.28&&z>=ramp.landing&&z<ramp.top;
const rampHeight=z=>Math.max(0,Math.min(6,(ramp.bottom-z)*grade));
const near=(a,b,pad)=>abs(a-b)<pad;

export function atriumFloor(x,z,feet){
 if(z>=entryZ){
  const band=bands.find(b=>z<b.end)??bands[bands.length-1];
  return {y:abs(x)<band.width/2?band.y:0,stair:true};
 }
 if(inRamp(x,z))return {y:rampHeight(z),stair:true};
 if(onLanding(x,z)&&feet>5.3)return {y:6,stair:true};
 return null;
}

export function atriumBlocked(x,z,y,camera=false){
 const u=abs(x),pad=camera?.13:.30;
 // Front wall and the open pair of sliding doors.
 if(z>plazaEnd-(camera?.05:.36)||z>entryZ+.18&&u>9-(camera?0:.32))return true;
 if(abs(z-entryZ)<.30+pad&&(u>2.08-pad||y>3.77))return true;
 if(z>ramp.top-.04&&z<ramp.bottom-.12){
  const edge=near(u,ramp.inner,.06+pad)||near(u,ramp.outer,.06+pad);
  if(edge&&y<rampHeight(z)+1.1&&y>=-.45)return true;
  // The balcony rail continues above the lower part of the ramp.
  if(z>22&&near(u,ramp.outer,.09+pad)&&y>5.78&&y<7.05)return true;
 }
 if(y>5.4&&y<7.12&&z>=ramp.landing-.25&&z<=ramp.top+.12){
  if(near(u,ramp.inner,.06+pad))return true;
  if(near(z,ramp.landing,.07+pad)&&u>=ramp.inner-pad&&u<=5.03)return true;
 }
 return false;
}

export function buildAtrium({group,box,cyl,solid,sign,light,blocks}){
 const frame=0x445b59,stone=0xded2bd,maroon=0x92566f,trim=0xbc9a62,soil=0x574937;
 const lamp=light(0xffedc9),glass=[];
 const beam=(a,b,width,depth,color=frame)=>{
  const from=new T.Vector3(...a),to=new T.Vector3(...b),d=to.clone().sub(from);
  const g=new T.BoxGeometry(width,d.length(),depth);
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()));
  const p=from.add(to).multiplyScalar(.5);
  solid(g,color,p.x,p.y,p.z);
 };
 const pane=(g,x,y,z)=>{
  g.translate(x,y,z);glass.push(g.index?g.toNonIndexed():g);
 };

 // Twin continuous flights with solid spandrels and side exits to the mezzanine.
 const run=ramp.bottom-ramp.top,width=ramp.outer-ramp.inner;
 for(const side of [-1,1]){
  const x=side*(ramp.inner+ramp.outer)/2;
  const shape=new T.Shape();
  shape.moveTo(0,0);shape.lineTo(0,6);shape.lineTo(run,0);shape.closePath();
  const wedge=new T.ExtrudeGeometry(shape,{depth:width,bevelEnabled:false});
  wedge.rotateY(-PI/2);solid(wedge,maroon,x+width/2,0,ramp.top);
  box(side*3.68,5.78,19,3.2,.44,2,maroon);
  for(let z=20.25;z<36;z+=.63){
   const y=rampHeight(z);
   box(x,y+.009,z,width-.09,.018,.035,0xbb8296,atan(grade));
  }
  for(const u of [ramp.inner,ramp.outer]){
   const edge=side*u;
   for(const h of [.18,1.05])beam([edge,6+h,20],[edge,h,36],.095,.11,h>1?trim:frame);
   for(let z=20;z<=36;z+=1.23){
    const y=rampHeight(z);
    box(edge,y+.53,z,.073,1.06,.075,frame);
   }
   if(u===ramp.inner){
    box(edge,7.05,19,.10,.10,2,trim);
    box(edge,6.52,19,.075,1.05,.075,frame);
   }
  }
  box(side*3.56,7.05,18,width,.1,.12,trim);
  for(let u=2.13;u<5;u+=.68)box(side*u,6.53,18,.075,1.05,.075,frame);
  // Recessed accent lights in the sloping solid walls, visible down the center aisle.
  for(let z=22;z<35;z+=2.6){
   const y=rampHeight(z);
   if(y>.6){box(side*(ramp.inner-.015),y-.30,z,.05,.20,.55,frame);
    box(side*(ramp.inner-.045),y-.30,z,.019,.084,.41,lamp)}
  }
  box(side*4.68,.64,37.85,.12,1.28,.14,frame);
  box(side*4.68,1.27,37.85,.81,.45,.09,frame);
  sign('UP',side*4.68,1.28,37.92,.74,.40,0,'#70445c');
  blocks.push({x:side*4.68,z:37.85,radius:.32});
 }

 // A double-height glazed gable and full-width pitched skylight.
 const eave=12.8,ridge=16.3,span=14,start=18.4,roofEnd=40.1;
 const roofY=x=>ridge-(ridge-eave)*abs(x)/span;
 const angle=atan((ridge-eave)/span);
 for(const side of [-1,1]){
  for(let z=start;z<=roofEnd+.01;z+=3.1){
   beam([0,ridge,z],[side*span,eave,z],.16,.22);
   beam([side*.4,ridge-.50,z],[side*12.5,eave-.7,z],.075,.11,trim);
  }
  for(let i=0;i<7;i++){
   const x=side*i*2;
   beam([x,roofY(x),start],[x,roofY(x),roofEnd],.105,.13);
   const mid=side*(i*2+1);
   for(let j=0;j<7;j++){
    const z=start+1.55+j*3.1;
    const g=new T.PlaneGeometry(2*hypot(1,(ridge-eave)/span)-.072,3.03);
    g.rotateX(-PI/2);g.rotateZ(-side*angle);pane(g,mid,roofY(mid),z);
   }
  }
  beam([side*span,eave,start],[side*span,eave,roofEnd],.22,.27);
  beam([side*13.7,0,39.8],[side*13.7,eave,39.8],.38,.38);
 }
 beam([0,ridge,start],[0,ridge,roofEnd],.21,.26);
 const mullions=[-14,-12,-10,-8,-6,-4,-2.08,0,2.08,4,6,8,10,12,14];
 for(const x of mullions){
  const bottom=abs(x)<.01?3.8:0;
  beam([x,bottom,entryZ],[x,roofY(x),entryZ],abs(x)<.01?.11:.14,.19);
 }
 for(let i=0;i<mullions.length-1;i++){
  const a=mullions[i],b=mullions[i+1],x=(a+b)/2,w=b-a-.10;
  const base=abs(x)<2.08?3.8:.40;
  for(let y=base;y<12.35;y+=2.90){
   const ceiling=Math.min(y+2.83,12.4);
   if(ceiling>y)pane(new T.PlaneGeometry(w,ceiling-y),x,(ceiling+y)/2,entryZ);
  }
  const h1=roofY(a)-.09,h2=roofY(b)-.09;
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute([a+.05,12.44,entryZ,b-.05,12.44,entryZ,b-.05,h2,entryZ,a+.05,12.44,entryZ,b-.05,h2,entryZ,a+.05,h1,entryZ],3));
  g.computeVertexNormals();g.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,0,0,1,1,0,1],2));glass.push(g);
 }
 for(const y of [3.8,6.7,9.6,12.45])box(0,y,entryZ,28,.13,.22,frame);
 for(const side of [-1,1]){
  box(side*8.04,.22,entryZ,11.9,.44,.25,stone);
  box(side*2.17,1.88,entryZ+.04,.13,3.76,.26,frame);
  box(side*2.75,3.68,entryZ-.20,1.17,.11,.21,trim);
  pane(new T.PlaneGeometry(1.10,3.40),side*2.75,1.95,entryZ-.20);
 }
 const glazing=new T.Mesh(mergeGeometries(glass),new T.MeshStandardMaterial({
  color:0xa4cbd2,transparent:true,opacity:.23,side:T.DoubleSide,depthWrite:false,metalness:.18,roughness:.23
 }));
 group.add(glazing);glass.forEach(g=>g.dispose());
 sign('CRYSTAL MALL',0,5.03,40.32,7.5,1.02,0,'#3b5959');

 // Recessed rectangular terrace sequence. The side terraces stay level.
 let startZ=40;
 for(const band of bands){
  const depth=band.end-startZ,z=(startZ+band.end)/2,sideWidth=9-band.width/2;
  box(0,band.y-.24,z,band.width,.48,depth,stone);
  for(const side of [-1,1]){
   const x=side*(band.width/2+sideWidth/2);
   box(x,-.24,z,sideWidth,.48,depth,0xcbb8a5);
   box(side*(band.width/2+.02),band.y/2,z,.11,-band.y,depth,maroon);
   box(side*9.14,.22,z,.28,.44,depth,frame);
  }
  box(0,band.y+.008,startZ+.035,band.width-.12,.016,.045,trim);
  for(let x=-band.width/2+.55;x<band.width/2;x+=1.1)box(x,band.y+.006,z,.016,.012,depth-.08,0xb9a99e);
  startZ=band.end;
 }
 box(0,-.12,51.14,18.25,.44,.28,stone);

 // Layered foliage and trunks in large stone planters; open central sightline.
 function tree(x,z,r,height){
  blocks.push({x,z,radius:r});
  cyl(x,.34,z,r,.68,0x9a7b69,r*.80);
  cyl(x,.70,z,r*1.03,.105,stone,r*1.03);
  cyl(x,.76,z,r*.88,.028,soil);
  const trunk=0x705745,crowns=[0x315b42,0x48734c,0x658653,0x83955b];
  cyl(x,height*.41+.58,z,.095,height*.82,trunk,.15);
  for(let i=0;i<8;i++){
   const a=i*2.4,reach=r*(.55+.28*sin(i*17)),y=height*(.63+.09*cos(i*6))+.55;
   const px=x+reach*cos(a),pz=z+reach*sin(a);
   beam([x,y-.68,z],[px,y+.17,pz],.069,.07,trunk);
   for(let j=0;j<3;j++){
    const b=a+j*2.09,scale=r*(.50+.14*sin(i*8+j));
    solid(new T.IcosahedronGeometry(scale,2).scale(1.2,.83,1.12),crowns[(i+j)%4],px+.37*r*cos(b),y+.30+j*.20,pz+.37*r*sin(b));
   }
  }
  solid(new T.IcosahedronGeometry(r*.72,2).scale(.91,1.04,.94),crowns[2],x,height+.48,z);
 }
 for(const side of [-1,1]){
  tree(side*8.4,35.8,1.12,4.25);
  tree(side*8.0,21.3,1.0,3.6);
  tree(side*6.7,43.5,1.18,4.5);
  tree(side*6.9,49.0,1.22,4.65);
  box(side*6.5,.38,38.25,2.15,.12,.59,trim);
  for(const offset of [-.77,.77])box(side*6.5+offset,.19,38.25,.15,.38,.45,frame);
  blocks.push({x:side*6.5,z:38.25,radius:1.12});
 }
}
