import {field,sheetLayer} from './echo.js?v=23';
import * as T from 'three';

// Reconstruct the visible surface at each pixel with the same projection used in play.
export function vision(renderer,scene,camera,overlay){
 const depth=new T.DepthTexture(1,1,T.UnsignedIntType);
 const capture=new T.WebGLRenderTarget(1,1,{depthTexture:depth,minFilter:T.LinearFilter,magFilter:T.LinearFilter});
 const raster=new T.Scene(), ortho=new T.OrthographicCamera(-1,1,1,-1,0,2);
 const u={dream:{value:new T.Vector2()},fronts:{value:null},now:{value:0},
  drift:{value:new T.Vector3()},answer:{value:new T.Vector3()},age:{value:0},calm:{value:0},releaseAge:{value:99},
  colorMap:{value:capture.texture},zMap:{value:depth},invProjection:{value:camera.projectionMatrixInverse},
  world:{value:camera.matrixWorld},origin:{value:new T.Vector3()},tick:{value:0},strength:{value:0},
  band:{value:new T.Vector4()},gain:{value:new T.Vector3()},knots:{value:Array.from({length:3},()=>new T.Vector3())},count:{value:0},delta:{value:new T.Vector2()}
 };
 const effect=new T.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,
 vertexShader:`varying vec2 st;
 void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`varying vec2 st;
 uniform sampler2D colorMap,zMap;uniform vec2 dream;
 uniform mat4 invProjection,world;
 uniform float tick,strength,now;uniform vec4 fronts[3];
 uniform int count;
 uniform vec2 delta;
 uniform vec4 band;uniform vec3 gain;
 uniform vec3 origin,knots[3];
 ${field}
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
 float rim=0.;
 for(int i=0;i<2;i++){
 vec2 axis=i==0?vec2(delta.x,0.):vec2(0.,delta.y);
 float diff=abs(eyeZ(st+axis)+eyeZ(st-axis)-2.*eye.z);
 rim=max(rim,smoothstep(.009,.055,diff/max(1.,-eye.z)));
 }
 vec2 dir=p.xz-origin.xz;
 float wave=fieldAt(p.xz);
 float halo=0.;
 for(int i=0;i<3;i++){
  if(i>=count)break;
  halo+=gain[i]*exp(-.94*distance(p,knots[i]));
 }
 // Half of the directional signal defines the illuminated sector.
 float range=length(dir);
 float facing=dot(dir/max(.001,range),band.xy);
 float limit=1.-.69314718/max(.0001,6.*band.z);
 float inside=smoothstep(limit-.024,limit+.024,facing);
 float edge=exp(-abs(facing-limit)*69.)*smoothstep(-1.,-.92,limit);
 float reach=(1.-smoothstep(10.,22.,range))*smoothstep(.4,1.,range);
 reach*=1.-smoothstep(.4,2.6,p.y-origin.y);
 float fan=inside*reach;
 float nearBlue=1.-smoothstep(.78,1.49,d);
 float ripple=bloomAt(range);
 float lens=(1.-nearBlue)*(1.-smoothstep(12.,25.,range))*(1.-smoothstep(2.,6.,abs(p.y-origin.y)));
 vec2 offset=vec2(dot(dir/max(.01,range),world[0].xz)*.64,1.)*delta*(wave*5.5+ripple*4.)*lens;
 vec2 uv=clamp(st+offset,vec2(.001),vec2(.999));
 vec3 bent=texture2D(colorMap,uv).rgb;
 float bend=abs(eyeZ(uv)-eye.z);
 vec3 image=mix(old,bent,1.-smoothstep(2.,6.,bend));
 float luma=dot(image,vec3(.2126,.7152,.0722));
 vec3 col=vec3(.004,.013,.036)+vec3(.045,.14,.205)*sqrt(max(luma,0.))+image*vec3(.027,.058,.074);
 col+=vec3(.038,.112,.14)*rim*(.26+.53*fan);
 float crest=smoothstep(.52,1.24,wave);
 col+=vec3(.017,.19,.21)*fan*(.73+.27*wave);
 col+=vec3(.12,.48,.54)*crest*lens;
 col+=vec3(.23,.77,.68)*edge*reach*.87;
 col+=vec3(.69,.35,.12)*min(1.,halo)*(1.+.36*rim);
 col=mix(col,image+vec3(.07,.042,.008),min(.88,.61*calm+.74*ripple+.35*halo));
 col+=vec3(.62,.34,.09)*ripple;
 col=mix(col,vec3(.003,.012,.032),smoothstep(14.,48.,-eye.z));
 col=mix(col,old*.85+vec3(.052,.24,.29)+rim*vec3(.12,.49,.52),nearBlue);
 old=mix(old,col,strength);}
 gl_FragColor=vec4(old,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});
 raster.add(new T.Mesh(new T.PlaneGeometry(2,2),effect));
 const sheet=sheetLayer(T,u);
 const size=new T.Vector2(),p=new T.Vector3(),c=overlay.getContext('2d');
 function project(q){
 p.copy(q).project(camera);
 return [(p.x+1)*overlay.width/2,(1-p.y)*overlay.height/2,p.z<1&&p.z>-1]
 }
 return (pos,t,tone,zoom,fronts,now,flux)=>{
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
 const clear=renderer.autoClear;
 renderer.autoClear=false;
 renderer.render(sheet,camera);
 renderer.autoClear=clear;
 c.clearRect(0,0,overlay.width,overlay.height);
 c.globalAlpha=zoom;c.lineCap='round';c.lineWidth=2.6;c.shadowBlur=9;c.shadowColor='#55fcff';
 for(let i=0;i<points.length;i++){
 const [x,y,show]=project(u.knots.value[i]);if(!show)continue;
 const voice=points[i],lit=voice.held||voice.hold>0;
 c.globalAlpha=zoom*(voice.held?1:.42+voice.power*.55);c.fillStyle=c.strokeStyle=lit?'#ffdc89':'#b3fffa';c.beginPath();c.arc(x,y,4,0,Math.PI*2);c.fill();
 c.beginPath();c.arc(x,y,11,-Math.PI/2,Math.PI*(2*(voice.held?1:voice.hold||.04)-.5));c.stroke();
 if(voice.held){
  for(let j=0;j<4;j++){
   const phase=(t*.46+j*.25)%1;
   c.globalAlpha=zoom*(1-phase);c.beginPath();c.arc(x+Math.sin(phase*7+j)*14,y-17-phase*43,2.3,0,Math.PI*2);c.fill()
  }
 }
 }
 };
}
