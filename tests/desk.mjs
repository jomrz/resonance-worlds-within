// Run with Node 24 and ImageMagick 6 from the repo root. No GPU required.
import {registerHooks} from 'node:module'
import {pathToFileURL} from 'node:url'
import {readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
const url=file=>pathToFileURL('dist/'+file).href
registerHooks({resolve(s,c,next){return next(s==='three'?url('three.module.js'):s,c)}})
globalThis.self=globalThis
globalThis.createImageBitmap=async blob=>{
 const [width,height]=execFileSync('identify',['-format','%w %h','-'],{input:Buffer.from(await blob.arrayBuffer())}).toString().split(' ').map(Number)
 assert.ok(width<=512&&height<=512)
 return {width,height}
}
const {GLTFLoader}=await import(url('GLTFLoader.js'))
const T=await import(url('three.module.js'))
const {placeDesk}=await import(url('desk.js'))
const data=readFileSync('dist/writing-desk.glb')
assert.ok(data.length<600000)
const {scene}=await new GLTFLoader().parseAsync(Uint8Array.from(data).buffer,'')
placeDesk(scene,null)
scene.updateMatrixWorld(true)
let meshes=0,maps=0
scene.traverse(o=>{if(o.isMesh){meshes++;if(o.material.map?.image?.width)maps++}})
assert.equal(meshes,5);assert.equal(maps,3)
const bounds=n=>new T.Box3().setFromObject(scene.getObjectByName(n),true)
const seat=bounds('Seat'),vase=bounds('Bouquet')
console.log({seat,vase})
assert.ok(seat.min.z>1.8&&seat.min.y>=0&&seat.min.y<.02&&seat.max.x<3.8&&seat.min.x>2.52)
assert.ok(vase.min.y>1.26&&vase.min.y<1.27&&vase.min.z>1.08&&vase.max.z<1.76&&vase.max.x<5.33)
console.log('PASS desk dimensions, textures, mesh count and byte budget')
