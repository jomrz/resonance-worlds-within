// Partition coplanar box faces once at load time. Fine trim owns its footprint;
// clip the wider panel to that footprint, retaining the original UV scale.
export function joinery(T,batches){
 const bins=new Map(), eps=1e-6
 function add(x,y,z,w,h,d,m){
  const center=[x,y,z],size=[w,h,d]
  for(let k=0;k<3;k++){
   const i=(k+1)%3,j=(k+2)%3
   const a=center[i]-size[i]/2,b=center[i]+size[i]/2
   const c=center[j]-size[j]/2,e=center[j]+size[j]/2
   for(let sign of [-1,1]){
    const plane=center[k]+sign*size[k]/2
    const key=k+':'+sign+':'+Math.round(plane/eps)
    if(!bins.has(key))bins.set(key,[])
    bins.get(key).push({k,i,j,sign,plane,a,b,c,e,area:size[i]*size[j],m})
   }
  }
 }
 function cut(parts,o){
  const result=[]
  for(const r of parts){
   const [a,b,c,e]=r,l=Math.max(a,o.a),h=Math.min(b,o.b),u=Math.max(c,o.c),v=Math.min(e,o.e)
   if(h-l<eps||v-u<eps){result.push(r);continue}
   if(l-a>eps)result.push([a,l,c,e])
   if(b-h>eps)result.push([h,b,c,e])
   if(u-c>eps)result.push([l,h,c,u])
   if(e-v>eps)result.push([l,h,v,e])
  }
  return result
 }
 function flush(){
  const output=new Map()
  for(const faces of bins.values()){
   faces.sort((a,b)=>a.area-b.area)
   for(let n=0;n<faces.length;n++){
    const {k,i,j,sign,plane,a,b,c,e,m}=faces[n]
    let parts=[[a,b,c,e]]
    for(let t=0;t<n&&parts.length;t++){
     const o=faces[t]
     if(o.b>a&&o.a<b&&o.e>c&&o.c<e)parts=cut(parts,o)
    }
    if(!output.has(m))output.set(m,{position:[],normal:[],uv:[]})
    const out=output.get(m),p=[0,0,0],normal=[0,0,0]
    p[k]=plane;normal[k]=sign
    for(const [lo,hi,bottom,top] of parts){
     for(const corner of sign===1?[0,1,2,2,1,3]:[0,2,1,2,3,1]){
      p[i]=corner&1?hi:lo;p[j]=corner&2?top:bottom
      out.position.push(...p);out.normal.push(...normal)
      const u=(p[i]-a)/(b-a),v=(p[j]-c)/(e-c)
      if(k===0)out.uv.push(sign>0?1-v:v,u)
      if(k===1)out.uv.push(v,sign>0?1-u:u)
      if(k===2)out.uv.push(sign>0?u:1-u,v)
     }
    }
   }
  }
  for(const [m,data] of output){
   if(!data.position.length)continue
   const g=new T.BufferGeometry()
   for(const name of ['position','normal','uv'])g.setAttribute(name,new T.Float32BufferAttribute(data[name],name==='uv'?2:3))
   if(!batches.has(m))batches.set(m,[])
   batches.get(m).push(g)
  }
  bins.clear()
 }
 return {add,flush}
}
