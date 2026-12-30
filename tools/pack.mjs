// Run from the repo root with Node 24 and ImageMagick 6.
// node tools/pack.mjs <outside-source-cache> [output.glb]
// Cache files are from KhronosGroup/glTF-Sample-Assets Models/{id}/glTF/.
// Only these reviewed rigid props are supported. Preserve the credits in study.html.
import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
const T=await import(pathToFileURL(resolve('dist/three.module.js')))
const dir=process.argv[2],dest=process.argv[3]||'dist/writing-desk.glb'
if(!dir)throw Error('Supply a source cache outside dist/')
const files=['chair_wood_albedo.jpg','chair_damask_basecolor.jpg','shrub_sorrel_01_color_1k.png']
const assets=['ChairDamaskPurplegold','GlassVaseFlowers']
const source='https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/6927e3f720516e33929f0361d564a2c075f4b3d2/Models/'
fs.mkdirSync(dir,{recursive:true})
function read(id,file){
 const path=resolve(dir,file)
 if(!fs.existsSync(path)){
  const buf=execFileSync('curl',['-fsSL',source+id+'/glTF/'+file],{maxBuffer:8e6})
  fs.writeFileSync(path,buf)
 }
 return fs.readFileSync(path)
}
const doc={asset:{version:'2.0',copyright:'Chair © 2021 Wayfair, Eric Chadwick, CC BY 4.0. Vase and flowers Eric Chadwick and Rico Cilliers CC0. Adapted for Resonance. See study.html.'},scene:0,scenes:[{nodes:[0,1]}],nodes:[],meshes:[],materials:[],images:[],textures:[],accessors:[],bufferViews:[],buffers:[]}
let length=0
const parts=[]
function push(buf){
 const pad=(4-buf.length%4)%4
 parts.push(buf,Buffer.alloc(pad))
 const start=length
 length+=buf.length+pad
 return doc.bufferViews.push({buffer:0,byteOffset:start,byteLength:buf.length})-1
}
for(const [i,name] of files.entries()){
 const image=execFileSync('convert',['-','-resize',i===2?'512x512>':'256x256>','-strip','-quality','82',i===2?'PNG8:-':'jpg:-'],{input:read(assets[+(i===2)],name)})
 doc.images.push({bufferView:push(image),mimeType:i===2?'image/png':'image/jpeg'})
 doc.textures.push({source:i})
}
function material(name,color,roughnessFactor,metallicFactor,index,opts={}){
 const p={baseColorFactor:color,roughnessFactor,metallicFactor}
 if(index!=null)p.baseColorTexture={index}
 doc.materials.push({name,pbrMetallicRoughness:p,...opts})
}
material('Walnut',[1,.82,.66,1],.62,0,0)
material('Pins',[.74,.45,.16,1],.39,.55)
material('Damask',[1,.79,.63,1],.8,0,1)
material('Sorrel',[1,.97,.8,1],.9,0,2,{alphaMode:'MASK',alphaCutoff:.39,doubleSided:true})
material('Bottle',[.36,.62,.55,.45],.16,.11,null,{alphaMode:'BLEND'})
function attr(data,type,C,componentType,size,extra={}){
 const array=new C(data)
 return doc.accessors.push({bufferView:push(Buffer.from(array.buffer)),componentType,count:data.length/size,type,...extra})-1
}
for(const [k,id] of assets.entries()){
 const src=JSON.parse(read(id,id+'.gltf')),buf=read(id,id+'.bin')
 if(buf.length!==src.buffers[0].byteLength)throw Error('Truncated '+id)
 function array(index,size){
  const a=src.accessors[index],v=src.bufferViews[a.bufferView],C=a.componentType===5126?Float32Array:Uint16Array
  if(![5126,5123].includes(a.componentType)||v.byteStride&&v.byteStride!==size*C.BYTES_PER_ELEMENT)throw Error('Unsupported layout')
  return new C(buf.buffer,buf.byteOffset+(v.byteOffset||0)+(a.byteOffset||0),size*a.count)
 }
 const groups=new Map(),bounds=new T.Box3()
 function visit(i,parent){
  const n=src.nodes[i],m=parent.clone().multiply(new T.Matrix4().compose(new T.Vector3(...(n.translation||[])),new T.Quaternion(...(n.rotation||[])),new T.Vector3(...(n.scale||[1,1,1]))))
  for(const child of n.children||[])visit(child,m)
  for(const p of src.meshes[n.mesh].primitives){
   if(p.material===3)continue
   const material=p.material+3*k
   if(!groups.has(material))groups.set(material,{pos:[],normal:[],uv:[],indices:[],box:new T.Box3()})
   const g=groups.get(material),a=p.attributes,offset=g.pos.length/3
   const pos=array(a.POSITION,3),normal=array(a.NORMAL,3),uv=a.TEXCOORD_0==null?null:array(a.TEXCOORD_0,2)
   const tr=src.materials[p.material].pbrMetallicRoughness.baseColorTexture?.extensions?.KHR_texture_transform
   for(let j=0;j<pos.length;j+=3){
    const v=new T.Vector3().fromArray(pos,j).applyMatrix4(m)
    bounds.expandByPoint(v);g.box.expandByPoint(v);g.pos.push(...v.toArray())
    g.normal.push(...new T.Vector3().fromArray(normal,j).transformDirection(m).toArray())
    if(uv&&[0,2,3].includes(material)){
     const u=new T.Vector2().fromArray(uv,j/3*2)
     if(tr)u.multiply(new T.Vector2(...tr.scale)).rotateAround(new T.Vector2(),-(tr.rotation||0))
     g.uv.push(...u.toArray())
    }
   }
   for(const idx of array(p.indices,1))g.indices.push(idx+offset)
  }
 }
 for(const i of k?[0,1]:[0])visit(i,new T.Matrix4())
 const primitives=[]
 for(const [material,g] of groups){
  if(Math.max(...g.indices)>=Math.min(65536,g.pos.length/3))throw Error('Bad indices')
  const attributes={POSITION:attr(g.pos,'VEC3',Float32Array,5126,3,{min:g.box.min.toArray(),max:g.box.max.toArray()}),NORMAL:attr(g.normal,'VEC3',Float32Array,5126,3)}
  if(g.uv.length)attributes.TEXCOORD_0=attr(g.uv,'VEC2',Float32Array,5126,2)
  primitives.push({attributes,indices:attr(g.indices,'SCALAR',Uint16Array,5123,1),material})
 }
 console.log(id,bounds,primitives.map(p=>doc.accessors[p.indices].count/3))
 doc.meshes.push({primitives});doc.nodes.push({name:k?'Bouquet':'Seat',mesh:k})
}
doc.buffers.push({byteLength:length})
const json=Buffer.from(JSON.stringify(doc)),txt=Buffer.concat([json,Buffer.alloc((4-json.length%4)%4,32)])
function words(...values){return Buffer.from(new Uint32Array(values).buffer)}
const out=Buffer.concat([words(0x46546c67,2,28+txt.length+length,txt.length,0x4e4f534a),txt,words(length,0x004e4942),...parts])
if(out.length>600000)throw Error('Exceeded 600 KB desk budget')
fs.writeFileSync(dest,out)
console.log(out.length,'bytes')
