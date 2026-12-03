import {generateTemple} from './generator.mjs';
export function buildTempleArt(T,parent,seed=210){
 const manifest=generateTemple(seed,1),group=new T.Group(),a=.65,age=.65,nature=.55;let dust=null,glow=null;
 parent.add(group);
 function geo(shape){switch(shape){case 'box':return new T.BoxGeometry(1,1,1);case 'column':return new T.CylinderGeometry(.5,.5,1,8);case 'cone':return new T.ConeGeometry(.5,1,5);case 'rock':return new T.IcosahedronGeometry(.5,0);}}
// Stable per-object variation, with bounded deformation by architectural role.
function hash(s){let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0}
function rnd(k,i){let n=Math.imul(k^(i*374761393),1274126177);n=Math.imul(n^(n>>>13),2246822519);return ((n^(n>>>16))>>>0)/4294967295}
function profile(o){
 const [w,h,d]=o.size;
 if(o.kit==='terrain-detail')return 'rock';
 if(o.kit==='surface'&&o.material!=='bronze')return 'tile';
 if(o.kit!=='architecture')return 'fixed';
 if(o.shape==='column')return 'column';
 if(o.shape==='cone')return 'cap';
 if(Math.min(w,h,d)<.15)return 'fixed';
 if(Math.max(w,d)>2.2)return 'beam';
 if(h<.4)return 'base';
 return 'block';
}
const limits={tile:[.035,.13,.035],column:[.07,.012,.07],cap:[.045,.025,.045],beam:[.012,.035,.012],base:[.025,.025,.025],block:[.065,.045,.065],rock:[.24,.24,.24]};
function stoneGeo(shape,variant,a,role,size){
 const g=shape==='box'?new T.BoxGeometry(1,1,1,2,2,2):geo(shape);
 const p=g.attributes.position,k=hash(role+variant),lim=limits[role],short=Math.min(...size),ratio=size.map(v=>Math.min(1,short/v));
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
  // Coordinate hash makes duplicate face vertices move identically.
  const q=hash(k+':'+Math.round(x*1000)+':'+Math.round(y*1000)+':'+Math.round(z*1000));
  const taper=role==='column'?1+a*.12*(rnd(k,1)-.5)*y:1;
  const corner=Math.abs(x)>.49&&Math.abs(y)>.49&&Math.abs(z)>.49;
  const chip=corner&&rnd(q,4)>.65?a*(role==="beam"||role==="tile"?.018:.045):0;
  p.setXYZ(i,x*taper+ratio[0]*(a*lim[0]*(rnd(q,1)*2-1)-Math.sign(x)*chip),y+ratio[1]*(a*lim[1]*(rnd(q,2)*2-1)-Math.sign(y)*chip),z*taper+ratio[2]*(a*lim[2]*(rnd(q,3)*2-1)-Math.sign(z)*chip));
 }
 p.needsUpdate=true;g.computeVertexNormals();g.computeBoundingSphere();return g;
}
function fields(x,y,z){
 const moisture=Math.min(1,.18+.65*Math.exp(-Math.pow(Math.max(0,Math.abs(x)-3.5)/2.6,2))+.22*Math.exp(-Math.max(0,y)*1.4));
 const traffic=Math.exp(-z*z/1.9),exposure=Math.min(1,.25+Math.max(0,y)*.17+Math.abs(z)*.045);
 return {moisture,traffic,exposure};
}
function stoneTexture(seed,age){
 const c=document.createElement('canvas');c.width=c.height=128;const ctx=c.getContext('2d');ctx.fillStyle='#ffffff';ctx.fillRect(0,0,128,128);
 for(let i=0;i<2400;i++){const k=hash(seed+':grain:'+i),v= Math.round(255-age*(12+55*rnd(k,3)));ctx.fillStyle='rgb('+v+','+v+','+v+')';ctx.fillRect(rnd(k,1)*128,rnd(k,2)*128,1+rnd(k,4)*3,1+rnd(k,5)*2)}
 for(let i=0;i<38;i++){const k=hash(seed+':streak:'+i);ctx.fillStyle='rgba(95,88,70,'+(age*.09*rnd(k,3))+')';ctx.fillRect(rnd(k,1)*128,rnd(k,2)*128,1+rnd(k,4)*4,5+rnd(k,5)*24)}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=2;return t;
}

