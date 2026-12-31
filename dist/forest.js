import * as T from 'three'
export function forest(){
 const scene=new T.Scene(),trees=[]
 let seed=43
 function rand(){seed=seed*16807%2147483647;return seed/2147483647}
 scene.background=new T.Color(0xb8d7c8);scene.fog=new T.FogExp2(0x94b6a5,.064)
 scene.add(new T.HemisphereLight(0xfff7d6,0x628378,1.52))
 const sunlight=new T.DirectionalLight(0xffecb0,2.3)
 sunlight.position.set(5,8,-4);scene.add(sunlight)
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
 scene.add(new T.Mesh(soil,new T.MeshLambertMaterial({vertexColors:true})))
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
 const bark=document.createElement('canvas');bark.width=256;bark.height=1024
 const ctx=bark.getContext('2d');ctx.fillStyle='#dfd4c6';ctx.fillRect(0,0,256,1024)
 for(let i=0;i<3800;i++){
  const x=rand()*256,y=rand()*1024
  ctx.strokeStyle=i%3?'#25170f39':'#fff5cc4f';ctx.lineWidth=rand()*3
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+rand()*4-2,y+rand()*63);ctx.stroke()
 }
 const map=new T.CanvasTexture(bark)
 batch(new T.CylinderGeometry(.53,1.1,1,12),new T.MeshLambertMaterial({map}))
 for(let [x,z,w,h] of trees)if(Math.hypot(x,z)<17)for(let i=0;i<20;i++){
  const a=i*2.4,y=3.6+rand()*5,l=1.2+rand()*1.5
  add(x+Math.sin(a)*l*.5,y,z+Math.cos(a)*l*.5,.06,l,.06,0x382e23,1.3,a)
  add(x+Math.sin(a)*l*.87,y+.28,z+Math.cos(a)*l*.87,.67,l,.19,0x285436,1.56,a)
 }
 batch(new T.ConeGeometry(1,1,6))
 for(let [x,z,w,h] of trees)for(let j=0;j<6;j++){
  let a=j*2.4
  add(x+Math.sin(a)*.4,h*(.34+j*.085),z+Math.cos(a)*.4,2.7-j*.29,4.7,2.9-j*.25,[0x184437,0x203b2b,0x325139][j%3],.13,a)
 }
 batch(new T.ConeGeometry(1,1,9))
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
 vec3 image=texture2D(picture,q+vec2(f*.014*(1.-focus),0.)).rgb;
 gl_FragColor=vec4(mix(sea,image,(.13+.87*focus)*(1.-smoothstep(.32,.5,r))),1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`}))
 water.rotation.x=-Math.PI/2;water.position.y=-.025;scene.add(water)
 let light=new T.PointLight(0x11ceff,12,5);light.position.y=.63;scene.add(light)
 function fits(x,z,r=.23){
  const d=Math.hypot(x,z)
  return d>2.26+r&&d<8.6-r&&!trees.some(([a,b,w])=>Math.hypot(x-a,z-b)<w+r)
 }
 return {scene,fits,clock,focus,target}
}
