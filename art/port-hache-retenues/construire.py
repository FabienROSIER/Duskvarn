# Blender 4.3 authored standalone retainers. All modelling occurs offline here.
# Input: exact neutral rig/axe projection from the approved 953ca board exporter.
# No hero geometry exported or altered. glTF coordinates x,+Y up,+Z front.
import bpy, json, math, sys, random
from pathlib import Path
from mathutils import Vector
from mathutils.bvhtree import BVHTree
root=Path.cwd();out=root/'art/port-hache-retenues';j=json.loads((root/'.j6-carrier-projection.json').read_text());assert j['proof']=='1e1276025bda8992e83674c579d29c31a5eac85b'
angle=math.pi/15;C=math.cos(angle);S=math.sin(angle);origin=Vector((-.05,1.69,-.535));width=.035;thick=.004
actor=lambda q: origin+Vector((C*q[0]-S*q[1],S*q[0]+C*q[1],q[2]))
local=lambda q: Vector((C*(q[0]-origin.x)+S*(q[1]-origin.y),-S*(q[0]-origin.x)+C*(q[1]-origin.y),q[2]-origin.z))
bl=lambda p:(p[0],-p[2],p[1])
parts={p['name']:p for p in j['parts']};skin=parts['Naufrage'];skinbvh=BVHTree.FromPolygons([Vector(v) for v in skin['verts']],[skin['index'][i:i+3] for i in range(0,len(skin['index']),3)],all_triangles=True)
axe=parts['Hache2'];av=[local(Vector(v)) for v in axe['verts']];tri=[axe['index'][i:i+3] for i in range(0,len(axe['index']),3)]
def rear(x,y):
 p,n,i,d=skinbvh.ray_cast(Vector((x,y,-1.2)),Vector((0,0,1)),2)
 assert p is not None,(x,y);return p.z

def section(y):
 pts=[]
 for ids in tri:
  w=[av[i] for i in ids]
  for a,b in zip(w,w[1:]+w[:1]):
   if (a.y-y)*(b.y-y)<0:
    p=a+(b-a)*((y-a.y)/(b.y-a.y));pts.append((p.x,p.z))
 return pts

def hull(pts):
 p=sorted(set((round(x,8),round(z,8)) for x,z in pts));cross=lambda a,b,c:(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);lo=[];hi=[]
 for v in p:
  while len(lo)>1 and cross(lo[-2],lo[-1],v)<=0:lo.pop()
  lo.append(v)
 for v in p[::-1]:
  while len(hi)>1 and cross(hi[-2],hi[-1],v)<=0:hi.pop()
  hi.append(v)
 return lo[:-1]+hi[:-1]

def ray_r(poly,t):
 d=(math.cos(t),math.sin(t));r=[]
 for a,b in zip(poly,poly[1:]+poly[:1]):
  ex=b[0]-a[0];ez=b[1]-a[1];den=d[0]*ez-d[1]*ex
  if abs(den)<1e-10:continue
  x=(a[0]*ez-a[1]*ex)/den;u=(a[0]*d[1]-a[1]*d[0])/den
  if x>=0 and -1e-7<=u<=1+1e-7:r.append(x)
 assert r,(t,poly);return min(r)

def zfront(poly,x):
 zs=[]
 for a,b in zip(poly,poly[1:]+poly[:1]):
  if min(a[0],b[0])-1e-8<=x<=max(a[0],b[0])+1e-8 and abs(a[0]-b[0])>1e-9:zs.append(a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]))
 assert zs,(x,poly);return max(zs)

# One hand-authored atlas: dark desaturated leather grain, edge stitch rows,
# contrasting aged brass patch. Generated offline and packed in source.
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
W,H=256,128;image=bpy.data.images.new('Retenue · cuir huilé / laiton',width=W,height=H,alpha=False);pixels=[];rng=random.Random(9427)
for y in range(H):
 for x in range(W):
  n=rng.uniform(-.022,.022);grain=.013*math.sin(x*.61+y*.13)+n
  if x<192:
   color=[.29+grain,.175+grain*.7,.095+grain*.55]
   if y in range(15,19) or y in range(109,113):color=[.16+n,.09+n,.05+n]
   if ((y in range(22,24) or y in range(104,106)) and x%12<7):color=[.64+n,.47+n,.28+n]
  else:color=[.55+n,.39+n,.18+n]
  pixels.extend([max(0,min(1,c)) for c in color]+[1])
image.pixels=pixels;image.filepath_raw=str(out/'retenues-pigments.png');image.file_format='PNG';image.save();image.pack();mat=bpy.data.materials.new('Cuir tanné / rivets patinés');mat.use_nodes=True;bs=mat.node_tree.nodes.get('Principled BSDF');bs.inputs['Roughness'].default_value=.82;tex=mat.node_tree.nodes.new('ShaderNodeTexImage');tex.image=image;mat.node_tree.links.new(tex.outputs['Color'],bs.inputs['Base Color']);mat.diffuse_color=(.29,.175,.095,1)

