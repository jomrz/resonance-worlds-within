// Sample the seven most recent contacts at vertices, not at every screen pixel.
// xy is the local slope and z marks crests for the glint.
export const ripples=`
 uniform float clock;
 uniform vec4 waves[7];
 varying vec3 wake;
 void waterMotion(inout vec3 p){
  vec2 a=p.xz;
  float u=dot(a,vec2(.91,1.44))+clock*1.14;
  float v=dot(a,vec2(-1.34,.75))-clock*.83;
  wake=vec3(.011*cos(u)*vec2(.91,1.44)+.007*cos(v)*vec2(-1.34,.75),0.);
  float h=.011*sin(u)+.007*sin(v);
  for(int i=0;i<7;i++){
   vec4 w=waves[i];
   float age=clock-w.z;
   if(age<0.||age>3.6)continue;
   vec2 offset=a-w.xy;
   float r=length(offset),d=r-age*5.;
   if(abs(d)>2.3)continue;
   float amp=min(1.4,w.w)*exp(-1.15*d*d)*(1.-smoothstep(.35,3.6,age));
   float phase=d*4.1;
   h+=.033*amp*cos(phase);
   wake.xy-=.081*amp*(2.3*d*cos(phase)+4.1*sin(phase))*offset/max(.05,r);
   wake.z+=.56*amp*exp(-1.25*d*d);
  }
  p.y+=clamp(h,-.019,.025);
 }
`;