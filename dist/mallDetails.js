import * as T from 'three';
import {GLTFLoader} from './GLTFLoader.js';
export function realMallDetails({group,plantSpots,cafeSpots,plantFallback,cafeFallback,occluders}){
 const loader=new GLTFLoader();
 async function replace(name,spots,fallback,radius,height){
  try{
   const gltf=await loader.loadAsync(new URL('./mall-assets/'+name+'.glb',import.meta.url).href);
   const source=gltf.scene;source.updateMatrixWorld(true);
   const b=new T.Box3().setFromObject(source),size=b.getSize(new T.Vector3()),center=b.getCenter(new T.Vector3());
   const scale=Math.min(radius*2/Math.hypot(size.x,size.z),height/size.y);
   if(!Number.isFinite(scale)||scale<=0)throw Error('Invalid model bounds');
   const batch=new T.Group();
   for(const {x,z} of spots){
    const pivot=new T.Group(),model=source.clone(true);model.position.sub(center);model.position.y+=size.y/2;
    pivot.add(model);pivot.scale.setScalar(scale);pivot.position.set(x,0,z);pivot.rotation.y=x<0?Math.PI:0;
    model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});
    batch.add(pivot);
   }
   group.add(batch);fallback.visible=false;
   for(const o of fallback.children){const i=occluders.indexOf(o);if(i>=0)occluders.splice(i,1)}
   batch.traverse(o=>{if(o.isMesh)occluders.push(o)});
  }catch(e){console.warn('Mall asset fallback:',name,e)}
 }
 replace('potted_plant_04',plantSpots,plantFallback,.86,2.8);
 replace('outdoor_table_chair_set_01',cafeSpots,cafeFallback,1.14,1.1);
}
