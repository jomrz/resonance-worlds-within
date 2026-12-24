import bpy, math, os
from math import sin,cos,tau,pi,exp
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
folder=os.path.dirname(os.path.abspath(__file__))
parts={}
def mesh(m,verts,faces):
 v,f=parts.setdefault(m,([],[]))
 n=len(v)
 v.extend((x,-z,y) for x,y,z in verts)
 f.extend(tuple(n+i for i in face) for face in faces)
def grid(m,rows,cap=True):
 n=len(rows[0]);v=sum(rows,[]);f=[]
 for j in range(len(rows)-1):
  for i in range(n):
   a=j*n+i;b=j*n+(i+1)%n
   f.append((a,b,b+n,a+n))
 if cap:f+=[tuple(range(n)),tuple(range(len(v)-n,len(v)))]
 mesh(m,v,f)
def turn(m,start,end,profile,N=16):
 a=Vector(start);axis=Vector(end)-a;u=axis.orthogonal().normalized();w=axis.normalized().cross(u)
 grid(m,[[a+axis*h+r*(u*cos(i*tau/N)+w*sin(i*tau/N)) for i in range(N)]for h,r in profile])
def rod(m,a,b,r,n=10):turn(m,a,b,[(0,r),(1,r)],n)
def pipe(m,path,r=.012,n=6):
 rows=[]
 for j,p in enumerate(path):
  d=(Vector(path[min(len(path)-1,j+1)])-Vector(path[max(0,j-1)])).normalized()
  if not j:u=d.orthogonal().normalized()
  w=d.cross(u).normalized();u=w.cross(d)
  rows.append([Vector(p)+r*(u*cos(i*tau/n)+w*sin(i*tau/n))for i in range(n)])
 grid(m,rows)
def q(x,k=.39):return math.copysign(abs(x)**k,x)
# Individually shaped cushion profiles, a rolled edge and a sunken center
def cushion(x,y,z,a,b,d,m):
 def loop(h,s):
  return [(x+a*s*q(cos(i*tau/36)),y+b*h,z+d*s*q(sin(i*tau/36)))for i in range(36)]
 grid(m,[loop(h,s)for h,s in [(-1,.82),(-.84,.97),(-.55,1),(.49,1),(.8,.98),(.96,.89),(1,.71),(.89,.45),(.81,.22)]])
 for h in [-.63,.67]:
  L=loop(h,1);pipe('Welt',L+[L[0]],.012)
cushion(-5.65,.425,3.8,.81,.18,.94,'Oxblood')
cushion(-5.46,.694,3.8,.69,.172,.685,'Hide')
for x in [-6.22,-5.06]:
 for z in [3.05,4.55]:
  turn('Rosewood',(x,0,z),(x,.32,z),[(0,.065),(.09,.077),(.25,.058),(.4,.094),(.63,.106),(.72,.079),(.8,.115),(1,.115)])
  rod('Brass',(x,.018,z),(x,.037,z),.08)
# Diamond buttoned back, tapered shoulders
def back(u,h):
 z=3.8+u*(.84+.09*h);y=.61+h*1.49-.17*u*u*h**4
 x=-5.934-.275*h-.22*u*u+.11*sin(h*pi)
 indent=0
 for k in range(4):
  for j in range(3+k%2):
   du=u-(j-(2+k%2)*.5)*.48;dv=h-(.285+.175*k)
   indent+=.122*exp(-110*du*du-530*dv*dv)
 x-=indent+.012*(cos(13*u+18*h)+cos(13*u-18*h))
 return x,y,z
rows=[]
for k in range(34):
 h=k/33;row=[back(i/20,h) for i in range(-20,21)]
 for sign in [1,-1]:
  x,y,z=back(sign,h)
  row.extend([(x-.075,y,z+.05*sign),(-6.42-.07*h,y,z),(-6.48-.07*h,y,z-.08*sign)])
  if sign==1:row.extend([(-6.49-.07*h,back(u,h)[1],back(u,h)[2])for u in [.65,.3,0,-.3,-.65]])
 rows.append(row)
grid('Hide',rows)
pipe('Welt',rows[-1][:41],.019)
for k in range(4):
 for j in range(3+k%2):
  x,y,z=back((j-(2+k%2)*.5)*.48,.285+.175*k)
  rod('Oxblood',(x,y,z),(x+.048,y,z),.037)
for s in [-1,1]:
 z=3.8+.787*s
 def roll(a,r=1):return [(-6.28+1.51*a,1+.45*(1-a)**3+.065*a+.198*r*cos(i*tau/20),z+.193*r*sin(i*tau/20))for i in range(20)]
 grid('Hide',[roll(i/10)for i in range(10)]+[roll(.98),roll(1,.9),roll(1.01,.71),roll(1.001,.4)])
 L=roll(1,.92);pipe('Welt',L+[L[0]],.014)
 for j in range(12):
  _,y,zz=roll(1,.77)[0];y=1.065+.155*cos(j*tau/12);zz=z+.15*sin(j*tau/12)
  rod('Brass',(-4.79,y,zz),(-4.743,y,zz),.015,6)
 cushion(-5.61,.719,z,.72,.30,.156,'Oxblood')
