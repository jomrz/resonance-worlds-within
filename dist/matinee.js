import * as T from 'three';
// A paper-cut skyline projected on the cinema screen.
export function matinee(group){
 const canvas=document.createElement('canvas');canvas.width=768;canvas.height=352;
 const g=canvas.getContext('2d'),map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
 map.generateMipmaps=false;map.minFilter=T.LinearFilter;
 const screen=new T.Mesh(new T.PlaneGeometry(13.72,6.58),new T.MeshBasicMaterial({map,side:T.DoubleSide}));
 screen.position.set(-26,4.55,19.49);screen.rotation.y=Math.PI;group.add(screen);
 let last=-1;
 function circle(x,y,r,c){
  g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()
 }
 function show(time,flare,p){
  if(last>=0&&(p.x> -10||p.z< -10||time-last<.083))return;
  last=time;
  const wave=Math.exp(-Math.max(0,time-flare)*1.45);
  const sky=g.createLinearGradient(0,0,0,352);
  for(const [i,c] of [[0,'#392754'],[.38,'#d36a73'],[.7,'#ffc678'],[1,'#1b324a']])sky.addColorStop(i,c);
  g.fillStyle=sky;g.fillRect(0,0,768,352);
  for(let j=0;j<74;j++)circle((j*591)%768,j*83%128,1+.6*Math.sin(j+time),'#ffeabc');
  const sun=396+60*Math.sin(time*.12);
  circle(sun,155,81+wave*26,'#fff0b6');
  for(let k=0;k<8;k++){g.fillStyle='#f29b77';g.fillRect(sun-116,162+11*k,232,1+k*.67)}
  for(let j=0;j<3;j++){
   const drift=time*(4+8*j);
   for(let i=0;i<25;i++){
    const x=((i*37+drift)%925)-50;
    const h=19+(i*31+j*71)%85+Math.abs(x-384)*.17;
    const y=200+30*j-h*.71;
    if(Math.abs(x-384)<98+26*j)continue;
    g.fillStyle=['#ac5466','#653658','#282746'][j];g.fillRect(x,y,34,300-y);
    for(let k=0;k<10;k++)if((k+i)%3!==1){g.fillStyle='#f1ab78';g.fillRect(x+6+8*(k%3),y+9+Math.floor(k/3)*10,4,4)}
   }
  }
  g.fillStyle='#18274c';g.fillRect(0,244,768,108);
  for(let k=0;k<41;k++){
   const x=sun+Math.sin(time*1.5+k*17)*46;
   g.fillStyle=k%4?'#eb8d72':'#ffdf90';g.fillRect(x-52,246+k*2.6,105-k*2,1.7)
  }
  g.strokeStyle='#ffefbf';g.lineWidth=3;g.beginPath();g.arc(160,177,99,0,Math.PI*2);g.stroke();
  for(let j=0;j<16;j++){
   const a=j*Math.PI/8+time*.19+wave*.24,x=160+99*Math.cos(a),y=177+99*Math.sin(a);
   g.beginPath();g.moveTo(160,177);g.lineTo(x,y);g.stroke();circle(x,y,7,'#ffe3a2')
  }
  for(const d of [-1,1]){g.beginPath();g.moveTo(160,177);g.lineTo(160+62*d,352);g.stroke()}
  if(wave>.015){
   g.strokeStyle='rgba(255,245,198,'+wave+')';g.lineWidth=8;g.beginPath();g.arc(sun,155,(time-flare)*190,0,Math.PI*2);g.stroke()
  }
  map.needsUpdate=true
 }
 return show
}