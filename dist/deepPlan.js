const titles=['Spring court','East gallery','Hanging basin','West overlook','Long crossing','Twin baths','Quiet ledge','Island walk','Lower falls','Great pool']
function buildCascade(open=false){
 const cells=Array(810).fill('0')
 for(let f=0;f<10;f++){
 function put(x,z,t=1){
 for(let j=0;j<f%4;j++)[x,z]=[8-z,x]
 if(f%2&&(t===4||t===5))t=9-t
 cells[f*81+z*9+x]=String(t)
 }
 function slab(x,z,w,d,t=1){for(let i=x;i<x+w;i++)for(let j=z;j<z+d;j++)put(i,j,t)}
 if(f===9){
 slab(0,0,9,9);slab(1,2,7,6,3);slab(1,2,2,1,2);slab(3,1,1,3);slab(4,4,2,2);slab(6,5,2,1);put(2,1,0);continue
 }
 slab(3,1,5,1);slab(5,0,3,1);put(7,2,'789a'[f%4])
 slab(2,2,5,1,2)
 if(open){
 // Keep the 3 by 3 atrium clear above the great pool.
 slab(5,0,3,1,0)
 if(f===0){slab(1,0,4,2);slab(1,2,1,2);slab(1,1,2,1,3);put(5,0)}
 if(f===1){slab(6,0,2,1);slab(1,2,1,4);put(2,5);put(2,4,3)}
 if(f===2){slab(2,3,1,3,3);slab(1,3,1,3);put(1,2);put(3,0)}
 if(f===3){slab(8,1,1,4);put(7,5,4);slab(5,6,2,1);put(6,5)}
 if(f===4){slab(6,3,1,5);slab(3,7,3,1);slab(3,6,2,1,3)}
 if(f===5){slab(1,2,1,3);slab(2,3,1,2,3);slab(6,3,1,2,3);slab(7,3,1,2);put(4,0)}
 if(f===6){slab(3,0,3,1);put(2,0,4);slab(1,1,1,3);put(2,3)}
 if(f===7){slab(8,1,1,3);put(7,4,4);slab(6,5,2,2);put(5,6);put(6,5,3)}
 if(f===8){slab(1,2,1,5);slab(2,4,1,2,3);slab(2,6,2,1);put(5,0)}
 continue
 }
 if(f===0){slab(0,0,5,2);slab(0,2,2,4);slab(1,1,2,1,3);slab(2,3,2,1)}
 if(f===1){slab(3,0,2,1);slab(0,0,2,6);slab(2,4,1,2);put(3,3,4);slab(0,5,2,2,3)}
 if(f===2){slab(0,1,2,3);slab(1,3,4,2);slab(2,3,2,1,3);put(5,3,1)}
 if(f===3){slab(0,0,2,3);slab(0,0,6,1);slab(7,0,2,2);slab(8,2,1,5);slab(6,5,2,2);put(5,4,5);put(4,3)}
 if(f===4){slab(4,3,1,5);slab(1,7,7,2);slab(2,6,2,1,3);slab(5,6,2,1);slab(0,1,2,2)}
 if(f===5){slab(0,0,2,6);slab(1,3,3,3);slab(1,3,2,2,3);slab(5,3,2,3);slab(5,3,2,2,3);slab(3,0,3,1)}
 if(f===6){slab(0,0,2,3);slab(0,0,5,1);slab(0,3,1,5);slab(1,6,3,2);put(3,6,3)}
 if(f===7){slab(0,1,2,2);put(3,3,5);slab(4,4,2,2);put(6,6,5);slab(7,7,2,2);slab(8,1,1,6)}
 if(f===8){slab(0,0,2,6);slab(2,3,5,1);slab(1,4,2,2,3);slab(3,0,2,1);slab(8,0,1,5)}
 }
 return cells.join('')
}

const ramp=new Map()
function deepBath(){
 const cells=buildCascade(true).slice(0,729).split('').concat(Array(567).fill('0'),Array(81).fill('3'))
 cells[729+34]='1'
 // Clockwise perimeter, beginning at the east landing.
 let x=8,z=3,dx=0,dz=1
 for(let f=9;f<16;f++){
 let drop=0
 for(let j=0;j<16;j++){
 const k=f*81+9*z+x
 let flat=x+dx<0||x+dx>8||z+dz<0||z+dz>8||(!j&&f===9)
 if(flat&&j)[dx,dz]=[-dz,dx]
 let slope=flat?0:1/(f===9?13:14)
 ramp.set(k,{dx,dz,drop,slope})
 cells[k]='b';drop+=slope;x+=dx;z+=dz
 }
 }
 return cells.join('')
}
export {deepBath,ramp}