# Banker's lamp, brass harp, pull chain and a cased emerald shade
x=2.43;z=.42
turn('Brass',(x,1.26,z),(x,2.23,z),[(0,.306),(.035,.33),(.05,.33),(.065,.31),(.08,.289),(.11,.28),(.13,.19),(.155,.145),(.2,.09),(.22,.09),(.25,.054),(.29,.075),(.35,.049),(.39,.036),(.76,.036),(.8,.061),(.83,.054),(.88,.083),(.94,.077),(1,.034)],28)
for s in [-1,1]:
 pipe('Brass',[(x+s*a,b,z)for a,b in [(0,2.06),(.16,2.04),(.39,2.01),(.53,2.024),(.59,2.09),(.59,2.32),(.54,2.34)]],.023,10)
 rod('Brass',(x+s*.51,2.34,z),(x+s*.63,2.34,z),.048)
def shade(h,w,d):return [(x+w*q(cos(i*tau/40),.46),h,z+d*q(sin(i*tau/40),.7)) for i in range(40)]
grid('Jade',[shade(*a)for a in [(2.235,.545,.298),(2.26,.548,.304),(2.4,.51,.26),(2.495,.46,.17),(2.53,.38,.066)]])
L=shade(2.238,.545,.30);pipe('Brass',L+[L[0]],.011)
grid('Opal',[shade(2.227,.512,.28),shade(2.215,.43,.21)])
for i in range(17):rod('Brass',(2.81,2.23-i*.022,.54),(2.81,2.216-i*.022,.54),.009,6)
turn('Brass',(2.81,1.787,.54),(2.81,1.86,.54),[(0,.01),(.3,.025),(.75,.014),(1,.005)])

# Inclined compound microscope with horseshoe foot, rack, mirror and eyepiece
pipe('Black',[(1.7+.19*cos(.88+i*4.52/24),1.31,.9+.19*sin(.88+i*4.52/24))for i in range(25)],.051,10)
pipe('Brass',[(1.69,1.33,.72),(1.65,1.42,.72),(1.59,1.63,.72),(1.6,1.76,.72),(1.64,1.81,.82),(1.65,1.8,.9)],.046,12)
turn('Brass',(1.77,1.596,.91),(1.49,2.122,.91),[(0,.023),(.13,.028),(.14,.058),(.18,.066),(.21,.06),(.24,.076),(.29,.074),(.31,.059),(.72,.059),(.75,.071),(.8,.071),(.82,.048),(1,.048)],20)
rod('Black',(1.49,2.116,.91),(1.46,2.17,.91),.065,18)
turn('Brass',(1.639,1.815,.766),(1.639,1.815,1.058),[(0,.04),(.65,.023),(.69,.073),(.73,.078),(.92,.078),(.93,.056),(1,.045)],20)
rod('Black',(1.75,1.51,.9),(1.75,1.54,.9),.17,8)
rod('Brass',(1.75,1.542,.9),(1.75,1.55,.9),.081,16)
rod('Brass',(1.75,1.386,.90),(1.75,1.414,.914),.08,16)
# Instrument escutcheon, turned knobs and thumb screws
for x in (3.32,3.64,3.96):
 turn('Black',(x,1.45,1.061),(x,1.45,1.16),[(0,.098),(.21,.098),(.39,.069),(.91,.071),(1,.063)])
 rod('Brass',(x,1.45,1.16),(x,1.45,1.166),.035)
 rod('Brass',(x,1.45,1.166),(x+.03,1.5,1.166),.006)
 turn('Brass',(x,2.1,.54),(x,2.23,.54),[(0,.11),(.33,.11),(.42,.089),(.8,.09),(.9,.1),(1,.1)])
for x in [3.17,4.89]:
 for y in [1.33,2.05]:rod('Brass',(x,y,1.05),(x,y,1.077),.023)
for y in [1.642,2.038]:rod('Brass',(3.237,y,1.067),(4.023,y,1.067),.014)
for x in [3.237,4.023]:rod('Brass',(x,1.64,1.067),(x,2.04,1.067),.014)
pipe('Brass',[(4.45+.321*cos(i*tau/48),1.72+.321*sin(i*tau/48),1.076)for i in range(49)],.013)
import bmesh
for m,(verts,faces) in parts.items():
 me=bpy.data.meshes.new(m);me.from_pydata(verts,[],faces);me.update()
 bm=bmesh.new();bm.from_mesh(me);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
 for e in bm.edges:
  if e.is_manifold:e.smooth=e.calc_face_angle()<.8
 for f in bm.faces:f.smooth=True
 bm.to_mesh(me);bm.free()
 ob=bpy.data.objects.new(m,me);bpy.context.collection.objects.link(ob)
 mat=bpy.data.materials.new(m)
 mat.diffuse_color={'Hide':(.18,.045,.018,1),'Brass':(.71,.39,.1,1),'Opal':(1,.8,.42,1),'Jade':(.02,.2,.043,1)}.get(m,(.057,.018,.01,1))
 ob.data.materials.append(mat)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(folder,'WalnutStudy.blend'))
path=os.path.join(folder,'fittings.glb')
bpy.ops.export_scene.gltf(filepath=path,export_format='GLB',export_texcoords=False)
