// The desk is 1.26 units high. Fit the seat under its apron and keep the
// bouquet clear of the meter, valves and open notebook.
export function placeDesk(group,env){
 const seat=group.getObjectByName('Seat'),flowers=group.getObjectByName('Bouquet')
 seat.scale.set(1.46,1.88,1.5)
 seat.rotation.y=Math.PI-.085
 seat.position.set(3.16,.007,2.43)
 flowers.scale.setScalar(3.55)
 flowers.position.set(4.93,1.263,1.41)
 group.traverse(o=>{
  if(!o.isMesh)return
  const m=o.material
  o.receiveShadow=true
  o.castShadow=!m.transparent
  if(m.name==='Bottle'||m.name==='Pins'){
   m.envMap=env;m.envMapIntensity=m.name==='Bottle'?1.5:1.02
   if(m.transparent)m.depthWrite=false
  }
 })
}
