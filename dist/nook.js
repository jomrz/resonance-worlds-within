const $=id=>document.getElementById(id),cv=document.querySelector('canvas'),ctx=cv.getContext('2d'),bg=document.createElement('canvas')
let c=ctx,W,H,D,X,Y,S,R,t=0,seed=33
const {sin,cos,abs,PI,exp,hypot,min,max}=Math,T=PI*2,rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
function rect(x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h)}
function path(a,f,l=1){c.strokeStyle=f;c.lineWidth=l;c.stroke(new Path2D(a))}
function oval(x,y,w,h,f){c.fillStyle=f;c.beginPath();c.ellipse(x,y,w,h,0,0,T);c.fill()}
function grad(g,...colors){colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
const v=(y,h,...f)=>grad(c.createLinearGradient(0,y,0,y+h),...f),rad=(x,y,r,...f)=>grad(c.createRadialGradient(x,y,0,x,y,r),...f)
function halo(x,y,r,col){rect(x-r,y-r,r*2,r*2,rad(x,y,r,col,col.slice(0,7)+'00'))}
function room(){
 seed=8;c=bg.getContext('2d');c.setTransform(D,0,0,D,0,0)
 rect(0,0,W,H,v(0,H,'#102e29','#315844','#152b26'))
 c.save();c.translate(X,Y);c.scale(S,S)
 const edge=W/S/2,base=(H*.63-Y)/S
 halo(0,0,630,'#edbf6a66')
 for(let i=-Math.ceil(edge/58);i<=edge/58;i++)for(let j=-6;j<6;j++){
 c.save();c.translate(i*58,j*96+(i%2)*48);c.strokeStyle='#dbbb742c'
 for(let k of [1,-1]){c.scale(k,1);path('M0 -48 Q8 -26 25 -10 Q35 0 20 16 Q3 32 0 48 M0 23 Q22 0 12 -6 Q3 -6 9 2 Q17 7 0 14 M0 9 Q-10 -5 0 -21','#ebc77a30',1.3);oval(0,28,2,3,'#dcb76444')}
 c.restore()}
 rect(-edge,base-72,edge*2,76,v(base-72,76,'#b5804d','#432619','#231512','#633b26','#321f17','#130d0a'))
 for(let y of [base-70,base-59,base-16])rect(-edge,y,edge*2,9,v(y,9,'#cc9255','#6b4024','#23150e'))
 rect(-edge,base,edge*2,1200,v(base,500,'#573222','#9b5830','#281913'))
 for(let i=-16;i<=16;i++)path('M'+i*90+' '+base+' l'+i*180+' 660','#210d0799',2)
 for(let i=0;i<2300;i++){let y=base+rand()*650,x=(rand()*2-1)*edge;rect(x,y,rand()*95,rand()*2,rand()<.5?'#ffb56829':'#2a0a042d')}
 for(let k of [36,93,182,310,488])rect(-edge,base+k,edge*2,2,'#1d0d0bad')
 halo(0,base,415,'#ffbc5e88')
 // Turned walnut frame and brass beading
 oval(3,12,178,178,'#100b0966')
 for(let [r,a,b] of [[176,'#deb26e','#391d14'],[172,'#76401e','#1e120e'],[162,'#e3aa60','#452313'],[156,'#502a1b','#8d4f29'],[149,'#1e100c','#ffcf81'],[141,'#3a2016','#ffedaa']])oval(0,0,r,r,v(-r,r*2,a,b))
 for(let i=0;i<88;i++)oval(cos(i*T/88)*166,sin(i*T/88)*166,2,2,'#ffd58a88')
 c.save();c.beginPath();c.arc(0,0,136,0,T);c.clip()
 rect(-140,-140,280,280,v(-140,280,'#7bb5b4','#fff5c1','#ffa55b'))
 halo(-49,-33,100,'#ffffedff')
 for(let i=0;i<320;i++){let x=rand()*300-150,y=rand()*230-58+65*cos(x*.022);oval(x,y,rand()*21,rand()*27,rand()<.4?'#56775150':'#c6974040')}
 for(let j of [-1,1]){c.save();c.scale(j,1);path('M104 160 Q105 22 75 -17 Q46 -49 8 -52 M79 -9 Q64 -36 66 -83','#5339229c',6)
 for(let i=0;i<60;i++){let x=15+rand()*100,y=-72+rand()*60;c.save();c.translate(x,y);c.rotate(rand()*4);oval(0,0,10,4,'#6f702a77');c.restore()}c.restore()}
 for(let j=0;j<2;j++){c.rotate(PI/2);rect(-6,-138,12,276,'#704628');rect(-5,-138,2,276,'#ffdc87')}
 c.restore()
 halo(-30,-18,244,'#fff2a65c')
 for(let y of [143,153])rect(-195,y,390,12,v(y,12,'#ffd88c','#94552c','#2d180f'))
 // Oversized thread spool and needle
 const x=-min(edge,840)+72
 c.save();c.translate(x,base+69);c.scale(.91,.91)
 oval(20,0,142,29,'#13090777')
 for(let y of [-9,-225]){rect(-92,y,184,12,'#59331c');oval(0,y+12,92,29,'#5c301a');oval(0,y,92,27,v(y-27,54,'#764120','#f2be76'))}
 rect(-68,-221,136,210,'#6a291a')
 for(let i=0;i<115;i++){let y=-209+i*1.7;oval(0,y,74+rand()*2,22,grad(c.createLinearGradient(-76,0,76,0),'#371516','#9b3120','#e87942','#7b261d'));rect(-44,y+16,75,rand()*1.6,'#ffca7544')}
 oval(0,-224,92,27,'#bd804a');oval(0,-224,27,9,'#41251a')
 path('M20 -222 L115 -370','#d9cfaf',4);c.save();c.translate(118,-375);c.rotate(.57);oval(0,0,5,13,'#ffefc1');oval(0,0,2.4,9,'#32402c');c.restore()
 path('M120 -378 C190 -344 12 -120 148 11 S315 0 365 66','#d55a32',3);c.restore()
 // Antique books
 for(let i=0;i<3;i++){let x=min(edge,840)-255+i*19,y=base+60-i*67
 rect(x,y,340,63,['#401e19','#143638','#61251b'][i]);rect(x+15,y+6,300,49,v(y,55,'#5c3a23','#d9ab6c','#8d5f32'))
 for(let j=0;j<18;j++)rect(x+20,y+10+rand()*40,260,1,'#43291955')
 for(let d of [-2,55])rect(x-5,y+d,340,8,v(y+d,8,'#cf9547','#502519'))
 }
 for(let i=0;i<3;i++){let x=min(edge,840)-220-i*63,y=base+125+i*27
 oval(x,y+6,41,22,'#21130e');oval(x,y,42,22,'#c38c4f');oval(x,y-3,40,21,'#f4cb87');oval(x,y-3,33,16,'#bb7838');for(let a of [-1,1])for(let b of [-1,1])oval(x+8*a,y+5*b-3,4,2.6,'#291711')}
 c.restore()
 rect(0,0,W,H,rad(X,Y,max(W*.66,H*.8),'#060b0900','#07120f18','#030e0df0'))
 rect(0,0,W,H,v(H*.64,H*.36,'#11090600','#120d08c9'))
 for(let i=0;i<W*H/42;i++)rect(rand()*W,rand()*H,1,1,'#ffebc81a')
 c=ctx
}
const presets=[[.55,.45,1],[.7,.55,1],[.38,.88,1.12],[.48,.61,1],[.12,.98,.83],[.22,.75,.57],[.85,.66,1],[.52,.64,1],[.99,.28,.94]]
let selected=0,sync=false,paused=false,grab=null,last=-1,lastTime=0,pulse=-10
const friends=['#128ce6','#12ad68','#901648','#861758'].map((color,i)=>({color,i,m:0,o:.55,s:.45,h:.6,a:.55,b:.45,z:1,phase:1.57*i,offset:i*1.8,shock:-8}))
const names=['Roll','Turn in','Open','Close','Flicker','Blank','Vibrate','Smooth','Dull','Light','Click']
const meanings=['laughter','considering','receptive','shutting out the room','uncertain','lost for a moment','strong feeling','regaining composure','losing interest','a new idea','a sudden shift']
const durations=[3.1,3.8,4,4,2.6,1.9,3.2,4.8,4.4,3,1]
for(const f of friends){f.weights=names.map(()=>0);f.events=[];f.spin=f.snap=0}
let sceneStart=null,cue=0,until=0
function tell(msg,sec=3){$('tip').textContent=msg;until=t+sec}
function add(f,k,at=t,power=1){
 f.events=f.events.filter(e=>e.k!==k||e.at<at-.4)
 f.events.push({k,at,power})
}
function resume(){if(paused)$('pause').click()}
function clearAll(){
 sceneStart=null;$('story').textContent='▶ The test'
 for(const f of friends){f.events=[];f.weights.fill(0);f.spin=f.snap=0;f.shock=-9}
 pulse=-10;tell('Choose a friend and try two gestures together.')
}
function express(k){
 resume()
 if(sceneStart!==null)clearAll()
 const group=targets()
 for(const f of group){
 add(f,k)
 for(const other of friends){
 if(group.includes(other)||![0,4,6,7,9].includes(k))continue
 const dist=hypot(f.x-other.x,f.y-other.y)/R
 const twin=f.i>=2&&other.i>=2
 if(!twin&&dist>3.45||other.weights[3]>.55)continue
 const strength=(twin?.85:.45)+.18*other.weights[2]
 if(!other.events.some(e=>e.k===k&&e.at>t))add(other,k,t+.36+min(4,dist)*.18,strength)
 }
 }
 tell(names[k]+' · '+meanings[k])
}
for(let k=0;k<=names.length;k++){
 let b=document.createElement('button');b.textContent=names[k]||'Clear';b.title=meanings[k]||'Clear gestures'
 b.onclick=()=>k===names.length?clearAll():express(k);$('keys').append(b)
}
const scene=[
 [0,2,5],[1.3,2,1],[1.65,3,1],[2.5,1,4],[3.2,0,2],
 [4.5,2,10],[4.65,2,9],[5.15,3,2],[5.9,3,0],[6.42,2,0],
 [7.3,1,6],[7.6,1,0],[8.15,0,0],[8.7,0,7],[9.65,3,7],[10,2,7],[10.3,1,7]]
$('story').onclick=()=>{
 let stop=sceneStart!==null;clearAll();if(stop)return
 resume();sync=false;selected=0;ui();sceneStart=t;cue=0;$('story').textContent='■ Stop'
 tell('The test · Watch the maroon twins',3)
}
function advance(dt){
 if(sceneStart!==null){
 while(cue<scene.length&&t-sceneStart>=scene[cue][0]){let [,i,k]=scene[cue++];add(friends[i],k)}
 if(t-sceneStart>15.3){sceneStart=null;$('story').textContent='▶ The test';tell('Try layering Roll and Smooth.')}
 }
 if(until&&t>until){until=0;$('tip').textContent=sceneStart===null?'Select a friend · Layer gestures · Drag friends closer':'The test'}
 for(let f of friends){
 f.weights.fill(0)
 f.events=f.events.filter(e=>{
 const d=t-e.at,L=durations[e.k]
 if(d<0)return true
 if(d>L)return false
 if(e.k===10&&!e.done){e.done=true;f.snap+=PI*.5;f.phase+=1.9}
 const amp=e.power*min(1,d/(e.k===10?.035:.27))*min(1,(L-d)/(L*.43))
 f.weights[e.k]=max(f.weights[e.k],amp)
 return true
 })
 if(sync&&f.i===3){f.weights=friends[2].weights.slice();f.spin=friends[2].spin;f.snap=friends[2].snap}
 else f.spin+=dt*f.weights[0]*(4+3*sin(t*9))
 }
 let group=targets()
 names.forEach((_,k)=>{
 let b=$('keys').children[k],amount=Math.round(max(...group.map(f=>f.weights[k]))*100)+'%'
 if(b.style.getPropertyValue('--level')!==amount)b.style.setProperty('--level',amount)
 })
}

function resize(){
 W=max(1,innerWidth);H=max(1,innerHeight);D=min(2,devicePixelRatio);X=W/2;Y=H*.292;S=min(H/805,W/620);R=min(W*.094,H*.117)
 if(W/H<.86)R=min(W*.145,H*.094)
 for(let el of [bg,cv]){el.width=W*D;el.height=H*D;el.style.width=W+'px';el.style.height=H+'px'}

 const side=H<=540&&W>H,area=side?max(100,W-216):W,free=side?H-28:max(130,Math.min(H*.81,document.querySelector('footer').getBoundingClientRect().top-6))
 const narrow=area/free<.96
 X=area/2;Y=free*.34;S=min(free/640,area/620);R=narrow?min(area*.145,free*.125):min(area*.095,free*.145)
 ctx.setTransform(D,0,0,D,0,0);room()
 for(let f of friends){let i=f.i
 f.x=f.homeX=area*(narrow?[.26,.72,.3,.74][i]:[.19,.397,.604,.81][i])
 f.y=f.homeY=free*(narrow?[.49,.49,.795,.795][i]:[.66,.73,.64,.7][i])}
}
function targets(){return friends.filter(f=>!selected||f.i===selected-1||sync&&selected>=3&&f.i>=2)}
function ui(){
 let f=targets()[0];$('who').selectedIndex=selected;$('mood').selectedIndex=f.m
 for(let [k,val] of [['order',f.o],['rate',f.s],['halo',f.h]])$(k).value=val*100
 $('together').setAttribute('aria-pressed',sync)
}
$('who').onchange=e=>{selected=e.target.selectedIndex;ui()}
function mood(i){for(let f of targets()){f.m=i;[f.o,f.s]=presets[i]}ui()}
$('mood').onchange=e=>mood(e.target.selectedIndex)
for(let [k,id] of [['o','order'],['s','rate'],['h','halo']])$(id).oninput=e=>targets().forEach(f=>f[k]=+e.target.value/100)
$('together').onclick=()=>{sync=!sync;if(sync){let src=friends[selected===4?3:2],dst=friends[src.i===3?2:3];for(let k of ['o','s','h','m'])dst[k]=src[k]}ui()}
$('pause').onclick=e=>{paused=!paused;e.target.textContent=paused?'▶':'Ⅱ';e.target.setAttribute('aria-label',paused?'Resume motion':'Pause motion')}
$('tune').onclick=e=>{let el=$('controls');el.hidden=!el.hidden;e.target.setAttribute('aria-expanded',!el.hidden);e.target.classList.toggle('on',!el.hidden)}
$('reset').onclick=()=>{clearAll();selected=0;sync=false;friends.forEach(f=>f.h=.6);resize();mood(0)}
$('play').onclick=()=>{if(paused)$('pause').click();pulse=t;friends.forEach(f=>f.shock=t+f.x/W*.83)}
cv.onpointerdown=e=>{
 const f=friends.findLast(f=>hypot(f.px-e.clientX,f.py-e.clientY)<R*1.17)
 selected=f?f.i+1:0;ui();if(!f)return
 cv.setPointerCapture(e.pointerId);grab={f,id:e.pointerId}
 if(last===f.i&&performance.now()-lastTime<365)f.shock=t
 last=f.i;lastTime=performance.now()
}
cv.onpointermove=e=>{if(grab?.id===e.pointerId){grab.f.x=max(R,min(W-R,e.clientX));grab.f.y=max(R,min(H-R,e.clientY))}}
cv.onlostpointercapture=()=>grab=null
function draw(f,dt){
 const [roll,inside,open,close,flick,blank,vib,smooth,dull,light,click]=f.weights
 const i=f.i,m=f.m,link=sync&&i===3,slow=1-exp(-dt*5)
 f.a+=(f.o-f.a)*slow;f.b+=(f.s-f.b)*slow;f.z+=(presets[m][2]-f.z)*slow
 f.phase+=dt*(1-.99*blank)*(1-.85*dull)*(1-.56*inside)*(.35+f.b*f.b*6)
 if(link){const delta=friends[2].phase-f.phase;f.phase+=Math.atan2(sin(delta),cos(delta))*slow}
 f.offset+=((link?3.6:i*1.8)-f.offset)*slow
 let p=f.phase,q=f.offset,d=t-f.shock,bump=d<0?0:exp(-d*3)*sin(d*12),laugh=m===7?max(0,sin(p*1.6))**4:0
 let order=f.a+(m===3?.43*sin(p*1.7):0)-laugh*.38-abs(bump)*.6
 order+=(1-order)*smooth-.38*flick*sin(t*17);
 let chaos=1-max(0,min(1,order)),z=f.z*(1+.26*open-.29*inside-.14*close+.16*light-.1*dull+.1*flick*sin(t*14)+.24*click)*(1+.06*sin(p*2)+bump*.44+laugh*.15)
 let x=f.px=f.x+R*.053*vib*sin(t*52)+R*.10*sin(p*.79+q),y=f.py=f.y+R*(.05*vib*cos(t*39)+.24*dull-.19*light-.19*roll*abs(sin(t*7)))+R*(.105*cos(p+q)-.45*bump-.28*laugh)
 c.save();c.translate(x,max(H*.67,y+R));c.scale(1,.18);halo(0,0,R*1.1,'#160d0abb');c.restore()
 c.save();c.translate(x,y);c.scale(z*R,z*R)
 c.globalAlpha=1-.61*dull-.24*flick*(1+sin(t*17))-.22*blank;let r=.85+.92*f.h+.26*light+.18*open
 rect(-r,-r,r*2,r*2,grad(c.createRadialGradient(0,0,0,0,0,r),f.color,f.color+'f8',f.color+'de',f.color+'59',f.color+'00'))
 if(light+click>0){c.globalAlpha=min(1,light+click);halo(0,0,1.5,'#ffe899ed');c.globalAlpha=1}
 c.rotate(f.spin+f.snap)
 let knots=[],ang=p*.4+q,sp=sin(ang),cp=cos(ang)
 for(let j=0;j<=168;j++){
 let u=j*T/168,w=u*3+.45*sin(p+q),v=u*5+p*.31
 let A=.49*cos(w)+.19*cos(v),B=.47*sin(w)+.18*sin(v),C=.45*sin(4*u+p*.44)
 A+=chaos*(.38*sin(7*u+p+q)+.28*cos(2*u-p*1.2)+.21*sin(11*u-.8*p))
 B+=chaos*(.46*cos(5*u-p+q)+.34*sin(8*u+p*.9)+.19*cos(9*u+q+p))
 let xx=A*cp+C*sp,zz=C*cp-A*sp,yy=B*.88+zz*.36
 if(m===1)xx+=(i<2?1:-1)*.58*max(0,cos(u-p*.27))**15
 if(m===6)yy*=.57
 const fold=1-inside*(.47+.36*sin(u*3+t*4))
 xx*=fold;yy*=fold
 xx+=open*.22*cos(u*2);yy+=open*.22*sin(u*2)
 const seal=close*.87
 xx=xx*(1-seal)+seal*(.75+.12*cos(9*u+p))*cos(3*u)
 yy=yy*(1-seal)+seal*(.75+.12*cos(9*u+p))*sin(3*u)
 xx+=.055*vib*cos(20*u+t*33);yy+=.055*vib*sin(19*u+t*40)
 xx+=(.7*cos(2*u)-xx)*smooth*.88;yy+=(.5*sin(3*u+p*.4)-yy)*smooth*.88
 xx+=(.58*cos(u)-xx)*blank;yy+=(.58*sin(u)-yy)*blank
 knots.push([xx,yy,zz])
 }
 c.lineJoin=c.lineCap='round'
 for(let pass=0;pass<2;pass++){c.beginPath()
 for(let j=0;j<knots.length;j+=m===4?6:1){let [x,y]=knots[j];c.lineTo(x,y)}
 c.closePath();c.lineWidth=pass?max(.022,1.3/R):.063;c.strokeStyle=pass?'#fffaff':'#ffebff38';c.stroke()}
 c.restore()
 if(selected===i+1){c.fillStyle='#ffe2a0';c.beginPath();c.moveTo(x-5,y-R*z-10);c.lineTo(x+5,y-R*z-10);c.lineTo(x,y-R*z-4);c.fill()}
}
let prev=0
function frame(now){
 let dt=paused?0:min(.05,(now-prev)/1000);prev=now;t+=dt
 c.drawImage(bg,0,0,W,H)
 for(let i=0;i<66;i++){let x=(i*113.34+t*(2+i%5))%W,y=(H*4+i*79-t*(1+i%6))%H;oval(x,y,.5+i%3*.42,.5+i%3*.42,'#ffea9d88')}
 if(t-pulse<1.35){c.beginPath();c.arc(0,H*.55,(t-pulse)*W/.83,0,T);c.strokeStyle='#ffeabb80';c.lineWidth=2;c.stroke()}
 advance(dt);for(let f of friends)draw(f,dt)
 requestAnimationFrame(frame)
}
window.onresize=resize;ui();resize();requestAnimationFrame(frame)
if(new URLSearchParams(location.search).get('from')==='study'){
 const back=document.createElement('button')
 back.textContent='Back to study'
 back.style.cssText='position:fixed;left:4%;top:max(84px,calc(env(safe-area-inset-top) + 62px));z-index:3;font-size:12px;min-height:36px;padding:6px 13px'
 back.onclick=()=>location.href='./study.html?return=1&v=41'
 document.body.append(back)
}
