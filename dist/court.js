import * as T from 'three'
export function court(root,clock,rand,box,cyl,gold,deep){
 // A single limestone sample, projected in meters across the steps and slabs.
 const c=document.createElement('canvas');c.width=c.height=512
 const g=c.getContext('2d'),image=g.createImageData(512,512)
 for(let i=0;i<512*512;i++){
 const x=i%512,y=i>>9,a=x*2*Math.PI/512,b=y*2*Math.PI/512
 const vein=Math.sin(7*a+5*b+2*Math.sin(4*b+a)+.5*Math.sin(14*a-8*b))
 const v=214+8*Math.sin(a-3*b)+5*Math.cos(9*b+3*a)-22*Math.pow(vein,24)+rand()*19-(rand()<.013?50:0)
 image.data.set([v,v-8,v-22,255],4*i)
 }
 g.putImageData(image,0,0)
 const grain=new T.CanvasTexture(c);grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.anisotropy=4
 const stone=new T.MeshStandardMaterial({color:0xffe9c5,roughness:.55})
 stone.onBeforeCompile=shader=>{
 shader.uniforms.sunTime=clock;shader.uniforms.grain={value:grain}
 shader.vertexShader='varying vec3 wp;\n'+shader.vertexShader.replace('#include <project_vertex>',`
 vec4 worldP=vec4(transformed,1.);
 #ifdef USE_INSTANCING
 worldP=instanceMatrix*worldP;
 #endif
 wp=(modelMatrix*worldP).xyz;
 #include <project_vertex>`)
 shader.fragmentShader='uniform sampler2D grain;uniform float sunTime;varying vec3 wp;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
 vec3 p=wp;vec3 nrm=abs(normalize(cross(dFdx(p),dFdy(p))));
 vec2 st=nrm.y>.6?p.xz:vec2(nrm.x>.5?p.z:p.x,p.y);
 vec2 q=st/vec2(1.6,.8);q.x+=.5*mod(floor(q.y),2.);
 vec2 seam=min(fract(q),1.-fract(q))*vec2(1.6,.8);
 float joint=smoothstep(.002,.016,min(seam.x,seam.y));
 float block=fract(sin(dot(floor(q),vec2(41.41,32.318)))*151.6);
 vec3 base=texture2D(grain,st*.21+block).rgb;
 // Mineral blooms around the old tide marks and green seams below.
 float tide=abs(mod(p.y+.23+.075*sin(st.x*2.)+.12*base.r+2.2,4.4)-2.2);
 float wet=(1.-smoothstep(.02,.69,tide))*(1.-nrm.y);
 float scaleBand=1.-smoothstep(.012,.07,abs(tide-.29+base.g*.085));
 float moss=(1.-joint)*smoothstep(.38,.9,base.r)*(1.-nrm.y);
 base=mix(base,vec3(.17,.42,.35),moss*.65);
 base*=1.-.29*wet;
 base+=vec3(.29,.25,.18)*scaleBand*wet;
 float t=sunTime*.23;
 float u=p.x+.34*p.z+.4*p.y+1.35*sin(t);
 float band=abs(mod(u+6.4,12.8)-6.4);
 float panes=smoothstep(.04,.18,abs(sin(u*2.5)));
 float beam=(1.-smoothstep(1.1,2.42,band))*(.33+.67*panes);
 float ca=sin(3.*p.x+sin(p.z*2.+t*4.))+cos(3.*p.z+t*3.+sin(p.x*2.));
 outgoingLight*=base*(.83+.17*block)*(.52+.48*joint)*vec3(.53,.69,.8);
 outgoingLight+=base*vec3(.99,.64,.28)*beam*(.65+.29*sin(t*2.+p.z*.21))*(.6+.4*joint);
 outgoingLight+=vec3(.045,.14,.13)*pow(max(0.,1.-abs(ca)),6.);
 outgoingLight+=wet*pow(max(0.,dot(normal,normalize(vViewPosition))),22.)*vec3(.05,.13,.17);
 #include <opaque_fragment>`)
 }
 const pane=new T.ShaderMaterial({uniforms:{clock},side:T.DoubleSide,vertexShader:`
 varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform float clock;varying vec2 v;
 void main(){
 vec2 p=(v-.5)*vec2(4.45,6.);
 if(length(vec2(p.x,max(0.,p.y-.78)))>2.19)discard;
 float sun=.65+.25*sin(clock*.37+v.x*3.);
 vec3 col=mix(vec3(1.,.66,.21),vec3(.27,.69,1.),v.y)*sun+.22;
 float r=length(p-vec2(0.,.72));
 float lead=min(abs(sin(p.x*2.84)),abs(sin((p.y-.72)*2.84)));
 if(r<1.04)lead=min(abs(sin(6.*atan(p.y-.72,p.x))),abs(r-.87)*5.);
 col=mix(vec3(.124,.073,.036),col,smoothstep(.085,.17,lead));
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 }`})

 const shaft=new T.ShaderMaterial({uniforms:{clock},transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending,
 vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 v;uniform float clock;void main(){
 float u=v.x+.04*sin(clock*.23)*v.y;
 float a=sin(v.x*3.14159)*pow(v.y,1.8)*(.42+.24*sin(u*25.)+.28*sin(u*53.+clock*.15));
 gl_FragColor=vec4(1.,.82,.54,max(0.,a)*.19);}`})
 const rays=[],windowGeo=new T.PlaneGeometry(4.45,6)
 for(let side=0;side<4;side++)for(let j=-4;j<=4;j+=2)for(let y of [6,-10,-27,-44,-61]){
 const group=new T.Group();root.add(group);group.rotation.y=side*Math.PI/2
 const paneMesh=new T.Mesh(windowGeo,pane);paneMesh.position.set(j*6.4,y-.78,-28.49);group.add(paneMesh)
 if(j%4===0){
 rays.push({group,j,y})
 }
 const x=side%2?0:j*6.4,z=side%2?j*6.4:0,s=side<2?-1:1
 box(side%2?s*28.48:x,y-3.8,side%2?z:s*28.48,side%2?.65:5.12,.22,side%2?5.12:.65,stone)
 }
 // Banded votive jars on square plinths.
 const clay=new T.MeshStandardMaterial({color:0xb25f38,roughness:.34})
 function jar(x,y,z){
 box(x,y+.16,z,.84,.32,.84,stone)
 for(const [a,b,h,m] of [[.25,.32,.12,gold],[.32,.49,.55,clay],[.49,.5,.09,gold],[.5,.26,.32,clay],[.26,.22,.16,deep],[.22,.3,.08,gold],[.3,.18,.02,deep]]){
 cyl(x,y+.32+h/2,z,b,h,m,a,16);y+=h
 }}
 // Bake the beam lengths once against the finished physical layout.
 function clipLight(solid){
 const p=new T.Vector3(),dy=Math.cos(.96),dz=Math.sin(.96)
 for(const {group,j,y} of rays){
 let d=.1
 search:for(;d<19;d+=.08){
 for(let i=-10;i<=10;i++){
 p.set(j*6.4+i*.19,y-.78-d*dy,-28.44+d*dz).applyQuaternion(group.quaternion)
 if(solid(p.x,p.y,p.z))break search
 }}
 const length=d-.16
 if(length<.3)continue
 const ray=new T.Mesh(new T.PlaneGeometry(3.8,length),shaft)
 ray.rotation.x=-.96
 ray.position.set(j*6.4,y-.78-length*dy/2,-28.44+length*dz/2)
 ray.renderOrder=-1
 group.add(ray)
 }
 }
 return {stone,jar,clipLight}
}
export function current(water){
 const m=water.clone();m.uniforms=water.uniforms
 m.fragmentShader=m.fragmentShader.replace('float fog=smoothstep',`
 float floorID=mod(floor(-atLevel/4.4+.5),4.);
 vec2 flowP=floorID<.5?p.xz:floorID<1.5?vec2(p.z,-p.x):floorID<2.5?-p.xz:vec2(-p.z,p.x);
 float across=flowP.y+12.8;
 float downstream=12.8-abs(12.8-flowP.x)-clock*1.92+.13*sin(across*4.+clock)+.16*abs(across);
 float channel=across+.09*sin(downstream*1.7+across)+.06*cos(across*5.+downstream*.65);
 float breaks=.5+.5*sin(across*11.2+sin(downstream*1.31)*2.+downstream*2.75);
 float outlet=length(vec2(flowP.x-12.8,across*.49));
 float froth=(1.-smoothstep(.55,1.86,outlet))*(.24+.51*breaks+.15*sin(outlet*18.+clock*7.));
 float streak=pow(max(0.,sin(channel*16.+.7*sin(channel*12.))),9.)*smoothstep(.18,.92,sin(downstream*3.4+floor(channel*3.)*17.));
 float ripple=pow(max(0.,cos(downstream*4.+.7*sin(across*3.))),16.);
 float foam=smoothstep(2.36,2.98,abs(across))*(.4+.37*sin(downstream*6.+across*12.));
 col=col*vec3(.66,1.15,1.03)+vec3(.71,1.,.93)*(.64*streak*breaks+.095*ripple+foam+froth);
 if(abs(flowP.x-12.8)<.48&&abs(across)<1.25)discard;
 float fog=smoothstep`)
 return m
}
