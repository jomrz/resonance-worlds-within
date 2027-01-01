import * as T from 'three';
import {GLTFLoader} from './GLTFLoader.js';
export function realMallDetails({group,plantSpots,cafeSpots,plantFallback,cafeFallback,cartFallback,coffeeCart,occluders}){
 const loader=new GLTFLoader();
 async function replace(name,spots,fallback,radius,height,{tableware=false,shadows=true}={}){
  try{
   const gltf=await loader.loadAsync(new URL('./mall-assets/'+name+'.glb',import.meta.url).href);
   const source=gltf.scene;source.updateMatrixWorld(true);
   const b=new T.Box3().setFromObject(source),size=b.getSize(new T.Vector3()),center=b.getCenter(new T.Vector3());
   const scale=Math.min(radius*2/Math.hypot(size.x,size.z),height/size.y);
   if(!Number.isFinite(scale)||scale<=0)throw Error('Invalid model bounds');
   const batch=new T.Group();
   for(const [index,{x,z,yaw}] of spots.entries()){
    const pivot=new T.Group(),model=source.clone(true);model.position.sub(center);model.position.y+=size.y/2;
    pivot.add(model);pivot.scale.setScalar(scale);pivot.position.set(x,0,z);pivot.rotation.y=yaw??(x<0?Math.PI:0);
    model.traverse(o=>{if(o.isMesh){o.castShadow=shadows;o.receiveShadow=true}});
    if(tableware&&index%2===0) addTableware(pivot,model,scale);
    batch.add(pivot);
   }
   group.add(batch);fallback.visible=false;
   for(const o of fallback.children){const i=occluders.indexOf(o);if(i>=0)occluders.splice(i,1)}
   batch.traverse(o=>{if(o.isMesh)occluders.push(o)});
  }catch(e){console.warn('Mall asset fallback:',name,e)}
 }
 replace('potted_plant_04',plantSpots,plantFallback,.86,2.8);
 replace('outdoor_table_chair_set_01',cafeSpots,cafeFallback,1.14,1.1,{tableware:true});
 replace('coffeecart_01',[coffeeCart],cartFallback,coffeeCart.radius,1.65,{shadows:false});
}

const trayGeometry=new T.BoxGeometry(.23,.014,.15);
const cupGeometry=new T.CylinderGeometry(.029,.021,.075,10);
const trayMaterial=new T.MeshStandardMaterial({color:0xa67556,roughness:.85});
const cupMaterial=new T.MeshStandardMaterial({color:0xf6e6cf,roughness:.55});
function addTableware(parent,model,scale){
 // Sample the top around the model center so props never float over a gap.
 parent.scale.setScalar(1);
 parent.updateMatrixWorld(true);
 const ray=new T.Raycaster();
 const heights=[[0,0],[-.13,0],[.13,0],[0,-.09],[0,.09]].map(([x,z])=>{
  const origin=parent.localToWorld(new T.Vector3(x/scale,3/scale,z/scale));
  ray.set(origin,new T.Vector3(0,-1,0));
  const hit=ray.intersectObject(model,true)[0];
  return hit?parent.worldToLocal(hit.point).y*scale:0;
 });
 parent.scale.setScalar(scale);
 const top=heights[0];
 if(top<.45||top>.95||heights.some(y=>Math.abs(y-top)>.025))return;
 const tray=new T.Mesh(trayGeometry,trayMaterial);
 const cup=new T.Mesh(cupGeometry,cupMaterial);
 tray.position.y=(top+.007)/scale;
 cup.position.set(.04/scale,(top+.052)/scale,0);
 for(const prop of [tray,cup]){prop.scale.setScalar(1/scale);prop.receiveShadow=true;parent.add(prop);}
}
