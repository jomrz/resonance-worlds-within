/* Shared, deterministic art manifest. No Three.js dependency. */
export function generateTemple(seed=210, density=1){
  seed=Number(seed)>>>0; density=Math.max(0,Math.min(2,Number(density)||0));
  let state=seed, objects=[];
  const rand=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296};
  const range=(a,b)=>a+(b-a)*rand();
  const materials={
    basalt:{color:"#354c49",roughness:.97},stone:{color:"#859187",roughness:.94},
    pale:{color:"#b7b6a0",roughness:.84},dark:{color:"#505f58",roughness:.98},
    moss:{color:"#516c49",roughness:1},leaf:{color:"#789467",roughness:1},
    bronze:{color:"#aa8c53",roughness:.45,metalness:.42},
    inlay:{color:"#81c5b9",roughness:.42,emissive:"#357d72",emissiveIntensity:.35},
    water:{color:"#244e53",roughness:.22,metalness:.35},
    crystal:{color:"#83c9c3",roughness:.32,emissive:"#378d86",emissiveIntensity:.3}
  };
  const put=(kit,shape,material,x,y,z,sx,sy,sz,yaw=0,axis="y",extra={})=>{
    objects.push({id:kit+"-"+objects.length,kit,shape,material,position:[x,y,z],size:[sx,sy,sz],yaw,axis,role:"visual",...extra});
  };
  const box=(kit,mat,x,y,z,w,h,d,yaw=0)=>put(kit,"box",mat,x,y,z,w,h,d,yaw);
  const ring=(x,y,z,r,t,axis="y",mat="inlay")=>put("resonance","ring",mat,x,y,z,r,t,r,0,axis);
  const reserved=[
    {id:"approach",minX:-8,maxX:-3.4,minZ:-1.45,maxZ:1.45},
    {id:"crossing",minX:-3.6,maxX:3.6,minZ:-1.45,maxZ:1.45},
    {id:"gate",minX:3.35,maxX:9,minZ:-1.4,maxZ:1.4},
    {id:"inner-path",minX:8.5,maxX:23,minZ:-1.65,maxZ:1.65},
    {id:"urn",minX:17,maxX:22,minZ:-3,maxZ:3}
  ];
  // Ground and water are visual equivalents, not physics bodies.
  box("terrain","basalt",7,-.9,0,33,1,19);
  box("terrain","water",0,-.36,0,7.05,.06,13.6);
  for(const [x,w] of [[-5.75,4.5],[5.75,4.5],[15.75,15.5]]){
    box("terrain","dark",x,-.33,0,w,.6,13.6);
    for(let tx=x-w/2+.48;tx<x+w/2-.1;tx+=.98)
      for(let tz=-6.33;tz<6.45;tz+=.98)
        box("surface",rand()<.22?"pale":"stone",tx,-.045,tz,.955,.11,.955);
  }
  for(const side of [-1,1]){
    const z=side*2.45;
    box("architecture","dark",5.65,.17,z,1.65,.36,1.8);
    box("architecture","pale",5.65,.48,z,1.38,.26,1.54);
    for(let level=0;level<5;level++){
      box("architecture",level%2?"pale":"stone",5.65,.91+level*.63,z,1.03,.61,1.16);
      box("architecture","dark",5.07,.91+level*.63,z,.12,.38,.58);
    }
    box("architecture","pale",5.65,4.03,z,1.45,.35,1.56);
    put("architecture","cone","stone",5.65,4.69,z,1.12,1.05,1.12,Math.PI/4);
    box("architecture","dark",7.32,1.05,side*1.78,2.35,2.12,.46);
    for(const x of [-6.5,4.35,10.5,14.5,19.5,22.1]){
      box("architecture","dark",x,.11,side*5.5,1.15,.24,1.15);
      put("architecture","column","stone",x,1.45,side*5.5,.66,2.55,.66,Math.PI/8);
      box("architecture","pale",x,2.82,side*5.5,.95,.27,.95);
    }
    for(let i=0;i<5;i++)box("architecture","basalt",10.1+i*2.65,.48,side*6.2,2.5,.96,.5);
    for(let j=0;j<3;j++)box("architecture","stone",5.78, .58+j*.92,side*(3.48+j*.48),.56,.89,.9);
    for(let i=0;i<7;i++){
      const x=-6.8+i*.43;
      box("surface","bronze",x,.034,side*1.04,.34,.025,.07);
    }
  }
  box("architecture","stone",5.65,3.89,0,1.36,.57,6.42);
  box("architecture","dark",5.65,4.29,0,1.55,.23,6.75);
  box("architecture","pale",5.65,4.48,0,1.19,.17,5.9);
  for(const r of [.22,.43,.65])ring(4.91,4.02,0,r,.025,"x");
  // Static modal-inspired radial engraving: not a live acoustic simulation.
  const n=12;
  for(let i=0;i<n;i++){
    let a=i*Math.PI*2/n;
    box("resonance","bronze",4.9,4.02+Math.sin(a)*.85,Math.cos(a)*.85,.055,.095,.095);
  }
  for(const x of [-5.65,12.5,19.5])for(const r of [.48,1.05,1.48])ring(x,.048,0,r,.018);
  // Placeholder stones are display only; real bridge progression stays in gameplay.
  for(let i=0;i<7;i++)box("resonance","dark",-2.9+i*.97,-.28,0,.7,.14,.95);
  box("artifact","dark",19.5,.16,0,2.2,.32,2.2);
  put("artifact","column","pale",19.5,.48,0,1.45,.3,1.45);
  put("artifact","column","bronze",19.5,.95,0,.62,.75,.62);
  put("artifact","column","stone",19.5,1.34,0,1.02,.38,1.02);
  put("artifact","cone","crystal",19.5,1.83,0,.56,.78,.56);
  for(const z of [-3.4,3.4]){
    put("artifact","column","dark",12.5,.44,z,.72,.85,.72);
    put("artifact","cone","crystal",12.5,1.14,z,.48,.62,.48);
  }
  const vegetationZones=[[-7.7,-3.65],[3.65,7.8],[8.6,23.3]];
  // Scatter only low-profile detail on the edges. Never block the reserved path.
  for(let i=0;i<Math.round(190*density);i++){
    const zone=vegetationZones[Math.floor(rand()*vegetationZones.length)],x=range(...zone),z=(rand()<.5?-1:1)*range(4.25,6.1),s=range(.10,.36);
    if(reserved.some(a=>x+s>=a.minX&&x-s<=a.maxX&&z+s>=a.minZ&&z-s<=a.maxZ))continue;
    const vegetation=rand()<.55;
    put(vegetation?"vegetation":"terrain-detail",vegetation?"cone":"rock",
      vegetation?(rand()<.5?"moss":"leaf"):(rand()<.5?"dark":"pale"),x,s*.47,z,s,s*(vegetation?2.2:.75),s,range(0,Math.PI*2));
  }
  return {schemaVersion:1,world:"temple-threshold",seed,density,units:"meters",coordinates:"Three.js Y-up",materials,reserved,anchors:{gate:[6.03,1.75,0],pool:[0,-.36,0],urn:[19.5,1.34,0],spawn:[-6.6,0,0]},objects};
}
