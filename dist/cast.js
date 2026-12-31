import * as T from 'three';
const {sin,cos,PI,abs,max,min}=Math;
const cloth=new T.MeshStandardMaterial({vertexColors:true,roughness:.84,flatShading:false,side:T.DoubleSide});
const ink=0x202138,cream=0xffebcc,gold=0xe8b15a,berry=0x953956;
const shadowMat=new T.MeshBasicMaterial({color:0x251836,transparent:true,opacity:.21,depthWrite:false});
cloth.onBeforeCompile=shader=>{
 shader.vertexShader='varying vec3 weave;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n weave=position;');
 shader.fragmentShader='varying vec3 weave;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
 #include <color_fragment>
 float thread=sin(weave.y*480.)*sin(weave.x*520.);
 float falloff=1.-smoothstep(.002,.01,length(fwidth(weave)));
 float textile=step(diffuseColor.r*.86,diffuseColor.b);
 diffuseColor.rgb*=1.+textile*(.045*thread*falloff+.037*sin(weave.y*82.+3.*sin(weave.x*26.)));
 `)
};
const shadowGeo=new T.CircleGeometry(1,16);
function joint(parent,x,y,z){
 const o=new T.Group();parent.add(o);o.position.set(x,y,z);return o
}
// Bake each moving segment into one vertex-colored mesh.
const glaze=new T.MeshStandardMaterial({vertexColors:true,roughness:.23,metalness:.1});
function tailor(){
 const groups=new Map();
 function triangle(o,col,a,b,c){
  if(!groups.has(o))groups.set(o,{pos:[],rgb:[]});
  const {pos,rgb}=groups.get(o),v=new T.Color(col);
  pos.push(...a,...b,...c);for(let i=0;i<3;i++)rgb.push(v.r,v.g,v.b)
 }
 function loft(o,col,x,z,rows,n=10){
  let prev;
  for(const [y,w,d,dz=0,dx=0] of rows){
   const ring=Array.from({length:n},(_,i)=>[x+dx+w*sin(i*2*PI/n),y,z+dz+d*cos(i*2*PI/n)]);
   if(prev)for(let i=0;i<n;i++){
    const j=(i+1)%n;
    triangle(o,col,prev[i],prev[j],ring[i]);triangle(o,col,ring[i],prev[j],ring[j])
   }
   if(!prev||y===rows.at(-1)[0])for(let i=1;i<n-1;i++){
    if(!prev)triangle(o,col,ring[0],ring[i+1],ring[i]);else triangle(o,col,ring[0],ring[i],ring[i+1])
   }
   prev=ring
  }
 }
 function oval(o,col,x,y,z,w,h,d,n=8){
  loft(o,col,x,z,[[-1,.24],[-.54,.86],[.28,1],[.81,.62],[1,.2]].map(([a,b])=>[y+a*h,w*b,d*b]),n)
 }
 function finish(material=cloth){
  for(const [o,{pos,rgb}] of groups){
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.computeVertexNormals();
   // Average only matching vertices within each piece of fabric or skin.
   const sums=new Map(),norm=g.attributes.normal;
   const ids=[];
   for(let i=0;i<pos.length;i+=3){
    const key=[...pos.slice(i,i+3),...rgb.slice(i,i+3)].join(',');
    if(!sums.has(key))sums.set(key,new T.Vector3());
    const v=sums.get(key);v.x+=norm.array[i];v.y+=norm.array[i+1];v.z+=norm.array[i+2];ids.push(v)
   }
   ids.forEach((v,i)=>v.normalize().toArray(norm.array,i*3));
   o.add(new T.Mesh(g,material))
  }
 }
 return {loft,oval,tri:triangle,finish}
}
export function figure(parent,role,color,id){
 const {loft,oval,tri,finish}=tailor();
 const root=joint(parent,0,0,0),body=joint(root,0,0,0),head=joint(body,0,1.565,.008);
 const mannequin=role==='still',known=role==='familiar',porter=role==='keeper',guard=role==='guard',hood=role==='dreamer',guide=role==='guide',uniform=guard||porter||role==='usher',shop=role==='shopper';
 const skin=mannequin?0xe8dcca:[0x975a40,0xeab089,0x774737,0xc7815c,0xe6a47b,0xae6948][id%6];
 const hair=mannequin?0xbda98b:known?0x392837:[0x342333,0x683934,0x211d2a,0x432734,0xa55437,0x332938][id%6];
 const long=known||guide||role==='resident'||shop&&id%2===0;
 const coat=porter||known||guide||role==='resident';
 const trousers=mannequin?0xc4b7aa:hood?0x485b72:shop&&id%2?0x384966:ink;
 const top=porter?0x283047:mannequin?0xe5d7c2:color;
 const trim=mannequin?0xd1bfa8:uniform?gold:known?0xffdb9f:guide?0xace6d2:cream;
 const width=guard?1.1:long?.91:1;
 const scale=porter?1.06:guard?1.04:known?1:[.96,1.01,.94,1.045,.99][id%5];
 body.scale.set(scale*width,scale,scale);
 const shade=new T.Mesh(shadowGeo,shadowMat);shade.rotation.x=-PI/2;shade.scale.set(.29,.19,1);shade.position.y=.042;root.add(shade);
 if(mannequin){
  const white=0xf5eee4,seam=0x53484a;
  root.rotation.y=[.46,-.54,.1][id%3];body.position.y=.085;
  loft(root,ink,0,0,[[.012,.385,.35],[.068,.385,.35],[.084,.36,.33]],28);
  loft(root,gold,0,0,[[.054,.387,.351],[.064,.387,.351]],28);
  loft(body,white,0,0,[[.82,.1,.083],[.92,.162,.116],[1.01,.156,.115],[1.14,.112,.092],[1.32,.163,.124,.015],[1.42,.203,.095],[1.48,.098,.071],[1.55,.055,.055]],18);
  loft(body,seam,0,0,[[1.105,.126,.1],[1.115,.124,.1]]);
  loft(body,seam,0,0,[[1.54,.065,.063],[1.56,.063,.061]]);
  loft(head,white,0,0,[[-.017,.039,.05,.038],[.027,.075,.089,.014],[.107,.098,.119],[.169,.097,.11],[.217,.075,.083],[.245,.033,.038],[.248,.005,.006]],20);
  head.rotation.z=[-.09,.06,0][id%3];
  for(const s of [-1,1]){
   const leg=joint(body,s*.082,.91,0);
   leg.rotation.z=s*(s>0?.14:.045);
   loft(leg,white,0,0,[[-.9,.032,.049],[-.79,.031,.04],[-.61,.056,.068],[-.44,.046,.053],[-.39,.052,.06],[-.19,.072,.081],[0,.08,.09]],14);
   loft(leg,seam,0,0,[[-.441,.048,.055],[-.43,.048,.056]]);
   oval(leg,white,0,-.872,.049,.055,.047,.124);
   const arm=joint(body,s*.197,1.405,0);
   arm.rotation.z=s*(s===(id%2?1:-1)?.57:.12);arm.rotation.x=s*.07;
   oval(arm,seam,0,0,0,.057,.056,.057);
   loft(arm,white,0,0,[[-.304,.038,.042],[-.13,.051,.056],[-.02,.056,.06],[.043,.035,.04]],12);
   const fore=joint(arm,0,-.313,0);
   fore.rotation.z=-arm.rotation.z*2.21;fore.rotation.x=id===2&&s<0?-2.1:-.39;
   oval(fore,seam,0,0,0,.037,.034,.037);
   loft(fore,white,0,0,[[-.281,.025,.03],[-.115,.041,.046],[-.01,.037,.041]],12);
   oval(fore,white,0,-.35,.012,.025,.085,.044)
  }
  finish(glaze);return {root,body,head,scale,shade,limbs:[],lower:[],lids:[]}
 }
 head.scale.set(.87,.91,.94);
 body.scale.x*=.94;
 loft(body,skin,0,0,[[1.43,.082,.074],[1.58,.059,.064,.012],[1.63,.065,.07,.01]]);
 loft(body,top,0,0,[[known?.945:coat?.727:.891,coat?.226:.202,.162],[.988,.192,.145],[1.13,long?.131:.151,.095],[1.31,.166,.119,.014],[1.415,.198,.098],[1.467,.157,.079],[1.487,.07,.07]],12);
 loft(body,uniform?ink:trim,0,0,[[1.059,.184,.141],[1.097,.174,.13]]);
 if(uniform||coat||role==='employee'){
  for(const s of [-1,1]){
   tri(body,cream,[0,1.435,.137],[s*.058,1.489,.083],[s*.064,1.408,.141]);
   loft(body,ink,s*.106,.124,[[1.017,.05,.011],[1.036,.052,.012]],6)
  }
  if(uniform)loft(body,berry,0,.156,[[1.247,.022,.009],[1.422,.012,.008],[1.452,.024,.009]],6);
  tri(body,cream,[-.086,1.476,.11],[0,1.227,.16],[.086,1.476,.11]);
  for(const s of [-1,1]){
   tri(body,porter?berry:ink,[s*.076,1.475,.12],[s*.137,1.398,.115],[0,1.217,.164]);
   if(uniform)loft(body,gold,s*.162,0,[[1.448,.052,.071],[1.464,.05,.068]],6)
  }
  for(let k=0;k<3;k++)oval(body,gold,0,1.219-k*.07,.15,.011,.011,.01,5);
  if(!known)oval(body,trim,.098,1.35,.115,.034,.022,.008,6)
 }
 if(known||guide||shop){
  loft(body,trim,0,0,[[1.41,.124,.122],[1.462,.146,.116],[1.514,.098,.095]]);
  loft(body,trim,-.08,.154,[[1.13,.035,.013,0,-.044],[1.335,.043,.015],[1.45,.046,.019,0,.033]],6)
 }
 // Chin, cheekbones and a slightly projecting brow.
 loft(head,skin,0,0,[[-.034,.043,.049,.054],[-.006,.076,.077,.032],[.054,.099,.101,.015],[.097,.106,.108,.005],[.163,.103,.11],[.206,.078,.085],[.226,.037,.045]],12);
 for(const s of [-1,1]){
  oval(head,skin,s*.103,.064,0,.016,.032,.019,6);
  if(!mannequin){

   tri(head,hair,[s*.021,.103,.113],[s*.07,.103,.095],[s*.045,.113,.108]);
   if(long)oval(head,gold,s*.108,.03,.014,.009,.02,.01,5)
  }
 }
 tri(head,skin,[-.014,.035,.115],[.013,.035,.115],[0,.041,.139]);
 for(const s of [-1,1])tri(head,skin,[s*.014,.035,.114],[0,.041,.139],[0,.092,.11]);
 if(!mannequin)oval(head,0x783f41,0,.009,.115,.024,.004,.003,6);
 if(!mannequin){
  loft(head,hair,0,-.018,[[.099,.114,.104],[.166,.119,.132],[.221,.102,.11,0,-.009],[.244,.051,.069,0,-.022]]);
  oval(head,hair,-.06,.155,.079,.069,.046,.046);
  for(const side of [-1,1]){
   loft(head,hair,side*.094,.029,[[.061,.005,.014],[.119,.017,.04],[.166,.013,.046]],7);
   if(!uniform)oval(head,hair,side*.041,.184,.081,.054,.041,.043)
  }
  if((id%5===3||id===5)&&!long){
   loft(head,hair,0,.043,[[-.039,.041,.052,.015],[.001,.082,.068],[.022,.088,.063]],12)
  }
  if(long){
   loft(head,hair,0,-.074,[[-.148,.143,.067,0,.018],[.02,.119,.075],[.169,.114,.069]]);
   for(const s of [-1,1])loft(head,hair,s*.099,.015,[[-.095,.024,.04,0,s*.02],[.07,.022,.069],[.17,.031,.06]],7);
   if(guide)oval(head,hair,0,.193,-.104,.089,.09,.085)
  }else if(id%3===1&&!uniform)oval(head,hair,0,.22,-.027,.13,.077,.12)
 }
 if(porter||guard||role==='usher'){
  loft(head,top,0,0,[[.169,.129,.133],[.221,.146,.147],[.264,.135,.137]]);
  loft(head,gold,0,0,[[.18,.136,.14],[.193,.138,.142]]);
  oval(head,ink,0,.164,.103,.119,.012,.099);
  oval(head,gold,0,.225,.148,.022,.023,.01,6)
 }
 if(guide)loft(head,trim,0,0,[[.165,.134,.142],[.183,.137,.145]]);
 if(hood){
  oval(body,0x274652,0,1.222,-.158,.174,.226,.104);
  oval(head,top,0,.085,-.072,.153,.185,.124);
  loft(body,top,0,0,[[1.397,.14,.136],[1.503,.159,.118]])
 }
 if(known){
  const chair=joint(root,0,0,0);
  loft(chair,0x794251,0,-.05,[[.386,.256,.26],[.457,.256,.26]],12);
  loft(chair,gold,0,-.05,[[.008,.2,.2],[.043,.195,.195],[.08,.044,.044],[.39,.044,.044]],10)
 }
 const lids=[];
 if(!mannequin)for(const side of [-1,1]){
  const lid=joint(head,side*.043,.08,.109);
  oval(lid,0x312234,0,0,0,.014,.005,.006,6);lids.push(lid)
 }
 const limbs=[],lower=[];
 for(const side of [-1,1])for(const arm of [false,true]){
  const j=joint(body,side*(arm?.193:.092),arm?1.395:.91,0);
  const k=joint(j,0,arm?-.31:-.417,0);
  limbs.push(j);lower.push(k);
  if(arm){
   loft(j,top,0,0,[[-.331,.048,.054],[-.136,.06,.066],[-.034,.068,.073],[.032,.054,.059],[.057,.029,.038]],8);
   loft(k,top,0,0,[[-.272,.04,.042],[-.083,.051,.057],[.019,.048,.05]],8);
   loft(k,trim,0,0,[[-.276,.043,.047],[-.249,.044,.048]],8);
   loft(k,skin,0,0,[[-.408,.013,.021,.025],[-.374,.022,.036,.016],[-.316,.028,.04,.006],[-.27,.026,.032]],9);
   oval(k,skin,-side*.019,-.334,.041,.013,.034,.012,6);
   if(shop&&side===1){
    for(const t of [-1,1])loft(k,ink,.035,t*.066,[[-.49,.009,.009],[-.346,.009,.009,-t*.052]],5);
    loft(k,id%2?berry:0xc88e4d,.046,0,[[-.757,.094,.161],[-.733,.099,.165],[-.476,.073,.154]],8);
    oval(k,gold,.125,-.553,0,.01,.024,.028)
   }
  }else{
   loft(j,trousers,0,0,[[-.436,.062,.072],[-.25,.074,.094],[-.07,.082,.092],[.069,.073,.084]],9);
   loft(k,trousers,0,0,[[-.415,.058,.069],[-.316,.052,.058],[-.141,.066,.082,-.014],[.023,.062,.071]],8);
   loft(k,mannequin?0xc1b4a5:0x211e2b,0,.048,[[-.491,.069,.14],[-.452,.07,.141],[-.42,.065,.099,-.03],[-.385,.054,.064,-.047]],9);
   loft(k,shop||hood?cream:0x463638,0,.048,[[-.492,.07,.141],[-.475,.071,.143]],9)
  }
 }
 finish();
 return {root,head,body,lids,limbs,lower,shade,scale}
}
export function pose(a,t,stride,observe,previous,met,focus,p){
 const {role,head,body,limbs,lower,scale,root}=a;
 const sit=role==='familiar',u=t+a.phase;
 const walking=abs(stride);
 const blink=(u+14)%(3.2+.21*(a.phase%6));
 for(const lid of a.lids)lid.scale.y=min(1,.04+abs(blink-.077)*14);
 body.position.y=sit?-.404:-.34*walking*walking+.002*sin(u*2.1);
 body.rotation.y=stride*.22+.021*sin(u*.73);
 body.rotation.z=.015*sin(u*1.31)+.043*stride;
 body.rotation.x=.032*walking+.006*sin(u*2.1);
 body.position.x=.012*sin(u*.83)+.033*stride;
 head.rotation.x=.025*sin(u*1.5);
 const angle=Math.atan2(p.x-root.position.x,p.z-root.position.z)-root.rotation.y;
 const near=root.position.distanceTo(p)<5||observe;
 head.rotation.y=near?max(-.8,min(.8,Math.atan2(sin(angle),cos(angle)))):.13*sin(.85*u);
 for(const side of [0,1]){
  const l=2*side,s=side?1:-1,d=stride*s;
  limbs[l].rotation.x=sit?-PI/2:d;
  limbs[l].rotation.z=s*.028;
  lower[l].rotation.x=sit?PI/2:.042+.79*max(0,d);
  const arm=limbs[l+1],elbow=lower[l+1];
  arm.rotation.z=sit?-s*.055:s*(.105+.022*sin(u*1.7));
  arm.rotation.x=sit?-.37:.08-d*.77+.027*sin(u*1.67+s);
  elbow.rotation.x=sit?-.77:-.23-.38*max(0,d);
  if(role==='shopper'&&side){arm.rotation.x=-.04-d*.32;elbow.rotation.x=-.08}
  if(role==='keeper'){
   // Local +Z faces forward. Let the forearms rest just ahead of the hips.
   arm.rotation.x=.055+.014*sin(u*1.5);
   elbow.rotation.x=-.29;
   arm.rotation.z=s*.092
  }
 }
 if(role==='employee'||role==='guide'){
  limbs[1].rotation.x=role==='guide'?-1.14:-.58;lower[1].rotation.x=-.32+.19*sin(u*2)
 }
 if(sit&&(observe||previous&&met)){limbs[3].rotation.z=1.35+.24*sin(focus*4);lower[3].rotation.x=-1.77}
 a.shade.visible=!sit
}