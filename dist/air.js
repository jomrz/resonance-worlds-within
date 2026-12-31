import * as T from 'three'

// Batch tapered shafts. Fade near the eye and at grazing angles to avoid
// bright cut edges when walking through them.
export function shafts(parent,paths,tint){
 const xyz=[],uv=[],axes=[],indices=[]
 for(const [a,b,r0,r1,power] of paths){
  const start=new T.Vector3(...a),end=new T.Vector3(...b)
  const axis=end.clone().sub(start).normalize()
  const x=axis.clone().cross(new T.Vector3(0,0,1)).normalize(),z=x.clone().cross(axis)
  const base=xyz.length/3
  for(let i=0;i<=16;i++){
   const f=i*Math.PI/8,d=x.clone().multiplyScalar(Math.cos(f)).addScaledVector(z,Math.sin(f))
   for(const j of [0,1]){
    xyz.push(...(j?end:start).clone().addScaledVector(d,j?r1:r0).toArray())
    axes.push(...d.toArray());uv.push(j,power)
   }
   const n=base+i*2
   if(i<16)indices.push(n,n+1,n+2,n+2,n+1,n+3)
  }
 }
 const geo=new T.BufferGeometry()
 for(const [key,arr,size] of [['position',xyz,3],['radial',axes,3],['uv',uv,2]])geo.setAttribute(key,new T.Float32BufferAttribute(arr,size))
 geo.setIndex(indices)
 const mat=new T.ShaderMaterial({
  uniforms:{hue:{value:new T.Color(tint)}},transparent:true,depthWrite:false,
  side:T.DoubleSide,blending:T.AdditiveBlending,forceSinglePass:true,
  vertexShader:`attribute vec3 radial;varying vec3 dir,N;varying vec2 grade;
   void main(){dir=cameraPosition-position;N=radial;grade=uv;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform vec3 hue;varying vec3 dir,N;varying vec2 grade;
   void main(){
    float t=grade.x,d=length(dir),v=max(0.,dot(normalize(dir),normalize(N)));
    float veil=smoothstep(0.,.14,t)*(1.-smoothstep(.38,1.,t));
    float distanceFade=smoothstep(.38,2.,d)*(1.-smoothstep(14.,39.,d));
    gl_FragColor=vec4(hue,grade.y*veil*distanceFade*v*v);
    #include <colorspace_fragment>
   }`
 })
 const rays=new T.Mesh(geo,mat)
 rays.renderOrder=1;parent.add(rays);return rays
}

// A single draw for soft contacts or pools of light on known horizontal surfaces.
export function pools(parent,spots,color,light=false){
 const g=new T.PlaneGeometry(1,1)
 const opacity=new T.InstancedBufferAttribute(new Float32Array(spots.map(s=>s[5])),1)
 g.setAttribute('strength',opacity)
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,
  blending:light?T.AdditiveBlending:T.NormalBlending,uniforms:{tint:{value:new T.Color(color)}},
  vertexShader:`attribute float strength; varying vec2 p; varying float alpha;
   void main(){p=uv*2.-1.;alpha=strength;
    gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform vec3 tint; varying vec2 p;varying float alpha;
   void main(){float a=max(0.,1.-dot(p,p));gl_FragColor=vec4(tint,alpha*a*a);
    #include <colorspace_fragment>
   }`
 })
 const mesh=new T.InstancedMesh(g,m,spots.length)
 spots.forEach(([x,y,z,w,d,,angle=0],i)=>mesh.setMatrixAt(i,new T.Matrix4().makeRotationY(angle).multiply(new T.Matrix4().makeRotationX(-Math.PI/2)).scale(new T.Vector3(w,d,1)).setPosition(x,y,z)))
 parent.add(mesh);return mesh
}

export function contactMap(){
 const c=document.createElement('canvas');c.width=c.height=96
 const ctx=c.getContext('2d'),g=ctx.createRadialGradient(48,48,0,48,48,48)
 g.addColorStop(0,'white');g.addColorStop(.36,'#ffffffae');g.addColorStop(1,'#ffffff00')
 ctx.fillStyle=g;ctx.fillRect(0,0,96,96);return new T.CanvasTexture(c)
}