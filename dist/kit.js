import * as T from 'three';
import {mergeGeometries} from './BufferGeometryUtils.js';
export function kit(scene,random,clock,level,kind){
 const batches=new Map(), gold=0xd5a251, ivory=0x94cad3, blue=0x123983, deep=0x101e4c;
 const canvas=document.createElement('canvas');canvas.width=canvas.height=512;
 const ctx=canvas.getContext('2d');ctx.fillStyle='#6686a4';ctx.fillRect(0,0,512,512);
 for(let i=0;i<32;i++)for(let j=0;j<32;j++){
 ctx.fillStyle='hsl('+([216,203,222,210,196,228][kind]+random()*14)+',75%,'+(23+random()*17)+'%)';ctx.fillRect(i*16,j*16,15,15)}
 ctx.strokeStyle='#e6b353';ctx.lineWidth=5;
 for(let x=0;x<=512;x+=128)for(let y=0;y<=512;y+=128){
 ctx.beginPath();for(let j=0;j<=16;j++){let a=j*Math.PI/8,r=j%2?19:39;ctx.lineTo(x+r*Math.cos(a),y+r*Math.sin(a))}ctx.stroke()}
 const map=new T.CanvasTexture(canvas);map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 const tile=new T.MeshStandardMaterial({map,roughness:.39});
 // Project shallow-water light across vertical surfaces in world space.
 tile.onBeforeCompile=shader=>{
  shader.uniforms.poolTime=clock;shader.uniforms.poolLevel={value:level};
  shader.vertexShader='varying vec3 bathPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\nbathPoint=(modelMatrix*vec4(position,1.)).xyz;');
  shader.fragmentShader='varying vec3 bathPoint; uniform float poolTime,poolLevel;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
  float ht=bathPoint.y-poolLevel;
  vec2 st=bathPoint.xz+vec2(.52,-.32)*ht;
  float tm=poolTime*.84;
  vec2 q=st*2.7;
  q+=.54*sin(q.yx*1.21+tm)+.33*cos(q*.78-tm*1.2);
  float ca=sin(q.x+tm)+cos(q.y-tm*.84)+.39*sin(q.x+q.y+tm);
  float fold=sin(q.y*.86+tm*.72)+cos(q.x*1.21-tm)+.48*sin(q.x-q.y+tm);
  float shimmer=pow(max(0.,1.-min(abs(ca),abs(fold))*.72),5.);
  float nearWater=1.-smoothstep(.1,6.7,ht);
  float submerged=1.-smoothstep(-.24,.05,ht);
  outgoingLight*=.68+.32*nearWater;
  outgoingLight=mix(outgoingLight,outgoingLight*vec3(.31,1.32,1.18)+vec3(.001,.061,.081),submerged);
  outgoingLight+=(.025+.23*shimmer)*vec3(.23,.88,1.)*(nearWater+.11);
  #include <opaque_fragment>`)
 };
 function add(g,m,x,y,z,rz=0,ry=0){
 if(g.index)g=g.toNonIndexed();g.rotateZ(rz);g.rotateY(ry);g.translate(x,y,z);
 if(!batches.has(m))batches.set(m,[]);batches.get(m).push(g)}
 function box(x,y,z,w,h,d,m=tile){
 const g=new T.BoxGeometry(w,h,d),uv=g.attributes.uv;
 for(let i=0;i<24;i++){uv.setXY(i,uv.getX(i)*(i<8?d:w)/3.2,uv.getY(i)*(i>=8&&i<16?d:h)/3.2)}
 add(g,m,x,y,z)}
 function cyl(x,y,z,r,h,m,r2=r,n=16){
 const g=new T.CylinderGeometry(r,r2,h,n);if(m===tile){let u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*r*2,u.getY(i)*h/3)}
 add(g,m,x,y,z)}
 function pillar(x,y,z,h,r=.61){
 cyl(x,y+h/2,z,r,h,tile,r*1.14);
 for(let side of [0,1])for(let [a,w,b,m] of [[.22,1.62,.44,deep],[.47,1.67,.09,gold],[.63,1.42,.23,ivory],[.82,1.3,.12,gold],[1.06,1.15,.35,blue],[1.29,1.2,.085,gold]]){
 cyl(x,y+(side?h-a:a),z,r*w,b,m)}
 for(let j=0;j<8;j++){let a=j*Math.PI/4;cyl(x+.995*r*Math.cos(a),y+h*.5,z+.995*r*Math.sin(a),.028,h-2.6,gold,.028,5)}
 }
 function arch(x,y,z,r,angle=0){
 for(let [dr,w,m] of [[0,.52,blue],[-.43,.095,gold],[.45,.08,ivory]]){
 add(new T.TorusGeometry(r+dr,w,6,28,Math.PI),m,x,y,z,0,angle)}
 for(let i=1;i<12;i++){
 let a=i*Math.PI/12;add(new T.OctahedronGeometry(i===6?.54:.21),gold,x+r*Math.cos(a)*Math.cos(angle),y+r*Math.sin(a),z-r*Math.cos(a)*Math.sin(angle))}
 }
 const glow=new T.MeshBasicMaterial({color:0xffdc93});
 function lamp(x,y,z,top){
 cyl(x,(y+top)/2,z,.026,top-y,gold,.026,5);add(new T.OctahedronGeometry(.38).scale(.76,1.7,.76),glow,x,y,z);
 for(let a of [-1,1])cyl(x,y+a*.48,z,.22,.13,gold);
 add(new T.TorusGeometry(.53,.035,5,24),gold,x,y,z)}
 // The nave is open below the half-cylinder. Only its inner face is visible.
 function vault(y,z,r,length){
  const g=new T.CylinderGeometry(r,r,length,32,1,true,Math.PI/2,Math.PI);
  g.rotateX(Math.PI/2);
  const night=new T.MeshStandardMaterial({color:0x172756,side:T.BackSide,roughness:.65});
  add(g,night,0,y,z);
  for(let j=1;j<16;j++){
   const a=j*Math.PI/16,x=(r-.09)*Math.cos(a),h=y+(r-.09)*Math.sin(a);
   box(x,h,z,j===8?.24:.066,.09,length,j===8?glow:gold)
  }
 }
 function arcade(x,y,z,r,side){
  for(const [radius,tube,m] of [[r,.28,blue],[r-.26,.048,gold]]){
   add(new T.TorusGeometry(radius,tube,4,16,Math.PI),m,x,y,z,0,Math.PI/2)
  }
  add(new T.OctahedronGeometry(.29),gold,x-side*.24,y+r,z)
 }
 function crossing(y,z,s){
  const rise=4.4;
  for(const a of [-1,1]){
   const front=z+a*1.07;
   for(const [rad,tube,mat] of [[s,.46,blue],[s-.44,.08,gold]]){
    const g=new T.TorusGeometry(rad,tube,6,28,Math.PI);
    g.scale(1,rise/s,1);
    add(g,mat,0,y-rise-.32,front)
   }
   box(0,y+.15,front,s*2,.085,.16,gold);
   for(let k=-8;k<=8;k++){
    const x=s*k/9;
    const h=rise*(1-Math.sqrt(1-(k/9)**2));
    if(h>.1)box(x,y-.29-h*.5,front,.16,h,.16,gold)
   }
  }
  box(0,y-.09,z,s*2+.6,.45,2.38,tile);
  box(0,y+.14,z,s*2+.6,.07,2.4,ivory)
 }
 function finish(){
 for(let [m,gs] of batches){
 const mesh=new T.Mesh(mergeGeometries(gs),typeof m==='number'?new T.MeshStandardMaterial({color:m,roughness:.47,metalness:m===gold?.42:.04}):m);
 scene.add(mesh);gs.forEach(g=>g.dispose())}batches.clear()}
 return {gold,ivory,blue,deep,tile,box,cyl,pillar,arch,lamp,finish,vault,arcade,crossing}
}
