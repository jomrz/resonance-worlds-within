import {crowd} from './crowd.js?v=17';
import {arcade} from './arcade.js?v=16';
import {finishes} from './mallFinishes.js?v=92';
import {dressFoodCourt, coffeeCart} from './mallCourt.js?v=92';
import {script} from './lettering.js?v=15';
import {figure,pose} from './cast.js?v=26';
import {wings} from './wings.js?v=99';
import * as T from 'three';
import {realMallDetails} from './mallDetails.js?v=92';
import {mergeGeometries} from './BufferGeometryUtils.js';
const {sin,cos,abs,PI,hypot,min,max}=Math;
const ivory=0xffebd3,rose=0xb56f72,brass=0xb88d4c,ink=0x25364a,sea=0x377e80;
export function mall(scene,seed,rings=Array.from({length:7},()=>new T.Vector4(0,0,-100,0))){
 const group=new T.Group(),people=[],blocks=[],r={group,i:0,x:0,y:0,tiers:1,strings:[]};
 scene.add(group);scene.background=new T.Color(0xe8bdb1);scene.fog=new T.FogExp2(0xe1bbaa,.017);
 scene.children.find(o=>o.isHemisphereLight).color.set(0xfff0dd);
 const batches=new Map(),mats=new Map(),plantBatches=new Map(),cafeBatches=new Map(),cartBatches=new Map();
 let activeBatches=batches; const plantSpots=[],cafeSpots=[];
 function mat(c){
  if(typeof c!=='number')return c;
  if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.51,metalness:c===brass?.52:0}));
  return mats.get(c)
 }
 const light=c=>new T.MeshBasicMaterial({color:c}),lit=light(0xffefbf),sky=light(0xd5edff);sky.color.multiplyScalar(2.24);lit.color.multiplyScalar(1.47);
 function solid(g,c,x,y,z,angle=0){
  if(g.index)g=g.toNonIndexed();g.rotateX(angle);g.translate(x,y,z);
  if(!activeBatches.has(c))activeBatches.set(c,[]);activeBatches.get(c).push(g)
 }
 const box=(x,y,z,w,h,d,c,angle)=>solid(new T.BoxGeometry(w,h,d),c,x,y,z,angle);
 const cyl=(x,y,z,a,h,c,b=a)=>solid(new T.CylinderGeometry(a,b,h,16),c,x,y,z);
 const mezzanine=0xaa697c;
 const canopyGlass=[0xc0d9e0,0xcce2e8,0xd7e9ea].map(color=>light(color));
 const creamTrim=0xf8dd9e,letters=script(seed),occluders=[],panes=[];
 function sign(...args){group.add(letters.sign(...args))}
 box(0,-.22,0,28,.44,80,ivory);
 for(let x=-13;x<=13;x++)box(x,.004,0,.018,.006,80,0xd1b5aa);
 for(let z=-39;z<=39;z++)box(0,.005,z,28,.006,.018,0xd1b5aa);
 for(const s of [-1,1]){
  activeBatches=batches;
  box(13.65*s,10.53,0,1.25,1.88,80,ivory);
  box(14.9*s,11.53,0,.35,2.4,80,rose);
  box(13.9*s,11.4,0,2.1,.89,80,ivory);
  for(const y of [5.42,11.68]){
   for(let x=6;x<13;x+=1.24)box(s*x,y,0,.018,.04,80,0xa28880);
   for(let z=-39.5;z<40;z+=2.5){
    box(s*9.1,y,z,7.7,.04,.019,0xa28880);
    box(s*8.44,y-.03,z+.62,1.14,.065,.41,brass);
    box(s*8.44,y-.07,z+.62,1.06,.02,.37,lit);
    if(z%5<0)for(let k=0;k<6;k++)box(s*11.4,y-.03,z+k*.088,1,.033,.04,ink)
   }
  }
  box(9.5*s,5.75,0,9,.5,80,mezzanine);
  for(const y of [0,6]){
   for(const x of [5.3,5.55,12.4])box(x*s,y+.012,0,.11,.02,80,rose);
   for(let j=0;j<10;j++){
    const z=36-j*8,col=[rose,sea,ink,0x92607a][(j+(s+1)+y)%4];
    if(y===0&&(z===12||z===-20))continue;
    box(15*s,y+2.7,z,.32,5.4,8,col);
    box(13.8*s,y+4.48,z,1.6,1.88,8,ivory);
    box(13.2*s,y+1.86,z-3.9,.68,3.72,.5,rose);
    box(13*s,y+3.61,z,.19,.1,7.7,lit);
    const pane=new T.PlaneGeometry(7.44,3.51);pane.rotateY(-s*PI/2);pane.translate(13.13*s,y+1.76,z);panes.push(pane);
    for(const dz of [-3.68,-1.18,1.18,3.68])box(13.1*s,y+1.78,z+dz,.089,3.55,.058,brass);
    box(13.1*s,y+.15,z,.19,.3,7.6,ink);
    const names=['PAPER MOON','ORBIT','F O R M','CINEMA','JUNIPER','ECHO HI-FI','SATURN','MIRAGE','SUNDAY','AFTER HOURS'];
    const label=y===6&&j===1&&s===1?'H & M':y===0&&j>=7?['WOK EXPRESS','PIZZA','ICE CREAM'][j-7]:names[(j+y+s+1)%10];
    sign(label,12.965*s,y+4.23,z,6.8,1.05,-s*PI/2,['#714654','#236065','#293448'][j%3]);
    if((j+y+seed)%4===0){
     for(let k=0;k<16;k++)box(s*13.5,y+.12+k*.217,z,.14,.18,7.65,0x87898e)
    }else if((j+s+seed)%3===0){
     // Record shop. The sleeves and speakers sit behind the glass.
     box(s*14,y+.43,z,1,.86,6.97,ink);
     for(const dz of [-2.54,2.54]){
      box(s*14,y+1.88,z+dz,.72,2.05,.9,0x643930);
      for(const h of [1.44,2.34]){
       const g=new T.CylinderGeometry(.35,.35,.09,18);g.rotateZ(PI/2);solid(g,ink,s*13.6,y+h,z+dz);
       const b=new T.CylinderGeometry(.115,.115,.1,12);b.rotateZ(PI/2);solid(b,brass,s*13.55,y+h,z+dz)
      }
     }
     for(const dz of [-1.36,0,1.36])for(const h of [1.55,2.76]){
      box(s*14,y+h,z+dz,.18,1.06,1.06,[sea,rose,ivory][(j+(h>2?1:0)+Math.round(dz)+3)%3]);
      const g=new T.CylinderGeometry(.425,.425,.05,24);g.rotateZ(PI/2);solid(g,ink,s*13.88,y+h,z+dz);
      const b=new T.CylinderGeometry(.142,.142,.06,12);b.rotateZ(PI/2);solid(b,brass,s*13.84,y+h,z+dz)
     }
    }else if((j+y/6+(s+1)/2)%3===1){
     // Packing up. Bare shelving, display cases and scattered shoe boxes.
     for(const side of [-1,1]){
      box(14.58*s,y+1.52,z+side*3.28,.1,3,.09,brass)
      box(13.74*s,y+.36,z+side*2.28,.86,.72,1.54,ink)
      box(13.74*s,y+.74,z+side*2.28,.91,.04,1.59,creamTrim)
     }
     for(let row=0;row<4;row++){
      const h=y+.45+.68*row
      box(14.35*s,h,z,.75,.055,6.6,ivory)
      box(14.01*s,h-.044,z,.06,.041,6.6,lit)
      for(let i=0;i<9;i++){
       if((i*7+row*5+j)%11<5+row)continue
       const v=z-2.87+i*.7
       for(let stack=0;stack<1+(i+row)%2;stack++){
        const b=h+.14+stack*.23
        box(14.27*s,b,v,.45,.21,.53,[rose,sea,ink][(row+i)%3])
        box(14.27*s,b+.108,v,.48,.046,.56,creamTrim)
        box(14.04*s,b,v,.015,.076,.17,ivory)
       }
      }
     }
     sign('FINAL DAYS',13.37*s,y+2.57,z,2.24,.63,-s*PI/2,'#732e40')
    }else for(const k of [-1,0,1]){
     box(s*14,y+.48,z+k*2,.94,.96,1.35,ivory);
     const dress=k?col:brass;
     cyl(s*14,y+1.07,z+k*2,.068,.36,brass);
     cyl(s*14,y+1.46,z+k*2,.34,.52,dress,.164);
     cyl(s*14,y+1.92,z+k*2,.164,.42,dress,.28);
     cyl(s*14,y+2.19,z+k*2,.075,.17,ivory);
     solid(new T.SphereGeometry(.148,10,7).scale(1,1.34,1),ivory,14*s,y+2.4,z+k*2);
     for(const m of [-1,1])cyl(14*s,y+1.91,z+k*2+m*.27,.068,.46,dress,.09);
     cyl(14*s,y+1.71,z+k*2,.18,.045,creamTrim);
     box(s*14.55,y+1.83,z+k*2,.06,3.35,1.72,k?0x985b58:0x255459);
     box(s*14.47,y+3.33,z+k*2,.2,.11,1.34,lit)
    }
   }
  }
  for(let j=-4;j<=4;j++){
   const z=j*8; cyl(s*5.4,6,z,.34,12,ivory);
   for(const h of [.23,5.35,6.23,11.65])cyl(s*5.4,h,z,.49,.27,brass)
  }
  for(let j=-39;j<40;j++){
   if(abs(j)>31||abs(j+12)<3)continue;
   box(s*5,6.53,j,.07,1.06,.07,brass);
   box(s*5,7.05,j,.14,.1,1.04,brass);
   box(s*5,5.72,j,.11,.21,1.04,rose)
  }
  box(s*9.6,12,0,10,.55,80,ivory);
  for(const x of [.06,2.4,4.6])box(s*x,12.8,0,.105,.18,80,brass);
  for(let bay=0;bay<25;bay++){
   const z=-38.4+bay*3.2;
   for(let lane=0;lane<2;lane++){
    box(s*(1.21+lane*2.3),12.98,z,2.27,.08,3.14,canopyGlass[(bay+lane+2*(s>0))%3]);
   }
  }
  for(let z=-40;z<=40;z+=3.2)box(s*2.4,12.76,z,5.4,.22,.17,brass);
  box(s*4.65,12.3,0,.26,1.35,80,rose);
  box(0,6,s*40,29,13,.45,rose);
  box(0,5.75,s*35.5,10,.5,9,mezzanine);
  for(const z of [-26,-18,4,16,29]){
   const x=s*8.6;blocks.push({x,z,radius:.86});plantSpots.push({x,z});activeBatches=plantBatches;
   cyl(x,.47,z,.85,.94,rose,.59);cyl(x,.95,z,.89,.1,brass);cyl(x,1.92,z,.095,2,brass);
   for(let j=0;j<15;j++){
    const a=j*2.4,g=new T.PlaneGeometry(1.58,.38,7,2),v=g.attributes.position;
    for(let k=0;k<v.count;k++){
     const u=v.getX(k)/1.58+.5,b=v.getY(k);
     v.setXYZ(k,v.getX(k),(.72+.35*sin(j))*sin(u*2.91)-u*.4-abs(b)*.59,b*(.16+sin(u*PI)))
    }
    g.computeVertexNormals();g.rotateY(a);
    solid(g,[0x254936,0x397455,0x779449][j%3],x+.775*cos(a),2.77+.07*sin(j),z-.775*sin(a))
   }
  }
 }
  activeBatches=batches;
  box(0,5.75,-12,10,.5,6,mezzanine);
 for(const z of [-15,-9,-31]){
  box(0,7,z,10,.11,.15,brass);for(let x=-4;x<=4;x++)box(x,6.5,z,.08,1,.08,brass)
 }
 for(let k=0;k<40;k++){
  box(0,6-k*.15-.09,30.85-k*.3,3.8,.19,.32,mezzanine);
  box(0,6-k*.15,30.71-k*.3,3.78,.025,.04,brass)
 }
 for(let s of [-1,1]){
  box(s*1.95,3.39,25,.2,1.02,13.42,rose,-Math.atan(.5));
  box(s*1.95,4,25,.24,.14,13.42,ink,-Math.atan(.5));
  for(let x=2;x<=5;x++)box(s*x,6.52,31,.08,1,.08,brass);
  box(s*3.5,7,31,3,.1,.12,brass)
 }
 sign('CRYSTAL   MALL',0,9.5,-39.7,13,2);
 sign('FOOD COURT',0,4.89,-8.94,6.1,1);
 sign('THE SUNKEN BATHS',0,4.28,-39.6,7.8,1.2,0,'#175368');
 box(0,1.91,-39.58,5.4,3.82,.1,light(0x7fe2df));
 for(let j=0;j<5;j++){
  const h=11.3-j*.65,rad=2.25-.39*j;
  cyl(0,h,3,rad,.09,brass);
  for(let k=0;k<26;k++){
   const a=k*PI/13;solid(new T.OctahedronGeometry(.18).scale(.78,2.35,.78),k%3?lit:sky,rad*cos(a),h-.34,3+rad*sin(a))
  }
 }
 for(const x of [-4,4])for(const z of [-21,-27,-33]){
  blocks.push({x,z,radius:1.14});cafeSpots.push({x,z,yaw:(x<0?Math.PI:0)+(z===-27?Math.PI/2:0)});activeBatches=cafeBatches;cyl(x,.48,z,.12,.96,brass);cyl(x,.99,z,.88,.11,ivory);
  for(const k of [-1,1])if(x+k!==3||z!==-21)cyl(x+k,.49,z,.38,.72,sea)
 }
  activeBatches=batches;
 const cartFallback=new T.Group();
 group.add(cartFallback);
 dressFoodCourt({box,cyl,sign,blocks,cartBox(...args){
  activeBatches=cartBatches;
  box(...args);
  activeBatches=batches;
 }});
  const wing=wings({rings,group,box,cyl,solid,sign,light,seed});
 const moveDust=arcade(group,box,cyl,solid,lit,blocks);
 const finish=finishes(scene,group,blocks);
 group.add(new T.Mesh(mergeGeometries(panes),finish.windowMat));
 const plantFallback=new T.Group(),cafeFallback=new T.Group();group.add(plantFallback,cafeFallback);
  for(const [batch,target] of [[batches,group],[plantBatches,plantFallback],[cafeBatches,cafeFallback],[cartBatches,cartFallback]])for(const [c,gs] of batch){
  const m=mat(c);
  if([0x254936,0x397455,0x779449].includes(c))m.side=T.DoubleSide;
  if(typeof c==='number')finish.dress(m,c===brass);
  const merged=new T.Mesh(mergeGeometries(gs),m);if(typeof c==='number'){
   merged.receiveShadow=true;merged.castShadow=true
  }
  target.add(merged);occluders.push(merged);
  gs.forEach(g=>g.dispose())
 }

  realMallDetails({group,plantSpots,cafeSpots,plantFallback,cafeFallback,cartFallback,coffeeCart,occluders});
  function person(role,x,y,z,color,tone){
  const actor=figure(group,role,color,people.length);

  actor.body.traverse(o=>{if(o.isMesh)o.receiveShadow=true});
  actor.root.position.set(x,y,z);
  people.push({...actor,role,x,y,z,color,tone,phase:people.length*1.71+seed%7})
 }
 person('still',-2,0,15,ivory);person('still',2,0,14,ivory);person('still',0,0,10,ivory);
 person('guard',6.88,6,17,0x465675,.22);
 person('shopper',-9.2,6,15,rose,.39);person('shopper',9.2,6,9,sea,.68);
 person('shopper',-4,0,1,0xa37c59,.36);person('shopper',4,0,0,sea,.65);
 person('employee',11.6,0,-20,rose,.29);
 person('dreamer',-2,0,-7,0x7c639c,.78);
 person('familiar',3,0,-21,0x974052,.5);
 person('guide',-2,0,-35,sea,.91);
 for(const s of [-1,1]){
  const pitch=s===1?.34:.74;
  for(const z of [7.4,12.6])person('keeper',s*45,0,z,ink,pitch)
 }
 person('usher',-24,0,10,rose,.23);
 person('watcher',-28,0,10,ink,.45);
 person('watcher',-30,0,10,sea,.66);
 person('guide',-22,0,-21,sea,.91);
 person('resident',18.5+5*(seed%6),0,-26,rose,.5);
 person('dreamer',40,0,8,sea,.78);
 const rim=new T.RingGeometry(.95,1,48);
 function resonanceRing(parent,color){
  const o=new T.Mesh(rim,new T.MeshBasicMaterial({color,transparent:true,depthWrite:false,side:T.DoubleSide}));
  o.rotation.x=-PI/2;o.position.y=.05;parent.add(o);o.visible=false;return o
 }
 for(const a of people)if(a.role!=='still')a.ring=resonanceRing(a.root,a.role==='familiar'?0xffcf83:0x87fff8);
 const pulses=Array.from({length:5},()=>resonanceRing(group,0xbaffff));
 let awake=false,met=false,previous=false;
 try{previous=localStorage.getItem('crystal.encounter')==='yes'}catch{}
 function pulse(t,p){
  wing.pulse(t);
  const o=pulses.shift();pulses.push(o);o.position.copy(p);o.position.y+=.09;o.userData.start=t;
  for(const a of people)if(a.ring){
   const d=a.root.position.distanceTo(p);
   if(d<16)a.reply=t+d/7
  }
 }

 function update(t,p,observe,focus,note,voices,dt=1/60){
  traffic.settle(p);
  wing.tick(t,p,observe,voices,note);moveDust(t);
  for(const o of pulses){
   const d=t-o.userData.start;o.visible=d>=0&&d<2.3;
   if(o.visible){o.scale.setScalar(.1+d*7);o.material.opacity=.77*(1-d/2.3)}
  }
  if(!awake&&p.z<28&&p.z>18&&abs(p.x)<2&&p.y<4.6){awake=true;note(1)}
  for(const a of people){
   const {root:o,x,y,z,phase:b,role,limbs}=a;
   // A wing has no sight line to the far side of the atrium.
   o.visible=!(abs(p.x)<13&&abs(x)>16&&(p.y>4||abs(p.z-z)>28||p.x*x< -100))&&!(abs(p.x)>17&&x*p.x< -220);
   const u=t+b;
   if(a.ring){
    if(t>=a.reply){note(Math.floor(a.tone*8),.056);a.reply=Infinity;a.flash=t}
    const d=t-a.flash;
    a.ring.visible=observe?voices.some(v=>v.actor===a&&v.power>.55):d<1;
    if(a.ring.visible){
     a.ring.scale.setScalar(observe?.59+.08*sin(focus*3):.38+d*3);
     a.ring.material.opacity=observe?.37:1-d
    }
   }
   if(role==='familiar'&&!met&&o.position.distanceTo(p)<6){
    met=true;note(previous?7:4,.08);try{localStorage.setItem('crystal.encounter','yes')}catch{}
   }
   let stride=0;
   if(role==='keeper'||role==='resident'||role==='watcher'||role==='usher'){
    const near=hypot(p.x-x,p.z-z)<7;
    o.rotation.y=near||observe?Math.atan2(p.x-x,p.z-z):role==='keeper'?-Math.sign(x)*PI/2:0;
    if(role==='resident'){stride=traffic.walk(a,p,dt,z+1.4*(1+sin(u*.5)))}
    if(role==='usher'&&!observe&&!near)o.rotation.y=.3*sin(u*.5)
   }
   if(role==='still'){
    const angle=Math.atan2(p.x-x,p.z-z)-o.rotation.y;
    const look=awake&&hypot(p.x-x,p.z-z)<5?Math.max(-.37,Math.min(.37,Math.atan2(sin(angle),cos(angle)))):0;
    a.head.rotation.y=T.MathUtils.damp(a.head.rotation.y,look,1.35,dt);
    continue
   }
   if(role==='shopper'||role==='dreamer'){
    const target=z+9*sin(u*.14);stride=traffic.walk(a,p,dt,target);
    if(abs(target-o.position.z)>.12)o.rotation.y=target>o.position.z?0:PI;else o.rotation.y=PI/2*(1-Math.tanh(9*cos(u*.14)))
   }
   if(role==='guard'){
    stride=traffic.walk(a,p,dt,18+4.6*Math.tanh((p.z-17)/10));o.rotation.y=Math.atan2(p.x-x,p.z-o.position.z)
   }
   if(role==='employee')o.rotation.y=PI/2;
   if(role==='familiar')o.rotation.y=PI/2;
   if(role==='guide')o.rotation.y=PI;
   pose(a,t,stride,observe,previous,met,focus,p)
   const echo=observe&&voices.find(v=>v.actor===a);
   if(echo&&echo.hold){
    a.head.rotation.x+=.24*sin(PI*echo.hold);
    if(role!=='familiar'){
     a.limbs[3].rotation.x-=.82*echo.hold;
     a.lower[3].rotation.x-=1.22*echo.hold
    }
   }
  }
 }
 const room=()=>r;
 function floor(x,z,feet=0){
  if(abs(x)>12.46){
   const pool=wing.poolFloor(x,z);
   if(pool)return {r,...pool};
   const wade=wing.sea(x,z);
   return {r,y:wade?wing.seaFloor:wing.deck(x,z),wade,swim:false,stair:x< -48&&z< -10}
  }
  const ramp=abs(x)<1.95&&z>=19&&z<31;
  const upper=abs(x)>=5||abs(z)>=31||abs(z+12)<=3;
  return {r,y:ramp&&feet>=(z-19)*.5-.7?(z-19)*.5:upper&&feet>5.3?6:0,swim:false,stair:ramp}
 }
 function blocked(x,z,y){
  if(abs(x)>12.46)return wing.blocked(x,z,y);
  if(abs(z)>39.1)return true;
  if(z>31&&z<31.6&&abs(x)>1.58&&abs(x)<2.28&&y>5.3)return true;
  if(abs(x)>1.58&&abs(x)<2.28&&z>19&&z<31)return true;
  if(blocks.some(q=>(q.upper?y>=5.4&&y<7.1:y<4)&&hypot(x-q.x,z-q.z)<q.radius+.32))return true;
  return abs(abs(x)-5.4)<.72&&abs(z-8*Math.round(z/8))<.72&&abs(z)<33
 }
 const traffic=crowd(people,blocked,floor);
 const move=traffic.move;
 function clearView(camera,p){
  const v=camera.position,dx=v.x-p.x,dz=v.z-p.z,dy=v.y-p.y-1;
  for(const a of people){
   const q=a.root.position;
   const k=min(1,max(0,((q.x-p.x)*dx+(q.z-p.z)*dz)/(dx*dx+dz*dz+.0001)));
   const y=p.y+1+k*dy;
   a.body.visible=!(k>.04&&y>q.y-.1&&y<q.y+2.13&&hypot(q.x-p.x-dx*k,q.z-p.z-dz*k)<.54)
  }
 }
 function cameraDistance(p,yaw,tilt,d){
  for(let k=.4;k<d;k+=.15){
   const x=p.x-sin(yaw)*k*cos(tilt),z=p.z+cos(yaw)*k*cos(tilt);
   const eyeY=p.y+1.32+k*sin(tilt);
   if(eyeY>6&&eyeY<8.15&&abs(abs(x)-7.21)<.85&&[27,11,-5,-21].some(c=>abs(c-z)<.85))return k-.15;
   if(abs(x)>12.9){
    if(wing.blocked(x,z,eyeY,true))return k-.15;
    continue
   }
   if(eyeY>(abs(x)>4.35?11.48:12.64)||abs(x)>12.9||abs(z)>39.45||(p.y<4.1&&eyeY>5.3&&(abs(x)>5||abs(z)>31||abs(z+12)<3)))return k-.15
  }return d
 }
 return {clearView,letters,occluders,finish,wing,people,blocks,pulse,update,body:{floor,move,carry(){},cameraDistance},room,first:r,last:r,rooms:[r],pads:[],bells:[],solids:[],lamps:[],spray:[],drift(){}}
}
