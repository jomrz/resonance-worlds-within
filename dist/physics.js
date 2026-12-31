const {abs,max,min,hypot}=Math;
export function physics(world){
 const {rooms,room,solids,pads,first,last}=world;
 for(const r of rooms){
  r.tiles=pads.filter(p=>p.r===r);
  r.posts=solids.filter(p=>p.r===r)
 }
 function floor(x,z,feet=-Infinity){
 const r=room(z),prev=rooms[r.i-1],d=z-r.z1;
 let y=r.y-.66,swim=true,stair=false;
 for(const p of r.tiles){
  if(p.y<=r.y||p.y<y)continue;
  const dx=abs(x-p.x),dz=abs(z-p.z);
  if(p.half?dx<=p.half&&dz<=p.d:dx*dx+dz*dz<=p.radius*p.radius){y=p.y;swim=false}
 }
 if(r.stairs&&d<=8&&abs(x-r.x-r.gate*3.4)<=1.775){
 y=max(y,r.y+r.stairs*(1-d/8)+.09);swim=false;stair=true
 }
 if(prev&&r.z0-z<=1.83&&abs(x-r.x)<=5.3&&abs(x-prev.x)<=5.3){y=r.y+.32;swim=false;stair=true}
 for(const p of r.decks){
  if(p.y>feet+.16||p.y<=y)continue;
  const dx=abs(x-p.x),dz=abs(z-p.z);
  if(p.radius?hypot(dx,dz)<=p.radius+.08:dx<=p.half+.035&&dz<=p.d+.035){y=p.y;swim=false;stair=false}
 }
 return {y,swim,stair,r}
 }
 function limits(r,z,rad){
 let lo=r.x-r.w+.04+rad,hi=r.x+r.w-.04-rad;
 for(const q of [rooms[r.i-1],r])if(q&&q!==last&&abs(z-q.z1)<rad+.48){
  const b=rooms[q.i+1];
  lo=max(lo,max(q.x,b.x)-5.27+rad);hi=min(hi,min(q.x,b.x)+5.27-rad)
 }
 return [lo,hi]
 }
 function blocked(x,z,rad=.43,feet=-Infinity){
 const r=room(z),[lo,hi]=limits(r,z,rad);
 return x<lo||x>hi||z>first.z0-.48-rad||z<last.z1+.48+rad||
 r.posts.some(p=>(!p.bell||feet<r.y+3)&&abs(z-p.z)<p.radius+rad&&hypot(x-p.x,z-p.z)<p.radius+rad)
 }
 function move(pos,dx,dz,ride){
 const steps=max(1,Math.ceil(hypot(dx,dz)/.1));
 let hit=null;
 for(let i=0;i<steps;i++){
  const a=floor(pos.x,pos.z,pos.y);
  let x=pos.x+dx/steps,z=pos.z+dz/steps;
  // Remove only the inward component, preserving movement around a rounded base.
  for(const p of a.r.posts){
   if(p.bell&&pos.y>a.r.y+3)continue;
   const u=x-p.x,v=z-p.z,R=p.radius+.43;
   if(abs(u)>=R||abs(v)>=R)continue;
   const d=hypot(u,v);
   if(d<R&&d>0){x+=(R-d)*u/d;z+=(R-d)*v/d;hit=p}
  }
  for(const axis of ['x','z']){
   const X=axis==='x'?x:pos.x,Z=axis==='z'?z:pos.z;
   if(pos.y>a.r.y+7&&axis==='z'&&((Z<a.r.z1+1&&Z<pos.z)||(Z>a.r.z0-1&&Z>pos.z)))continue;
   if(blocked(X,Z,.43,pos.y)){
    if(axis==='x'&&!blocked(x,z,.43,pos.y)&&floor(x,z).y<=a.y+.54){pos.x=x;pos.z=z;break}
    hit??=true;continue
   }
   const b=floor(X,Z,pos.y);
   const rise=b.y-max(a.y,pos.y);
   if(rise>(a.swim?1.2:.54)&&(!ride||a.r!==b.r)){hit??=true;continue}
   pos.x=X;pos.z=Z
  }
 }
 return hit
 }
 function carry(pos,oldX){
 const r=room(pos.z),[lo,hi]=limits(r,pos.z,.43);
 pos.x=max(lo,min(hi,pos.x+r.x-oldX))
 }
 function cameraDistance(pos,yaw,tilt,dist){
  const start=room(pos.z),dx=-Math.sin(yaw)*Math.cos(tilt),dz=Math.cos(yaw)*Math.cos(tilt);
  for(let d=.18;d<dist;d+=.115){
   const x=pos.x+dx*d,z=pos.z+dz*d,r=room(z);
   const y=max(start.y+.42,pos.y+1.32+d*Math.sin(tilt));
   const [lo,hi]=limits(r,z,.12);
   if(x<lo||x>hi||z>first.z0-.6||z<last.z1+.6||r!==start&&y>start.y+7||
      r.posts.some(p=>(!p.bell||y<r.y+3)&&hypot(x-p.x,z-p.z)<p.radius*(p.bell?1:.78)+.12)||
      floor(x,z).y>y-.12||
      r.decks.some(p=>y>p.y-.62&&y<p.y+.12&&(p.radius?hypot(x-p.x,z-p.z)<p.radius+.1:abs(x-p.x)<p.half+.1&&abs(z-p.z)<p.d+.1)))
     return max(.22,d-.13)
  }
  return dist
 }
 return {move,floor,blocked,cameraDistance,carry}
}
