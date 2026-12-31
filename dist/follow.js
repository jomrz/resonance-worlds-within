const {PI,sin,cos,atan2,abs,min,max,exp}=Math;
const wrap=a=>atan2(sin(a),cos(a));
const ease=(a,b,rate,dt)=>a+(b-a)*(1-exp(-rate*dt));

export function followCamera(){
 let course=null,offset=0,grace=0,quick=false,turnSpeed=0;
 const camera={
  extra:0,height:0,yaw:0,tilt:0,
  reset(y){
   course=null;offset=0;camera.height=y;camera.extra=0;camera.manual();grace=0
  },
  manual(){quick=false;grace=1.45;turnSpeed=0},
  center(){quick=true;turnSpeed=0},
  // Subtract only automatic camera rotation while a direction is held.
  steering(input,yaw){
   if(input.lengthSq()<.001){course=null;return yaw}
   const direction=atan2(input.x,-input.y);
   if(course===null||abs(wrap(direction-course))>.55){
    course=direction;offset=0
   }
   return yaw-offset
  },
  step(dt,yaw,tilt,heading,y,moving,running,airborne,looking,rest){
   if(looking)camera.manual();
   // Only intentional look input postpones tracking. Steering never restarts the delay.
   if(!looking)grace=max(0,grace-dt*(running?1.7:1));
   const active=quick||(moving&&grace===0);
   if(!active)turnSpeed=0;
   const delta=wrap(PI-heading-yaw);
   let turn=0;
   if(active){
    const rate=quick?13:running?5.4:3.9;
    const limit=quick?9:running?3.8:2.85;
    turnSpeed=ease(turnSpeed,max(-limit,min(limit,delta*rate)),quick?24:10,dt);
    if(turnSpeed*delta>0)turn=Math.sign(delta)*min(abs(delta),abs(turnSpeed)*dt);
    tilt=ease(tilt,rest,quick?13:1.8,dt);
    if(quick&&abs(delta)<.008&&abs(tilt-rest)<.006){
     turn=delta;tilt=rest;quick=false;turnSpeed=0;grace=0
    }
   }
   if(course!==null)offset+=turn;
   camera.yaw=yaw+turn;camera.tilt=tilt;
   camera.extra=ease(camera.extra,running&&moving?.84:0,3.6,dt);
   const h=ease(camera.height,y,airborne?9:16,dt);
   camera.height=looking?y:max(y-.46,min(y+.46,h))
  }
 };
 return camera
}