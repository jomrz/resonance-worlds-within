import * as T from 'three'
const {sin,cos,min,max,sqrt,PI}=Math
export function contacts(scene){
 const count=384,active=[],crowns=[],geo=new T.BufferGeometry()
 const xyz=new T.BufferAttribute(new Float32Array(count*3),3)
 const props=new T.BufferAttribute(new Float32Array(count*4),4)
 geo.setAttribute('position',xyz);geo.setAttribute('drop',props)
 const points=new T.Points(geo,new T.ShaderMaterial({
 transparent:true,depthWrite:false,
 vertexShader:`attribute vec4 drop;varying vec4 d;
 void main(){
 d=drop;vec4 eye=modelViewMatrix*vec4(position,1.);
 gl_PointSize=clamp(drop.x*300./max(.25,-eye.z),1.,32.);
 gl_Position=projectionMatrix*eye;}`,
 fragmentShader:`varying vec4 d;
 void main(){
 vec2 q=gl_PointCoord*2.-1.;q.x*=1.+d.y;
 float r=dot(q,q);if(r>=1.)discard;
 float shine=exp(-12.*dot(q+vec2(.28,.38),q+vec2(.28,.38)));
 vec3 water=mix(vec3(.08,.49,.62),vec3(.82,.98,1.),r*.8+.15)+shine*1.6;
 gl_FragColor=vec4(mix(vec3(1.,.64,.16),water,d.z),d.w*(1.-smoothstep(.59,1.,r)));
 #include <colorspace_fragment>
 }`}))
 points.frustumCulled=false;points.renderOrder=3;scene.add(points)
 // The same curved sheet breaks into separate lobes as its rim loses momentum.
 const strip=new T.PlaneGeometry(1,1,160,10)
 const mat=new T.ShaderMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,forceSinglePass:true,
 uniforms:{age:{value:0},seed:{value:0},power:{value:0},drift:{value:new T.Vector2()}},
 vertexShader:`uniform float age,seed,power;uniform vec2 drift;
 varying vec2 st;varying vec3 detail;
 void main(){
 float a=uv.x*6.2831853,v=uv.y,t=age;
 vec2 dir=vec2(cos(a),sin(a));
 float w=sin(5.*a+seed)+.55*cos(9.*a-seed)+.3*sin(17.*a+.7*seed);
 float lobe=.5+.5*sin(8.*a+seed+1.8*cos(3.*a+seed)+t*2.);
 float h=power*6.8*t*pow(1.-t,3.)*(.58+.16*w+.58*lobe*lobe);
 float s=1.-pow(1.-t,2.);
 float radius=(.19+power*(.19+.94*s))*(1.+.049*w);
 float flare=power*(.20*v*v-.11*sin(v*3.14))*(1.-t);
 float bias=dot(dir,drift);
 vec2 p=dir*(radius+flare)+drift*(.14+.42*s)*power;
 st=uv;detail=vec3(w,lobe,bias);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p.x,v*h*(1.+.55*bias)-.075+v*.08,p.y,1.);
 }`,
 fragmentShader:`uniform float age,seed,power;varying vec2 st;varying vec3 detail;
 void main(){
 float a=st.x*6.2831853,v=st.y;
 float lace=sin(33.*a+v*4.+seed)+sin(53.*a-6.*v)+cos(15.*v+detail.x*4.);
 float rim=smoothstep(.68,.98,v+.057*lace);
 float foam=smoothstep(.43,1.25,abs(lace))*smoothstep(.35,1.,v);
 float veil=smoothstep(.05,.5,detail.y*.52+detail.x*.09+detail.z*.26+.56-age*.95+.14*lace-.25*v*v);
 float alpha=(.14+.36*rim+.34*foam)*veil*(1.-smoothstep(.42,.95,age))*smoothstep(0.,.09,age);
 vec3 col=mix(vec3(.025,.28,.4),vec3(.49,.89,.94),v)+vec3(.55,.55,.5)*(rim+foam*.5);
 gl_FragColor=vec4(col,alpha);
 #include <colorspace_fragment>
 }`})
 for(let i=0;i<10;i++){
 const o=new T.Mesh(strip,mat.clone());o.visible=false;o.frustumCulled=false;o.renderOrder=2;scene.add(o)
 crowns.push({o,age:1})
 }
 let next=0
 function burst(x,y,z,t,wet,force=1,dx=0,dz=0){
 const f=min(2,force)
 if(wet){
 const c=crowns[next++%crowns.length]
 Object.assign(c,{t,force:f,age:0,x,z});c.o.position.set(x,y-.05,z);c.o.visible=true
 const u=c.o.material.uniforms;u.power.value=f;u.seed.value=t*7;u.drift.value.set(dx,dz)
 }
 const n=Math.ceil((wet?56:14)*f)
 for(let i=0;i<n;i++){
 const a=i*2.4+t*11,b=Math.random(),s=Math.random(),v=(.58+2.36*b)*sqrt(f)
 const h=wet?(1.1+3.4*s)*(1.18-.42*b)*sqrt(f):1.5+1.6*s
 active.push({x:x+(wet?.16*cos(a):0),y,z:z+(wet?.16*sin(a):0),t,wet,u:v*(cos(a)+dx*.85),v:v*(sin(a)+dz*.85),h,size:.035+.095*Math.random()**2})
 }
 if(active.length>count)active.splice(0,active.length-count)
 }
 function update(t){
 for(const c of crowns){
 if(c.age>=1)continue
 const u=c.age=min(1,(t-c.t)/(.28+.36*sqrt(c.force)))
 c.o.visible=u<1;c.o.material.uniforms.age.value=u
 c.radius=(.19+c.force*(.19+.94*(1-(1-u)**2)));c.height=6.8*u*(1-u)**3*c.force
 }
 let k=0
 for(let i=active.length-1;i>=0;i--){
 const a=active[i],d=t-a.t,l=1-6*d/a.h
 if(l<=0){active.splice(i,1);continue}
 xyz.setXYZ(k,a.x+a.u*d,a.y+d*(a.h-6*d),a.z+a.v*d)
 props.setXYZW(k++,a.size*(a.wet?1.4:1),min(.77,Math.abs(a.h-12*d)*.14),+a.wet,min(.95,l*5))
 }
 geo.setDrawRange(0,k);xyz.needsUpdate=props.needsUpdate=true
 }
 return {burst,update,active,crowns}
}
