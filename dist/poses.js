import * as T from 'three';
const {sin,cos,PI,min,max}=Math;
export function rig(model){
 const mixer=new T.AnimationMixer(model.scene),bones={};
 model.scene.traverse(o=>{if(o.isBone)bones[o.name.replace(/[^a-z]/gi,'')]=o});
 const clip=name=>mixer.clipAction(T.AnimationClip.findByName(model.animations,name)).play();
 const idle=clip('Idle'),walk=clip('ExcitedWalk'),adjust=new T.Quaternion(),rot=new T.Euler();
 const rest=Object.values(bones).map(b=>[b,b.quaternion.clone()]);
 let drive=0,blend=0,run=0,water=0,spread=0,float=0,sway=0,flap=0,turn=0,glide=0;
 function offset(name,x,z=0,y=0){
 const b=bones[name];if(b)b.quaternion.multiply(adjust.setFromEuler(rot.set(x,y,z)))}
 // Rotate around Blue's middle while the gameplay origin stays at his feet.
 const body=new T.Group(),pivot=new T.Group(),parent=model.scene.parent
 parent.add(body);body.add(pivot);pivot.add(model.scene)
 model.scene.position.y=-.94
 const spin=new T.Quaternion(),identity=new T.Quaternion(),delta=new T.Quaternion(),axis=new T.Vector3()
 let tumble=0,jelly=0,velocity=0
 function animate(dt,t,speed,swim,air,arm,throwing,landing,riding,lift=0,vertical=0,steering=0,paddle=0,dropped=0,clearance=0){
 for(const [bone,q] of rest)bone.quaternion.copy(q);
 const ease=(a,b,k=10)=>T.MathUtils.damp(a,b,k,dt);
 water=ease(water,swim,swim?6:12);
 drive=ease(drive,swim?T.MathUtils.smoothstep(speed,.2,3.4):0,5);
 const roll=water*drive*sin(paddle-.45),bob=water*sin(paddle*2-.8);
 const panic=air&&!lift?T.MathUtils.smoothstep(dropped,1.72,3.45):0
 tumble=ease(tumble,panic,panic>tumble?9:15)
 const room=T.MathUtils.smoothstep(clearance,.22,1.65)
 if(panic){
 axis.set(.83+.16*sin(t*3),.55+.37*cos(t*2),-.57+.34*sin(t*3.2)).normalize()
 spin.multiply(delta.setFromAxisAngle(axis,dt*tumble*(4.35+min(3,-vertical*.14))))
 }
 if(!panic||room<1)spin.slerp(identity,1-Math.exp(-dt*(air?12:22)))
 pivot.quaternion.copy(spin)
 if(room<1)pivot.quaternion.slerp(identity,1-room)
 const wiggle=water*(.34+.66*drive)
 const shimmy=wiggle*sin(paddle-.48)
 const kickback=sin(landing*PI*2)*landing
 velocity+=dt*(105*(.058*bob+.095*kickback+.023*run*sin(t*16)-jelly)-10*velocity)
 jelly+=dt*velocity
 pivot.scale.set(1+jelly*.74,1-jelly,1+jelly*.42)
 pivot.position.set(.135*shimmy,.94-water*(.54-.075*drive)+.043*bob+.055*kickback,.03*roll)
 float=ease(float,lift,7);glide=ease(glide,+!!riding,7);
 turn=ease(turn,steering,8);
 spread=ease(spread,air||riding||lift?1:0,10);
 blend=ease(blend,air||riding||lift||swim?0:min(1,speed/1.35),14);
 run=ease(run,swim||air||riding||lift?0:T.MathUtils.clamp((speed-2.8)/3.5,0,1),9);
 walk.weight=blend;idle.weight=1-blend;walk.timeScale=min(1.88,.58+speed*.22);mixer.update(dt);
 const beat=walk.time/.8*2*PI, kick=sin(beat);
 const dip=sin(landing*PI)*.85, settle=sin(landing*2*PI)*landing;
 const lean=.19*run+water*(.11+.63*drive)+.042*bob+.17*throwing+.2*dip+.12*glide-.08*arm;
 offset('Belly',lean+.029*settle-.04*float,-.19*roll-.115*shimmy+.09*tumble*sin(t*11)-turn*.145+.03*float*sin(2*t),.083*run*kick+.135*wiggle*sin(paddle+.52));
 offset('Crown',-.77*lean-.11*arm+.055*settle-.075*float,.14*roll+.095*wiggle*sin(paddle-1.2)+.084*turn,-.1*run*kick-.18*wiggle*sin(paddle-.76));
 flap=ease(flap,arm,10);sway=ease(sway,flap,11);
 for(const s of [-1,1]){
 const side=s===1?'L':'R',stride=s*cos(beat);
 const wave=paddle+(s<0?PI:0),flutter=2*paddle+(s<0?PI:0);
 const pull=sin(wave+.24*sin(wave)),scoop=cos(wave);
 const stroke=water*(1-arm)*(1-throwing);
 const reach=1-arm;
 const flail=tumble*sin((s===1?14:16)*t+s)
 const wings=reach*(.32*flail+spread*(.82+.14*float+.068*sin(3.5*t)) +water*(.93+.17*sin(2*wave)+drive*(.08+.34*scoop))*(1-throwing)+.13*dip);
 offset('Wing'+side,reach*(.24*run+.16*stride*run+water*(1-throwing)*(.24*sin(wave)+.78*drive*pull))+.39*flail +1.18*throwing-.27*arm,
 -s*(wings+1.65*arm-.38*throwing)+turn*.095);
 offset('Fan'+side,.58*throwing-.14*flap+stroke*(.21+.44*drive)*sin(wave-.65),
 -s*(.42*flap+reach*(water*(1-throwing)*(.2*cos(wave-.7)-.08)+.12*spread*sin(3.5*t-.6)+.13*run*sin(beat-.8))));
 offset('Tip'+side,.3*throwing-.07*sway,
 -s*(.18*sway+.15*run*sin(beat-1.3)+stroke*.31*cos(wave-1.2)+.17*spread*sin(3.5*t-1.24)));
 offset('Thigh'+side,tumble*(.2+.46*s*cos(12*t))+run*stride*.23+spread*(.16*s-.16+.014*max(-15,vertical))+water*(.06+.82*drive+.14*(1-drive)*sin(wave)+.39*drive*sin(flutter))-.22*dip);
 offset('Shin'+side,tumble*(.29+.22*s*sin(12*t))+run*max(0,-stride)*.28+spread*(.31+.21*float)+.45*dip+water*(.12+.24*(1-drive)+.29*max(0,sin(flutter-.82))));
 offset('Foot'+side,.32*flail+spread*(.21+.08*sin(t*3+s))+.1*run*stride-.23*dip+water*(.18+.28*drive+.35*sin(flutter-1.4)))
 }
 }
 animate.reset=()=>{spin.identity();tumble=water=velocity=jelly=drive=0}
 return animate
}
