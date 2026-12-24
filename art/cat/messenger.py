import bpy,bmesh,os,math
from math import sin,cos,pi,tau,exp
from mathutils import Vector as V,Quaternion as Q
bpy.ops.wm.read_factory_settings(use_empty=True)
root=os.path.dirname(os.path.abspath(__file__))
sc=bpy.context.scene
ar=bpy.data.armatures.new('Courtyard')
rig=bpy.data.objects.new('TheMessenger',ar)
sc.collection.objects.link(rig)
bpy.context.view_layer.objects.active=rig
rig.select_set(True)
bpy.ops.object.mode_set(mode='EDIT')
def bone(name,a,b,parent=None):
 e=ar.edit_bones.new(name);e.head=a;e.tail=b
 if parent:e.parent=ar.edit_bones[parent]
bone('Pelvis',(0,0,1.59),(0,0,1.91))
bone('Spine',(0,0,1.91),(0,0,2.36),'Pelvis')
bone('Chest',(0,0,2.36),(0,0,2.78),'Spine')
bone('Head',(0,0,2.87),(0,0,3.25),'Chest')
bone('Key',(-.09,-.204,2.14),(-.19,-.24,1.73),'Spine')
parts={}
def add(m,b,verts,faces):
 v,f,w=parts.setdefault(m,([],[],[]));n=len(v)
 v.extend(verts);f.extend(tuple(n+i for i in face)for face in faces)
 w.extend(b if isinstance(b,list) else [b]*len(verts))
def loft(m,b,rows,cap=True,wrap=True):
 n=len(rows[0]);v=sum(rows,[]);f=[]
 for j in range(len(rows)-1):
  for i in range(n if wrap else n-1):
   a=j*n+i;k=j*n+(i+1)%n;f.append((a,k,k+n,a+n))
 if cap:f+=[tuple(range(n)),tuple(range(len(v)-n,len(v)))]
 add(m,b,v,f)
def form(m,b,rows,n=18):
 loft(m,b,[[(x+r*cos(tau*j/n),y+d*sin(tau*j/n),z)for j in range(n)]for x,y,z,r,d in rows])
def orb(m,b,p,r,n=10,k=6):
 x,y,z=p;a,d,h=r
 form(m,b,[(x,y,z+h*sin(t),a*cos(t),d*cos(t))for t in [-1.52+3.04*j/k for j in range(k+1)]],n)
def rope(m,b,pts,r,n=7):
 rows=[]
 for j,p in enumerate(pts):
  v=(V(pts[min(len(pts)-1,j+1)])-V(pts[max(j-1,0)])).normalized()
  if j==0:u=v.orthogonal().normalized()
  w=v.cross(u).normalized();u=w.cross(v)
  width=r[j] if isinstance(r,list) else r
  rows.append([V(p)+width*(u*cos(i*tau/n)+w*sin(i*tau/n)) for i in range(n)])
 loft(m,b,rows)
def panel(m,b,v):
 add(m,b,v,[tuple(range(len(v)))])
