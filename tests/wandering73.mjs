// Run from the repository root with Node 24 or newer.
import {registerHooks} from 'node:module'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
registerHooks({resolve(s,c,next){return next(s==='three'?pathToFileURL('dist/three.module.js').href:s,c)}})
const T=await import(pathToFileURL("dist/three.module.js"))
const {mergeGeometries}=await import(pathToFileURL("dist/BufferGeometryUtils.js"))
const {wandering}=await import(pathToFileURL("dist/wandering.js"))
const scene=new T.Scene(),mat=(color=0xffffff)=>new T.MeshPhongMaterial({color})
const hall=wandering({T,scene,mergeGeometries,mat,oak:mat(),walnut:mat(),dark:mat(),gold:mat(),amber:mat(),soft:new T.Texture(),rain:mat(),sky:new T.Texture()})
let dir=1,checks=0,old=''
const cam={position:{x:114.8},getWorldDirection:v=>v.set(dir,0,0)}
const look=(p,hz)=>{for(let i=0;i<20;i++)hall.update(i/60,1/60,p,cam,hz)}
function traverse(){
 for(const side of [-1,1]){
  const points=[[114.4,14],[114.4,14+side*4.4],[118.8,14+side*4.4],[118.8,14],[114.4,14],[114.4,14+side*8.8]]
  for(let i=1;i<points.length;i++){
   const [x,z]=points[i-1],[a,b]=points[i]
   for(let j=0;j<=88;j++){
    const px=x+(a-x)*j/88,pz=z+(b-z)*j/88
    assert(hall.can(px,pz));assert(hall.can(px,pz,.39))
    assert.equal(hall.height(px),0)
    assert(!hall.exit({x:px,z:pz}));checks++
   }
  }
  assert.deepEqual(hall.exit({x:114.4,z:14+side*10.2}),side<0?[-11.65,4.1,34,0]:[0,0,27.9,Math.PI])
  assert(!hall.can(118.8,14+side*7))
 }
 const r=hall.path
 for(let i=1;i<r.length;i++){
  const [x,z]=r[i-1],[a,b]=r[i]
  for(let j=0;j<=44;j++){
   const px=x+(a-x)*j/44,pz=z+(b-z)*j/44
   assert(hall.can(px,pz));assert(hall.can(px,pz,.39))
   assert(Number.isFinite(hall.height(px)))
   assert(!hall.exit({x:px,z:pz}))
   checks++
  }
 }
 assert.equal(hall.height(r.at(-1)[0]),1.32)
 assert.equal(hall.height(r[0][0]),0)
}
for(let n=0;n<30;n++){
 const entry=n%2?20:22.8
 hall.build(entry)
 const start=JSON.stringify(hall.path)
 assert.notEqual(start,old);old=start
 const p={x:111.25,z:14}
 dir=1;cam.position.x=108;look(p,2)
 dir=-1;cam.position.x=114.8;look(p,4)
 assert.equal(JSON.stringify(hall.path),start)
 traverse()
 if(n%3!==0){
  look(p,2)
  assert.notEqual(JSON.stringify(hall.path),start)
  traverse()
 }
 dir=1;cam.position.x=118;p.x=122
 look(p,4);assert.equal(hall.path[0][0],110)
 look(p,2);assert.equal(hall.path[0][0],101.2)
 traverse()
 assert.equal(hall.exit({x:99.8,z:14})[2],entry)
 assert(!hall.can(hall.path[0][0]-2.4,14))
 assert(!hall.can(hall.path.at(-1)[0]+2.4,hall.path.at(-1)[1]))
 const freeExit=hall.exit({x:hall.path.at(-1)[0]+1.4})
 assert([.76,-11.65,0,-12].includes(freeExit[0]))
 look(p,4)
 assert.deepEqual(hall.exit({x:hall.path.at(-1)[0]+1.4}),[.76,0,3.86,-.187])
 hall.stop();assert.equal(scene.children[0].children.length,0)
}
console.log('30 visits,',checks,'route samples, both exits and 4 Hz hold passed')
