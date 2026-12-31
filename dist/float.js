import * as T from 'three';
const clamp=T.MathUtils.clamp;
export function floatingSheet(scene){
 const mesh=new T.Mesh(new T.PlaneGeometry(4.5,4.5,36,36),new T.ShaderMaterial({
 uniforms:{t:{value:0},roughness:{value:0},fade:{value:0}},transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
 vertexShader:`varying vec2 a;uniform float t,roughness;
 void main(){a=uv-.5;vec3 p=position;
 p.z+=.032*sin(length(a)*19.-t*4.)+roughness*.19*sin(37.*a.x+t*8.)*cos(32.*a.y+t*6.);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
 fragmentShader:`varying vec2 a;uniform float t,roughness,fade;
 void main(){float d=length(a);vec2 uvGrid=abs(fract(a*18.+.5)-.5);float grid=1.-smoothstep(.02,.095,min(uvGrid.x,uvGrid.y));
 float edge=exp(-110.*abs(d-.35-.014*sin(t*5.)));
 float opacity=fade*(1.-smoothstep(.27,.49,d))*(.14+grid*.35+edge*.9);
 gl_FragColor=vec4(mix(vec3(.31,.98,1.),vec3(1.,.61,.24),roughness),opacity);}`
 }));
 mesh.rotation.x=-Math.PI/2;mesh.visible=false;scene.add(mesh);
 let energy=0,rough=0,fade=0,previous=new T.Vector2();
 return {
 get active(){return energy>0},get rough(){return rough},get fade(){return fade},
 start(){energy=1;rough=.16;previous.set(0,0)},
 stop(){energy=0},
 step(dt,input){
  const jerk=clamp(previous.distanceTo(input)/dt*.092,0,1);
  rough=T.MathUtils.damp(rough,clamp(Math.max(jerk,input.length()**3),0,1),jerk>.6?7:3,dt);
  energy=Math.max(0,energy-dt*(.205+rough*.74));
  previous.copy(input)
 },
 draw(dt,t,pos){
  fade=T.MathUtils.damp(fade,energy>0?1:0,10,dt);
  if(!energy&&fade<.012)fade=0;
  mesh.visible=fade>.012;mesh.position.copy(pos);mesh.position.y-=.04;
  const u=mesh.material.uniforms;u.t.value=t;u.roughness.value=rough;u.fade.value=fade
 }
 }
}