def weights(a,b,t):return {a:1-t,b:t}
F='Velvet';C='Charcoal';L='Facing';G='Brass';S='Stitch';H='Head';B='Chest';P='Pelvis';W='Spine'
# Swept instep, splayed toe fan, two recessed clefts and a tucked heel.
def paw(b,s,front):
 rows=[]
 for h,rx,heel,toe,groove in [
  (.004,.077,.055,-.199,.55),(.012,.106,.077,-.23,.85),
  (.039,.123,.086,-.247,1),(.069,.126,.084,-.246,1),
  (.103,.116,.078,-.223,.85),(.129,.098,.074,-.187,.5),
  (.148,.079,.071,-.134,.12),(.174,.066,.068,-.081,0),
  (.209,.061,.066,-.048,0),(.238,.058,.063,-.04,0)]:
  ring=[]
  for j in range(36):
   a=tau*j/36;u=sin(a);v=cos(a)
   slot=exp(-((abs(u)-.342)/.104)**2)*max(v,0)*groove
   x=rx*u*(1+.24*v)+.009*v*groove
   y=heel+(toe-heel)*(.5+.5*v)+.031*slot-.017*groove*exp(-((abs(u)-.617)/.20)**2)*max(v,0)
   z=h-.014*slot*min(1,h/.05)
   if front:
    p=Q((0,1,0),-.34*s)@Q((1,0,0),.99)@V((x*.84,(y-.014)*.90,(z-.25)*1.03))
    ring.append(V(wrist)+p)
   else:ring.append((s*(.157+x-.08*y),y,z))
  rows.append(ring)
 if front:
  for t,r in [(.45,.055),(1,.061)]:
   p=V(wrist).lerp(V((s*.698,-.028,1.94)),t)
   rows.append([p+V((s*r*sin(tau*j/36),-r*cos(tau*j/36),.36*r*sin(tau*j/36))) for j in range(36)])
  loft(F,b,rows)
 else:
  # Continue the hind paw surface into the leg and blend across the ankle.
  wt=[b]*(36*7)+[weights(b,shin,t) for t in [.32,.74,1] for _ in range(36)]
  for p,r,binding in [((.155,.035,.327),.052,shin),((.14,.013,.67),.075,shin),((.133,-.034,.885),.079,weights(thigh,shin,.5)),((.134,-.026,1.16),.091,thigh),((.127,0,1.59),.119,thigh)]:
   rows.append([(s*(p[0]+r*sin(tau*j/36)),p[1]-r*cos(tau*j/36),p[2]) for j in range(36)])
   wt.extend([binding]*36)
  loft(F,wt,rows)
# muzzle and face
form(F,H,[(0,-.04,2.98,.064,.07),(0,-.047,3.02,.137,.13),(0,-.026,3.10,.206,.177),(0,-.012,3.185,.248,.196),(0,0,3.272,.222,.178),(0,.008,3.337,.168,.132),(0,0,3.373,.089,.076),(0,0,3.384,.03,.027)],32)
form(F,[B]*14+[weights(B,H,.45)]*14+[H]*14,[(0,0,2.65,.124,.12),(0,0,2.88,.078,.08),(0,0,3.09,.121,.105)],14)
orb('Nose',H,(0,-.233,3.096),(.032,.021,.017))
rope('Onyx',H,[(0,-.228,3.093),(0,-.228,3.068)],.004)
for s in [-1,1]:
 b='Ear'+str(s);bone(b,(s*.134,0,3.26),(s*.236,0,3.552),H)
 form(F,b,[(s*.145,.012,3.232,.102,.075),(s*.18,0,3.327,.082,.062),(s*.213,0,3.432,.052,.043),(s*.23,0,3.51,.029,.023),(s*.235,0,3.553,.006,.005)],14)
 panel('Rose',b,[(s*.125,-.059,3.315),(s*.222,-.058,3.317),(s*.245,-.046,3.407),(s*.233,-.022,3.517),(s*.181,-.05,3.421)])
 for j in range(3):
  z=3.11+j*.046;rope(F,H,[(s*.154,-.01,z),(s*.255,-.005,z+.008),(s*(.336+.024*(j%2)),.008,z+.039+j*.009)],[.076,.044,.001])
 orb('Muzzle',H,(s*.048,-.178,3.083),(.085,.047,.051),14)
 rope('Onyx',H,[(0,-.228,3.068),(s*.035,-.228,3.057),(s*.075,-.222,3.063),(s*.115,-.204,3.08)],[.004,.004,.003,.001])
 for j in range(3):
  rope('Silver',H,[(s*.075,-.219,3.082+j*.012),(s*.165,-.224,3.087+j*.019),(s*.31,-.224,3.066+j*.032),(s*(.391+j*.027),-.19,3.034+j*.042)],[.0025,.002,.0015,.0004],4)
 # convex slanted eyelids
 def eye(u,v,d):
  x=.102+.061*u
  return (s*x,-.201+.46*(x-.1)+.017*u*u+.01*v*v-d,3.165+.029*u+.028*v)
 for mat,scale,depth in [('Onyx',1.17,-.004),('Honey',1,0)]:
  rows=[]
  for i in range(15):
   u=i/7-1;rows.append([eye(u*scale,v*(1-u*u)*scale,depth)for v in [-1,-.5,0,.5,1]])
  loft(mat,H,rows,False,False)
 orb('Onyx',H,eye(-.16,.1,.003),(.009,.006,.022))
 orb('Glint',H,eye(-.26,.46,.01),(.005,.004,.005),6,4)
 rope(F,H,[eye(u,v,-.004) for u,v in [(-1.19,-.22),(-.55,1.05),(.35,1.38),(1.27,.44)]],[.003,.016,.017,.001])
