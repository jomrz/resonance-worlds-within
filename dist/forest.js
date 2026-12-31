import {shafts,pools} from './air.js?v=90'
import * as T from 'three'
import {garden} from './grove.js?v=88'
export function forest(renderer){
 const scene=new T.Scene(),trees=[]
 let seed=43
 function rand(){seed=seed*16807%2147483647;return seed/2147483647}
 scene.background=new T.Color(0xb8d7c8);scene.fog=new T.FogExp2(0x83aa9e,.057)
 scene.add(new T.HemisphereLight(0xd7eeff,0x658a7b,1.23))
 const sunlight=new T.DirectionalLight(0xffe2a2,3.1)
 sunlight.position.set(12,17,-9);scene.add(sunlight)
 const parts=[],dummy=new T.Object3D()
 function add(x,y,z,w,h,d,color,rx=0,ry=0,rz=0){
  dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(rx,ry,rz,'YXZ');dummy.updateMatrix()
  parts.push([dummy.matrix.clone(),color])
 }
 function batch(geo,mat=new T.MeshLambertMaterial({side:T.DoubleSide})){
  const mesh=new T.InstancedMesh(geo,mat,parts.length)
  parts.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(c))})
  scene.add(mesh);parts.length=0
 }
 const soil=new T.RingGeometry(2.2,44,160,55);soil.rotateX(-Math.PI/2)
 const pos=soil.attributes.position,colors=[]
 for(let i=0;i<pos.count;i++){
  let x=pos.getX(i),z=pos.getZ(i),r=Math.hypot(x,z)
  let p=Math.min(1,Math.max(0,(r-8)/9))
  pos.setY(i,p*(1.6+Math.sin(x*.53)+Math.sin(z*.32)+rand()*.54))
  colors.push(...new T.Color(0x405436).multiplyScalar(.55+rand()*.66+.21*Math.cos(x+z)).toArray())
 }
 soil.setAttribute('color',new T.Float32BufferAttribute(colors,3));soil.computeVertexNormals()
 const duff=new T.MeshLambertMaterial({vertexColors:true})
 duff.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 soilP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n soilP=position;')
  s.fragmentShader='varying vec3 soilP;\n'+s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec2 uv=soilP.xz;
    float fleck=fract(sin(dot(floor(uv*137.),vec2(17.1,57.24)))*13241.7);
    float patchy=sin(uv.x*2.1+sin(uv.y*4.))+cos(uv.y*2.6+sin(uv.x*3.));
    float canopy=sin(uv.x*9.+uv.y*11.)*cos(uv.x*14.-uv.y*7.)+.3*fleck;
    float shafts=smoothstep(.85,1.6,patchy+canopy*.57);
    diffuseColor.rgb*=vec3(.64,.65,.63)+fleck*.32+vec3(1.15,.91,.48)*shafts;
    diffuseColor.rgb+=vec3(.003,.047,.072)*exp(-abs(length(uv)-2.23)*3.);
  `)
 }
 scene.add(new T.Mesh(soil,duff))
 for(let i=0;i<420;i++){
  let a=rand()*6.283,r=4.1+rand()*31,x=r*Math.sin(a),z=r*Math.cos(a)
  if(Math.abs(x)<1.8&&z>0)continue
  const w=.17+rand()*.46,h=14+rand()*16
  trees.push([x,z,w,h])
  add(x,h/2,z,w,h,w,[0x43362a,0x513e30,0x312e24][i%3])
  if(r<14)for(let j=0;j<7;j++){
   const a=j*.9
   add(x+w*.98*Math.sin(a),.68,z+w*.98*Math.cos(a),w*.41,1.88,w*.42,0x3d3a24,-.44,a)
  }
 }
 // Split and sag the lower limbs of the trees nearest the clearing.
 const V=T.Vector3,up=new V(0,1,0)
 function limb(a,b,r){
  const direction=b.clone().sub(a)
  dummy.position.lerpVectors(a,b,.5)
  dummy.scale.set(r,direction.length,r)
  dummy.quaternion.setFromUnitVectors(up,direction.normalize());dummy.updateMatrix()
  parts.push([dummy.matrix.clone(),0x584737])
 }
 const tips=[]
 for(const [x,z,w,h] of trees){
  if(Math.hypot(x,z)>13)continue
  for(let j=0;j<7;j++){
   const a=j*2.4+x,base=new V(x,2.65+j*.63+rand(),z)
   const elbow=base.clone().add(new V(Math.sin(a),.23,Math.cos(a)).multiplyScalar(1.1+rand()))
   limb(base,elbow,w*.23)
   for(const side of [-1,1]){
    const d=a+side*.47,end=elbow.clone().add(new V(Math.sin(d),.17+rand()*.48,Math.cos(d)))
    limb(elbow,end,w*.11);tips.push([end,d])
   }
  }
 }
 const bark=document.createElement('canvas');bark.width=256;bark.height=1024
 const ctx=bark.getContext('2d');ctx.fillStyle='#dfd4c6';ctx.fillRect(0,0,256,1024)
 for(let i=0;i<3800;i++){
  const x=rand()*256,y=rand()*1024
  ctx.strokeStyle=i%3?'#25170f39':'#fff5cc4f';ctx.lineWidth=rand()*3
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+rand()*4-2,y+rand()*63);ctx.stroke()
 }
 const map=new T.CanvasTexture(bark)
 batch(new T.CylinderGeometry(.53,1.1,1,12),new T.MeshLambertMaterial({map}))
 for(const [p,a] of tips)for(let j=0;j<6;j++){
  const d=a+(j%2?1:-1)*.86,r=.35+rand()*.36
  add(p.x+.29*Math.sin(d),p.y-j*.052,p.z+.29*Math.cos(d),.24,r,.088,[0x255238,0x406634,0x598241][j%3],1.88,d)
 }
 batch(new T.ConeGeometry(1,1,5))
 for(let [x,z,w,h] of trees)for(let j=0;j<6;j++){
  let a=j*2.4
  add(x+Math.sin(a)*.4,h*(.34+j*.085),z+Math.cos(a)*.4,2.7-j*.29,4.7,2.9-j*.25,[0x184437,0x203b2b,0x325139][j%3],.13,a)
 }
 const crown=new T.ConeGeometry(1,1,17,4, true)
 const crownPos=crown.attributes.position
 for(let i=0;i<crownPos.count;i++){
  const x=crownPos.getX(i),z=crownPos.getZ(i),a=Math.atan2(z,x)
  const scale=.83+.18*Math.sin(7*a)+.12*Math.cos(4*a)
  crownPos.setXYZ(i,x*scale,crownPos.getY(i)+.13*Math.sin(6*a)*Math.hypot(x,z),z*scale)
 }
 crown.computeVertexNormals();batch(crown)
 for(let i=0;i<680;i++){
  let a=i*2.4,r=i<110?2.32+rand()*.15:2.8+rand()*9.2,w=.12+rand()*.32
  if(r>2.6&&Math.cos(a)>0&&Math.abs(r*Math.sin(a))<1.25)continue
  add(r*Math.sin(a),-.06,r*Math.cos(a),w,w*rand(),w*.87,[0x3c4b42,0x56634c,0x324336][i%3],0,a)
 }
 batch(new T.IcosahedronGeometry(1,0))
 const leaf=new T.BufferGeometry(),v=[]
 for(let j=0;j<14;j++){
  let t=.1+j*.06,w=.156*Math.sin(t*Math.PI),y=.5*Math.sin(t*2.58)
  for(let s of [-1,1])v.push(0,y,t,s*w,y-.03,t+.11,0,y+.012,t+.084)
 }
 leaf.setAttribute('position',new T.Float32BufferAttribute(v,3));leaf.computeVertexNormals()
 for(let i=0;i<510;i++){
  let a=i*2.4,r=2.98+rand()*10,x=r*Math.sin(a),z=r*Math.cos(a)
  if(z>0&&Math.abs(x)<1.52)continue
  for(let j=0;j<10;j++){
   const s=.39+rand()*.88
   add(x,0,z,s,s,s,[0x507f38,0x6c993f,0x2f683e,0x769c4e][j%4],rand()*.36-.32,j*.63+a)
  }
 }
 batch(leaf)
 const fernBeds=[]
 for(let i=0;i<20;i++){
  const a=.51+i*.276,r=3.8+rand()*3.6
  fernBeds.push([r*Math.sin(a),r*Math.cos(a),0])
 }
 garden(scene,fernBeds,107)
 // Broad fallen leaves and scattered pieces of bark around the pool.
 for(let i=0;i<540;i++){
  const a=i*2.4,r=2.4+rand()*5.5
  add(Math.sin(a)*r,.014,Math.cos(a)*r,.03+rand()*.06,.009,.056+rand()*.103,[0x985f32,0x75683b,0x53502c][i%3],.04,a)
 }
 batch(new T.IcosahedronGeometry(1,0))
 // Only static objects contribute. The high crown shells would block the
 // whole clearing, so the split limbs define gaps in the lower canopy.
 scene.traverse(o=>{
  if(!o.isMesh||o.material.transparent)return
  o.receiveShadow=true
  o.castShadow=o.isInstancedMesh&&o.count<4000&&o.geometry.parameters?.radialSegments!==17
 })
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
 sunlight.castShadow=true
 Object.assign(sunlight.shadow.camera,{left:-11,right:11,bottom:-11,top:11,near:.1,far:44})
 sunlight.shadow.mapSize.setScalar(innerWidth<760?1024:1536)
 sunlight.shadow.normalBias=.028;sunlight.shadow.bias=-.00025
 sunlight.shadow.autoUpdate=false;sunlight.shadow.needsUpdate=true
 renderer.domElement.addEventListener('webglcontextrestored',()=>{sunlight.shadow.needsUpdate=true})
 const roots=trees.filter(([x,z])=>Math.hypot(x,z)<8).map(([x,z,w])=>[x,.026,z,w*6,w*5,.58])
 pools(scene,roots,0x0b1914)
 const paths=[]
 for(const [x,z,w,a] of [[-3.1,1.1,1.4,.115],[-2.3,1.8,.35,.085],[1,-2.8,.92,.09],[1.8,-2,.22,.08],[-5,-5,1.7,.11],[-3.2,-3.1,.55,.115],[-2.3,-2.5,.18,.11],[3.8,4,.57,.07]]){
  paths.push([[x+8.4,12,z-6.35],[x,-.35,z],w*.45,w,a*1.55])
 }
 shafts(scene,paths,0xffedbc)
 const target=new T.WebGLRenderTarget(512,512)
 const clock={value:0},focus={value:0}
 const water=new T.Mesh(new T.CircleGeometry(2.24,128),new T.ShaderMaterial({
 uniforms:{picture:{value:target.texture},clock,focus},
 vertexShader:`varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 q;uniform float clock,focus;uniform sampler2D picture;
 void main(){
 vec2 p=q-.5;float r=length(p),t=clock*.72;
 float f=sin(r*81.-t*2.+sin(13.*p.x+t))+sin(p.y*44.+sin(p.x*19.+t)*3.-t);
 vec3 sea=mix(vec3(.003,.036,.16),vec3(.025,.71,.99),smoothstep(.04,.48,r+.02*f));
 sea+=vec3(.35,.94,1.)*pow(max(0.,f*.5),6.)*.38;
 sea+=vec3(.09,.48,.69)*exp(-abs(r-.31-.071*sin(t))*105.);
 float rim=smoothstep(.37,.5,r);
 sea*=.82+.18*smoothstep(.07,.35,r);
 sea+=vec3(.34,.69,.69)*rim*pow(max(0.,sin(115.*r+f*1.35-t)),8.)*.35;
 vec3 image=texture2D(picture,q+vec2(f*.014*(1.-focus),0.)).rgb;
 gl_FragColor=vec4(mix(sea,image,(.13+.87*focus)*(1.-smoothstep(.32,.5,r))),1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`}))
 water.rotation.x=-Math.PI/2;water.position.y=-.025;scene.add(water)
 let light=new T.PointLight(0x22d8ff,18,5.8);light.position.y=.63;scene.add(light)
 function fits(x,z,r=.23){
  const d=Math.hypot(x,z)
  return d>2.26+r&&d<8.6-r&&!trees.some(([a,b,w])=>Math.hypot(x-a,z-b)<w+r)
 }
 return {scene,fits,clock,focus,target}
}
