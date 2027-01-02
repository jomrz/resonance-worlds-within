import * as T from 'three'
// The pavilion has its own lightweight, world-space surface library. No texture downloads.
export function pavilionEnvironment(renderer,scene){
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=256
 const c=canvas.getContext('2d')
 const sky=c.createLinearGradient(0,0,0,256)
 sky.addColorStop(0,'#a1bad6');sky.addColorStop(.39,'#e9f1f0');sky.addColorStop(.50,'#fbf2dc');sky.addColorStop(.56,'#c3b6a1');sky.addColorStop(1,'#584d44')
 c.fillStyle=sky;c.fillRect(0,0,512,256)
 // Broad bright roof/wall bays and shaded columns produce soft, architectural highlights.
 for(let j=0;j<8;j++){
  const x=j*64;c.fillStyle='#b9c9c9';c.fillRect(x,67,4,80)
  c.fillStyle='#e2e7df';c.fillRect(x+6,73,48,57)
  c.fillStyle='#a6a5a0';c.fillRect(x+55,76,6,68)
 }
 const sun=c.createRadialGradient(105,64,1,105,64,45)
 sun.addColorStop(0,'#fffbe4');sun.addColorStop(.18,'#fff7dc');sun.addColorStop(1,'#fff7dc00');c.fillStyle=sun;c.fillRect(60,19,90,90)
 const env=new T.CanvasTexture(canvas);env.colorSpace=T.SRGBColorSpace;env.mapping=T.EquirectangularReflectionMapping
 const pmrem=new T.PMREMGenerator(renderer);const target=pmrem.fromEquirectangular(env);scene.environment=target.texture
 env.dispose();pmrem.dispose()
}
const properties={
 stone:{roughness:.63,metalness:0,envMapIntensity:.42},
 marble:{roughness:.28,metalness:0,envMapIntensity:.53},
 carpet:{roughness:.91,metalness:0,envMapIntensity:.20},
 timber:{roughness:.49,metalness:0,envMapIntensity:.54},
 metal:{roughness:.29,metalness:.76,envMapIntensity:1.05},
 fabric:{roughness:.91,metalness:0,envMapIntensity:.2},
 ceramic:{roughness:.47,metalness:0,envMapIntensity:.48},
 general:{roughness:.72,metalness:0,envMapIntensity:.36}
}
export function surfaceKind(c){
 if(c===0xeeeef0||c===0xfffcf5)return 'marble'
 if([0xa64c70,0x823d58,0x926c65,0xbda08c,0x45212a,0x4f313b,0x693640].includes(c))return 'carpet'
 if([0xb28b55,0x96978f,0xbcae96,0x9ca19c,0x83908b,0xb5aa98,0xa4d1cf,0x8b775f].includes(c))return 'metal'
 if([0x664335,0x845339,0xa08260,0x4e3b32].includes(c))return 'timber'
 if([0xdccab1,0xb7a691,0xd0c6b3,0xa69d8b,0x756f65,0xe1cdb4,0xece1ca,0xdfc7a1].includes(c))return 'stone'
 return 'general'
}
export function pavilionSurface(kind,extras={}){
 const m=new T.MeshStandardMaterial({...properties[kind],...extras})
 const pattern={
 marble:`
  float v=pavNoise(uv*2.1)*1.7+pavNoise(uv*5.8)*.39;
  float vein=pow(1.-abs(sin(uv.x*3.2+uv.y*1.14+v*3.4)),16.);
  float cloud=pavNoise(uv*1.7);
  vec2 tile=fract((uv+vec2(.004))/1.28);
  float joint=min(min(tile.x,1.-tile.x),min(tile.y,1.-tile.y));
  float seam=smoothstep(.001,.0055,joint);
  float shade=.90+.10*cloud-.19*vein+grain*.042;
  diffuseColor.rgb*=shade*mix(.47,1.,seam);
 `,
 stone:`
  float mottling=pavNoise(uv*4.)*.11+pavNoise(uv*13.)*.055;
  diffuseColor.rgb*=.87+mottling+grain*.045;
 `,
 carpet:`
  float thread=sin(uv.x*229.)*sin(uv.y*181.);
  diffuseColor.rgb*=.91+.075*pavNoise(uv*5.)+detail*(grain*.07+thread*.045);
 `,
 timber:`
  float grainLine=sin(uv.y*94.+6.*pavNoise(vec2(uv.x*2.,uv.y*8.)));
  float longLine=pavNoise(vec2(uv.x*2.,uv.y*42.));
  diffuseColor.rgb*=.81+longLine*.20+detail*grainLine*.045;
 `,
 metal:`
  float hair=sin(uv.y*260.);
  diffuseColor.rgb*=.96+detail*(grain*.025+hair*.02);
 `,
 fabric:`
  float weave=sin(uv.x*208.)*cos(uv.y*212.);
  diffuseColor.rgb*=.92+.07*pavNoise(uv*12.)+detail*(weave*.056+grain*.045);
 `,
 ceramic:`diffuseColor.rgb*=.91+.09*pavNoise(uv*10.)+grain*.025;`,
 general:`diffuseColor.rgb*=.96+grain*.04;`
 }[kind]
 m.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 pavP;\n'+shader.vertexShader.replace('#include <project_vertex>',`
   vec4 wp=vec4(transformed,1.);
   #ifdef USE_INSTANCING
   wp=instanceMatrix*wp;
   #endif
   pavP=(modelMatrix*wp).xyz;
   #include <project_vertex>`)
  shader.fragmentShader=`varying vec3 pavP;
   float pavHash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
   float pavNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(pavHash(i),pavHash(i+vec2(1,0)),f.x),mix(pavHash(i+vec2(0,1)),pavHash(i+vec2(1,1)),f.x),f.y);}
  `+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec3 n=abs(normalize(cross(dFdx(pavP),dFdy(pavP))));
   vec2 uv=n.y>max(n.x,n.z)?pavP.xz:n.x>n.z?pavP.zy:pavP.xy;
   float detail=1.-smoothstep(.012,.06,length(fwidth(uv)));
   float grain=(pavHash(floor(uv*245.))-.5)*detail;
   ${pattern}
  `)
  // Architectural ambient occlusion approximation at slab/column intersections.
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
   float heightOnFloor=mod(pavP.y+.025,4.);
   float inHall=step(-24.,pavP.x)*step(pavP.x,14.)*step(abs(pavP.z),10.);
   float edge=1.-smoothstep(.03,.75,abs(10.-abs(pavP.z)));
   float underMezz=step(6.,abs(pavP.z))*step(pavP.x,8.);
   float column=0.;
   for(int i=0;i<3;i++){
    float x=i==0?-14.:i==1?-4.:8.;
    column=max(column,exp(-2.8*length(vec2(pavP.x-x,abs(pavP.z)-6.))));
   }
   outgoingLight*=1.-inHall*(.19*edge*(1.-smoothstep(.03,.7,heightOnFloor))+.15*column*(1.-smoothstep(.02,.5,heightOnFloor))+.10*underMezz);
   #include <opaque_fragment>`)
 }
 m.customProgramCacheKey=()=> 'pavilion107-'+kind
 return m
}
export function pavilionGlass(extras={}){
 const m=new T.MeshStandardMaterial({color:0xc5e0e5,roughness:.16,metalness:.08,envMapIntensity:1.1,transparent:true,opacity:.2,depthWrite:false,...extras})
 m.forceSinglePass=true
 m.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
   float fresnel=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.5);
   diffuseColor.a=mix(.075,.34,fresnel);
   #include <opaque_fragment>`)
 }
 m.customProgramCacheKey=()=> 'pavilion107-glass'
 return m
}
