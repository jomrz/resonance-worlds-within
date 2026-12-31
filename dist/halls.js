import * as T from 'three';
import {kit} from './kit.js';
const {sin,cos,min,max,abs,PI}=Math;
export function halls(scene,rand,water,falls){
 const rooms=[],solids=[],pads=[],bells=[],spray=[],lamps=[];
 const count=8+Math.floor(rand()*3);
 let bag=[];
 let z0=19,y=0,previous=0;
 for(let i=0;i<count;i++){
  if(!bag.length)bag=[1,2,3,4,5];
  let pick=Math.floor(rand()*bag.length);
  if(rooms.at(-1)?.kind===bag[pick])pick=(pick+1)%bag.length;
  const kind=i===0?0:bag.splice(pick,1)[0],len=i===0?38:kind>=4?46+rand()*9:32+rand()*16,w=kind===1?12+rand()*2:17+rand()*6;
  const center=previous=i===0?0:max(-12,min(12,previous+(rand()-.5)*5.4));
  const r={i,kind,w,y,len,center,z0,z1:z0-len,phase:rand()*6.28,group:new T.Group(),x:center,gate:rand()>.5?1:-1,span:kind===1?5.7:7+rand()*2};
  rooms.push(r);scene.add(r.group);z0-=len;
  y+=3+rand()*3.4;
 }
 const first=rooms[0],last=rooms.at(-1);
 function room(z){return rooms.find(r=>z>r.z1)||last}
 function place(r,o,x,y,z){r.group.add(o);o.position.set(x,y,z);return o}
 function anchor(r,u,z,extra={}){
  return {r,u,z,get x(){return r.x+u},...extra}}
 const material=color=>new T.MeshBasicMaterial({color});
 const rim=material(0x8cf6ec),chime=new T.OctahedronGeometry(.51),disc=new T.CylinderGeometry(.95,.82,.56,12);
 for(const r of rooms){
  const {i,w,y,len,z0,z1,span,kind,group}=r,mid=(z0+z1)/2,next=rooms[i+1],tiers=[3,1,2,3,2,3][kind],spring=14+tiers*7.5,H=spring+span+1;
  // Keep seeded floor layouts stable across the architectural revision.
  if(kind!==1)rand();
  const bays=Math.max(3,Math.round(len/8)),gap=(len-6)/bays;
  const bridgeBay=1+Math.floor((bays-1)*r.phase/6.29);
  const bridgeZ=z0-3-(bridgeBay+.5)*gap;
  r.height=H;r.tiers=tiers;r.crossing=bridgeZ;
  const {box,cyl,deep,gold,tile,ivory,pillar,arch,lamp,finish,vault,arcade,crossing}=kit(group,rand,water.uniforms.clock,y,kind);
  function fall(x,z,width,height,angle=0,lip=0){
   const base=falls(r.group,x,y+lip,z,width,height-lip,angle);
   spray.push(anchor(r,x,z,{y:y+lip,w:width,angle,base}))}
  function floor(x,z,width,length,h,mat=tile){
   box(x,y+(h-2)/2,z,width,h+2,length,mat);box(x,y+h-.075,z,width+.035,.09,length+.035,gold);
   pads.push(anchor(r,x,z,{half:width/2,d:length/2,y:y+h}))}
  function round(x,z,radius,h){
   cyl(x,y-1+h/2,z,radius,h+2,tile);cyl(x,y+h-.07,z,radius+.03,.12,gold);cyl(x,y+h-.012,z,radius*.9,.03,ivory);
   pads.push(anchor(r,x,z,{radius,y:y+h}))}
  function column(x,z,rad){
   pillar(x,y-.55,z,spring+.64,rad);solids.push(anchor(r,x,z,{radius:rad*1.66}));
   lamp(x-Math.sign(x)*1.1,y+4.1,z,y+11.75);lamps.push(anchor(r,x-Math.sign(x)*1.1,z,{y:y+4.1}))}
  function stone(x,z,h){
   const rock=place(r,new T.Mesh(disc,new T.MeshStandardMaterial({color:0x28768d,emissive:0x1cc9bd})),x,y+h-.28,z);
   let ring=new T.Mesh(new T.TorusGeometry(.81,.035,5,24),rim);ring.rotation.x=PI/2;ring.position.y=.287;rock.add(ring);
   pads.push(anchor(r,x,z,{radius:.95,rock,y:y+h,base:y+h,up:0}))}
  const pool=place(r,new T.Mesh(new T.PlaneGeometry(w*2+.05,len+.06,80,84),water),0,y,mid);pool.rotation.x=-PI/2;
  box(0,y-2.35,mid,2*w,.8,len+.12);
  // Submerged shelves frame the deeper central channel.
  for(const side of [-1,1]){
   const edge=w-3.3;
   for(let k=0;k<3;k++){
    const inner=3.1+k*.96,h=-1.56+.29*k;
    box(side*(inner+edge)/2,y+(h-2)/2,mid,edge-inner,h+2,len-.1);
    box(side*(inner+.07),y+h+.012,mid,.095,.026,len-.14,gold)
   }
  }
  for(let z=z0-6;z>z1+4;z-=9){
   cyl(0,y-1.925,z,2.04,.065,gold);
   cyl(0,y-1.88,z,1.95,.04,tile);
   cyl(0,y-1.847,z,.45,.04,ivory,.45,8)
  }
  box(0,y+H+4,mid,w*2+1,1,len+.4,deep);
  vault(y+spring,mid,span+.43,len);
  const glass=new T.MeshBasicMaterial({color:[0x8deaf8,0xffd891,0xbad7ff,0x95f2ea,0xffdd9f,0xaac5ff][kind]});
  // Elevated crossings sit above the stair and waterfall approaches.
  r.decks=[];
  function deck(u,z,h,half,d,radius){
   r.decks.push(anchor(r,u,z,{y:y+h,half,d,radius}))
  }
  for(let j=0;j<tiers;j++){
   const h=12+j*7.5;
   const bay=i===0?[2,3,1][j]:j===1?bridgeBay:j===2?(bridgeBay<bays/2?bays-1:0):Math.floor(bays/2);
   const z=z0-3-(bay+.5)*gap;
   if(j>0||tiers===1||kind===0){
    crossing(y+h,z,span);deck(0,z,h+.175,span+.3,1.19)
   }
   // A separate chain hangs over the pool near the entrance.
   const line=i===0?11:z0-3-(bay===0?bays-.5:.5)*gap;
   for(let k=-2;k<=2;k++){
    const u=k*span/2.6,cz=line+(k%2)*.54;
    const rad=k===0?1.62:1.04;
    cyl(u,y+h-.09,cz,rad,.62,tile,rad*.65);
    cyl(u,y+h+.19,cz,rad+.045,.12,gold);
    cyl(u,y+h+.25,cz,rad*.91,.04,ivory);
    cyl(u,y+h-.48,cz,.34,.28,gold,.09,8);
    deck(u,cz,h+.27,0,0,rad)
   }
  }
  // Each movable island has a single height shared by its mesh and landing surface.
  r.strings=[];
  function string(u,z,h,first=false){
   const radius=1.26;
   const node=place(r,new T.Mesh(new T.CylinderGeometry(radius,.79,.42,24).translate(0,-.21,0),
    new T.MeshStandardMaterial({color:0x155483,emissive:0x10b6ba,emissiveIntensity:.16})),u,y+h,z);
   for(const size of [1.19,.96,.29]){
    const ring=new T.Mesh(new T.TorusGeometry(size,.034,5,32),rim);
    ring.rotation.x=PI/2;ring.position.y=.015;node.add(ring)
   }
   deck(u,z,h,0,0,radius);
   const p=r.decks.at(-1);Object.assign(p,{node,rest:p.y,first,energy:0});r.strings.push(p)
  }
  const start=i===0?6.03:z0-6.3;
  string(0,start,.38,true);
  string(1.35,start-3.08,7.98);
  string(-1.35,start-3.08,4.12);
  string(0,start-6.22,11.91);
  for(let tier=1;tier<tiers;tier++){
   string(-1.62,start-3.08,8.34+7.5*tier);
   string(1.58,start-1,12.02+7.5*tier)
  }
  // High end walls with a slender luminous triptych facing each pool.
  for(const dir of [-1,1]){
   const end=dir===1?z0:z1;
   const low=dir===1?9:next?next.y-y+10:10;
   box(0,y+(low+H+4)/2,end-dir*.21,11.45,H+4-low,.43,deep);
   for(let j=-1;j<=1;j++){
    const top=spring+2-3*Math.abs(j),base=low+1;
    const x=j*2.27,cz=end-dir*.49;
    box(x,y+(base+top)/2,cz,1.44,top-base,.12,glass);
    for(const a of [-1,0,1])box(x+a*.75,y+(base+top)/2,cz-dir*.09,.085,top-base,.09,gold);
    for(let h=base;h<=top;h+=2.2)box(x,y+h,cz-dir*.09,1.56,.095,.09,gold);
    arch(x,y+top,cz,.78)
   }
  }
  for(let side of [-1,1]){
   box(side*(w+.46),y+H/2-1,mid,1,H+11,len+.15);
   floor(side*(w-1.65),mid,3.38,len,.46);
   deck(side*(w-1.7),mid,8.39,1.8,len/2);
   box(side*(w-1.7),y+8,mid,3.5,.62,len);box(side*(w-1.7),y+8.34,mid,3.6,.1,len,gold);
   const width=rand()*3+2.7,choice=rand(),fz=mid+(rand()-.5)*len*.35;
   const h=side===r.gate?12+7.5*(i===0?2:Math.floor(choice*tiers)):8.36;
   // Split the upper balconies at the falls so water pours through an open bay.
   for(let tier=0;tier<tiers;tier++){
    const level=12+7.5*tier;
    const inner=span-.38;
    const channel=w-4.35;
    const start=inner,end=w;
    const cut=level<h;
    const parts=cut?[[z1,fz-width/2-.35],[fz+width/2+.35,z0]]:[[z1,z0]];
    for(const [a,b] of parts){
     box(side*(start+end)/2,y+level,(a+b)/2,end-start,.52,b-a,deep);
     deck(side*(start+end)/2,(a+b)/2,level+.26,(end-start)/2,(b-a)/2);
    }
    if(cut){
     const edge=channel-1;
     if(edge>start){
      box(side*(start+edge)/2,y+level,fz,edge-start,.52,width+.7,deep);
      deck(side*(start+edge)/2,fz,level+.26,(edge-start)/2,(width+.7)/2)
     }
     box(side*(channel+w)/2,y+level,fz,w-channel,.48,width+.7,deep);
     deck(side*(channel+w)/2,fz,level+.24,(w-channel)/2,(width+.7)/2)
    }
    box(side*start,y+level-.26,mid,.32,.15,len,gold);
    box(side*start,y+level+.29,mid,.4,.08,len,ivory);
    for(let j=0;j<bays;j++){
     const z=z0-3-(j+.5)*gap;
     arcade(side*span,y+level+3.7,z,gap*.5,side);
     box(side*(w-.16),y+level+3.48,z,.21,5.72,gap*.69,deep);
     for(const k of [-1,0,1])box(side*(w-.29),y+level+3.51,z+k*gap*.18,.075,k===0?4.84:3.75,.48,glass)
    }
   }
   box(side*(w-2.1),y+h+.14,fz,4.4,.32,width+.15);
   fall(side*(w-4.35),fz,width,h,-side*PI/2);

   for(let k=0;k<=bays;k++){
    let z=z0-3-k*gap;
    column(side*span,z,.58);
    if(k<bays)arch(side*span,y+7.7,z-gap/2,gap/2,PI/2);
    if(side===1){
     arch(0,y+spring,z,span);
     lamp(0,y+H-5,z,y+H-.55);
     lamps.push(anchor(r,0,z,{y:y+H-5}))
    }
   }
   for(let k=0;k<3;k++){
    let z=z0-6-(len-12)*k/2;
    if(w>15)floor(side*(w+span-3)/2,z,w-span-2.6,2.4,.44);
    const x=side*(span-1.95);if(k===2&&next&&Math.abs(Math.abs(x)-3.4)<2.8)continue;
    cyl(x,y+.44,z,.51,1.2,tile);cyl(x,y+1.07,z,.55,.09,gold);
    const bell=place(r,new T.Mesh(chime,new T.MeshStandardMaterial({color:gold,emissive:0xff7824})),x,y+1.9,z);
    bell.scale.y=1.55;const b=anchor(r,x,z,{bell,hit:0,i:i*6+k+(side===1?3:0),radius:.53});bells.push(b);solids.push(b)
   }
   // The return walls overlap their neighbors throughout the room's travel.
   for(const end of [z0,z1]){
    const closed=(end===z0&&!i)||(end===z1&&!next),opening=closed?0:5.65;
    const d=w+1-opening;
    box(side*(opening+d/2),y+H/2-1,end+(end===z0?-.22:.22),d,H+10,.51);
    if(!closed)box(side*5.45,y+4,end,.33,10,.76,gold)
   }
  }
  // Inlaid frieze and scalloped bays just above the waterline.
  for(const side of [-1,1]){
   for(const h of [1.08,1.34,5.72])box(side*(w-.1),y+h,mid,.18,.075,len,gold);
   const bays=Math.floor(len/6),gap=len/bays;
   for(let j=0;j<bays;j++){
    const z=z0-gap*(j+.5);
    arch(side*(w-.14),y+2.05,z,gap*.42,PI/2);
    box(side*(w-.12),y+3,z,.22,1.5,.18,ivory)
   }
  }
  if(i===0){
   for(const a of [-1,1]){
    floor(a*4.35,6,1.68,8,.37);
    round(a*4.35,2,1.18,.56);
    floor(a*3.1,9,2.6,1.8,.37)
   }
   round(0,11,3.7,.43);floor(0,15.8,4.4,6.4,.43)}
  if(kind===1){floor(0,mid,2.25,len*.52,.46);for(let j=-1;j<=1;j++)round(0,mid+6*j,1.55,.61)}
  if(kind===2){round(0,mid,2.65,.82);floor(0,mid,2*w,1.7,.49)}
  if(kind===3){for(let j=0;j<5;j++)round((j%2?1:-1)*2.65,z0-5-j*(len-17)/4,1.26,.35+j*.24)}
  if(kind===4){
   // Twin galleries around an open channel.
   for(const a of [-1,1]){
    floor(a*3.95,mid,1.58,len-18,.4);
    for(let j=-1;j<=1;j++)round(a*3.95,mid+j*(len/2-9),1.34,.62);
    floor(0,mid+a*6,8,1.48,.45)
   }
   arch(0,y+2.6,mid,5.6);lamp(0,y+5.2,mid,y+8.2)
  }
  if(kind===5){
   // Cascading terraces with two approaches to the highest dais.
   for(let j=-4;j<=4;j++){
    const u=2.65*sin(j*.92+r.phase),z=mid+j*3.32;
    round(u,z,1.63,.38+.37*(4-abs(j)))
   }
   for(const a of [-1,1]){
    const x=a*(span+3);
    round(x,mid,2.35,.43);
    fall(x,mid-2.4,3.8,6);
    box(x,y+6,mid-2.4,4,.28,.6,ivory);
    for(let b of [-1,1])column(x+2.35*b,mid-2.4,.44)
   }
  }
  for(let j=0;j<13;j++){
   const z=z0-4-(len-15)*j/12,u=kind===1?-3.8:kind===4?0:3.15*sin(j*.78+r.phase);
   if(r.strings.some(p=>Math.hypot(p.u-u,p.z-z)<2.3))continue;
   if(pads.some(p=>p.r===r&&(p.half?abs(p.u-u)<p.half+.8&&abs(p.z-z)<p.d+.8:Math.hypot(p.u-u,p.z-z)<p.radius+1.55)))continue;
   if(solids.some(p=>p.r===r&&Math.hypot(p.u-u,p.z-z)<p.radius+1.03))continue;
   stone(u,z,j%3===1?.32:-.18)
  }
  if(next){
   r.gate=next.center>r.center?1:-1;const rise=next.y-y;
   box(0,y+rise/2-1.04,z1,11.6,rise+2,.24);
   arch(0,y+rise+3.8,z1,5.5);
   box(0,y+rise+10,z1,11.6,4,.54,deep);
   fall(-r.gate*2,z1+.2,6.3,rise+.08);
   const stepCount=Math.ceil(rise/.22);
   for(let j=0;j<stepCount;j++){
    const top=(rise+.38)*(1-j/stepCount);
    box(r.gate*3.4,y+top/2-.6,z1+(j+.5)*8/stepCount,3.55,top+1.2,8/stepCount+.01,ivory);
    box(r.gate*3.4,y+top-.02,z1+(j+1)*8/stepCount,3.56,.05,.055,gold)
   }
   r.stairs=rise+.38;
   floor(r.gate*3.4,z1+9,3.56,2,.31);
   // Narrow moving causeway on the upper lip.
   const bridge=place(r,new T.Mesh(new T.BoxGeometry(1,.39,1),tile),0,next.y+.125,z1-.83);
   r.bridge=bridge;
  }else{
   round(0,z1+5,4,.58);arch(0,y+1.2,z1+1,3.6);
   fall(0,z1+1.25,7,10,0,.58);lamp(0,y+3,z1+2,12+y)
  }
  finish()
 }
 function drift(t){
  for(let r of rooms){
   r.x=r.center+2.4*sin(.115*t+r.i*.34)+.58*sin(.19*t+r.i*.48);
   r.group.position.x=r.x
  }
  for(let r of rooms)if(r.bridge){
   const next=rooms[r.i+1],dx=next.x-r.x;
   // The landing tracks the changing alignment of both doorways.
   const a=max(-5.3,dx-5.3),b=min(5.3,dx+5.3);
   r.bridge.position.x=(a+b)/2;r.bridge.scale.set(max(.1,b-a),1,2)
  }
 }
 drift(0);
 return {rooms,first,last,room,solids,bells,lamps,spray,pads,drift}
}
