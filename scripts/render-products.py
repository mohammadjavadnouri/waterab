"""Generate illustrative, parametric 3-D catalog renders with Blender 4.x.
Run: blender -b -t 6 --python scripts/render-products.py
The meshes demonstrate product families, not dimensionally certified engineering models.
"""
import bpy, math, sys, os
from mathutils import Vector
from math import sin,cos,pi
from pathlib import Path
out=Path(__file__).resolve().parents[1]/'public/images/render'
out.mkdir(parents=True,exist_ok=True)
def mat(name,color,roughness=.28):
 m=bpy.data.materials.new(name);m.diffuse_color=(*color,1);m.use_nodes=True
 p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*color,1);p.inputs['Roughness'].default_value=roughness
 return m
black=mat('HDPE charcoal',(.018,.024,.027),.31)
orange=mat('Amber lining',(.88,.39,.025),.30)
rubber=mat('Rubber',(.022,.024,.025),.62)
ivory=mat('Ivory polymer',(.72,.75,.70),.34)
def mesh(name,verts,faces,materials,indexes=None):
 m=bpy.data.meshes.new(name);m.from_pydata(verts,[],faces);m.update()
 o=bpy.data.objects.new(name,m);bpy.context.collection.objects.link(o)
 for ma in materials:m.materials.append(ma)
 for i,p in enumerate(m.polygons):
  p.use_smooth=True
  if indexes:p.material_index=indexes[i]
 return o
def tube(name,points,radii,inner,corr=False,color=black,liner=None,collar=False):
 """Hollow tube swept on a planar or linear 3-D centerline."""
 ps=[Vector(p) for p in points];n=len(ps);N=72;verts=[];faces=[];idx=[]
 for surface in (0,1):
  for i,p in enumerate(ps):
   tangent=(ps[min(n-1,i+1)]-ps[max(0,i-1)]).normalized()
   ref=Vector((0,0,1))
   if abs(tangent.dot(ref))>.95:ref=Vector((0,1,0))
   a=tangent.cross(ref).normalized();b=tangent.cross(a).normalized()
   t=i/(n-1);r=(radii(t) if callable(radii) else radii)
   if surface==0:
    if corr:r+=.10*(.5+.5*cos(t*2*pi*max(3,round(sum((ps[k]-ps[k-1]).length for k in range(1,n))/.35))))**1.25
    if collar:r+=.045*(math.exp(-((t-.05)/.045)**2)+math.exp(-((t-.95)/.045)**2))
   else:r=(inner(t) if callable(inner) else inner)
   for j in range(N):verts.append(tuple(p+r*(cos(j*2*pi/N)*a+sin(j*2*pi/N)*b)))
 for s in (0,1):
  base=s*n*N
  for i in range(n-1):
   for j in range(N):
    f=(base+i*N+j,base+i*N+(j+1)%N,base+(i+1)*N+(j+1)%N,base+(i+1)*N+j)
    faces.append(f if s==0 else f[::-1]);idx.append(s)
 for i in (0,n-1):
  for j in range(N):
   faces.append((i*N+j,i*N+(j+1)%N,n*N+i*N+(j+1)%N,n*N+i*N+j));idx.append(0)
 return mesh(name,verts,faces,[color,liner or color],idx)
def line(a,b,n=100):
 a,b=Vector(a),Vector(b);return [a.lerp(b,i/(n-1)) for i in range(n)]
def straight(a,b,r=.63,corr=False,color=black,liner=None,collar=False):
 return tube('Hollow pipe',line(a,b,144 if corr else 32),r,r-.075,corr,color,liner,collar)
def elbow(angle=90):
 t=math.radians(angle);R=1.3
 points=[(R*sin(v),R*(1-cos(v)),0) for v in [t*i/75 for i in range(76)]]
 points=[(-.48,0,0)]+points+[(points[-1][0]+.48*cos(t),points[-1][1]+.48*sin(t),0)]
 tube('Elbow',points,.63,.54,False,black,black,True)
def junction(angle,cross=False):
 straight((-1.55,0,0),(1.6,0,0),.64,collar=True)
 theta=math.radians(angle);end=(1.65*cos(theta),1.65*sin(theta),0)
 straight((0,0,0),end,.53,collar=True)
 if cross:straight((0,0,0),(end[0],-end[1],0),.53,collar=True)