function terrainHeight(x,z){
 const edge=Math.max(0,Math.min(1,(Math.abs(z)-6.45)/2.4));
 return -.39+edge*(.22+.33*Math.sin(x*.39+z*.7)+.19*Math.sin(x*.87-z*.43));
}
function landscape(nature,age,mats){
 const g=new T.PlaneGeometry(33,19,66,38);g.rotateX(-Math.PI/2);g.translate(7,0,0);
 const p=g.attributes.position,colors=[];
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),y=terrainHeight(x,z);p.setY(i,y);const c=new T.Color().lerpColors(new T.Color(0x52625a),new T.Color(0x788064),Math.max(0,Math.min(1,.5+y*.9+Math.sin(x*.7+z)*.2)));colors.push(c.r,c.g,c.b)}
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();group.add(new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:1,flatShading:true})));
 const d=new T.Object3D(),plants=[],stones=[];
 for(let i=0;i<150;i++){const k=hash(manifest.seed+':land:'+i),x=-8+rnd(k,1)*31,z=(rnd(k,2)>.5?1:-1)*(6.65+rnd(k,3)*2.4),y=terrainHeight(x,z);
 if(rnd(k,4)<nature)plants.push({x,y,z,k});if(rnd(k,5)<age*.6)stones.push({x,y,z,k});}
 if(stones.length){const m=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),mats.dark,stones.length);stones.forEach((p,i)=>{const w=.18+rnd(p.k,6)*.55;d.position.set(p.x,p.y+.025,p.z);d.scale.set(w,w*.48,w*.72);d.rotation.set(.2,rnd(p.k,7)*6.28,.15);d.updateMatrix();m.setMatrixAt(i,d.matrix)});m.computeBoundingSphere();group.add(m)}
 if(plants.length){
 const leaf=new T.BufferGeometry();leaf.setAttribute('position',new T.Float32BufferAttribute([0,0,0,-.09,.32,.06,0,.65,.24,0,0,0,0,.65,.24,.09,.32,.06],3));leaf.computeVertexNormals();
 const mat=new T.MeshStandardMaterial({color:0x82986b,side:T.DoubleSide,roughness:1,flatShading:true});
 const m=new T.InstancedMesh(leaf,mat,plants.length*5);
 plants.forEach((p,i)=>{for(let j=0;j<5;j++){const k=hash(p.k+':'+j),h=.35+rnd(k,1)*.7;d.position.set(p.x,p.y,p.z);d.scale.set(h,h,h);d.rotation.set(.12+rnd(k,2)*.5,j*1.256+rnd(k,3)*.5,0);d.updateMatrix();m.setMatrixAt(i*5+j,d.matrix);m.setColorAt(i*5+j,new T.Color().setScalar(.65+rnd(k,4)*.55))}});m.computeBoundingSphere();group.add(m);
 }
}
function spriteAtlas(seed){
 const c=document.createElement('canvas');c.width=512;c.height=256;const ctx=c.getContext('2d');
 for(let tile=0;tile<8;tile++){const ox=tile%4*128,oy=Math.floor(tile/4)*128;ctx.save();ctx.translate(ox,oy);ctx.beginPath();ctx.rect(2,2,124,124);ctx.clip();
 if(tile<4){for(let i=0;i<260;i++){const k=hash(seed+':moss:'+tile+':'+i),a=rnd(k,1)*6.283,r=Math.sqrt(rnd(k,2))*48,x=64+Math.cos(a)*r,y=64+Math.sin(a)*r*.68;ctx.fillStyle=['#344b32','#526a39','#71894b','#9ba365'][Math.floor(rnd(k,3)*4)];ctx.globalAlpha=.45+rnd(k,4)*.5;ctx.beginPath();ctx.ellipse(x,y,2+rnd(k,5)*6,1+rnd(k,6)*4,a,0,6.283);ctx.fill()}}
 else {for(let j=0;j<7;j++){const k=hash(seed+':fern:'+tile+':'+j),dx=(j-3)*15,dy=20+rnd(k,1)*42;ctx.strokeStyle='#728b4b';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(64,120);ctx.quadraticCurveTo(64+dx*.3,dy+30,64+dx,dy);ctx.stroke();for(let n=1;n<7;n++){const t=n/7,x=64+dx*t*t,y=120+(dy-120)*t;for(const side of [-1,1]){ctx.fillStyle=n%2?'#789552':'#a0ad69';ctx.beginPath();ctx.ellipse(x+side*7*(1-t*.6),y,10*(1-t*.65),3.5,side*-.5,0,6.283);ctx.fill()}}}}
 ctx.restore();}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;
}
function spritePlane(tile){const g=new T.PlaneGeometry(1,1),uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,(tile%4+.025+uv.getX(i)*.95)/4,(1-Math.floor(tile/4)+.025+uv.getY(i)*.95)/2);return g}
function spriteLayer(nature,age){
 const atlas=spriteAtlas(manifest.seed),mat=new T.MeshStandardMaterial({map:atlas,alphaTest:.25,side:T.DoubleSide,roughness:1,polygonOffset:true,polygonOffsetFactor:-2});
 const sets=Array.from({length:8},()=>[]),d=new T.Object3D();
 for(const o of manifest.objects){const [x,y,z]=o.position,k=hash(manifest.seed+':sprite:'+o.id),f=fields(x,y,z);
 if(o.kit==='surface'&&o.material!=='bronze'&&rnd(k,1)<nature*age*f.moisture*(1-f.traffic)*1.5){sets[Math.floor(rnd(k,2)*4)].push({x:x+(rnd(k,3)-.5)*.65,y:y+o.size[1]/2+.045,z:z+(rnd(k,4)-.5)*.65,s:.35+rnd(k,5)*.48,a:rnd(k,6)*6.28,flat:true})}
 if(o.kit==='vegetation'&&rnd(k,1)<nature){const tile=4+Math.floor(rnd(k,2)*4),h=.35+rnd(k,3)*.65;for(let j=0;j<2;j++)sets[tile].push({x,y:h/2,z,s:h,a:j*Math.PI/2+rnd(k,4)*6.28,flat:false})}}
 sets.forEach((items,tile)=>{if(!items.length)return;const m=new T.InstancedMesh(spritePlane(tile),mat,items.length);items.forEach((p,i)=>{d.position.set(p.x,p.y,p.z);d.rotation.set(p.flat?-Math.PI/2:0,0,0);if(p.flat)d.rotateZ(p.a);else d.rotation.y=p.a;d.scale.set(p.s,p.s,1);d.updateMatrix();m.setMatrixAt(i,d.matrix)});m.computeBoundingSphere();group.add(m)});if(!sets.some(a=>a.length)){mat.dispose();atlas.dispose()}
}
function ambience(){
 // A narrow shaft entering diagonally through an implied opening above the gateway.
 const top=new T.Vector3(4.8,6.8,-3.8),bottom=new T.Vector3(6.8,.08,1.1),axis=bottom.clone().sub(top),length=axis.length();
 const light=new T.SpotLight(0xffd8a0,95,14,.22,.85,2);light.position.copy(top);light.target.position.copy(bottom);group.add(light,light.target);
 const shaft=new T.Mesh(new T.CylinderGeometry(.28,1.28,length,32,1,true),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{tint:{value:new T.Color(0xffd5a0)}},vertexShader:`varying vec3 n;varying vec3 v;varying vec2 q;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);q=uv;gl_Position=projectionMatrix*p;}`,fragmentShader:`varying vec3 n;varying vec3 v;varying vec2 q;uniform vec3 tint;void main(){float edge=pow(abs(dot(normalize(n),normalize(v))),1.7);float fade=smoothstep(0.,.18,q.y)*smoothstep(0.,.12,1.-q.y);gl_FragColor=vec4(tint,edge*fade*.065);}`}));
 shaft.position.copy(top).add(bottom).multiplyScalar(.5);shaft.quaternion.setFromUnitVectors(new T.Vector3(0,-1,0),axis.clone().normalize());group.add(shaft);
 const c=document.createElement('canvas');c.width=c.height=64;const ctx=c.getContext('2d'),g=ctx.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,239,196,1)');g.addColorStop(.2,'rgba(255,215,145,.45)');g.addColorStop(1,'rgba(255,190,100,0)');ctx.fillStyle=g;ctx.fillRect(0,0,64,64);const map=new T.CanvasTexture(c);
 glow=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.6}));glow.position.copy(bottom);glow.scale.set(1.8,1.8,1);glow.material.opacity=.13;group.add(glow);
 const pos=new Float32Array(90*3),base=[];for(let i=0;i<90;i++){const k=hash(manifest.seed+':dust:'+i);const t=.12+rnd(k,1)*.78,p=top.clone().lerp(bottom,t),a=rnd(k,2)*6.28,rad=Math.sqrt(rnd(k,3))*(.18+t*.75);base.push([p.x+Math.cos(a)*rad,p.y,p.z+Math.sin(a)*rad,rnd(k,4)*6.28]);}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(pos,3));const points=new T.Points(geo,new T.PointsMaterial({map,color:0xffe1aa,size:.045,transparent:true,opacity:.65,depthWrite:false,blending:T.AdditiveBlending}));points.frustumCulled=false;group.add(points);dust={points,base};
}

  const tex=stoneTexture(manifest.seed,age);
 const mats=Object.fromEntries(Object.entries(manifest.materials).map(([k,v])=>[k,new T.MeshStandardMaterial({...v,flatShading:true,...(["stone","pale","dark","basalt"].includes(k)?{map:tex}:{})})]));
 const batches=new Map(), dummy=new T.Object3D();
 landscape(nature,age,mats);spriteLayer(nature,age);ambience();
 // Low-profile growth follows damp joints and avoids the central walking route.
 const growth=[];
 for(const o of manifest.objects){
  if(o.kit!=='surface'||o.material==='bronze')continue;
  const [x,y,z]=o.position,f=fields(x,y,z),k=hash(manifest.seed+':growth:'+o.id);
  if(rnd(k,1)>nature*age*f.moisture*(1-f.traffic)*.95)continue;
  for(let j=0;j<3;j++){
   const q=hash(k+':'+j),edge=rnd(q,1)>.5?1:-1;
   growth.push({x:x+edge*.45,z:z+(rnd(q,2)-.5)*.83,y:.025+rnd(q,3)*.025,s:.07+rnd(q,4)*.16,k:q});
  }
 }
 if(growth.length){
  const moss=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),mats.moss,growth.length);
  growth.forEach((p,i)=>{dummy.position.set(p.x,p.y,p.z);dummy.scale.set(p.s,.025+p.s*.15,p.s*.55);dummy.rotation.set(0,rnd(p.k,5)*6.28,0);dummy.updateMatrix();moss.setMatrixAt(i,dummy.matrix);moss.setColorAt(i,new T.Color().setScalar(.75+rnd(p.k,6)*.4))});moss.computeBoundingSphere();group.add(moss);
 }


 for(const o of manifest.objects){
  if(o.kit==='terrain'&&(o.material==='basalt'||o.material==='water'))continue;
  if(o.kit==='vegetation'||o.kit==='artifact'||(o.kit==='resonance'&&o.shape==='box'&&o.position[1]<0))continue;
  if(o.shape==='ring'){const m=new T.Mesh(new T.TorusGeometry(o.size[0],o.size[1],5,32),mats[o.material]);m.position.fromArray(o.position);if(o.axis==='y')m.rotation.x=-Math.PI/2;else if(o.axis==='x')m.rotation.y=Math.PI/2;group.add(m);continue}
  const role=profile(o),variant=role!=='fixed'&&a>0?1+hash(manifest.seed+':'+o.id)% (role==='tile'?12:role==='block'?10:6):0;
  const key=o.shape+'|'+o.material+'|'+role+'|'+variant+'|'+(variant?o.size.map(v=>v.toFixed(2)).join(','):'');if(!batches.has(key))batches.set(key,[]);batches.get(key).push(o);
 }
 for(const [key,items] of batches){const [shape,mat,role,v,dimensions]=key.split('|'),mesh=new T.InstancedMesh(Number(v)?stoneGeo(shape,Number(v),a,role,dimensions.split(',').map(Number)):geo(shape),mats[mat],items.length);
 for(let i=0;i<items.length;i++){const o=items[i];dummy.position.fromArray(o.position);if(o.kit==="architecture"&&o.position[1]<.25&&Math.abs(o.position[2])>4)dummy.position.y-=age*.045;dummy.scale.fromArray(o.size);dummy.rotation.set(0,o.yaw,0);
 if(Number(v)){
  const [x,y,z]=o.position,k=hash(manifest.seed+':'+o.id),n=rnd(k,1)*2-1,m=rnd(k,2)*2-1;
  if(role==='tile'){
   dummy.position.y+=a*.035*n;dummy.rotation.x=a*.055*m;dummy.rotation.z=a*.055*n;dummy.rotation.y+=a*.025*m;
   dummy.scale.x*=1+a*.035*n;dummy.scale.z*=1+a*.035*m;
  }else if(role==='column'){
   const lean=a*.045*n;dummy.rotation.z=lean;dummy.rotation.x=a*.035*m;
   dummy.position.x-=Math.sin(lean)*o.size[1]/2;
  }else if(role==='block'){
   dummy.rotation.y+=a*.025*n;dummy.scale.x*=1+a*.025*m;dummy.scale.z*=1+a*.025*n;
  }else if(role==='rock'){
   dummy.rotation.set(a*.35*n,o.yaw,a*.35*m);dummy.scale.y*=1+a*.25*n;
  }
 }
 dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);
 const f=fields(...o.position),stone=['stone','pale','dark','basalt'].includes(o.material);
 const tint=Number(v)?1+a*.10*(rnd(hash(manifest.seed+o.id),9)*2-1):1;
 const damp=stone?age*f.moisture*(1-f.traffic*.45)*.25:0,wear=stone?age*f.exposure*.07:0;
 mesh.setColorAt(i,new T.Color(tint*(1-damp+wear),tint*(1-damp*.65+wear),tint*(1-damp*.9)))}
 mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();group.add(mesh)}
 return {group,manifest,update(t){if(!dust)return;const p=dust.points.geometry.attributes.position;dust.base.forEach(([x,y,z,k],i)=>p.setXYZ(i,x+.10*Math.sin(t*.23+k),y+.12*Math.sin(t*.37+k*2),z+.10*Math.cos(t*.19+k)));p.needsUpdate=true;}};
}
