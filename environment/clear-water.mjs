// Shared lightweight ambient water, independent of puzzle state.
export function clearWater(T, width, depth){
 const material=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{time:{value:0},energy:{value:0}},vertexShader:`varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`
 varying vec2 p;uniform float time;uniform float energy;
 float hash(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
 void main(){
 float t=time*.45;
 float a=sin(p.x*9.+p.y*3.+t),b=sin(p.y*12.-p.x*4.-t*.8);
 float c=sin(p.x*17.+p.y*13.+t*.7);
 float w=a*.45+b*.35+c*.2;
 vec2 q=p*12.;vec2 cell=floor(q);vec2 f=fract(q);
 float h=hash(cell);vec2 center=vec2(.25+.5*h,.25+.5*hash(cell+19.));
 float flash=pow(max(0.,sin(time*.85+h*40.+w*2.)),9.);
 float dotLight=exp(-dot((f-center)*vec2(8.,13.),(f-center)*vec2(8.,13.)));
 float shaft=.45+.55*exp(-dot(p-vec2(2.,-1.),p-vec2(2.,-1.))*.12);
 float sparkle=dotLight*flash*step(.70,h)*shaft;
 float caustic=pow(max(0.,1.-abs(sin(p.x*5.+sin(p.y*4.+t))*sin(p.y*5.-sin(p.x*4.-t)))),12.);
 vec3 col=mix(vec3(.10,.31,.30),vec3(.30,.60,.54),.48+w*.22);
 col+=vec3(.16,.24,.19)*caustic+vec3(.85,.96,1.)*sparkle;
 col+=vec3(.08,.20,.22)*energy*max(0.,w);
 gl_FragColor=vec4(col,clamp(.28+.09*w+.10*caustic+.65*sparkle,0.,.96));
 }`});
 const mesh=new T.Mesh(new T.PlaneGeometry(width,depth),material);mesh.rotation.x=-Math.PI/2;return mesh;
}
