import {field} from './echo.js?v=23';
import * as T from 'three';

// Reconstruct the visible surface at each pixel with the same projection used in play.
export function vision(renderer,scene,camera,overlay){
 const depth=new T.DepthTexture(1,1,T.UnsignedIntType);
 const capture=new T.WebGLRenderTarget(1,1,{depthTexture:depth,minFilter:T.LinearFilter,magFilter:T.LinearFilter});
 const raster=new T.Scene(), ortho=new T.OrthographicCamera(-1,1,1,-1,0,2);
 const u={house:{value:false},dream:{value:new T.Vector2()},fronts:{value:null},now:{value:0},
  drift:{value:new T.Vector3()},answer:{value:new T.Vector3()},age:{value:0},calm:{value:0},releaseAge:{value:99},
  colorMap:{value:capture.texture},zMap:{value:depth},invProjection:{value:camera.projectionMatrixInverse},
  world:{value:camera.matrixWorld},origin:{value:new T.Vector3()},tick:{value:0},strength:{value:0},
  band:{value:new T.Vector4()},gain:{value:new T.Vector3()},knots:{value:Array.from({length:3},()=>new T.Vector3())},count:{value:0},delta:{value:new T.Vector2()}
 };
 const effect=new T.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,
 vertexShader:`varying vec2 st;
 void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`varying vec2 st;
 uniform bool house;uniform sampler2D colorMap,zMap;uniform vec2 dream;
 uniform mat4 invProjection,world;
 uniform float tick,strength,now;uniform vec4 fronts[3];
 uniform int count;
 uniform vec2 delta;
 uniform vec4 band;uniform vec3 gain;
 uniform vec3 origin,knots[3];
 ${field}
 // A virtual source beyond the wall gives the returning wave its longer path.
 float reflected(float distanceToSource){
  return cos((band.w*distanceToSource-tick)*.59)*smoothstep(0.,1.,age*6.-distanceToSource)
   *exp(-.056*distanceToSource)*(1.-.75*calm);
 }
 float eyeZ(vec2 q){vec4 a=invProjection*vec4(q*2.-1.,texture2D(zMap,q).x*2.-1.,1.);return a.z/a.w;}
 void main(){
 vec3 old=texture2D(colorMap,st).rgb;
 vec4 eye=invProjection*vec4(st*2.-1.,texture2D(zMap,st).x*2.-1.,1.);
 eye/=eye.w;
 vec3 p=(world*eye).xyz;
 // Distort the visible geometry at the traveling pressure front.
 vec2 bendUV=vec2(0.);
 float shine=0.;
 for(int i=0;i<3;i++){
  float age=now-fronts[i].w;
  if(age<0.||age>1.32)continue;
  vec3 ray=p-fronts[i].xyz;
  float radius=length(ray),q=radius-age*11.;
  float falloff=(1.-smoothstep(.68,1.32,age))*smoothstep(.95,1.65,radius);
  float crest=exp(-q*q*1.7)*falloff;
  float wobble=sin(q*4.3)*crest+.38*sin(q*5.)*exp(-pow(abs(q+1.65),2.))*falloff;
  vec2 axis=vec2(dot(ray,world[0].xyz),dot(ray,world[1].xyz))/max(radius,.1);
  bendUV+=axis*wobble*.036*vec2(delta.x/delta.y,1.);
  shine+=crest;
 }
 // Depth gated displacement. Protect the player, silhouettes and the near floor.
 if(dream.x>.001){
  float farMask=smoothstep(5.5,19.,-eye.z);
  float fringe=smoothstep(.18,.54,abs(st.x-.5));
  float a=dream.y*.51;
  float h=smoothstep(-.8,3.8,p.y-origin.y);
  // Blend in shallow facets without stepping the animation clock.
  vec4 phase=vec4(a+p.z*.23+p.y*.41,a*.71+p.x*.35+1.5707963,
                  a*.79+p.x*.36,.65*a+p.z*.19+1.5707963);
  vec4 facets=1.-4.*abs(fract(phase*.15915494+.25)-.5);
  vec4 waveShape=mix(sin(phase),facets,.28);
  vec2 flow=vec2(.014*waveShape.x+.009*waveShape.y,
                 .012*waveShape.z+.022*h*waveShape.w);
  flow*=.85*dream.x*farMask*(.76+.55*fringe);
  float sampleZ=-eyeZ(clamp(st+flow,vec2(.001),vec2(.999)));
  bendUV+=flow*smoothstep(3.,6.,sampleZ);
  shine+=dream.x*farMask*(.115+.068*sin(a+p.z*.27));
 }
 vec2 warped=clamp(st+bendUV,vec2(.001),vec2(.999));
 old=texture2D(colorMap,warped).rgb+shine*vec3(.035,.22,.27);
 if(strength>.001){
 float d=distance(p,origin);
 vec2 dir=p.xz-origin.xz;
 float range=length(dir);
 float lens=smoothstep(1.,1.75,d)*(1.-smoothstep(12.,25.,d));
 float wave=fieldAt(p.xz);
 // Preserve tuned replies from the three puzzle sources.
 float echo=0.;
 if(house&&abs(origin.x)<2.7&&origin.z>8.&&origin.z<26.){
  float wall=5.4-abs(origin.x+p.x);
  echo=reflected(length(vec3(wall,p.y-origin.y,dir.y)));
 }else if(house&&abs(origin.x)<7.&&abs(origin.z)<8.){
  echo=reflected(length(vec3(p.x+origin.x+14.2,p.y-origin.y,dir.y)));
 }
 float phase=band.w*d*.59-tick*.59;
 float moving=cos(phase)*smoothstep(0.,1.,age*6.-d)*(1.-.76*calm);
 float surface=mix(wave,moving,house?.36:.08)+.42*echo;
 float ripple=bloomAt(range);
 vec2 axis=vec2(dot(p-origin,world[0].xyz),dot(p-origin,world[1].xyz))/max(.1,d);
 vec2 shift=(axis+vec2(0.,.45))*vec2(delta.x/delta.y,1.)*.009*lens*(surface+ripple);
 vec2 uv=clamp(warped+shift,vec2(.001),vec2(.999));
 float boundary=abs(eyeZ(uv)-eye.z);
 vec3 refracted=mix(texture2D(colorMap,uv).rgb,old,smoothstep(.45,2.,boundary));
 vec3 col=refracted*mix(vec3(.46,.57,.66),vec3(.91,.94,.96),calm);
 float crest=smoothstep(.55,1.12,surface);
 float returning=smoothstep(.38,.86,echo);
 float light=.32+.68*sqrt(clamp(dot(refracted,vec3(.21,.72,.07)),0.,1.));
 col+=lens*light*(vec3(.052,.25,.27)*crest+vec3(.18,.095,.032)*returning);
 col+=vec3(.58,.32,.086)*ripple*lens;
 col=mix(old,col,smoothstep(.85,1.6,d));
 old=mix(old,col,strength);}
 gl_FragColor=vec4(old,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});
 raster.add(new T.Mesh(new T.PlaneGeometry(2,2),effect));

 const size=new T.Vector2(),p=new T.Vector3(),c=overlay.getContext('2d');
 function project(q){
 p.copy(q).project(camera);
 return [(p.x+1)*overlay.width/2,(1-p.y)*overlay.height/2,p.z<1&&p.z>-1]
 }
 return (pos,t,tone,zoom,fronts,now,flux)=>{
 u.house.value=!!flux;
 u.dream.value.set(flux?.drift||0,flux?.time||0);
 u.fronts.value=fronts;u.now.value=now;
 renderer.getDrawingBufferSize(size);
 if(capture.width!==size.x||capture.height!==size.y)capture.setSize(size.x,size.y);
 u.delta.value.set(1/size.x,1/size.y);u.tick.value=tone.phase;u.strength.value=zoom;
 u.origin.value.copy(pos);u.origin.value.y+=.83;
 const points=tone.voices;
 u.band.value.set(Math.sin(tone.angle),-Math.cos(tone.angle),tone.width,tone.k);
 u.count.value=points.length;
 u.calm.value=tone.calm;u.age.value=tone.age;u.releaseAge.value=tone.releaseAge;
 points.forEach((q,i)=>{
  u.drift.value.setComponent(i,q.drift);
  u.answer.value.setComponent(i,q.answer);
 });
 points.forEach((q,i)=>{u.knots.value[i].set(q.x,q.y,q.z);u.gain.value.setComponent(i,q.power)});
 renderer.setRenderTarget(capture);renderer.render(scene,camera);renderer.setRenderTarget(null);
 renderer.render(raster,ortho);if(zoom<=.01)return;

 c.clearRect(0,0,overlay.width,overlay.height);
 c.globalAlpha=zoom;c.lineCap='round';c.lineWidth=1.6;c.shadowBlur=4;c.shadowColor='#55fcff';
 for(let i=0;i<points.length;i++){
 const [x,y,show]=project(u.knots.value[i]);if(!show)continue;
 const voice=points[i],lit=voice.held||voice.hold>0;
 c.globalAlpha=zoom*(voice.held?1:.42+voice.power*.55);c.fillStyle=c.strokeStyle=lit?'#ffdc89':'#b3fffa';c.beginPath();c.arc(x,y,2.6,0,Math.PI*2);c.fill();
 c.beginPath();c.arc(x,y,8,-Math.PI/2,Math.PI*(2*(voice.held?1:voice.hold||.04)-.5));c.stroke();

 }
 };
}
