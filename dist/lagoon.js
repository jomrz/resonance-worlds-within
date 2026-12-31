import * as T from 'three';

// All pools share one mirror. Only the occupied level needs a reflected scene.
export function lagoon(clock,rings,tint){
 const target=new T.WebGLRenderTarget(1,1,{depthBuffer:true});
 const mirror=new T.PerspectiveCamera(),matrix=new T.Matrix4();
 const plane=new T.Plane(),clip=new T.Vector4(),corner=new T.Vector4(),forward=new T.Vector3();
 const size=new T.Vector2();
 const uniforms={clock,heights:{value:new Float32Array(7)},waves:{value:rings},hue:{value:tint},mirrorMap:{value:target.texture},
  reflected:{value:matrix},level:{value:0},attention:{value:0},tick:{value:0},
  band:{value:new T.Vector4()},gain:{value:new T.Vector3()},source:{value:new T.Vector2()},echo:{value:Array.from({length:3},()=>new T.Vector2())},count:{value:0}};
 const water=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:true,
 vertexShader:`
 varying vec3 p;
 varying vec2 slope,local;
 varying float ring,calm,atLevel;
 uniform float clock;
 uniform vec4 waves[7];uniform float heights[7];
 void main(){
  p=(modelMatrix*vec4(position,1.)).xyz;
  atLevel=p.y;
  local=position.xy;
  calm=.24+.76*smoothstep(.05,.87,cos(atLevel*1.83)*.5+.5);
  float t=clock*.73;
  vec2 a=p.xz;
  float u=dot(a,vec2(.76,1.32))+t;
  float v=dot(a,vec2(-1.5,.58))-1.23*t;
  float lift=calm*(.027*sin(u)+.016*sin(v));
  slope=calm*(.027*cos(u)*vec2(.76,1.32)+.016*cos(v)*vec2(-1.5,.58));
  ring=0.;
  for(int i=0;i<7;i++){
   vec4 w=waves[i];float age=clock-w.z;
   if(age<0.||age>4.||abs(heights[i]-atLevel)>.18)continue;
   vec2 b=a-w.xy;float r=length(b),d=r-age*(2.3+min(1.7,w.w*1.5));
   float envelope=w.w*exp(-1.55*d*d)*(1.-smoothstep(.35,3.7,age))/(1.+.45*r);
   float crest=cos(d*3.8);
   lift+=.115*envelope*crest;
   slope-=.115*envelope*(2.9*d*crest+3.8*sin(3.8*d))*b/max(.01,r);
   ring+=envelope*(.45+.55*crest);
  }
  p.y+=lift;
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
 }`,
 fragmentShader:`
 varying vec3 p;
 varying vec2 slope,local;
 varying float ring,calm,atLevel;
 uniform sampler2D mirrorMap;uniform vec4 waves[7];uniform float heights[7];
 uniform mat4 reflected;
 uniform float clock,hue,level,attention,tick;
 uniform vec4 band;uniform vec3 gain;
 uniform vec2 source,echo[3];
 uniform int count;
 void main(){
  vec3 viewDir=normalize(cameraPosition-p);
  float t=clock*.85;
  vec2 a=p.xz;
  vec2 shimmerPair=vec2(sin(a.y*9.+t+sin(a.x*4.-t)),cos(a.x*6.-t+sin(a.y*7.+t)));
  vec2 s=slope+calm*(shimmerPair*.017+.009*sin(a.yx*17.+t*2.3));
  // Resolve the narrow trailing crests per pixel so they don't follow the tile mesh.
  float impactFoam=0.,high=0.;
  for(int i=0;i<7;i++){
   vec4 w=waves[i];float age=clock-w.z;
   if(age<0.||age>3.7||abs(heights[i]-atLevel)>.18)continue;
   vec2 rel=a-w.xy;float r=length(rel);
   float d=r-age*(2.3+min(1.7,w.w*1.5));
   if(d>1.||d< -3.)continue;
   float q=d+.033*sin(a.x*7.+clock*2.)+.023*cos(a.y*8.-clock);
   float scale=min(1.6,w.w*1.9)*(1.-smoothstep(.25,3.7,age))/(1.+.64*r);
   float packet=exp(-2.6*(q+.47)*(q+.47))*scale;
   float phase=q*(13.-age*1.4);
   s+=rel/max(r,.025)*(.22*sin(phase)*packet);
   high+=pow(max(0.,cos(phase)),5.)*packet;
   float fizz=sin(24.*a.x+sin(a.y*21.)+clock*4.)+cos(27.*a.y-clock*5.+cos(a.x*19.));
   impactFoam+=scale*exp(-11.*q*q)*smoothstep(.37,1.54,fizz)*(1.-smoothstep(.14,1.1,age));
  }
  vec3 n=normalize(vec3(-s.x,1.,-s.y));
  float facing=clamp(dot(viewDir,n),0.,1.);
  float fresnel=.12+.84*pow(1.-facing,3.6);
  float dist=distance(cameraPosition,p);
  float shallow=smoothstep(2.2,5.8,abs(local.x));
  float deep=1.-shallow;
  vec3 lagoon=mix(vec3(.005,.29+.075*hue,.32),vec3(.002,.061,.21),deep);
  vec4 proj=reflected*vec4(a.x,atLevel,a.y,1.);
  vec2 uv=.5+.5*proj.xy/max(.001,proj.w);
  // Bend the existing mirror sample along broad swells and contact ripples.
  vec2 swell=vec2(sin(a.x*1.55+a.y*.83-t),cos(a.y*1.7-a.x*.76+t));
  vec2 bend=s+.027*swell;
  uv+=clamp(bend,vec2(-.35),vec2(.35))*vec2(.092,.184)/(1.+dist*.048);
  vec2 edge=min(uv,1.-uv);
  float visible=smoothstep(.0,.046,min(edge.x,edge.y))*(1.-step(.1,abs(level-atLevel)));
  vec3 mirror=mix(vec3(.033,.16,.26),texture2D(mirrorMap,clamp(uv,.001,.999)).rgb,visible);
  vec3 col=mix(lagoon,mirror*vec3(.82,1.,1.08)+vec3(.002,.026,.04),fresnel);
  vec3 light=reflect(-viewDir,n);
  float glint=pow(max(0.,dot(light,normalize(vec3(-.31,.42,-.86)))),155.);
  col+=vec3(1.,.81,.46)*glint*.81+vec3(.21,.69,.73)*min(1.2,ring);
  col+=vec3(.21,.51,.53)*high+vec3(.68,.83,.87)*impactFoam;
  if(attention>.001){
   float phase=band.w*distance(a,source)-tick;
   float field=cos(phase)*(.12+.88*exp(-(1.-dot((a-source)/max(.001,distance(a,source)),band.xy))*band.z*6.));
   for(int i=0;i<3;i++){
    if(i>=count)break;
    field+=gain[i]*cos(band.w*(distance(a,echo[i])+distance(source,echo[i]))-tick);
   }
   float nodes=1.-smoothstep(.018,.16,abs(field));
   col+=attention*(vec3(.15,1.65,2.)*nodes+vec3(.67,.18,.46)*max(0.,field-1.));
  }
  float fog=smoothstep(13.,56.,dist);
  float alpha=mix(.38,.67,deep)+fresnel*.52+.28*ring+.24*high+.48*impactFoam+.18*attention;
  gl_FragColor=vec4(mix(col,vec3(.004,.068,.132),fog),clamp(alpha+fog,.38,1.));
  #include <colorspace_fragment>
 }`});
 mirror.layers.set(1);
 function setup(scene,rooms){
  for(const o of scene.children)if(o.isLight)o.layers.enable(1);
  for(const r of rooms)r.group.traverse(o=>{
   if(o.material===water)o.renderOrder=-3;
   else if(o.isSprite||o.isMesh&&!o.material.isShaderMaterial)o.layers.enable(1)
  })
 }
 let previous=-10,lastLevel=NaN;
 function update(renderer,scene,camera,r,pos,blend,focus,tone){
  uniforms.level.value=r.y;uniforms.attention.value=blend;uniforms.tick.value=tone.phase;
  uniforms.source.value.set(pos.x,pos.z);
  const points=tone.voices;
  uniforms.band.value.set(Math.sin(tone.angle),-Math.cos(tone.angle),tone.width,tone.k);
  points.forEach((v,i)=>uniforms.gain.value.setComponent(i,v.power));
  uniforms.count.value=Math.min(3,points.length);
  for(let i=0;i<uniforms.count.value;i++)uniforms.echo.value[i].set(points[i].x,points[i].z);
  renderer.getDrawingBufferSize(size);
  const scale=Math.min(.48,660/Math.max(size.x,size.y));
  const w=Math.max(1,Math.round(size.x*scale)),h=Math.max(1,Math.round(size.y*scale));
  if(target.width!==w||target.height!==h){target.setSize(w,h);previous=-10}
  if(lastLevel===r.y&&focus-previous<1/26)return;
  previous=focus;lastLevel=r.y;
  camera.getWorldDirection(forward);forward.y*=-1;
  mirror.position.copy(camera.position);mirror.position.y=2*r.y-camera.position.y;
  mirror.up.set(0,-1,0);
  mirror.lookAt(forward.add(mirror.position));mirror.updateMatrixWorld();
  const projection=mirror.projectionMatrix.copy(camera.projectionMatrix);
  // Move the near plane to water height so the pool floor cannot obscure the ceiling.
  plane.normal.set(0,1,0);plane.constant=-r.y-.015;
  plane.applyMatrix4(mirror.matrixWorldInverse);
  clip.set(plane.normal.x,plane.normal.y,plane.normal.z,plane.constant);
  corner.set(Math.sign(clip.x),Math.sign(clip.y),1,1).applyMatrix4(camera.projectionMatrixInverse);
  clip.multiplyScalar(2/clip.dot(corner));
  const m=projection.elements;
  m[2]=clip.x;m[6]=clip.y;m[10]=clip.z+1;m[14]=clip.w;
  mirror.projectionMatrixInverse.copy(projection).invert();
  matrix.multiplyMatrices(projection,mirror.matrixWorldInverse);
  renderer.setRenderTarget(target);renderer.render(scene,mirror);renderer.setRenderTarget(null)
 }
 return {water,setup,update}
}
