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
 // A warm arrival gallery, with a clear sightline to the water.
 const warm=light(0xffd49b), cream=0xe2d1b8, walnut=0x68473d;
 // Open portal, above the walkable entrance rather than across it.
 for(const z of [9.35,14.65]){
  wall(17.15,z,.38,.36,walnut,3.25);
  box(17.15,1.65,z,.4,2.8,.07,brass);
 }
 box(17.15,3.42,12,.48,.38,5.7,walnut);
 box(17.15,3.19,12,.43,.045,5.24,warm);
 sign('SWIM  /  TIDAL CLUB',16.88,3.43,12,4.6,.29,-Math.PI/2,'#553b43');
 // Inlaid wayfinding stays flush with the deck.
 for(const z of [11.05,12.95])box(18.55,.019,z,2.7,.018,.075,warm);
 for(const x of [18.15,19.65])box(x,.019,7.1,.075,.018,7.8,warm);
 for(const z of [2.35,4.55])box(20.2,.019,z,1.05,.018,.075,warm);
 sign('POOL STEPS',16.03,2.3,3.5,2.25,.4,Math.PI/2,'#174453');
 // Changing alcove: lockers against the wall, a bench and towel cubbies.
 wall(16.1,-.8,.62,3.8,walnut,2.32);
 for(let i=0;i<7;i++){
  const z=-2.36+i*.52;
  for(let j=0;j<2;j++){
   const y=.59+j*1.04;
   box(16.43,y,z,.075,.98,.48,j?0x77918c:0x597c79);
   box(16.48,y+.23,z,.025,.035,.21,brass);
   box(16.48,y-.05,z+.15,.025,.14,.038,brass);
   for(let k=0;k<3;k++)box(16.48,y+.34+k*.045,z,.026,.012,.25,dark);
  }
 }
 box(16.1,2.4,-.8,.76,.14,3.92,cream);
 sign('CHANGING',16.5,2.73,-.8,2.9,.42,Math.PI/2,'#174453');
 wall(18.4,-2.45,2.6,.52,walnut,.43);
 box(18.4,.49,-2.45,2.7,.13,.61,cream);
 wall(19.85,-2.7,.24,1.35,rose,2.12);
 box(19.85,2.19,-2.7,.3,.12,1.4,brass);
 for(const z of [-2.25,-1.7])box(16.52,2.2,z,.09,.08,.32,warm);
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
