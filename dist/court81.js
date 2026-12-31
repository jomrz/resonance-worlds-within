import * as T from 'three'

export function court(scene,person){
 const red=0xba432d, teal=0x148985
 const players=[person(27,-19,'dreamer',red,1.57),person(43,-19,'dreamer',teal,-1.57)]
 const canvas=document.createElement('canvas')
 canvas.width=768
 canvas.height=224
 const ctx=canvas.getContext('2d')
 const texture=new T.CanvasTexture(canvas)
 texture.colorSpace=T.SRGBColorSpace
 const board=new T.Mesh(new T.PlaneGeometry(11,3.2),new T.MeshBasicMaterial({map:texture}))
 board.position.set(35,6.75,-35.7)
 scene.add(board)
 const other=board.clone()
 other.position.z=-2.3
 other.rotation.y=Math.PI
 scene.add(other)
 const ball=new T.Mesh(new T.SphereGeometry(.21,24,16),new T.MeshStandardMaterial({color:0xf57a25}))
 for(let i=0;i<3;i++){
  const band=new T.Mesh(new T.TorusGeometry(.211,.008,6,32),new T.MeshBasicMaterial({color:0x39261c}))
  if(i===1)band.rotation.y=1.57
  if(i===2)band.rotation.x=1.57
  ball.add(band)
 }
 scene.add(ball)
 const marker=new T.Mesh(new T.RingGeometry(1.22,1.31,64),new T.MeshBasicMaterial({color:0xffe4a6}))
 marker.rotation.x=-Math.PI/2
 scene.add(marker)
 let stage=0,last='',start=0
 const stops=[27,43,35]
 function paint(label,score){
  if(last===score+label)return
  last=score+label
  ctx.fillStyle='#132128';ctx.fillRect(0,0,768,224)
  ctx.textAlign='center';ctx.font='bold 35px Arial'
  ctx.fillStyle='#ff9268';ctx.fillText('CORAL',165,49)
  ctx.fillStyle='#66ede0';ctx.fillText('TIDE',603,49)
  ctx.fillStyle='#ffe9ab';ctx.font='bold 84px monospace';ctx.fillText(score,384,139)
  ctx.font='28px Arial';ctx.fillText(label,384,199)
  texture.needsUpdate=true
 }
 function action(s){
  if(stage===3)return ''
  if(stage===4)return Math.hypot(s.x-35,s.z+19)<4?'Terrace':''
  return Math.hypot(s.x-stops[stage],s.z+19)<3?['Invite','Pass','Share'][stage]:''
 }
 function play(t){
  if(stage<3)stage++
  start=t
 }
 function update(t,s){
  const elapsed=t-start
  if(stage===3&&elapsed>3.6)stage=4
  const phase=t%8
  const side=phase<4?-1:1
  const u=Math.min(1,(phase%4)/2.8)
  const hoop=35+side*14.34
  let x=35+side*8,y=1.1,z=-19
  if(stage===0){
   x=T.MathUtils.lerp(x,hoop,Math.min(1,u*1.25))
   y=u<.8?1.25+3.3125*u+3.5*Math.sin(Math.PI*u/.8):Math.max(.24,3.9-(u-.8)*19)
   if(phase%4>2.8){x=T.MathUtils.lerp(hoop,35-side*8,(phase%4-2.8)/1.2);y=.24+Math.abs(Math.sin(t*8))}
   paint(side>0&&u>.8?'TIDE SCORES   /   +2 CORAL':'FIRST TO 10',phase<2.24?'06     04':phase<6.24?'08     04':'10     04')
  }else if(stage<3){
   const v=Math.min(1,elapsed/1.35)
   x=stage===1?27+16*v:43-8*v
   y=1.14+Math.sin(Math.PI*v)*2.65
   paint('PASS ACROSS THE LINE','08     04')
  }else{
   const v=Math.min(1,elapsed/3.6)
   x=35-14.34*Math.sin(v*Math.PI*2)
   y=1.1+2.8*Math.abs(Math.sin(v*Math.PI*2))+1.6*Math.abs(Math.sin(v*Math.PI*4))
   paint(stage===4?'BOTH TEAMS WIN':'ONE SHARED SCORE',stage===4?'10     10':'08     08')
  }
  ball.position.set(x,y,z);ball.rotation.z=-t*3
  marker.visible=stage!==3
  marker.position.set(stops[stage]||35,.05,-19)
  for(const [i,a] of players.entries()){
   a.root.position.z=-19+.57*Math.sin(t*2+i)
   a.root.rotation.y=Math.atan2(x-a.root.position.x,z-a.root.position.z)
   a.limbs[1].rotation.x=-.43-Math.max(0,1-Math.abs(x-a.root.position.x)/3)
  }
  if(s.x<12.4)return ''
  return ['Tide scores for Coral. Find the coral player.','Pass to Tide on the other side.','Meet at center court to share the score.','Both hoops count for everyone.','10 to 10  ·  Both teams win. Terrace at center court.'][stage]
 }
 return {action,play,update,get won(){return stage===4}}
}
