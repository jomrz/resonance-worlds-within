const {sin,cos,min,max,abs,hypot,PI}=Math;
export function view(w,h,tilt){
 const down=(tilt+1.29)/2.8;
 const s=min(w/17,h/19)*(.82+.36*down);
 return {s,sy:s*(.6+.4*down),cy:h*(.72-.22*down)}
}
export function chart(canvas){
 const c=canvas.getContext('2d');
 return ({fx,sheet,pos,yaw,tilt,time,map,world,orbs,music,rings,river,focus,arm,air,speed,heading})=>{
 const w=canvas.width,h=canvas.height,{s,sy,cy}=view(w,h,tilt),{rooms,pads,bells,solids,spray}=world;
 const gold=map?'#c2f7ff':'#f8ce7f',ice='#b1fff8',t=map?focus:time;
 c.setTransform(1,0,0,1,0,0);c.fillStyle=map?'#020917':'#04172b';c.fillRect(0,0,w,h);
 c.save();c.translate(w/2,cy);c.scale(s,sy);c.rotate(-yaw);c.translate(-pos.x,-pos.z);
 function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
 function disk(x,y,r,col,line=0){c.beginPath();c.arc(x,y,r,0,PI*2);if(line){c.lineWidth=line;c.strokeStyle=col;c.stroke()}else{c.fillStyle=col;c.fill()}}
 function stroke(x,y,u,v,color,width){c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()}
 function shine(x,y,r,col){const f=c.createRadialGradient(x,y,0,x,y,r);f.addColorStop(0,col);f.addColorStop(1,'#00000000');disk(x,y,r,f)}
 const reach=hypot(w,h)/sy*.75;
 const signal=(x,z)=>music.sample(x,z)*.63;
 const pins=music.state.voices;
 if(world.people){
  const upper=pos.y>3;
  rect(-14,-40,28,80,map?'#0c2439':'#e7c9b5');
  for(let j=-40;j<=40;j++)stroke(-14,j,14,j,map?'#437084':'#c59c91',.023);
  for(let j=-14;j<=14;j++)stroke(j,-40,j,40,map?'#437084':'#c59c91',.023);
  for(const a of [-1,1]){
   for(let j=0;j<10;j++){
    rect(a*13-1,j*8-40,2,7.8,map?'#374461':j%2?'#845664':'#246168');
    stroke(a*12,j*8-40,a*12,j*8-32.2,'#fff0ab',.1)
   }
   stroke(a*5,-31,a*5,31,'#976340',.12)
  }
  if(!upper||abs(pos.x)>13){
   const wing=world.wing;
   for(const a of [...wing.details,...wing.walls]){
    if(abs(a.x-pos.x)>reach+a.w||abs(a.z-pos.z)>reach+a.d)continue;
    rect(a.x-a.w/2,a.z-a.d/2,a.w,a.d,'#'+a.c.toString(16).padStart(6,'0'))
   }
   for(const [i,s] of [-1,1].entries()){
    for(const [j,z] of [12,-20].entries()){
     rect(14*s-2.2,z-3.5,4.4,7,'#b18b72');
     stroke(s*11,z,s*17,z,ice,.14);
     c.save();c.translate(17*s,z-1);c.rotate(yaw);c.textAlign='center';c.fillStyle='#ffefb5';c.font='bold .62px Georgia';c.fillText(world.letters.signs.find(a=>Math.abs(a.mesh.position.x-12.59*s)<.01&&a.mesh.position.z===z)?.letters.join("")||wing.names[i][j],0,0);c.restore()
    }
    if(!wing.doors[i].open)stroke(48*s,8,48*s,12,gold,.45);
    else shine(48*s,10,3,ice)
   }
   for(let i=0;i<13;i++)stroke(22+i,0,22+i,12,'#9cebf88a',.07);
   for(let i=0;i<6;i++)if(i!==1&&i!==3)rect(17+i*5,-27.6,3,.45,gold);
   rect(-33,18.8,14,.55,'#ffe1bb');
   for(let k=0;k<6;k++)disk(-26+5*sin(time*.3+k),18.98,.2,'#a54158');
   disk(-32,-26,3,ice,.12);
   for(let k=0;k<12;k++){
    const a=k*PI/6+time*.06,x=-32+3*cos(a),z=-26+3*sin(a);
    stroke(-32,-26,x,z,gold,.05);disk(x,z,.29,ice)
   }
  }
  for(const a of world.letters.signs){
   const point=a.mesh.position;
   if(abs(point.x)>13||abs(point.y-pos.y-4)>2.6||hypot(point.x-pos.x,point.z-pos.z)>reach)continue;
   c.save();c.translate(point.x,point.z);c.rotate(-a.mesh.rotation.y);
   c.drawImage(a.c.canvas,-a.w/2,-.54,a.w,1.08);c.restore()
  }
  if(upper&&abs(pos.x)<13)for(const [z,l] of [[-31,16],[-9,40]])rect(-5,z,10,l,'#23233864');
  rect(-1.96,19,3.92,12,'#263044');
  for(let j=0;j<40;j++)rect(-1.83,19+j*.3,3.66,.077,'#d8c79e');
  rect(-2.7,-40,5.4,.8,ice);shine(0,-39,4,ice);
  for(const b of world.blocks){
   if(!!b.upper!==upper)continue;
   disk(b.x,b.z,b.radius,abs(b.x)>6?'#3c7062':'#9c725c');disk(b.x,b.z,b.radius*.68,abs(b.x)>6?'#69977c':'#fceccc')
  }
  for(const a of world.people){
   const {x,y,z}=a.root.position;
   c.globalAlpha=abs(y-pos.y)>3?.43:1;
   c.save();c.translate(x,z);c.rotate(-a.root.rotation.y);
   disk(0,.1,.45,'#22132450');
   const col='#'+a.color.toString(16).padStart(6,'0');
   const uniform=['keeper','usher','guard'].includes(a.role),still=a.role==='still';
   const face=still?'#ebdfcb':'#c98e6d',hair=still?'#d6c9b8':'#392a36';
   for(const k of [-1,1]){
    stroke(k*.13,-.16,k*.13,.15+k*.12*sin(a.phase+time*5)*abs(a.limbs[0].rotation.x),'#232033',.123);
    stroke(k*.19,-.05,k*.238,.113,col,.092);
    disk(k*.238,.122,.048,face)
   }
   c.beginPath();c.ellipse(0,0,.224,.135,0,0,PI*2);c.fillStyle=col;c.fill();
   if(a.role==='guide'||a.role==='familiar')stroke(-.13,.064,.13,.064,'#ffdda3',.062);
   disk(0,.069,.117,face);disk(0,-.003,.138,hair);
   if(uniform){disk(0,0,.156,col);stroke(-.129,.094,.129,.094,'#ffcb64',.03);disk(0,.09,.024,'#ffe3aa')}
   if(a.role==='shopper')rect(.246,-.057,.157,.245,'#ac4a60');
   if(a.role==='guide')stroke(.3,0,.35,-.83,ice,.11);
   c.restore();c.globalAlpha=1;

  }
 }else{
 for(let r of rooms){
 const x=r.x-r.w,z=r.z1,W=r.w*2,L=r.len;
 if(abs(pos.z-z-L/2)>reach+L/2)continue;
 let f=c.createLinearGradient(x,z,x+W,z);(map?['#06101e','#0a1d32','#112c42','#0a1d32','#06101e']:['#062644','#108e96','#062e62','#108e96','#062644']).forEach((v,k)=>f.addColorStop(k/4,v));rect(x,z,W,L,f);
 if(!map){
 for(let j=0;j<W;j+=.55)stroke(x+j,z,x+j,z+L,'#aaffff1c',.018);
 for(let j=0;j<L;j+=.55)stroke(x,z+j,x+W,z+j,'#aaffff1c',.018);
 for(const a of [-1,1])for(let k=0;k<3;k++){
  const u=r.x+a*(3.1+k*.96);
  stroke(u,z,u,z+L,'#77dbca22',.89);
  stroke(u,z,u,z+L,'#ffe6a245',.046)
 }
 for(let v=r.z0-6;v>z+4;v-=9){
  disk(r.x,v,2,'#aadad842',.063);disk(r.x,v,.45,'#bee8d442');
  for(let j=0;j<12;j++){
   const a=j*PI/6;
   stroke(r.x+.66*cos(a),v+.66*sin(a),r.x+1.83*cos(a),v+1.83*sin(a),'#91dee338',.032)
  }
 }
 for(let j=0;j<690;j++){const a=sin(j*72.19+r.i)*444.7,b=x+(a-Math.floor(a))*W,k=z+(j*37%690)/690*L;
 stroke(b,k,b+.05+.23*(1+sin(time*1.7+j)),k+.045,'#b5ffff42',.023)}
 }
 if(!map)for(const lamp of world.lamps){
  if(lamp.r!==r||abs(lamp.z-pos.z)>reach+3)continue;
  shine(lamp.x,lamp.z,2.95,'#ffca703d');
  for(let j=0;j<15;j++){
   const v=j/7-1,u=lamp.x+.21*sin(t*2+j*4+lamp.z);
   stroke(u-.16,lamp.z+v,u+.16,lamp.z+v,'#ffde8b5a',.065*(1-v*v)+.004)
  }
 }
 for(let a of [-1,1]){
 const edge=r.x+a*r.w;stroke(edge,z,edge,z+L,gold,.13);
 for(let end of [z,z+L])stroke(edge,end,r.x+a*5.4,end,gold,.17)
 }
 if(r.stairs){let u=r.x+r.gate*3.4;for(let j=0;j<22;j++)rect(u-1.7,z+j*.36,3.4,.3,'#90bbc6')}
 }
 for(const r of rooms)if(r.bridge){
  const u=r.x+r.bridge.position.x-r.bridge.scale.x/2;
  rect(u,r.z1-1.83,r.bridge.scale.x,2,'#476d87');
  stroke(u,r.z1-1.83,u+r.bridge.scale.x,r.z1-1.83,gold,.065)
 }
 for(let j=0;j<370;j++){
 let z=world.first.z0-(j*.61+time*1.55)%(world.first.z0-world.last.z1);if(abs(z-pos.z)>reach)continue;
 let x=river(z);disk(x,z,1.16,'#5cfde811');disk(x+sin(j*13)*.97,z,.054,ice)}
 for(let f of spray){if(abs(f.z-pos.z)>reach+f.w)continue;
 c.save();c.translate(f.x,f.z);c.rotate(-f.angle);
 const half=f.w/2;
 const curtain=c.createLinearGradient(0,-.48,0,.84);
 for(const [k,col] of [[0,'#245795'],[.3,'#239aba'],[.68,'#71efed'],[1,'#f0ffff']])curtain.addColorStop(k,col);
 rect(-half,-.48,f.w,1.26,curtain);
 for(let j=0;j<52;j++){
  const x=(j/51-.5)*f.w,u=(j*.617+time*(1.2+.46*sin(j)))%1;
  const edge=.69+.105*sin(13*x+time*4)+.08*cos(8*x-time*6);
  stroke(x,-.45,x+.04*sin(j),edge,'#aeffff65',.052);
  stroke(x,-.45+u*.88,x,-.21+u*.88,'#efffffaa',.056);
  disk(x,edge,.19+.07*sin(j*4+time*6),'#eaffffd0');
  disk(x+.44*u*sin(j*31),edge+u*(.64+.59*cos(j*21)),.05+.065*(1-u),'#ceffffbb')
 }
 for(let j=0;j<4;j++){
  const u=(time*.64+j*.25)%1;
  c.beginPath();c.ellipse(0,.67,half+u,.15+u*1.68,0,0,PI);
  c.lineWidth=.067;c.strokeStyle='rgba(181,255,255,'+(.67*(1-u))+')';c.stroke()
 }
 c.restore()}
 for(let p of [...pads,...solids]){
 if(abs(p.z-pos.z)>reach+(p.d||0))continue;
 if(p.half){rect(p.x-p.half,p.z-p.d,p.half*2,p.d*2,map?'#a2edff14':'#193863');c.strokeStyle=gold;c.lineWidth=.06;c.strokeRect(p.x-p.half,p.z-p.d,p.half*2,p.d*2);continue}
 const col=p.rock?p.up>0?ice:'#4bb4c4':gold,r=p.radius;
 disk(p.x+.12,p.z+.18,r,'#00162870');disk(p.x,p.z,r,p.rock&&!p.up?'#14455b':'#143263');disk(p.x,p.z,r,col,.075);disk(p.x,p.z,r*.86,col,.034);
 c.save();c.translate(p.x,p.z);for(let j=0;j<8;j++){c.rotate(PI/4);stroke(0,0,r*.62,0,col,.032);stroke(r*.62,0,r*.34,r*.15,col,.043);stroke(r*.62,0,r*.34,-r*.15,col,.043)}c.restore();
 if(map)shine(p.x,p.z,r*1.5,'rgba(132,251,255,'+max(0,signal(p.x,p.z))+')')}
 for(let b of bells){if(abs(b.z-pos.z)>reach+3)continue;shine(b.x,b.z,2+b.hit,'#ffbe5f90');c.save();c.translate(b.x,b.z);c.rotate(PI/4+t*.25);rect(-.33,-.33,.66,.66,b.hit?ice:'#ffe4ae');c.restore()}
 }
 c.globalCompositeOperation='lighter';
 for(let r of rings){let d=(time-r.z)*5;if(d<27){c.globalAlpha=max(0,1-d/27);disk(r.x,r.y,d,ice,.11*r.w);disk(r.x,r.y,d+.32,ice,.04)}}c.globalAlpha=1;
 if(map){
 const a=music.state.angle-PI/2,w=music.state.halfAngle;
 const sector=(radius)=>{c.beginPath();c.moveTo(pos.x,pos.z);c.arc(pos.x,pos.z,radius,a-w,a+w);c.closePath()};
 sector(13);c.fillStyle='#4affee3d';c.fill();
 c.strokeStyle='#9affeca6';c.lineWidth=.054;if(w<PI)c.stroke();
 const d=(music.state.phase%(6*PI))/music.state.k;
 c.beginPath();c.arc(pos.x,pos.z,d,a-w,a+w);c.strokeStyle='#a8fff782';c.lineWidth=.16;c.stroke();
 for(const v of pins)disk(v.x,v.z,.51,v.power>.55?gold:ice,.084)
 }
 c.globalCompositeOperation='source-over';
 for(const k of fx.crowns)if(k.age<1&&k.radius){
  c.globalAlpha=1-k.age;
  disk(k.x,k.z,k.radius,'#b9ffff',.045+k.height*.32);
  for(let j=0;j<11;j++){
   const a=j*2*PI/11+k.t;
   disk(k.x+cos(a)*k.radius,k.z+sin(a)*k.radius-k.height*.29,.044+.12*k.height,'#eaffff')
  }
  c.globalAlpha=1
 }
 for(const a of fx.active){
  const d=time-a.t;
  disk(a.x+d*a.u,a.z+d*a.v-.44*d*(a.h-6*d),.084*(1-6*d/a.h),a.wet?ice:gold)
 }
 const hall=world.room(pos.z),height=pos.y-hall.y;
 if(!world.people&&height>5){
  const tier=height<11?8.39:12.25+7.5*Math.floor((height-11)/7.5);
  for(const p of hall.decks)if(!p.node&&abs(p.y-hall.y-tier)<.5){
   if(p.radius){disk(p.x,p.z,p.radius,'#317491');disk(p.x,p.z,p.radius,gold,.09);disk(p.x,p.z,p.radius*.74,ice,.034)}
   else{rect(p.x-p.half,p.z-p.d,2*p.half,2*p.d,'#204976ed');c.strokeStyle=gold;c.lineWidth=.065;c.strokeRect(p.x-p.half,p.z-p.d,2*p.half,2*p.d)}
  }
 }
 for(const p of hall.strings){
 if(abs(p.y-pos.y)>5.7&&!(map&&abs(p.y-pos.y)<9))continue;
 const rad=p.radius*(1+.032*(p.y-pos.y));
 disk(p.x,p.z,rad,'#103853');disk(p.x,p.z,rad,ice,.067);disk(p.x,p.z,rad*.8,ice,.033);
 shine(p.x,p.z,rad*1.3,'rgba(85,255,241,'+(.1+p.energy*.69)+')');
 c.save();c.translate(p.x,p.z);c.rotate(yaw);c.fillStyle=ice;c.font='.36px system-ui';c.textAlign='center';c.fillText((p.y-hall.y).toFixed(1),0,.12);c.restore()
 }
 for(let o of orbs){let {x,z}=o.position,color='#'+o.material.color.getHexString();shine(x,z,1.2,color);disk(x,z,.18,color)}
 c.translate(pos.x,pos.z);if(sheet.fade>.04){for(let i=0;i<5;i++)disk(0,0,(.58+.25*i)*sheet.fade,sheet.rough>.55?"#ffbc6c":"#80faff",.033)}disk(0,.2,.75,'#02132c66');c.translate(0,-min(1.8,air)*.53);c.rotate(yaw-heading+PI);
 if(map){shine(0,0,2,'#93ffffba')}
 for(let a of [-1,1]){c.save();c.translate(a*.5,0);c.rotate(-a*(.53+2.22*arm+.18*sin(t*6)*min(1,speed)));c.beginPath();c.ellipse(0,.36,.18,.63,0,0,PI*2);c.fillStyle=map?'#c0ffff':'#7ec7f1';c.fill();c.restore()}
 disk(0,.04,.58,'#5ea9e0');disk(0,-.19,.46,map?'#e5ffff':'#abe5ff');for(let a of [-1,1])disk(.21*a,-.35,.055,'#08223c');
 c.restore()
 }}
