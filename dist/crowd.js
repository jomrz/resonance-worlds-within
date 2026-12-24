const {abs,hypot,min,max}=Math;
// Horizontal capsules share a floor only while their vertical spans overlap.
function radius(a){return a.role==='familiar'?.48:a.role==='shopper'?.405:.35}
function overlaps(y,a){return y<a.y+(a.role==='familiar'?1.48:1.86)*a.scale&&y+1.46>a.y+.035}
export function crowd(people,blocked,floor){
 function valid(p,x,z){
  if(blocked(x,z,p.y))return false;
  return !(p.y>=5.4&&p.y<6.85&&floor(p.x,p.z,p.y).y>5.4&&floor(x,z,p.y).y<5.2)
 }
 function slide(p,dx,dz){
  let x=p.x+dx,z=p.z+dz;
  for(const a of people){
   const q=a.root.position,r=.405+radius(a);
   if(!overlaps(p.y,a)||abs(x-q.x)>r||abs(z-q.z)>r)continue;
   const d=hypot(x-q.x,z-q.z);
   if(d<r&&d>.00001){
    x=q.x+(x-q.x)*r/d;z=q.z+(z-q.z)*r/d
   }
  }
  if(!valid(p,x,z))return false;
  for(const a of people){
   if(!overlaps(p.y,a))continue;
   const q=a.root.position;
   if(hypot(x-q.x,z-q.z)<.404+radius(a)&&hypot(p.x-q.x,p.z-q.z)>hypot(x-q.x,z-q.z))return false
  }
  p.x=x;p.z=z;return true
 }
 function move(p,dx,dz){
  const n=Math.max(1,Math.ceil(hypot(dx,dz)/.12));
  let hit=false;
  for(let i=0;i<n;i++){
   const x=dx/n,z=dz/n;
   if(!slide(p,x,z)){
    if(x&&!slide(p,x,0))hit=true;
    if(z&&!slide(p,0,z))hit=true
   }
  }
  return hit
 }
 // Resolve a landing at the nearest clear point, including beside walls.
 function settle(p){
  for(const a of people){
   const q=a.root.position;
   if(!overlaps(p.y,a)||hypot(p.x-q.x,p.z-q.z)>=radius(a)+.403)continue;
   const start=Math.atan2(p.z-q.z,p.x-q.x);
   for(let i=0;i<24;i++){
    const angle=start+Math.ceil(i/2)*(i%2?1:-1)*Math.PI/12,r=radius(a)+.412;
    const x=q.x+r*Math.cos(angle),z=q.z+r*Math.sin(angle);
    if(valid(p,x,z)&&!people.some(b=>overlaps(p.y,b)&&hypot(x-b.root.position.x,z-b.root.position.z)<radius(b)+.404)){
     p.x=x;p.z=z;break
    }
   }
  }
 }
 function walk(a,p,dt,targetZ){
  const o=a.root.position,ox=o.x,oz=o.z;
  // Steer ahead of contact, maintaining a consistent passing side.
  const near=overlaps(p.y,a)&&abs(a.x-p.x)<1.1;
  const side=p.x>a.x?-1:1;
  const offset=near?side*max(0,1.08-abs(a.x-p.x))*min(1,max(0,(2.25-abs(p.z-oz))/1.14)):0;
  const x=a.x+offset;
  const step=min(1,dt*1.85/max(.001,hypot(targetZ-oz,x-ox)));
  function free(x,z){
   if(blocked(x,z,a.y))return false;
   if(overlaps(p.y,a)&&hypot(x-p.x,z-p.z)<radius(a)+.41)return false;
   return !people.some(b=>b!==a&&abs(b.y-a.y)<1.8&&hypot(b.root.position.x-x,b.root.position.z-z)<radius(a)+radius(b))
  }
  const nx=ox+(x-ox)*step,nz=oz+(targetZ-oz)*step;
  if(free(nx,nz)){o.x=nx;o.z=nz}
  else if(free(nx,oz))o.x=nx;
  else if(free(ox,nz))o.z=nz;
  const delta=hypot(o.x-ox,o.z-oz);
  a.pace=(a.pace||0)+delta*4.45;
  return .39*Math.sin(a.pace)*min(1,delta/max(.001,dt))
 }
 return {move,walk,settle}
}