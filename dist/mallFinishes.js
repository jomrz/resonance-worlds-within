import {polish,floorShader} from './polish.js?v=16';
import * as T from 'three';
function surface(w,h,draw,repeat=false){
 const a=document.createElement('canvas');a.width=w;a.height=h;
 draw(a.getContext('2d'),w,h);
 const tex=new T.CanvasTexture(a);tex.flipY=false;
 if(repeat)tex.wrapS=tex.wrapT=T.RepeatWrapping;
 tex.anisotropy=2;return tex
}
function stone(){
 let k=717;
 const rand=()=>((k=Math.imul(k,1664525)+1013904223>>>0)/4294967296);
 return surface(512,512,c=>{
  const pixels=c.createImageData(512,512);
  for(let j=0;j<pixels.data.length;j+=4){
   const noise=rand()*22;
   pixels.data.set([164+noise,164+noise,164+noise,255],j)
  }
  c.putImageData(pixels,0,0);
  for(let i=0;i<19000;i++){
   const x=rand()*512,y=rand()*512,r=.28+rand()**4*2.5;
   c.fillStyle=['#453f3b64','#fefbedd9','#736e686b','#8d5e5360','#fffaefa1'][i%5];
   c.beginPath();c.moveTo(x-r,y);c.lineTo(x+r*.67,y-r);c.lineTo(x+r,y+r*.6);c.lineTo(x-r*.46,y+r*.67);c.fill()
  }
  for(let i=0;i<120;i++){
   c.beginPath();const x=rand()*512,y=rand()*512;
   c.moveTo(x,y);c.lineTo(x+2+rand()*35,y+rand()*8);c.strokeStyle='#fff4db42';c.lineWidth=.55;c.stroke()
  }
 },true)
}
// Bake the two balcony levels separately. Pixel values encode indirect light and contact.
function bake(upper,blocks){
 return surface(512,1536,c=>{
  c.scale(16,16);c.translate(16,48);
  c.fillStyle=upper?'#c9bcb2':'#84797a';c.fillRect(-16,-48,32,96);
  function pool(x,z,w,h,color){
   c.save();c.translate(x,z);c.scale(w,h);
   const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,color);g.addColorStop(1,'rgba(0,0,0,0)');
   c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
  }
  for(let j=-38;j<40;j+=6.4)pool(0,j,10,12,upper?'#fff7d5b5':'#ffeacbd0');
  for(const s of [-1,1]){
   for(let j=-36;j<=36;j+=8){
    pool(s*11,j,4.7,4.9,j%3?'#fff2d491':'#aae6ef93');
    pool(s*8.4,j,3.6,3.6,'#fffada85')
   }
   for(let j=-32;j<=32;j+=8){
    pool(s*5.4,j,1.9,1.9,'#1a1323b8');pool(s*5.4,j,.87,.87,'#0f0b17ed');
    pool(s*5.4-1,j-1.25,1.6,2.2,'#21192259')
   }
   for(let z=-40;z<=40;z+=1.4)pool(s*13.3,z,1.1,1.6,'#1d152296')
  }
  for(const b of blocks)if(!!b.upper===upper){pool(b.x,b.z,b.radius*2.1,b.radius*2.1,'#201521bd');pool(b.x,b.z,b.radius*1.2,b.radius*1.2,'#170c1ce5')}
  if(!upper){
   for(const s of [-1,1])for(let z=20;z<36;z+=1.5)pool(s*3.6,z,1.8,2.05,'#26142080');
   pool(0,-12,8,5,'#31253699')
  }
 })
}
export function finishes(scene,group,blocks){
 const silvering=polish(scene),poolClock={value:0};
 const grit=stone(),lower=bake(false,blocks),upper=bake(true,blocks);
 const ambient=scene.children.find(o=>o.isHemisphereLight),sun=scene.children.find(o=>o.isDirectionalLight);
 ambient.color.set(0xfff1da);ambient.groundColor.set(0x977983);ambient.intensity=1.37;
 if(sun){sun.color.set(0xffecd1);sun.intensity=2.38;sun.position.set(17,54,22);sun.castShadow=true;sun.shadow.mapSize.set(1536,2048);Object.assign(sun.shadow.camera,{left:-26,right:26,top:47,bottom:-47,near:1,far:124});sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.00026;sun.shadow.normalBias=.036;sun.shadow.radius=2.1}
 scene.fog.color.set(0xead3c0);scene.fog.density=.0145;
 function dress(material,metal=false){
  material.onBeforeCompile=s=>{
   Object.assign(s.uniforms,silvering.uniforms,{poolClock,flour:{value:grit},lightLow:{value:lower},lightHigh:{value:upper}});
   s.vertexShader='varying vec3 mallPoint;\n'+s.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\n mallPoint=(modelMatrix*vec4(transformed,1.)).xyz;');
   s.fragmentShader='varying vec3 mallPoint; uniform sampler2D flour,lightLow,lightHigh,silver;uniform mat4 silverVP;uniform float deck,poolClock;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 P=mallPoint;
    vec3 N=normalize((vec4(normal,0.)*viewMatrix).xyz);
    vec2 uv=abs(N.y)>.7?P.xz:(abs(N.x)>.7?P.zy:P.xy);
    vec3 fleck=texture2D(flour,uv*.46).rgb;
    vec3 sight=normalize(P-cameraPosition);
    vec3 R=reflect(sight,N);
    float glancing=pow(1.-clamp(dot(-sight,N),0.,1.),3.);
    float atrium=1.-smoothstep(13.2,15.4,abs(P.x));
    bool floorPlane=N.y>.95&&(abs(P.y)<.012||abs(P.y-6.)<.012);
    vec2 luxUV=P.xz/vec2(32.,96.)+.5;
    vec3 lux=mix(texture2D(lightLow,luxUV).rgb,texture2D(lightHigh,luxUV).rgb,step(5.93,P.y));
    vec2 sunUV=P.xz+vec2(.32,.43)*(12.8-P.y);
    float shaft=(1.-smoothstep(3.95,4.77,abs(sunUV.x)))*smoothstep(.06,.26,abs(mod(sunUV.y+1.6,3.2)-1.6))*smoothstep(.05,.2,abs(sunUV.x));
    shaft*=1.-smoothstep(38.,41.,abs(P.z));
    if(P.z>18.4){
     float mullion=smoothstep(.045,.16,abs(mod(sunUV.x+1.,2.)-1.));
     float transom=smoothstep(.05,.18,abs(mod(sunUV.y-18.4+1.55,3.1)-1.55));
     shaft=max(shaft,.75*mullion*transom*(1.-smoothstep(12.7,14.,abs(P.x))));
    }
    if(P.y<5.5)shaft*=smoothstep(2.7,3.9,abs(P.z+12.));
    if(floorPlane&&atrium>.0){
     vec2 seam=abs(fract(P.xz+.5)-.5);
     float edge=min(seam.x,seam.y);
     float grout=1.-smoothstep(.001,.009+min(.012,fwidth(edge)),edge);
     vec3 base=outgoingLight*(.51+fleck*.62)*(1.-.23*grout);
     base*=lux*1.035;
     base+=shaft*vec3(.39,.32,.23)*lux;
     vec2 skyHit=P.xz+R.xz*(12.9-P.y)/max(.05,R.y)+.34*(fleck.r-.7);
     float glass=(1.-smoothstep(3.4,5.,abs(skyHit.x)))*smoothstep(.0,.39,abs(mod(skyHit.y+1.6,3.2)-1.6));
     float store=exp(-abs(abs(P.x)-10.8)*.94)*(.5+.5*cos(.785*P.z+3.14));
     base+=vec3(1.,.92,.76)*(.083+.21*glancing)*(glass+.57*store)*(1.-grout);
     ${floorShader}
     outgoingLight=mix(outgoingLight,base,atrium);
    }else{
     outgoingLight*=.83+.22*fleck;
     outgoingLight*=mix(1.,.64+.48*lux.r+.32*shaft,atrium);
     float foot=abs(P.y-6.*step(5.99,P.y));
     outgoingLight*=.77+.23*smoothstep(0.,.36,foot);
    }
    ${metal?'outgoingLight+=vec3(.88,.55,.23)*(.082+.39*glancing+.38*pow(max(0.,sin(11.*R.y+2.)),12.));':''}
    if(P.x>15.55&&P.x<48.4&&P.z> -4.2&&P.z<20.4){
     float ripple=sin(P.x*2.36+P.y*3.31+sin(P.z*1.96+poolClock))+cos(P.z*2.74+P.y*1.3+sin(P.x*3.5-poolClock*.66));
     float lace=pow(max(0.,1.-abs(ripple)),6.);
     float reflectedLux=.5+.5*cos(P.x*.86+P.z*.74+ripple*.61);
     vec3 bounce=vec3(.022,.16,.185)*(.45+reflectedLux*.65+lace*.64);
     float edgeGlow=exp(-.7*abs(P.y-1.));
     outgoingLight+=bounce*(.5+edgeGlow)*(.5+diffuseColor.rgb)+vec3(.016,.013,.008);
     outgoingLight+=vec3(.13,.08,.045)*exp(-abs(P.y-4.1))*(.5+.5*cos(P.x*1.345+1.3));
    }
    if(P.x>18.9&&P.x<39.15&&P.z< -28.){
     float lamp=exp(-.76*length(vec2(abs(P.x-29.)-4.4,P.z+40.)));
     outgoingLight+=vec3(1.,.47,.14)*lamp*.76;
     outgoingLight+=vec3(.03,.084,.095)*exp(-abs(P.z+43.)*.31);
    }
    if(P.x< -16.&&P.z> -4.&&P.z<20.){
     float glow=exp(-.149*distance(P,vec3(-26.,4.,19.4)));
     outgoingLight+=vec3(.59,.172,.079)*glow;
    }
    #include <opaque_fragment>`)
  };
  material.customProgramCacheKey=()=>metal?'brushed15':'stone15'
 }
 const windowMat=new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{grain:{value:grit}},
  vertexShader:`varying vec3 pt;void main(){pt=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 pt;uniform sampler2D grain;
  void main(){
   vec3 d=normalize(pt-cameraPosition);
   vec2 q=pt.zy+d.zy*15./max(.25,abs(d.x));
   float bars=smoothstep(.02,.25,abs(mod(q.x,3.2)-1.6));
   float a=exp(-.29*abs(q.y-10.))*bars;
   float streak=texture2D(grain,pt.zy*vec2(.39,.078)).r;
   gl_FragColor=vec4(vec3(.32,.54,.57)+a*.47,.11+.36*a+.18*pow(1.-abs(d.x),2.)+.055*streak);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`
 });
 function exposure(renderer,pos,dt){
  poolClock.value+=dt;
  const x=Math.abs(pos.x),target=x>15?(pos.z< -4?1.16:1.29):x<5?1.02:1.13;
  renderer.toneMappingExposure=T.MathUtils.damp(renderer.toneMappingExposure,target,2.1,dt)
 }
 return {dress,windowMat,exposure,reflect:silvering.update}
}