# coat torso
rows=[(0,0,1.58,.274,.216),(0,0,1.86,.232,.2),(0,0,2.15,.177,.148),(0,0,2.33,.195,.167),(0,0,2.59,.254,.191),(0,0,2.72,.29,.155),(0,0,2.817,.117,.104)]
form(C,sum(([b]*24 for b in [P,weights(P,W,.4),W,weights(W,B,.46),B,B,B]),[]),rows,24)
form('Belt',W,[(0,0,z,r,d)for z,r,d in [(2.123,.198,.169),(2.137,.203,.174),(2.214,.203,.174),(2.224,.197,.17)]])
rope(G,W,[(x,-.187,z) for x,z in [(-.052,2.127),(.053,2.127),(.053,2.22),(-.052,2.22),(-.052,2.127)]],.008)
rope(G,W,[(0,-.192,2.17),(-.052,-.192,2.17)],.005)
for s in [-1,1]:
 for z,d,b in [(2.31,.166,W),(2.475,.186,B),(1.94,.2,W),(1.737,.216,P)]:
  orb(G,b,(s*.074,-d,z),(.024,.014,.024))
 panel(F,B,[(0,-.205,2.59),(.143,-.127,2.777),(0,-.133,2.84),(-.143,-.127,2.777)])
 flap=[(s*.105,-.156,2.81),(s*.223,-.126,2.68),(s*.19,-.153,2.63),(-s*.074,-.221,2.48)]
 panel(L,B,flap);rope(S,B,flap,.004)
 collar=[(s*.075,-.122,2.692),(s*.276,-.118,2.847),(s*.162,-.066,2.984),(s*.10,-.01,2.991)]
 panel(C,B,collar);rope(S,B,collar,.005)
# Continuous turned collar from left point around the nape to right point.
top=[];base=[];edge=[]
for j in range(17):
 a=pi*j/16
 top.append((-.162*cos(a),-.066+.247*sin(a),2.984+.027*sin(a)))
 base.append((-.276*cos(a),-.118+.322*sin(a),2.847-.132*sin(a)))
 edge.append((-.248*cos(a),-.114+.226*sin(a),2.787-.102*sin(a)))
loft(L,B,[base,top],False,False)
loft(C,B,[edge,base],False,False)
rope(S,B,top,.005)
rope(S,B,base,.004)

