import * as T from 'three'

export function campus(scene,box,sign,glow){
 const bronze=0x513f32, oak=0xab673f, cream=0xe4d5b8, jade=0x397873
 // Two parallel stair flights meet a gallery across the west side.
 box(-10,-.11,-9,15,.2,19,0xb2684c)
 box(-10,8,-9,15,.16,19,cream)
 for(const z of [.5,-18.5])box(-10,4,z,15,8,.18,cream)
 box(-17.5,4,-9,.2,8,19,bronze)
 for(let j=0;j<12;j++){
  const z=-.32-j*1.58
  box(-17.36,4.25,z,.08,6.6,1.47,glow)
  box(-11,.004,z,12,.005,1.34,sunlight,.14)
  box(-10,7.67,z,15,.42,.11,bronze)
 }
 for(const z of [-2,-16]){
  for(let i=0;i<24;i++){
   const x=-5.18-i*.36,h=(i+1)*.15
   box(x,h/2,z,.36,h,2.2,oak)
   box(x,h,z,.36,.02,2.2,0xd59967)
   for(const edge of [-1,1]){
    box(x,h+.49,z+edge*1.06,.037,.98,.037,bronze)
    box(x,h+.98,z+edge*1.06,.37,.065,.07,oak)
   }
  }
 }
 box(-15.55,3.47,-9,3.84,.26,18.8,jade)
 box(-9.04,3.47,-9,9.24,.26,2.2,jade)
 for(const side of [-1,1]){
  for(let i=0;i<23;i++)box(-13.52+i*.41,4.09,-9+side*1.08,.04,.98,.04,bronze)
  box(-9.04,4.58,-9+side*1.08,9.24,.07,.08,oak)
  for(let i=0;i<12;i++)box(-13.68,4.09,-9+side*(1.22+i*.48),.05,.98,.05,bronze)
  box(-13.68,4.58,-9+side*4,.08,.07,5.8,oak)
 }
 box(-4.45,4.08,-9,.09,.96,2.2,oak)

 for(let z of [-5.7,-12.3]){
  box(-10,.41,z,4,.12,.8,oak)
  for(let x of [-11.6,-8.4])box(x,.2,z,.15,.4,.6,bronze)
 }
 // A distant pool deck appears through the clerestory.
 const resort=new T.Group()
 scene.add(resort)
 const pool=new T.Mesh(new T.PlaneGeometry(3.4,17),new T.MeshBasicMaterial({color:0x60cec6}))
 pool.rotation.y=Math.PI/2;pool.rotation.z=Math.PI/2;pool.position.set(-17.22,5.66,-9)
 resort.add(pool)

 for(let i=0;i<10;i++){
  const z=-1.15-i*1.74
  box(-17.05,5.8,z,.1,4,.09,bronze)
  if(i%4!==2)box(-16.9,5.6,z,.42,.1,1.74,cream)
 }
 // The gym opens out beyond the classroom wing.
 box(35,-.12,-19,46,.23,34,0xc69058)
 box(35,13,-19,46,.2,34,cream)
 for(let side of [-1,1]){
  const z=-19+17*side
  box(35,6.5,z,46,13,.16,bronze)
  box(12,6.5,-19+side*10.25,.2,13,13.5,cream)
  for(let j=0;j<14;j++){
   const x=13.65+j*3.25
   box(x,8.2,z-.12*side,3.04,6.3,.08,glow)
   box(x,3.4,z-.14*side,3.04,2.5,.1,j%2?jade:0x954536)
  }
  box(35,.009,-19+side*9,32,.01,.1,cream)
  box(35,.012,-19+side*12,38,.01,.11,jade)
 }
 box(58,6.5,-19,.16,13,34,cream)
 for(let x=13;x<58;x+=4){
  box(x,12,-19,.15,.32,34,bronze)
  for(let z of [-29,-19,-9])box(x,11.65,z,1.5,.12,2.6,glow)
 }
 for(let i=0;i<100;i++)box(35,.002,-35.8+i*.337,46,.006,.011,oak)
 for(let x of [19,35,51])box(x,.014,-19,.11,.01,18,cream)
 for(let x of [16,54])box(x,.014,-19,.11,.01,24,jade)
 for(let x of [20,50]){
  box(x,4.5,-19,.17,2.4,3.9,cream)
  box(x,8.8,-19,.14,6.4,.14,bronze)
  const hoop=new T.Mesh(new T.TorusGeometry(.55,.055,8,32),new T.MeshBasicMaterial({color:0xe25125}))
  hoop.rotation.x=Math.PI/2;hoop.position.set(x+Math.sign(35-x)*.66,3.9,-19);scene.add(hoop)
 }
 for(let radius of [2.8,3]){
  const circle=new T.Mesh(new T.RingGeometry(radius,radius+.078,72),new T.MeshBasicMaterial({color:cream}))
  circle.rotation.x=-Math.PI/2;circle.position.set(35,.029,-19);scene.add(circle)
 }
 return resort
}
const sunlight=new T.MeshBasicMaterial({color:0xffdb90,transparent:true,opacity:.27,depthWrite:false})

export function floorAt(x,z,previous=0){
 if(x<=-13.64||previous>3.4&&x<=-4.42&&Math.abs(z+9)<1.1)return 3.6
 if(Math.abs(Math.abs(z+9)-7)<1.1)return T.MathUtils.clamp((-x-5)/2.4,0,3.6)
 return 0
}

export function surfaces(material,glass=false){
 material.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 campusPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   campusPoint=position;
  `)
  const windowLight=`
   vec3 ray=normalize(campusPoint-cameraPosition);
   float edge=pow(1.0-abs(ray.x),2.);
   vec3 image=campusPoint+reflect(ray,vec3(1,0,0))*4.5;
   float bar=smoothstep(.87,.98,cos(image.z*2.7));
   outgoingLight+=vec3(.34,.47,.48)*(edge+.22*bar);
   diffuseColor.a+=.29*edge+.04*bar;
  `
  const finish=`
   if(abs(campusPoint.y)<.003 && abs(campusPoint.x)<2.8){
    vec3 ray=normalize(campusPoint-cameraPosition);
    vec3 reflection=campusPoint+reflect(ray,vec3(0,1,0))*3.45/max(.12,-ray.y);
    float sheen=exp(-1.7*abs(reflection.x))*smoothstep(-.12,.66,cos((reflection.z-4.)*.982));
    float grain=fract(sin(dot(floor(campusPoint.xz*88.),vec2(17.71,81.73)))*1724.);
    vec2 uv=reflection.xz;
    float lightBar=(1.-smoothstep(.31,.55,abs(uv.x)))*(1.-smoothstep(1.09,1.47,abs(mod(uv.y-.8,6.4)-3.2)));
    float window=exp(-1.4*abs(uv.x-2.55))*smoothstep(.18,.38,abs(sin(uv.y*2.48)));
    outgoingLight+=vec3(.23,.19,.135)*lightBar+vec3(.081,.138,.15)*window;
    outgoingLight*=.74+.26*smoothstep(0.,.48,2.51-abs(campusPoint.x));
    outgoingLight+=vec3(.19,.15,.105)*sheen+(grain-.5)*.021;
   }
  `
  shader.fragmentShader='varying vec3 campusPoint;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',(glass?windowLight:finish)+'\n#include <opaque_fragment>')
 }
 material.customProgramCacheKey=()=>glass?'school-glass':'school-tile'
 return material
}
