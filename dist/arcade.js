import * as T from 'three';
const {PI,sin,cos}=Math;
const gilt=0xb88d4c,porcelain=0xffebd3,lagoon=0x17565b,plum=0x763948;
function textile(i){
 const c=document.createElement('canvas');c.width=320;c.height=768;
 const g=c.getContext('2d'),gold='#ffdb96',cream='#fff2cc';
 const [deep,mid,light]=[['#143b4c','#36878a','#80cabb'],['#522538','#b14e55','#ec9974'],['#272443','#585184','#a99abd']][i];
 const sky=g.createLinearGradient(0,0,0,724);sky.addColorStop(0,deep);sky.addColorStop(.55,mid);sky.addColorStop(.91,deep);
 g.fillStyle=sky;g.fillRect(0,0,320,768);
 function circle(x,y,r,color){g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,2*PI);g.fill()}
 function line(x,y,a,b,w,color){g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.strokeStyle=color;g.lineWidth=w;g.stroke()}
 for(const x of [13,22,298,307])line(x,0,x,768,2,gold);
 for(let j=0;j<3;j++){
  g.beginPath();g.arc(160,278,110-j*8,PI,2*PI);g.lineTo(270-j*8,452);g.lineTo(50+j*8,452);g.closePath();
  g.lineWidth=2;g.strokeStyle=gold;g.stroke()
 }
 for(let k=0;k<16;k++){
  const a=k*PI/8;line(160+cos(a)*70,319+sin(a)*70,160+cos(a)*85,319+sin(a)*85,2,gold)
 }
 circle(160,319,61,gold);circle(160,319,56,cream);
 if(i===2)circle(178,301,52,mid);
 for(let k=0;k<13;k++){
  const y=357+k*9;
  line(40,y,280,y,7,k%3===0?deep:mid);
  const dx=sin(k*8)*17;line(160+dx-44+k*3,y,160+dx+44-k*3,y,4,k%2?gold:cream)
 }
 for(let side of [-1,1])for(let k=0;k<9;k++){
  const x=160+side*(111-k*9),y=389+29*k;
  g.fillStyle=k%2?light:deep;g.beginPath();g.moveTo(160,675);
  g.quadraticCurveTo(x-side*26,y+60,x+side*65,y);
  g.quadraticCurveTo(x+side*39,y+128,160,675);g.fill();
  line(160,675,x+side*58,y+6,1.3,gold)
 }
 for(let y of [92,690]){
  for(let k=0;k<8;k++){const a=k*PI/4;line(160,y,160+cos(a)*(k%2?15:31),y+sin(a)*(k%2?15:31),3,gold)}
  circle(160,y,5,cream)
 }
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 return new T.MeshStandardMaterial({map,side:T.DoubleSide,emissiveMap:map,emissive:0x777777,roughness:.8})
}
export function arcade(group,box,cyl,solid,lit,blocks){
 const prints=[0,1,2].map(textile);
 const cloth=new T.PlaneGeometry(1.53,3.95,14,5),v=cloth.attributes.position;
 for(let i=0;i<v.count;i++)v.setZ(i,.046*sin(v.getX(i)*17)+.015*sin(v.getY(i)*3));
 cloth.computeVertexNormals();
 for(const s of [-1,1]){
  for(const [k,z] of [24,8,-8,-24].entries()){
   const x=s*4.15,banner=new T.Mesh(cloth,prints[k%3]);
   banner.position.set(x,9.87,z);banner.rotation.y=-s*.18;group.add(banner);
   for(const y of [7.88,11.87])box(x,y,z,1.92,.066,.086,gilt);
   box(s*5.22,11.87,z,.9,.07,.09,gilt)
  }
  for(let z=-32;z<=32;z+=8){
   const x=s*5.4;
   for(const y of [0,6]){
    cyl(x,y+.38,z,.393,.76,lagoon);
    for(const h of [.09,.68,.78,5.2,5.34])cyl(x,y+h,z,.418,.049,gilt);
    cyl(x,y+5.49,z,.386,.48,porcelain,.617)
   }
  }
  for(let z of [27,11,-5,-21]){
   const x=s*7.21;
   blocks.push({x,z,radius:.72,upper:true});
   cyl(x,6.44,z,.48,.88,lagoon,.71);cyl(x,6.91,z,.74,.086,gilt);
   cyl(x,6.95,z,.68,.034,0x372f35);
   for(let i=0;i<26;i++){
    const a=i*2.4,h=.52+.9*(1+sin(i*16))*.5;
    const g=new T.PlaneGeometry(1.12,.28,6,2),p=g.attributes.position;
    for(let k=0;k<p.count;k++){
     const u=p.getX(k)/1.12+.5,t=p.getY(k);
     p.setXYZ(k,u*(1.36-h*.42),h*sin(u*2.22)-.52*u*u-Math.abs(t)*.5,t*(.12+sin(PI*u)))
    }
    g.computeVertexNormals();g.rotateY(a);solid(g,[0x254936,0x397455,0x779449][i%3],x,6.93,z)
   }
  }
  for(const z of [12,-20]){
   const c=s===1?lagoon:plum;
   for(const d of [-1,1]){
    const edge=z+d*3.7;
    box(s*12.59,1.9,edge,.3,3.78,.45,c);
    box(s*12.42,1.92,edge,.05,3.85,.068,gilt);
    for(let h of [.16,3.62])box(s*12.57,h,edge,.48,.21,.58,gilt)
   }
   for(const h of [3.77,5.06])box(s*12.52,h,z,.22,.088,7.96,gilt);
   box(s*12.56,5.18,z,.3,.061,7.85,lit)
  }
  for(const z of [-36,-12,4,20,36]){
   for(const y of [0,6]){
    const panel=new T.Mesh(new T.PlaneGeometry(1.89,3),prints[(z+36+y/6)%3]);
    panel.position.set(s*13.29,y+1.87,z);panel.rotation.y=-s*PI/2;group.add(panel)
   }
  }
 }
 // A suspended trail of opaline drops below the roof trusses.
 for(const z of [19,-5,-21])for(const side of [-1,1]){
  const x=side*1.65;
  cyl(x,11.87,z,.027,2.06,gilt);
  for(let j=0;j<3;j++)cyl(x,10.82-j*.095,z,.17+j*.089,.092,gilt);
  solid(new T.SphereGeometry(.305,12,9).scale(1,1.29,1),lit,x,10.28,z);
  cyl(x,9.89,z,.067,.18,gilt)
 }
 const geo=new T.BufferGeometry(),pts=[];
 for(let j=0;j<460;j++)pts.push(3.9*sin(238.4*j),1+10*((j*73)%461)/461,31*sin(j*79.2));
 geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));
 const dust=new T.Points(geo,new T.PointsMaterial({size:.023,color:0xffe8b4,transparent:true,opacity:.32,blending:T.AdditiveBlending,depthWrite:false}));
 group.add(dust);
 return t=>{dust.position.set(.3*sin(t*.25),.42*sin(.17*t),.4*cos(t*.18))}
}