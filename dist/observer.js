// Feed the original Baths depth lens and displacement sheet without putting
// movement or bubble physics into the older, stationary instrument mode.
export function signal(){
 return {age:0,phase:0,releaseAge:99,calm:0,angle:0,width:.27,k:2.5,voices:[]}
}
export function advance(s,dt,yaw,hz=3){
 s.angle=yaw
 s.age+=dt
 s.releaseAge+=dt
 s.phase+=dt*(3+.88*hz)
 s.k=1.1+.56*hz
 return s
}
export function pumpSignal(s,p,x,state,dt){
 const h=state.hz
 advance(s,dt,Math.atan2(x-p.x,p.z-36),h)
 const match=Math.exp(-2.4*(h-4)**2)
 const lock=Math.min(1,state.hold/1.25)
 s.width=.18+.25*match
 s.calm=state.stable&&!state.open?state.raised*.75:0
 if(!s.voices.length){
  for(const [dx,z] of [[-2.2,32],[2.2,32],[0,37.4]])
   s.voices.push({x:x+dx,y:-3.03,z})
 }
 for(const [i,v] of s.voices.entries()){
  v.power=.22+.66*match
  v.answer=(i===2?.92:.52)*(.32+.68*match)
  v.drift=(i-1)*(4-h)*1.7
  v.hold=state.open?match:lock
  v.held=state.open?match>.9:state.stable
 }
 return s
}
