// Floor-level features sit on the outer sides of the food court, clear of the
// central aisle, existing cafe clusters and the entrance to the Sunken Baths.
export const coffeeCart={x:10.3,z:-35.8,yaw:-Math.PI/2,radius:1.2};
export const foodCourtStage={x:-10.2,z:-35.25,radius:1.92};

export function dressFoodCourt({box,cyl,sign,blocks,cartBox}){
 const {x,z,radius}=foodCourtStage;
 blocks.push({x,z,radius});
 const wood=0x795448,maroon=0x89536a,brass=0xb88d4c,trim=0xead3af;
 box(x,.14,z,2.65,.28,2.55,wood);
 box(x,.285,z,2.65,.02,2.55,maroon);
 box(x+1.33,.2,z,.035,.043,2.54,brass);
 box(x-1.15,1.28,z,.12,2.02,2.46,maroon);
 for(const offset of [-1.11,1.11]){
  box(x-1.06,1.27,z+offset,.14,1.98,.09,brass);
  box(x-.99,2.3,z+offset,.3,.16,.22,wood);
 }
 for(let offset=-.92;offset<1;offset+=.18){
  box(x-1.065,1.22,z+offset,.04,1.84,.022,0xa36279);
 }
 sign('MATINEE',x-1.055,1.9,z,1.65,.37,Math.PI/2,'#633b50');
 cyl(x-.25,.325,z,.14,.055,wood);
 cyl(x-.25,.77,z,.021,.89,brass);
 cyl(x-.25,1.23,z,.048,.07,trim);

 const cart=coffeeCart;
 blocks.push({x:cart.x,z:cart.z,radius:cart.radius});
 sign('COFFEE',11.95,2.1,cart.z,1.85,.45,-Math.PI/2,'#64454a');
 // Keep this simple kiosk visible until the real cart loads.
 cartBox(cart.x,.46,cart.z,.92,.85,1.7,wood);
 cartBox(cart.x,.92,cart.z,1.05,.11,1.76,trim);
 cartBox(cart.x+.12,1.11,cart.z+.38,.4,.28,.45,brass);
}
