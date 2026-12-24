import * as T from 'three';

// Rounded cross section, with a narrow lip and a broken, aerated lower edge.
export function cascades(clock){
 const body=new T.CylinderGeometry(1,1,1,56,32,true);
 const foot=new T.PlaneGeometry(2,2,42,22);
 const stream=new T.ShaderMaterial({
  uniforms:{clock},transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
  vertexShader:`
  uniform float clock;
  varying vec3 flow;
  void main(){
   float width=length(modelMatrix[0].xyz)*2.;
   float h=length(modelMatrix[1].xyz);
   float down=.5-position.y;
   float phase=modelMatrix[3].z*.37;
   float q=position.x*width*.5;
   float t=clock*1.8+phase;
   float travel=sqrt(.05+down*h);
   float rib=sin(q*8.+phase+.53*sin(t-travel*3.))+ .38*cos(q*17.-t+travel*4.);
   vec3 v=position;
   v.x*=.98+.048*down+.016*sin(4.*travel-t);
   v.z*=.36+.67*smoothstep(0.,.18,down)+.21*down*down;
   v.z+=1.48*(1.-exp(-travel*1.14))-.49+(.12+.23*down)*rib;
   v.y+=.075*cos(q*9.+t)*down*down/h;
   flow=vec3(q,travel,down);
   gl_Position=projectionMatrix*modelViewMatrix*vec4(v,1.);
  }`,
  fragmentShader:`
  uniform float clock;
  varying vec3 flow;
  void main(){
   float x=flow.x,y=flow.y,d=flow.z;
   float a=y*6.3-clock*9.1;
   float u=x+.046*sin(3.7*x+a*.53)+.022*sin(14.*x-a*.79);
   float curtain=.5+.26*sin(8.*u+.52*sin(a))+.16*sin(21.*u+a*.31)+.08*sin(43.*u+.3*a);
   float streak=pow(.5+.5*cos(u*58.+.66*sin(a)+.72*sin(u*23.)),6.);
   float froth=smoothstep(.67,1.,d+.085*sin(a+u*5.)+.05*cos(21.*u-a));
   float lip=1.-smoothstep(0.,.12,d);
   vec3 col=mix(vec3(.012,.24,.39),vec3(.33,.83,.86),curtain);
   col+=vec3(.31,.34,.31)*(streak*.71+lip*.52);
   col=mix(col,vec3(.86,1.,.99),min(1.,froth+.14*pow(curtain,3.)));
   float nearEye=smoothstep(.24,1.9,1./gl_FragCoord.w);
   gl_FragColor=vec4(col,(.54+.3*curtain+.12*froth)*nearEye);
   #include <colorspace_fragment>
  }`
 });
 const foam=new T.ShaderMaterial({
  uniforms:{clock},transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
  vertexShader:`
  uniform float clock;varying vec2 q;
  void main(){
   q=position.xy;
   vec3 p=position;
   float churn=sin(16.*q.x+clock*5.)*cos(q.y*9.-clock*4.);
   p.z=.08+(.34+.19*churn+.08*sin(q.x*36.+clock*7.))*exp(-15.*q.y*q.y-1.55*q.x*q.x);
   gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
  }`,
  fragmentShader:`
  uniform float clock;varying vec2 q;
  void main(){
   float r=length(vec2(max(0.,abs(q.x)-.48)*2.,q.y));
   float t=clock*2.9;
   vec2 a=q*vec2(38.,18.)+1.28*sin(q.yx*13.+t)+.69*cos(q*23.-t);
   float lace=sin(a.x+t)+cos(a.y-t)+.66*sin(a.x+a.y+t*.72);
   lace+=.4*sin(2.62*a.y+1.6*a.x+t)+.35*cos(a.x*2.9-t);
   float f=r+.11*lace;
   float edge=(1.-smoothstep(.68,.97,f))*(1.-smoothstep(.85,1.,r));
   float white=1.-smoothstep(.21,.57,f);
   float cells=1.-smoothstep(.06,.54,abs(lace));
   float wash=pow(.5+.5*cos(24.*r-2.2*t+lace*.37),6.);
   vec2 v=q*vec2(61.,33.)+sin(a*.6+t)*.44;
   float bubbles=1.-smoothstep(.045,.18,abs(length(fract(v)-.5)-.29));
   wash+=bubbles*.54*smoothstep(-.2,.82,lace);
   white*=.81+.18*sin(a.x*.44+sin(a.y*1.4));
   gl_FragColor=vec4(mix(vec3(.13,.72,.77),vec3(.73,.96,.99),min(1.,white+cells*.6+wash*.42)),
     edge*min(.98,.12+.69*white+.4*cells+.35*wash));
   #include <colorspace_fragment>
  }`
 });
 return function add(group,x,y,z,w,h,angle){
  const base=new T.Group();base.position.set(x,y,z);base.rotation.y=angle;group.add(base);
  const o=new T.Mesh(body,stream);
  o.scale.set(w/2,h,.48);o.position.y=h/2;o.renderOrder=-2;base.add(o);
  const pool=new T.Mesh(foot,foam);
  pool.rotation.x=-Math.PI/2;pool.scale.set(.71*w,1.56,1);pool.position.z=.58;pool.renderOrder=-1;base.add(pool);
  return base
 }
}
