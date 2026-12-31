import * as T from 'three'

export function flight(){
 let speed=0,height=0,distance=0,turn=0,angle=null,laps=0
 function guide(s,dt,forward,side,fast){
  if(s.x<12.4){
   speed=height=distance=turn=laps=0
   angle=null
   return 0
  }
  const running=fast&&forward>.45
  speed=T.MathUtils.damp(speed,running?1:0,running?1.08:2.8,dt)
  const lift=T.MathUtils.smootherstep(speed,.52,.95)
  const target=lift*(5.8+.55*Math.sin(distance*.22))
  height=T.MathUtils.damp(height,target,1.45,dt)
  if(!running&&height<.025)height=0
  // Follow the tangent, nudging the runner back toward the oval from either side.
  const x=(s.x-35)/19,z=(s.z+19)/12
  const radius=Math.hypot(x,z)
  const correction=2.3*(radius-1)
  const heading=Math.atan2(19*(z+x*correction),12*(z*correction-x))
  const delta=heading-s.yaw
  turn=running&&radius>.12?Math.atan2(Math.sin(delta),Math.cos(delta)):0
  if(running){
   s.yaw+=dt*T.MathUtils.clamp(turn*4,-2.65,2.65)*T.MathUtils.smoothstep(speed,.22,.72)
  }
  const now=Math.atan2(z,x)
  if(angle!==null&&height>.25&&radius>.55){
   distance+=Math.atan2(Math.sin(now-angle),Math.cos(now-angle))
   if(distance>=Math.PI*2){laps++;distance-=Math.PI*2}
  }else distance=0
  angle=now
  return speed*6.6
 }
 return {guide,get height(){return height},get bank(){return T.MathUtils.clamp(turn,-.5,.5)},get laps(){return laps}}
}