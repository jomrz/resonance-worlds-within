import * as T from 'three';
// Reproject a small, clipped view across the current story's polished floor.
export function polish(scene){
 const culled=[];
 const view=new T.PerspectiveCamera(),target=new T.WebGLRenderTarget(320,224,{depthBuffer:true});
 const plane=new T.Plane(),up=new T.Vector3(0,1,0),look=new T.Vector3(),clip=new T.Vector4(),q=new T.Vector4();
 const uniforms={silver:{value:null},silverVP:{value:new T.Matrix4()},deck:{value:-99}};
 let last=-1,level=-99,lastPosition=new T.Vector3(),lastHeading=new T.Quaternion();
 function update(renderer,camera,pos,observe,actors){
  const now=performance.now(),y=pos.y>4.55?6:0;
  if(observe||Math.abs(pos.x)>15||camera.position.y<y+.15){uniforms.deck.value=-99;last=-1;return}
  const still=lastPosition.distanceToSquared(camera.position)<.0001&&lastHeading.angleTo(camera.quaternion)<.003;
  const interval=still?140:Math.min(innerWidth,innerHeight)<550?90:55;
  if(last>=0&&level===y&&now-last<interval&&lastPosition.distanceTo(camera.position)<.6&&lastHeading.angleTo(camera.quaternion)<.14)return;
  last=now;level=y;lastPosition.copy(camera.position);lastHeading.copy(camera.quaternion);
  const aspect=camera.aspect,w=aspect>1?384:240,h=Math.min(512,Math.round(w/aspect));
  if(target.width!==w||target.height!==h)target.setSize(w,h);
  view.position.copy(camera.position);view.position.y=2*y-camera.position.y;
  camera.getWorldDirection(look);look.y*=-1;view.up.set(0,-1,0);view.lookAt(look.add(view.position));view.updateMatrixWorld();
  const m=view.projectionMatrix.copy(camera.projectionMatrix),e=m.elements;
  plane.set(up,-y-.035).applyMatrix4(view.matrixWorldInverse);
  clip.set(plane.normal.x,plane.normal.y,plane.normal.z,plane.constant);
  q.set((Math.sign(clip.x)+e[8])/e[0],(Math.sign(clip.y)+e[9])/e[5],-1,(1+e[10])/e[14]);
  if(clip.dot(q)<.001){uniforms.deck.value=-99;return}
  clip.multiplyScalar(2/clip.dot(q));e[2]=clip.x;e[6]=clip.y;e[10]=clip.z+1;e[14]=clip.w;
  view.projectionMatrixInverse.copy(m).invert();
  uniforms.silverVP.value.multiplyMatrices(m,view.matrixWorldInverse);
  const old=renderer.getRenderTarget();
  uniforms.silver.value=null;uniforms.deck.value=-99;
  for(const a of actors){
   if(a.root.visible&&a.root.position.distanceToSquared(pos)>14*14){culled.push(a.root);a.root.visible=false}
  }
  try{renderer.setRenderTarget(target);renderer.render(scene,view)}
  finally{renderer.setRenderTarget(old);for(const a of culled)a.visible=true;culled.length=0}
  uniforms.silver.value=target.texture;uniforms.deck.value=y
 }
 return {update,uniforms}
}
export const floorShader=`
 // Brass stringing and a band of inset green stone.
 float distEdge=abs(abs(P.x)-4.32);
 if(P.y>5.9&&abs(P.z)<31.)distEdge=abs(abs(P.x)-6.55);
 float aa=min(.06,fwidth(P.x));
 float line=1.-smoothstep(.018,.032+aa,abs(distEdge-.245));
 float tile=1.-smoothstep(.18,.2+aa,distEdge);
 float diamonds=1.-smoothstep(.112,.13+aa,distEdge+abs(fract(P.z*1.25)-.5)*.76);
 base=mix(base,base*vec3(.085,.35,.36),tile);
 base=mix(base,vec3(.56,.315,.076)*lux*(.68+fleck.r),max(line,diamonds));
 if(abs(P.y-deck)<.013){
  vec4 mirrorPoint=silverVP*vec4(P,1.);
  vec2 coord=.5+.5*mirrorPoint.xy/max(.0001,mirrorPoint.w);
  float valid=smoothstep(0.,.045,min(min(coord.x,coord.y),min(1.-coord.x,1.-coord.y)));
  vec2 blur=vec2(.002,.0065)*(1.+glancing);
  coord+=vec2(.004,.018)*(fleck.r-.684);
  vec3 reflected=texture2D(silver,coord).rgb*.36;
  reflected+=.16*(texture2D(silver,coord+blur).rgb+texture2D(silver,coord-blur).rgb+
    texture2D(silver,coord+blur*vec2(-.75,2.2)).rgb+texture2D(silver,coord-blur*vec2(-.75,2.2)).rgb);
  base=mix(base,reflected,valid*(.155+.28*glancing+.09*tile)*(1.-.82*grout));
 }
`;