for s in [-1,1]:
 a='Arm'+str(s);e='Elbow'+str(s);w='Wrist'+str(s)
 shoulder=(s*.244,0,2.676);elbow=(s*.49,0,2.254);wrist=(s*.74,-.033,1.86)
 bone(a,shoulder,elbow,B);bone(e,elbow,wrist,a);bone(w,wrist,(s*.81,-.06,1.63),e)
 rope(C,[a]*42+[weights(a,e,.5)]*14+[e]*42,[shoulder,(s*.302,0,2.6),(s*.45,0,2.31),elbow,(s*.537,-.01,2.189),(s*.67,-.033,1.99),wrist],[.11,.124,.096,.104,.102,.09,.08],14)
 rope(L,e,[(s*.65,-.03,2.01),(s*.741,-.033,1.854)],.119,16)
 rope(S,e,[(s*.663,-.03,1.998),(s*.668,-.03,1.99)],.122,16)
 orb(G,e,(s*.696,-.153,1.957),(.023,.013,.023))
 rope(C,a,[(s*.21,0,2.735),(s*.263,0,2.675),(s*.39,0,2.482)],[.085,.14,.155],14)
 orb(G,a,(s*.263,-.074,2.771),(.03,.024,.019))
 paw(w,s,True)
 thigh='Thigh'+str(s);shin='Shin'+str(s);foot='Foot'+str(s)
 hip=(s*.127,0,1.59);knee=(s*.133,-.034,.885);ankle=(s*.157,.012,.155)
 bone(thigh,hip,knee,P);bone(shin,knee,ankle,thigh);bone(foot,ankle,(s*.157,-.187,.072),shin)
 paw(foot,s,False)
 # separate cloth leaves
 leaf='Coat'+str(s);bone(leaf,hip,(s*.292,0,.68),P)
 panels=[];ww=[]
 for z,rx,ry,gap,t in [(1.93,.232,.201,0,0),(1.63,.28,.223,.02,.04),(1.32,.335,.238,.079,.48),(.98,.409,.271,.155,.94),(.647,.477,.287,.212,1)]:
  ring=[]
  for j in range(21):
   u=j/20;ang=gap+(pi-2*gap)*u;r=.02*t*sin(ang*8)
   ring.append((s*(rx+r)*sin(ang),-(ry+r)*cos(ang),z+t*.067*sin(pi*u)))
   ww.append(weights(P,leaf,t))
  panels.append(ring)
 loft(C,ww,panels,False,False)
 rope(S,leaf,panels[-1],.005)
# key
rope(G,'Key',[(-.09,-.184,2.14),(-.155,-.19,2),(-.205,-.205,1.866)],.005)
rope(G,'Key',[(-.205+.037*cos(tau*j/16),-.208,1.83+.037*sin(tau*j/16))for j in range(17)],.007)
rope(G,'Key',[(-.205,-.21,1.8),(-.205,-.21,1.654)],.011)
for z in (1.666,1.699):rope(G,'Key',[(-.205,-.21,z),(-.24,-.21,z)],.008)
tail=[(0,.172,1.66),(0,.32,1.53),(-.045,.5,1.208),(-.124,.699,.978),(-.278,.91,.846),(-.526,1.068,.872),(-.763,1.099,1.08),(-.759,1.074,1.31),(-.62,1.015,1.435)]
ww=[]
for j in range(8):
 bone('Tail'+str(j),tail[j],tail[j+1],P if not j else 'Tail'+str(j-1))
# Cubic centerline and continuous skin weights across each tail joint.
curve=[];widths=[]
radius=[.077,.065,.062,.067,.076,.083,.079,.066,.045]
def spline(k,t):
 a,b,c,d=[V((*tail[i],radius[i])) for i in [max(0,k-1),k,k+1,min(8,k+2)]]
 return b+.5*t*((c-a)+t*((2*a-5*b+4*c-d)+t*(3*(b-c)+d-a)))
def sample(p,t):
 curve.append(V(p[:3]));widths.append(p[3])
 u=max(0,min(7,t-.5));i=min(int(u),6)
 ww.extend([weights('Tail'+str(i),'Tail'+str(i+1),u-i)]*12)
for k in range(8):
 for j in range(5):sample(spline(k,j/5),k+j/5)