class Builder:
 def __init__(self,name):self.name=name;self.v=[];self.f=[];self.uv=[];self.zones={}
 def faces(self,indices,uvs,zone):
  self.f.append(tuple(indices));self.uv.append(uvs);self.zones.setdefault(zone,[]).append(len(self.f)-1)
 def add(self,verts,faces,uvs,zone):
  start=len(self.v);self.v.extend([Vector(p) for p in verts]);
  for f,uv in zip(faces,uvs):self.faces([start+i for i in f],uv,zone)
 def ribbon(self,path):
  # width direction follows true shaft, thickness across tangent. Closed ribbon.
  verts=[];lens=[0]
  for a,b in zip(path,path[1:]):lens.append(lens[-1]+(b-a).length)
  for i,p in enumerate(path):
   tangent=(path[min(i+1,len(path)-1)]-path[max(0,i-1)]).normalized();wide=Vector((0,1,0));norm=tangent.cross(wide).normalized();wide=norm.cross(tangent).normalized()
   for w,n in [(-1,-1),(1,-1),(1,1),(-1,1)]:verts.append(actor(p+wide*w*width/2+norm*n*thick/2))
  faces=[];uv=[]
  for i in range(len(path)-1):
   a=.03+.68*lens[i]/lens[-1];b=.03+.68*lens[i+1]/lens[-1]
   for j in range(4):faces.append([i*4+j,i*4+(j+1)%4,(i+1)*4+(j+1)%4,(i+1)*4+j]);uv.append([(a,.07),(a,.93),(b,.93),(b,.07)])
  faces += [[3,2,1,0],[(len(path)-1)*4+i for i in range(4)]];uv += [[(.04,.1),(.04,.9),(.08,.9),(.08,.1)]]*2;self.add(verts,faces,uv,'band')
 def grid(self,xs,ys,inner,outer,zone):
  # Actor-coordinate closed grid with two separate physical surfaces.
  n=len(xs);m=len(ys);verts=[]
  for fn in [inner,outer]:
   for y in ys:
    for x in xs:verts.append(fn(x,y))
  faces=[];uv=[]
  for off,rev in [(0,False),(n*m,True)]:
   for j in range(m-1):
    for i in range(n-1):
     q=[off+j*n+i,off+j*n+i+1,off+(j+1)*n+i+1,off+(j+1)*n+i];faces.append(q[::-1] if rev else q);uv.append([(.1,.1),(.5,.1),(.5,.9),(.1,.9)])
  boundary=list(range(n))+[j*n+n-1 for j in range(1,m)]+[(m-1)*n+i for i in range(n-2,-1,-1)]+[j*n for j in range(m-2,0,-1)]
  for a,b in zip(boundary,boundary[1:]+boundary[:1]):faces.append([a,b,b+n*m,a+n*m]);uv.append([(.1,.1),(.35,.1),(.35,.9),(.1,.9)])
  self.add(verts,faces,uv,zone)
 def rivet(self,x,y,z):
  # Patinated, low profile domed head on leather tab, no geometry through pack.
  v=[Vector((x,y,z-.004))];r=.007
  for k in range(8):t=k*math.tau/8;v.append(Vector((x+r*math.cos(t),y+r*math.sin(t),z-.001)))
  for k in range(8):t=k*math.tau/8;v.append(Vector((x+r*math.cos(t),y+r*math.sin(t),z+.001)))
  f=[[0,1+k,1+(k+1)%8] for k in range(8)]+[[1+k,9+k,9+(k+1)%8,1+(k+1)%8] for k in range(8)]+[list(range(9,17))];uv=[[(.79+(.15*(i%2)),.25+.45*((i//2)%2)) for i in range(len(x))] for x in f];self.add(v,f,uv,'rivet')
 def finish(self):
  mesh=bpy.data.meshes.new(self.name+' surface');mesh.from_pydata([bl(p) for p in self.v],[],self.f);mesh.update();ob=bpy.data.objects.new(self.name,mesh);bpy.context.collection.objects.link(ob);mesh.materials.append(mat);uv=mesh.uv_layers.new(name='Pigments');
  for poly,u in zip(mesh.polygons,self.uv):
   for li,val in zip(poly.loop_indices,u):uv.data[li].uv=val
  # Recalculate outward normals on each disconnected closed component.
  bpy.context.view_layer.objects.active=ob;ob.select_set(True);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.normals_make_consistent(inside=False);bpy.ops.object.mode_set(mode='OBJECT');ob.select_set(False)
  return ob

meta={'sourceProof':j['proof'],'frame':'actor neutral glTF XYZ; rigid Spine via measured inverse neutral matrix in validation only','width':width,'thickness':thick,'loops':[]}
for num,band in enumerate(j['bands']):
 y=[-.15,-.30][num];poly=hull([p for k in range(5) for p in section(y-width/2+width*k/4)]);b=Builder(['RetenueHaute','RetenueBasse'][num]);anchors=[Vector(band['points'][0]),Vector(band['points'][-1])]
 # True contour padded for leather thickness, slight positive play at inner face.
 arc=[];pad=.0045
 for k in range(25):t=math.pi+k*math.pi/24;r=ray_r(poly,t)+pad;arc.append(Vector((r*math.cos(t),y,r*math.sin(t))))
 ends=[];anchorProbes=[]
 for side,a in enumerate(anchors):
  # A stitched pad on the actual rear surface, then U ribbon attaches outward.
  a=Vector((a.x,a.y,rear(a.x,a.y)-.008));ends.append(local(a));xs=[a.x-.015+.030*i/8 for i in range(9)];
  # One localized trim at lower-right terminal tab: remove the lower crease
  # where exact GLB-vs-skin diagnostic found one unintended pair. The raycast
  # center, loop and all other dimensions remain identical.
  trimmed=(num==1 and side==1);ymin=-.006 if trimmed else -.018;ys=[a.y+ymin+(.018-ymin)*i/8 for i in range(9)]
  # Adaptive rear skin grid; avoid spanning the coarse crease of first tab.
  b.grid(xs,ys,lambda x,y:Vector((x,y,rear(x,y)-.003)),lambda x,y:Vector((x,y,rear(x,y)-.008)),'anchor')
  anchorProbes.extend([list(Vector((x,y,rear(x,y)-.003))) for x in [xs[0],xs[4],xs[-1]] for y in [ys[0],ys[4],ys[-1]]])
  for dy in ([.004] if trimmed else [-.010,.010]):b.rivet(a.x,a.y+dy,rear(a.x,a.y+dy)-.008)
 # Side transitions smooth enough, no crossing handle near front gap.
 path=[ends[0],Vector((-.052,y,.034)),*arc,Vector((.056,y,.032)),ends[1]];b.ribbon(path)
 # Contoured leather saddle in front of shaft, positive nominal .0025m play.
 # Back face follows actual pack rear; front face follows the cross section.
 xmin=max(min(x for x,z in poly)+.003,-.017);xmax=min(max(x for x,z in poly)-.003,.028);xs=sorted(set([xmin+(xmax-xmin)*i/14 for i in range(15)]+[x for x,z in poly if xmin<x<xmax]));ys=[y-width/2+width*i/8 for i in range(9)]
 def nearShaft(x,y):return actor((x,y,zfront(poly,x)+.006))
 def nearPack(x,y):
  q=nearShaft(x,y);r=rear(q.x,q.y)-.003;assert r>q.z+.002,(num,x,y,q.z,r);return Vector((q.x,q.y,r))
 b.grid(xs,ys,nearShaft,nearPack,'saddle');ob=b.finish();
 # Export metadata with exact intended contact zones, computed from actual mesh coordinates.
 zonebounds={}
 for zone,faceids in b.zones.items():
  points=[b.v[k] for i in faceids for k in b.f[i]];zonebounds[zone]=[[min(p[k] for p in points) for k in range(3)],[max(p[k] for p in points) for k in range(3)]]
 meta['loops'].append({'name':b.name,'axeLocalY':y,'shaftHull':poly,'pathActor':[list(actor(q)) for q in path],'anchorActor':[list(a) for a in anchors],'anchorCenters':[list(actor(q)) for q in ends],'anchorNearPack':anchorProbes,'saddleNearPack':[list(nearPack(x,z)) for z in [ys[0],ys[4],ys[-1]] for x in [xs[0],xs[len(xs)//2],xs[-1]]],'saddleNearShaft':[list(nearShaft(x,z)) for z in ys for x in xs],'zones':zonebounds,'meshVertices':len(b.v),'polygons':len(b.f)})
# File remains editable; keep metadata on scene/custom props, only two authored objects exported.
bpy.context.scene['Provenance']='953ca planche, 1e127 exact transform; two real leather loops, no rig/axe modification';bpy.context.scene['Coordonnees']='glTF actor neutral; reference Spine attachment external';(out/'retenues-plan.json').write_text(json.dumps(meta,indent=2))
bpy.ops.wm.save_as_mainfile(filepath=str(out/'RetenuesHache.blend'))
bpy.ops.object.select_all(action='SELECT');bpy.ops.export_scene.gltf(filepath=str(out/'RetenuesHache.glb'),export_format='GLB',use_selection=True,export_apply=True,export_yup=True,export_materials='EXPORT')
print('RETAINERS',[(o.name,len(o.data.vertices),len(o.data.polygons)) for o in bpy.data.objects if o.type=='MESH'])
