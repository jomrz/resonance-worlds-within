// Node 24. Run from repo root. Real room geometry and input loop, no GPU or model loading.
import {registerHooks} from 'node:module'
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const three=pathToFileURL('dist/three.module.js').href
registerHooks({
 resolve(s,c,next){return next(s==='three'?three:s,c)},
 load(url,c,next){
  if(url.endsWith('/study.js')){
   const source=readFileSync(new URL(url),'utf8').split('Promise.all([new GLTFLoader()')[0]
    .replace('new T.WebGLRenderer({antialias:tier!==0})','globalThis.stub')
    .replace('paint(c,w,h)','')
   return {format:'module',shortCircuit:true,source:source+`
    export {scene,T,drawField,p,walk,action,nearby,keys,clear,tuning,lower,camera,cam,reset}
    export function turn(a){yaw=a}
   `}
  }
  if(url.endsWith('/GLTFLoader.js'))return {format:'module',shortCircuit:true,source:'export class GLTFLoader{loadAsync(){return new Promise(()=>{})}}'}
  return next(url,c)
 }
})
const stub=new Proxy(()=>stub,{get:(o,k)=>k in o?o[k]:stub})
stub.capabilities={getMaxAnisotropy:()=>4}
const elements={}
const storage=new Map()
Object.assign(globalThis,{stub,window:globalThis,document:{body:stub,querySelector:stub,createElement:()=>({getContext:stub,style:{}}),getElementById:k=>elements[k]??={style:{},lastChild:{},firstChild:{},addEventListener(){}}},
 matchMedia:()=>({matches:false}),innerWidth:390,innerHeight:844,devicePixelRatio:1,location:{search:''},addEventListener(){},
 localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)}})
const {scene,T,drawField,p,walk,action,nearby,keys,clear,tuning,lower,camera,cam,turn}=await import(pathToFileURL('dist/study.js'))
let passes=[]
stub.render=(stage)=>passes.push(stage)
stub.getDrawingBufferSize=size=>size.set(390,844)
assert.equal(drawField(.03),false)
elements.observe.onclick()
assert.ok(drawField(.03))
assert.equal(passes.length,3)
const uniforms=passes[1].children[0].material.uniforms
assert.ok(uniforms.strength.value>0)
elements.observe.onclick()
for(let i=0;i<24;i++)drawField(.03)
assert.equal(drawField(.03),false)
function go(angle,until,n=600){
 turn(angle);keys.add('KeyW')
 while(n--&&!until()){walk(.03);camera(.03);assert.ok(Number.isFinite(cam.position.x))}
 clear();console.log(p.toArray(),nearby())
}
go(Math.PI,()=>p.z>=14)
assert.equal(nearby(),'Call')
go(-Math.PI/2,()=>p.x<=-15.7)
assert.notEqual(nearby(),'Hatch')
go(Math.PI/2,()=>p.x>=-2)
action()
assert.ok(tuning.called)
go(-Math.PI/2,()=>p.x<=-15.7)
assert.equal(nearby(),'Hatch')
action()
go(Math.PI,()=>p.z>=30,320)
assert.ok(p.z<29&&p.z>28)
assert.equal(nearby(),'Observe')
action()
drawField(.03)
assert.equal(uniforms.count.value,3)
const low=uniforms.band.value.w
const before=p.clone()
go(Math.PI,()=>false,15)
assert.ok(before.equals(p))
scene.updateMatrixWorld(true)
cam.updateMatrixWorld(true)
for(const z of [29.5,33,36.5]){
 const point=new T.Vector3(-90,-3.2,z)
 const ray=new T.Raycaster(cam.position,point.clone().sub(cam.position).normalize(),0,cam.position.distanceTo(point)-.1)
 ray.camera=cam
 const hits=ray.intersectObjects(scene.children,true).filter(h=>h.object.isMesh&&h.object.visible&&!h.object.material.transparent)
 assert.equal(hits.length,0,'Observer sightline to '+z+' obstructed at '+hits[0]?.point.toArray())
 assert.ok(Math.abs(point.project(cam).y)<1)
}
console.log('Observer sightlines clear')
for(let i=0;i<60;i++)lower.tick(p,i*.03,.03)
assert.ok(!tuning.open)
action()
assert.ok(!tuning.observing)
action()
for(let i=0;i<20;i++)window.onkeydown({code:'ArrowRight',preventDefault(){}})
for(let i=0;i<85;i++)lower.tick(p,i*.03,.03)
assert.ok(tuning.open&&!tuning.observing)
action()
lower.tick(p,4,.03)
assert.ok(tuning.observing&&tuning.open)
drawField(.03)
assert.ok(uniforms.band.value.w>low)
action()
assert.ok(!tuning.observing&&tuning.open)
go(Math.PI,()=>p.z>41)
assert.equal(nearby(),'Baths')
action()
assert.match(location.href,/world=baths/)
assert.equal(storage.get('resonance.undertone.1'),'crossed')
go(0,()=>p.z<10)
assert.equal(nearby(),'Climb out')
action()
assert.equal(nearby(),'Hatch')
console.log('Round trip passed')
const {progress,resonance,passage,origin}=await import(pathToFileURL('dist/undertone.js'))
assert.equal(progress(),'crossed')
assert.ok(resonance().open)
const fresh=resonance('')
fresh.observe(true)
assert.ok(!fresh.observing&&!fresh.enter())
for(let x=-6;x<=6;x+=.05){
 assert.ok(!passage(origin+x,33,false))
 assert.equal(passage(origin+x,33,true),Math.abs(x)<1.21)
}
const puzzle=resonance('called')
puzzle.observe(true)
puzzle.tune(4)
puzzle.step(.7)
puzzle.tune(5)
puzzle.step(.1)
puzzle.tune(4)
puzzle.step(.8)
assert.ok(!puzzle.stable)
console.log('Persistence, interrupted tuning and edge checks passed')
// Exercise the real entry script with navigation and heavy Baths imports stubbed.
const entry=readFileSync('dist/index.html','utf8').split('<script type="module">')[1].split('</script>')[0]
 .replace("import {progress} from './undertone.js?v=62'",'')
 .replace("import('./bath.js?v=62')","return 'loaded'")
for(const [search,stage,allowed] of [['?world=baths&seed=832','',false],['','called',false],['','tuned',false],['?world=mall','',true],['?world=baths','crossed',true]]){
 let destination
 const result=Function('progress','location',entry)(()=>stage,{search,replace:path=>destination=path})
 assert.equal(result==='loaded',allowed)
 if(!allowed)assert.match(destination,/study.html/)
 if(search.includes('832'))assert.match(destination,/seed=832/)
}
console.log('Baths entry rules passed')
const {membrane}=await import(pathToFileURL('dist/bubble.js'))
const {signal,advance}=await import(pathToFileURL('dist/observer.js'))
const bubble=membrane(new T.Scene(),{spray:[]},new T.Group(),()=>{},()=>{},{})
const flight=signal()
bubble.vision(true)
for(let i=0;i<18;i++){
 bubble.step(.03,new T.Vector2(),{y:0},true,i*.03,0,new T.Vector3())
 advance(flight,.03,1)
 bubble.echoes(flight)
}
assert.equal(flight.voices.length,3)
assert.ok(flight.voices.every(q=>Number.isFinite(q.x+q.y+q.z)&&q.answer>0))
assert.ok(bubble.observe&&!bubble.active)
bubble.vision(false)
assert.ok(!bubble.observe)
console.log('House, pump replay and bubble echo checks passed')