sample(spline(7,1),8)
end=curve[-1];direction=(end-curve[-2]).normalized()
for d,r in [(.017,.04),(.031,.029),(.039,.014),(.041,.005)]:sample((*tuple(end+direction*d),r),8)
rope(F,ww,curve,widths,12)
bpy.ops.object.mode_set(mode='OBJECT')
colors={'Velvet':'211e29','Muzzle':'34303a','Nose':'724845','Onyx':'0a0810','Honey':'ffb846','Glint':'fffdd1','Silver':'a79586','Rose':'945e52','Brass':'c68c46','Charcoal':'393339','Facing':'494148','Stitch':'786654','Belt':'29252c'}
for m,(v,f,weights_) in parts.items():
 me=bpy.data.meshes.new(m);me.from_pydata(v,[],f);me.update()
 assert len(v)==len(weights_),m
 bm=bmesh.new();bm.from_mesh(me);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
 for ed in bm.edges:
  if ed.is_manifold:ed.smooth=ed.calc_face_angle()<1.05
 for face in bm.faces:face.smooth=True
 bm.to_mesh(me);bm.free()
 ob=bpy.data.objects.new(m,me);sc.collection.objects.link(ob)
 mat=bpy.data.materials.new(m);mat.diffuse_color=[(i/255)**2.2 for i in bytes.fromhex(colors[m])]+[1];mat.metallic=.48 if m==G else 0;mat.roughness=.33 if m in [G,'Honey'] else .78
 mat.use_nodes=True
 sockets=mat.node_tree.nodes.get('Principled BSDF').inputs
 sockets['Base Color'].default_value=mat.diffuse_color
 sockets['Roughness'].default_value=mat.roughness
 sockets['Metallic'].default_value=mat.metallic
 ob.data.materials.append(mat)
 groups={b.name:ob.vertex_groups.new(name=b.name)for b in ar.bones}
 for j,wt in enumerate(weights_):
  for k,val in ({wt:1} if isinstance(wt,str) else wt).items():
   if val:groups[k].add([j],val,'REPLACE')
 ob.parent=rig;ob.modifiers.new('Deform','ARMATURE').object=rig
def pose(frame,bend):
 def rotate(name,x=0,y=0,z=0):
  b=rig.pose.bones[name];r=b.bone.matrix_local.to_quaternion()
  rot=Q((1,0,0),x)@Q((0,1,0),y)@Q((0,0,1),z)
  b.rotation_quaternion=r.inverted()@rot@r;b.keyframe_insert('rotation_quaternion',frame=frame)
 a=bend*1.535
 rotate(P,a)
 b=rig.pose.bones[P];b.location=b.bone.matrix_local.to_quaternion().inverted()@V((0,0,-.465*bend**2));b.keyframe_insert('location',frame=frame)
 rotate(H,-a*.94,0,-.18*bend)
 rotate('Key',.17*bend,-.14*bend)
 for s in [-1,1]:
  rotate('Arm'+str(s),-a+.24*bend,.465*s*bend)
  rotate('Elbow'+str(s),-.54*bend,s*.084*bend)
  rotate('Wrist'+str(s),-.91*bend,-.18*s*bend,.12*s*bend)
  rotate('Thigh'+str(s),-a-.72*bend)
  rotate('Shin'+str(s),1.545*bend)
  rotate('Foot'+str(s),-.825*bend)
  rotate('Coat'+str(s),.085*bend,-s*.28*bend)
  rotate('Ear'+str(s),.32*bend)
 rotate('Tail0',-.22*bend)
 for j in range(1,8):rotate('Tail'+str(j),-.027*bend,0,-.087*bend)
for i in range(31):pose(i+1,i/30)
rig.animation_data.action.name='Fold'
sc.frame_start=1;sc.frame_end=31;sc.render.fps=30;sc.frame_set(1)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(root,'Messenger.blend'))
bpy.ops.export_scene.gltf(filepath=os.path.join(root,'messenger.glb'),export_format='GLB',export_texcoords=False,export_animation_mode='ACTIVE_ACTIONS',export_force_sampling=True)