def scene_model(kind):
 if kind=='hero':
  straight((-2.5,-1.02,0),(2.5,-1.02,0),.88,True,black,orange)
  straight((-2.25,1.02,0),(2.25,1.02,0),.88,True,black,orange)
  straight((-2.12,0,1.58),(2.55,0,1.58),.88,True,black,orange)
 elif kind=='pipe':straight((-1.85,0,0),(1.85,0,0),.85,True,black,orange)
 elif kind=='riser':straight((-1.8,0,0),(1.8,0,0),.72,True,black,orange)
 elif kind.startswith('elbow'):elbow(int(kind.split('-')[-1]) if '-' in kind else 90)
 elif kind.startswith('tee'):junction(int(kind.split('-')[-1]) if '-' in kind else 90)
 elif kind.startswith('cross'):junction(int(kind.split('-')[-1]) if '-' in kind else 90,True)
 elif kind=='coupler':straight((-.75,0,0),(.75,0,0),.86,False,black,None,True)
 elif kind=='gasket':
  bpy.ops.mesh.primitive_torus_add(major_radius=.85,minor_radius=.115,major_segments=100,minor_segments=24,rotation=(.35,.2,0));o=bpy.context.object;o.data.materials.append(rubber)
  for p in o.data.polygons:p.use_smooth=True
 elif kind=='reducer':
  points=line((-1.1,0,0),(1.1,0,0),90)
  f=lambda t:.54+.30*(1-min(1,max(0,(t-.15)/.70)))
  tube('Reducer',points,f,lambda t:f(t)-.07,False,black,None,True)
 elif kind=='trap':
  R=1.0;points=[(-R,0,1.05)]+[(-R*cos(pi*i/90),0,-R*sin(pi*i/90)) for i in range(91)]+[(R,0,.65)]
  tube('Siphon',points,.50,.42,False,ivory,None,True)
 elif kind=='access':
  straight((-.6,0,0),(.6,0,0),.78,False,black,None,True)
  bpy.ops.mesh.primitive_cylinder_add(vertices=72,radius=.78,depth=.12,location=(.58,0,0),rotation=(0,pi/2,0));o=bpy.context.object;o.data.materials.append(black)
  mod=o.modifiers.new('Soft rim','BEVEL');mod.width=.045;mod.segments=3
def area(name,pos,energy,size,target):
 bpy.ops.object.light_add(type='AREA',location=pos);o=bpy.context.object;o.name=name;o.data.energy=energy;o.data.shape='DISK';o.data.size=size;o.rotation_euler=(target-o.location).to_track_quat('-Z','Y').to_euler()
def render(kind):
 bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
 scene_model(kind);objs=[o for o in bpy.context.scene.objects if o.type=='MESH']
 pts=[o.matrix_world@Vector(v) for o in objs for v in o.bound_box]
 # Update transforms before bounds computation.
 bpy.context.view_layer.update();pts=[o.matrix_world@Vector(v) for o in objs for v in o.bound_box]
 center=Vector(tuple((max(p[i] for p in pts)+min(p[i] for p in pts))/2 for i in range(3)))
 extent=max(max(p[i] for p in pts)-min(p[i] for p in pts) for i in range(3))
 direction=Vector((1.05,-1.53,.92)).normalized()
 bpy.ops.object.camera_add(location=center+direction*max(8,extent*3))
 cam=bpy.context.object;cam.rotation_euler=(center-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.type='ORTHO';cam.data.ortho_scale=extent*1.53;scene=bpy.context.scene;scene.camera=cam
 area('Large softbox',center+Vector((2,-4,6)),1150,5,center)
 area('Fill',center+Vector((4,4,3)),650,4,center)
 area('Rim',center+Vector((-4,2,5)),1600,4,center)
 scene.world.color=(.36,.36,.36);scene.render.engine='CYCLES';scene.cycles.samples=128 if kind=="hero" else 64;scene.cycles.use_denoising=False
 scene.render.film_transparent=True;scene.render.image_settings.file_format='PNG';scene.render.image_settings.color_mode='RGBA'
 scene.view_settings.view_transform='AgX';scene.render.resolution_x=1200 if kind=='hero' else 640;scene.render.resolution_y=920 if kind=='hero' else 500;scene.render.resolution_percentage=100
 scene.render.filepath=str(out/(kind+'.png'));bpy.ops.render.render(write_still=True)
 print('completed',kind,flush=True)
kinds=['hero','pipe','riser','elbow-90','elbow-45','tee-90','tee-45','cross-90','cross-45','coupler','reducer','trap','gasket','access']
for k in kinds:
 if "--force" in sys.argv or not (out/(k+'.webp')).exists():render(k)
