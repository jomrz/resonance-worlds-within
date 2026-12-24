import * as T from 'three';
const teal=0x205462,red=0x87344d,pink=0xca7666,cream=0xffdfb0,ink=0x242036,gold=0xb48949,wood=0x925d47;
export function extensions({wall,rect,post,box,cyl,solid,glow,aqua,sign,walls}){
 // Two foyers share a living room behind the apartment corridor.
 rect(29,-36,20,16,0x9d6752,.26,-.26);
 wall(19,-36,.36,16,teal,5.6);wall(39,-36,.36,16,teal,5.6);wall(29,-44,20,.38,ink,5.6);
 box(29,5.65,-36,20,.28,16,cream);
 for(const [x,w] of [[18.75,6.5],[28.5,7],[40.5,11]])wall(x,-28,w,.45,0x714355,7);
 for(const x of [23.5,33.5]){
  box(x,5.41,-28,3,3.25,.48,0x714355);
  for(const side of [-1,1])box(x+side*1.5,1.98,-27.68,.14,3.96,.21,gold);
  box(x,3.92,-27.68,3.2,.09,.16,glow);
  rect(x,-29.5,2.62,4.8,red,.033);
  wall(x+2.4,-30.3,.25,4.45,teal,5.6);
  for(let k=0;k<5;k++)box(x+2.24,1+k*.65,-30.35,.06,.049,4.33,gold)
 }
 for(let k=0;k<8;k++){
  const x=20.63+k*2.39;
  box(x,2.81,-43.77,2.22,4.37,.08,aqua);
  for(let j=0;j<6;j++){
   const h=.88+1.42*(.5+.5*Math.sin(k*7+j*28));
   box(x-1+j*.396,.49+h/2,-43.68,.39,h,.07,j%2?0x48697c:0x56657a);
   for(let r=0;r<3;r++)if((r+k+j)%3===1)box(x-1+j*.396,.68+r*.23,-43.62,.13,.075,.03,glow)
  }
  box(x,2.72,-43.54,.046,4.55,.12,gold)
 }
 box(29,2.92,-43.51,19.7,.079,.12,gold);
 for(const x of [19.89,25.3,32.6,38.05])for(let k=0;k<6;k++)cyl(x+k*.129,2.73,-43.33+(k%2)*.09,.12,5.42,red);
 for(let k=0;k<16;k++)box(29,.006,-43.4+k,19.5,.014,.015,wood);
 rect(29,-37,8,6.4,red,.024);rect(29,-37,7.7,6.1,gold,.027);rect(29,-37,7.57,5.99,0x552940,.031);
 wall(29,-39.4,5.2,1.36,pink,.54);box(29,.96,-39.97,5.2,.94,.3,red);
 for(const x of [26.52,31.48])box(x,.62,-39.4,.34,.82,1.42,red);
 for(const x of [27.43,29,30.57])box(x,.92,-39.72,1.48,.76,.33,pink);
 wall(29,-36.7,3.2,1.26,wood,.49);box(29,.53,-36.7,3.27,.075,1.32,cream);
 for(const x of [24.6,33.4]){
  post(x,-40,.1,1.99,gold);cyl(x,.12,-40,.38,.18,gold);
  cyl(x,2.08,-40,.7,.8,glow,.41)
 }
 wall(20.2,-36,1.7,4.7,wood,2.8);
 for(let k=0;k<3;k++)for(let j=0;j<15;j++){
  const h=.38+.24*Math.abs(Math.sin(j*27+k));
  box(21.1,.36+k*.81+h/2,-38+j*.277,.22,h,.24,[gold,red,cream,teal][(k+j)%4])
 }
 wall(37.5,-35,2.34,4,teal,.64);box(37.51,.75,-35,2.39,.28,4,cream);box(37.5,.94,-36.51,1.89,.28,.67,pink);
 for(const s of [-1,1]){
  for(let k=0;k<3;k++){
   const x=s<0?19.33:38.67,z=-39.8+k*3.85;
   box(x,3.71,z,.12,1.94,2.98,gold);box(x-.08*s,3.71,z,.08,1.78,2.82,ink);
   solid(new T.CylinderGeometry(.62,.62,.05,24).rotateZ(Math.PI/2),k%2?glow:aqua,x-.15*s,3.71,z)
  }
 }
 box(29,5.48,-36,15,.14,11,wood);box(29,5.37,-36,14.7,.09,10.7,glow);box(29,5.25,-36,14.53,.22,10.53,teal);
 for(let j=0;j<5;j++){const x=27.6+j*.7,h=3.93+.44*Math.sin(j*5);cyl(x,(h+5.24)/2,-36.6,.022,5.24-h,gold);solid(new T.SphereGeometry(.22,10,8),glow,x,h,-36.6)}
 // A climbing boardwalk, sheltered on three sides. The ramp rises three units.
 rect(-44.8,-20,7,5.78,wood,.04);
 for(let j=0;j<20;j++){
  const h=.084+.15*(j+1);
  rect(-48.25-j*.5,-20,.504,5.8,wood,h);
  box(-48.03-j*.5,h+.009,-20,.035,.02,5.8,gold)
 }
 rect(-64,-20,12,15,wood,3.084);
 for(let k=0;k<24;k++)box(-58.25-k*.5,3.09,-20,.021,.017,15,ink);
 const rail=(x,z,w,d,h)=>{
  walls.push({x,z,w,d,h:h+1.1,c:gold});
  box(x,h+1,z,w,.13,d,gold);box(x,h+.37,z,w,.08,d,teal);
  const n=Math.ceil(Math.max(w,d)/1.35);
  for(let j=0;j<=n;j++)box(x+(j/n-.5)*w,h+.51,z+(j/n-.5)*d,.084,1.04,.084,teal)
 };
 rail(-69.85,-20,.13,15,3.1);
 for(const s of [-1,1]){
  rail(-64,-20+s*7.41,12,.13,3.1);
  rail(-58,-20+s*5.1,.12,4.6,3.1);
  for(let k=0;k<10;k++){
   const x=-48.5-k,z=-20+s*2.81,h=.31+k*.3;
   box(x,h+.55,z,.1,1.1,.1,teal);
   const beam=new T.BoxGeometry(1.08,.103,.13);beam.rotateZ(-.2915);solid(beam,gold,x,h+1.04,z)
  }
  for(let k=0;k<5;k++){
   const x=-48.5-k*2,z=-20+s*2.81;
   cyl(x,1.27+k*.6,z,.067,2.22,teal);
   solid(new T.SphereGeometry(.19,10,6),glow,x,2.43+k*.6,z)
  }
 }
 for(let j=0;j<8;j++){
  const a=j*Math.PI/4,x=-64+4.53*Math.cos(a),z=-20+4.53*Math.sin(a);
  if(j!==0){
   post(x,z,.136,7.3,teal);
   cyl(x,7.09,z,.254,.26,gold)
  }
 }
 cyl(-64,7.34,-20,5.35,.29,gold);cyl(-64,8.92,-20,.17,3,teal,5.4);
 cyl(-64,6.87,-20,.04,1.08,gold);solid(new T.SphereGeometry(.29,14,9),glow,-64,6.47,-20);
 box(-64,3.031,-20,8,.11,8,teal);
 // Proscenium, velvet curtains and marquee.
 for(const s of [-1,1]){
  const x=-26+s*7.97;
  walls.push({x,z:19,w:2.1,d:1.76,h:8.6,c:red});
  for(let j=0;j<8;j++)cyl(x-.83+j*.229,4.21,18.07+.11*(j%2),.196,8.42,j%2?red:0x571e3a);
  for(const y of [.35,3.07,7.74])box(x,y,17.87,2.12,.13,.1,gold);
  for(let j=0;j<10;j++)solid(new T.SphereGeometry(.085,6,4),glow,-26+s*6.83,1.36+j*.68,19.25)
 }
 box(-26,8.22,19,18,.49,.53,gold);box(-26,.67,19,14,.73,1.44,ink);
 walls.push({x:-26,z:19,w:14,d:1.44,h:1.08,c:ink});
 for(let k=0;k<24;k++)solid(new T.SphereGeometry(.086,6,4),glow,-32.5+k*.56,8.19,18.68);
 for(let k=0;k<4;k++)for(const x of [-32.76,-19.24]){
  box(x,.51,6-k*2.25,.13,.9,1.2,gold)
 }
 for(let k=0;k<3;k++){
  const z=2+k*5.8;
  box(-40,6.71,z,8,.32,.33,gold);
  for(const x of [-43,-37])cyl(x,7.78,z,.055,2.1,gold);
  for(let i=0;i<10;i++)box(-43.5+i*.78,6.49,z,.28,.18,.27,glow)
 }
 // Cabana seats, luggage racks and illuminated niches along the annex walls.
 for(const x of [23,29,35]){
  wall(x,17.67,3.45,1.26,teal,.48);box(x,.54,17.67,3.43,.16,1.25,cream);
  box(x,.86,18.18,3.44,.6,.21,teal);
  for(let i=0;i<6;i++)box(x-1.3+i*.52,.628,17.61,.18,.022,1.07,pink)
 }
 for(const s of [-1,1])for(const z of [4.5,15.5]){
  box(55*s,3.45,z,13,.095,.21,glow);
  for(let k=0;k<5;k++)box((49.5+2.76*k)*s,3.58,z,.19,7,.28,gold);
  if(s>0)for(let k=0;k<12;k++)box(49.7+k*.96,4.02,z,.82,.96,.6,k%2?wood:cream)
 }
}