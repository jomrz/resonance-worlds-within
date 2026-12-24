// The sheet and the lens use the same signed height and phase.
export const field=`
 uniform vec3 drift,answer;
 uniform float calm,age,releaseAge;
 float fieldAt(vec2 x){
  vec2 v=x-origin.xz;
  float d=length(v);
  float aim=dot(v/max(.001,d),band.xy);
  float amplitude=.12+.88*exp(-max(0.,1.-aim)*band.z*6.);
  float h=amplitude*cos((band.w*d-tick)*.59)*smoothstep(0.,1.,age*6.-d);
  for(int i=0;i<3;i++){
   if(i>=count)break;
   float q=length(x-knots[i].xz);
   float travel=q+length(origin.xz-knots[i].xz);
   float reply=cos((band.w*travel-tick)*.59+drift[i]);
   h+=answer[i]*reply*exp(-.105*q)*smoothstep(0.,1.,age*6.-travel);
  }
  return h*(1.-.87*calm);
 }
 float bloomAt(float d){
  float offset=d-releaseAge*7.;
  return exp(-offset*offset*.35);
 }
`;
export function sheetLayer(T,u){
 const stage=new T.Scene();
 const grid=new T.PlaneGeometry(28,28,136,136);
 grid.rotateX(-Math.PI/2);
 const material=new T.ShaderMaterial({
  uniforms:u,transparent:true,depthTest:false,depthWrite:false,side:T.DoubleSide,
  vertexShader:`
   uniform float tick;
   uniform int count;
   uniform vec4 band;
   uniform vec3 origin,knots[3];
   varying vec3 loc;
   varying float height;
   ${field}
   void main(){
    loc=origin+position;
    float d=length(position.xz);
    height=fieldAt(loc.xz);
    loc.y+=.43*height+.26*bloomAt(d);
    gl_Position=projectionMatrix*viewMatrix*vec4(loc,1.);
   }`,
  fragmentShader:`
   uniform sampler2D zMap;
   uniform vec2 delta;
   uniform vec3 origin;
   uniform float strength,calm;
   varying vec3 loc;
   varying float height;
   void main(){
    float d=length(loc.xz-origin.xz);
    if(d>14.||gl_FragCoord.z>texture2D(zMap,gl_FragCoord.xy*delta).r+.000005)discard;
    float fade=smoothstep(1.,2.1,d)*(1.-smoothstep(8.,14.,d));
    vec3 n=normalize(cross(dFdx(loc),dFdy(loc)));
    float sheen=pow(1.-abs(dot(n,normalize(cameraPosition-loc))),3.);
    float peak=smoothstep(.4,1.12,height);
    vec3 color=mix(vec3(.014,.22,.44),vec3(.42,1.,.94),peak);
    color=mix(color,vec3(1.,.77,.38),calm);
    gl_FragColor=vec4(color,strength*fade*(.053+.19*sheen+.33*peak+.08*abs(height)));
    #include <colorspace_fragment>
   }`
 });
 const mesh=new T.Mesh(grid,material);mesh.frustumCulled=false;stage.add(mesh);
 return stage
}