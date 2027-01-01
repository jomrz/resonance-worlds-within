import * as T from 'three';

export const poolBounds={west:21,east:37,north:-1,south:13};
const stepStart=2.2, stepEnd=4.7, stepRun=.53;
const stepHeights=[-.16,-.35,-.54,-.73];
const bottom=-1.62, restingSwimY=-.47;
const tile=0x67b8b4, pale=0xcbe3d6, dark=0x22566a, brass=0xb89351, rose=0x92526a;

export function insidePool(x,z){
 const {west,east,north,south}=poolBounds;
 return x>west&&x<east&&z>north&&z<south;
}

export function poolFloor(x,z){
 if(!insidePool(x,z))return null;
 const step=Math.floor((x-poolBounds.west)/stepRun);
 if(z>=stepStart&&z<=stepEnd&&step<stepHeights.length)return {y:stepHeights[step],wade:true,swim:false,stair:true};
 return {y:restingSwimY,wade:false,swim:true,stair:false};
}

export function buildTidalClub({box,cyl,solid,sign,light,wall}){
 const {west,east,north,south}=poolBounds;
 const lamps=light(0xaff1e4);
 const grout=0x498d99;
 // Tile floor and walls are built inside the deck opening.
 box(29,bottom-.14,6,16,.28,14,tile);
 for(const x of [west-.085,east+.085])box(x,bottom/2,6,.17,-bottom,14,pale);
 for(const z of [north-.085,south+.085])box(29,bottom/2,z,16.34,-bottom,.17,pale);
 for(const z of [north+.012,south-.012]){
  box(29,-.21,z,16,.18,.014,dark);
  box(29,-.42,z,16,.04,.014,tile);
 }
 for(const x of [west+.012,east-.012]){
  box(x,-.21,6,.014,.18,14,dark);
  box(x,-.42,6,.014,.04,14,tile);
 }
 for(let x=west+.5;x<east;x+=.5)box(x,bottom+.002,6,.019,.004,14,grout);
 for(let z=north+.5;z<south;z+=.5)box(29,bottom+.003,z,16,.004,.019,grout);
 for(const z of [1,6,11]){
  box(29,bottom+.008,z,12.2,.009,.18,dark);
  for(const x of [22.9,35.1])box(x,bottom+.008,z,.17,.009,1.05,dark);
 }
 // Broad entry stairs at the west side and parallel handrails.
 stepHeights.forEach((height,i)=>{
  const x=west+stepRun*(i+.5);
  box(x,(height+bottom)/2,(stepStart+stepEnd)/2,stepRun,height-bottom,stepEnd-stepStart,pale);
  box(x+stepRun*.43,height+.007,(stepStart+stepEnd)/2,.045,.013,stepEnd-stepStart,dark);
 });
 for(const z of [stepStart+.14,stepEnd-.14]){
  for(const [x,y] of [[20.73,.41],[22.43,.12]])cyl(x,y,z,.038,.82,brass);
  const a=new T.Vector3(20.73,.82,z), b=new T.Vector3(22.43,.53,z);
  const rail=new T.CylinderGeometry(.037,.037,a.distanceTo(b),8);
  rail.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),b.clone().sub(a).normalize()));
  const p=a.add(b).multiplyScalar(.5);
  solid(rail,brass,p.x,p.y,p.z);
 }
 for(const x of [24.5,29,33.5]){
  for(const z of [north+.028,south-.028]){
   box(x,-.74,z,.47,.23,.033,dark);
   box(x,-.74,z+(z<6?.026:-.026),.34,.106,.03,lamps);
  }
 }
 sign('TIDAL CLUB',29,5.77,19.09,6.7,.85,Math.PI,'#174453');
 for(const [x,z] of [[21.4,14.5],[36.6,14.5]])sign('1.6 M',x,.112,z,.86,.23,-Math.PI/2,'#204c5c');
 // A dry seating gallery along the arched back wall.
 for(const x of [23.5,29,34.5,40]){
  wall(x,17.55,2.55,.79,rose,.48);
  box(x,.54,17.55,2.6,.14,.83,0xa76a7e);
  box(x,.86,17.91,2.6,.56,.15,rose);
  box(x,.22,17.14,2.42,.04,.026,brass);
  for(const dx of [-.99,.99])box(x+dx,.12,17.5,.1,.24,.61,dark);
 }
 for(const x of [20.5,26.25,31.75,37.25,43]){
  wall(x,17.55,.54,.54,dark,.67);
  cyl(x,.72,17.55,.32,.09,brass);
  for(let j=0;j<5;j++){
   const angle=j*2.4;
   const leaf=new T.SphereGeometry(.28,9,6).scale(.43,1.22,.29);
   leaf.rotateZ(.62);leaf.rotateY(angle);
   solid(leaf,j%2?0x427f64:0x2d614f,x+.21*Math.cos(angle),.94,17.55-.21*Math.sin(angle));
  }
 }
}
