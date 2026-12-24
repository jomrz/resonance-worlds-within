import * as T from 'three';
const families=['Georgia','Arial','Times New Roman','Trebuchet MS'];
const groups=['AEUO','ILJT','PRBK','VYWN','CGQD','SFHZ','MX'];
export function script(seed){
 const signs=[],v=new T.Vector3(),ray=new T.Raycaster(),eye=new T.Vector3(),dir=new T.Vector3();
 let active=null,dwell=0,cool=0,count=0;
 function redraw(a){
  const {c,bg,letters,style}=a,W=c.canvas.width,H=c.canvas.height;
  const shade=c.createLinearGradient(0,0,0,H);shade.addColorStop(0,'#111c28');shade.addColorStop(.28,bg);shade.addColorStop(.77,bg);shade.addColorStop(1,'#151b29');
  c.fillStyle=shade;c.fillRect(0,0,W,H);
  c.strokeStyle='#eac694';c.lineWidth=1.5;c.strokeRect(5,5,W-10,H-10);
  const size=Math.min(61,650/letters.length);
  c.font=(style===2?'italic ':'bold ')+size+'px '+families[style];c.textAlign='center';c.textBaseline='middle';
  c.shadowColor='#ffe0a5';c.shadowBlur=4;c.fillStyle='#fff2cc';
  const step=Math.min(576/letters.length,size*.95);
  letters.forEach((ch,i)=>{
   c.save();c.translate(W/2+(i-(letters.length-1)/2)*step,H*.53);
   if(a.mirror.has(i))c.scale(-1,1);
   c.fillText(ch,0,0,step*.94);c.restore()
  });
  c.shadowBlur=0;
  if(letters.length>3)for(const x of [31,W-31]){c.save();c.translate(x,H*.5);c.rotate(.785);c.fillStyle='#e4bd82';c.fillRect(-4,-4,8,8);c.restore()}
  a.map.needsUpdate=true
 }
 function change(a,i){
  const ch=a.letters[i],g=groups.find(s=>s.includes(ch));
  if(!g)return;
  a.letters[i]=g[(g.indexOf(ch)+1+(a.index+count)% (g.length-1))%g.length]
 }
 function sign(text,x,y,z,w,h,angle=0,bg='#30394a'){
  const canvas=document.createElement('canvas');canvas.width=640;canvas.height=96;
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=2;
  const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}));
  mesh.position.set(x,y,z);mesh.rotation.y=angle;
  const letters=Array.from(text),index=signs.length+seed;
  const slots=letters.map((ch,i)=>/[A-Z]/.test(ch)?i:-1).filter(i=>i>=0);
  const a={c:canvas.getContext('2d'),letters,index,bg,style:index%4,mirror:new Set(),slots,map,mesh,w,h,normal:new T.Vector3(Math.sin(angle),0,Math.cos(angle))};
  slots.forEach((i,j)=>{if(j%3===index%3||j===1)change(a,i)});
  if(slots.length)a.mirror.add(slots[index%slots.length]);
  redraw(a);signs.push(a);return mesh
 }
 function focus(camera,dt,observe,solids){
  camera.updateMatrixWorld();camera.getWorldPosition(eye);
  let score=1,best=null;
  for(const a of signs){
   if(!a.slots.length)continue;
   dir.subVectors(a.mesh.position,eye);
   const d=dir.length();
   if(d>30||dir.dot(a.normal)>-.24*d)continue;
   v.copy(a.mesh.position).project(camera);
   const s=(v.x*Math.min(1.6,camera.aspect))**2+v.y*v.y;
   if(v.z>1||v.z< -1||s>(a===active?.107:.067)||s>=score)continue;
   best=a;score=s
  }
  if(best!==active){active=best;dwell=0;cool=0}
  if(!best)return;
  dwell+=Math.min(dt,.1)*(observe?1.75:1);
  if(dwell<.69||dwell<cool)return;
  cool=dwell+.92;
  dir.subVectors(best.mesh.position,eye);ray.far=dir.length()-.07;
  ray.set(eye,dir.normalize());
  if(ray.intersectObjects(solids,false).length)return;
  count++;
  const slots=best.slots,i=(count+best.index)%slots.length;
  change(best,slots[i]);
  if(slots.length>5)change(best,slots[(i+3)%slots.length]);
  best.mirror.clear();best.mirror.add(slots[(i+1)%slots.length]);redraw(best)
 }
 let last=null,held=0;
 function overhead(p,yaw,dt,observe){
  let target=null,score=.89;
  for(const a of signs){
   const v=a.mesh.position,x=v.x-p.x,z=v.z-p.z,d=Math.hypot(x,z);
   if(!a.slots.length||d>10||Math.abs(v.y-p.y-4)>2.75)continue;
   const dot=(Math.sin(yaw)*x-Math.cos(yaw)*z)/d;
   if(dot>score&&x*a.normal.x+z*a.normal.z<0){score=dot;target=a}
  }
  if(target!==last){held=0;last=target}
  if(target&&(held+=dt*(observe?1.75:1))>.8){
   const slots=target.slots;change(target,slots[++count%slots.length]);redraw(target);held=0
  }
 }
 return {sign,focus,signs,overhead}
}