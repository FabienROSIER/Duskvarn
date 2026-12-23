"""Vrais ouvrages Blender de la Halle. Planche originale e758a68e avant modèle.
Axes locaux glTF +Y haut; coordonnées de scène Cité non modifiées."""
import bpy,math,json
from pathlib import Path
D=Path(__file__).resolve().parent
bounds=json.loads((D/'contacts.json').read_text());q={b['id']:b for b in bounds['blocks']}
bpy.ops.wm.read_factory_settings(use_empty=True)
m=bpy.data.materials.new('Halle - calcaire ardoise et terre');m.use_nodes=True;m.use_backface_culling=True
bs=m.node_tree.nodes.get('Principled BSDF');bs.inputs['Roughness'].default_value=.94
im=bpy.data.images.load(str(D/'textures/halle-web.jpg'));im.pack();im.filepath='//textures/halle-web.jpg';t=m.node_tree.nodes.new('ShaderNodeTexImage');t.image=im;m.node_tree.links.new(t.outputs['Color'],bs.inputs['Base Color'])
class B:
 def __init__(self):self.v=[];self.f=[];self.u=[]
 def add(self,vs,fs,tiles,tex=None):
  off=len(self.v);self.v.extend([(x,-z,y) for x,y,z in vs])
  for j,f in enumerate(fs):
   self.f.append(tuple(off+i for i in f));k=tiles[j] if isinstance(tiles,list) else tiles
   uvs=tex[j] if tex else [((.05,.05),(.95,.05),(.95,.95),(.05,.95))[i%4] for i in range(len(f))]
   self.u.append([((k%4+.03+.94*u)/4,1-(k//4+.03+.94*(1-v))/4) for u,v in uvs])
 def block(self,x0,x1,y0,y1,z0,z1,tile,top=None,c=.025):
  # Authored chipped masonry: square volume chamfered only along upper edge.
  c=min(c,(x1-x0)*.20,(z1-z0)*.20,(y1-y0)*.30)
  v=[]
  for y,k in [(y0,0),(y1-c,0),(y1,c)]:
   v.extend([(x0+k,y,z0+k),(x1-k,y,z0+k),(x1-k,y,z1-k),(x0+k,y,z1-k)])
  f=[(0,1,2,3)]+[(j,j+4,(j+1)%4+4,(j+1)%4) for j in range(4)]+[(j+4,j+8,(j+1)%4+8,(j+1)%4+4) for j in range(4)]+[(11,10,9,8)]
  self.add(v,f,[4]+[tile]*4+[top if top is not None else tile]*5)
 def splitwall(self,b,origin,axis='x',n=3,columns=1):
  x0,x1=b['x']-b['w']/2-origin[0],b['x']+b['w']/2-origin[0];z0,z1=b['z']-b['d']/2-origin[1],b['z']+b['d']/2-origin[1]
  # continuous base under the real terrain. no fictive walkable deck or walls beyond old footprint.
  y0,y1=b['newBase'],b['top']
  # Each course is seated, dark narrow mortar faces as actual gaps ≤4mm, no floating blocks.
  levels=[y0]+[y0+(y1-y0)*i/n for i in range(1,n)]+[y1]
  for k in range(n):
   bot=levels[k];top=levels[k+1]
   if axis=='x':
    for i in range(columns):
     a=x0+(x1-x0)*i/columns+(0 if i==0 else .004);d=x0+(x1-x0)*(i+1)/columns
     self.block(a,d,bot,top,z0,z1,[0,1,6,0,2][(i+k)%5],top=5 if k==n-1 else 0,c=.019)
   else:
    for i in range(columns):
     a=z0+(z1-z0)*i/columns+(0 if i==0 else .004);d=z0+(z1-z0)*(i+1)/columns
     self.block(x0,x1,bot,top,a,d,[2,0,1,6,0][(i+k)%5],top=5 if k==n-1 else 0,c=.019)
 def finish(self,name):
  me=bpy.data.meshes.new(name);me.from_pydata(self.v,[],self.f);me.validate();me.update();o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o);me.materials.append(m);uv=me.uv_layers.new(name='Atlas')
  for p,coords in zip(me.polygons,self.u):
   for j,li in enumerate(p.loop_indices):uv.data[li].uv=coords[j]
  o['reference']='planche-halle.svg';return o
# Portique pivot local (32.15,0,8.28*sign) ; source geometry sign+ and mirror in runtime sign.
b=B();o=(32.15,8.28);b.splitwall(q['pilierA'],o,n=7);b.splitwall(q['pilierB'],o,n=5)
# Lintel old box top2.82..3.26 across clear opening; support + crown unchanged.
for i in range(3):
 z0=-1.4+2.8*i/3;z1=-1.4+2.8*(i+1)/3
 b.block(-.36,.36,2.82,3.26,z0,z1,2 if i==1 else 6,top=0,c=.035)
b.block(-.425,.425,3.26,3.32,-1.41,1.41,1,top=5,c=.014)
halle=b.finish('HallePortique')
# Fragments passifs dans gabarits exacts anciens, ancrages sous terrain. Pivot portique commun.
b=B()
for id,axis,n,columns in [('fragmentEst','z',1,5),('seuilOuest','x',3,4),('fragmentNord','x',2,4),('pilastreNord','x',3,1)]:
 b.splitwall(q[id],o,axis,n,columns)
frag=b.finish('HalleFragments')
# Toit noyé : même enveloppe/source pivot. Ridges ardoise réel, encoches et vraie cheminée.
b=B()
# Gable volume, x±.90, z±.67, y−.55..+.55 (cap roof top .57).
V=[(-.90,-.55,-.67),(-.90,-.55,.67),(-.90,.55,0),(.90,-.55,-.67),(.90,-.55,.67),(.90,.55,0)]
F=[(0,1,2),(5,4,3),(0,3,4,1),(0,2,5,3),(1,4,5,2)]
# normals outward; gable at x− should normal −X (1 cross etc)
b.add(V,F,[10,10,10,9,9], [[(0,0),(1,0),(.5,1)],[(.5,1),(1,0),(0,0)],[(0,0),(1,0),(1,1),(0,1)],[(0,0),(0,1),(1,1),(1,0)],[(0,0),(1,0),(1,1),(0,1)]])
# Continuous slates as 10 raised rows across x, varied pigments and obvious horizontal seams.
for side in [-1,1]:
 for j in range(5):
  a=j*.67/5;bz=(j+1)*.67/5-(.002 if j<4 else 0)
  ya=.57-1.10*a/.67;yb=.57-1.10*bz/.67
  # edges stay inside original bounds. Top quad oriented outward.
  for k in range(3):
   xl=-.90+1.8*k/3+(0 if k==0 else .002);xh=-.90+1.8*(k+1)/3
   vs=[(xl,ya,side*a),(xh,ya,side*a),(xh,yb,side*bz),(xl,yb,side*bz)]
   f=(0,3,2,1) if side==1 else (0,1,2,3)
   b.add(vs,[f],7 if (j+k)%3 else 8, [[(0,0),(0,1),(1,1),(1,0)] if side==1 else [(0,0),(1,0),(1,1),(0,1)]])
# Chimney exact old envelope x.40.. .68, z±.15, y.325.. .975
for j in range(4):
 b.block(.40,.68,.325+j*.65/4,.325+(j+1)*.65/4,-.15,.15,11 if j%2 else 1,top=6,c=.013)
roof=b.finish('CiteToitNoye')
# Jardins terrain natif EXACT Y1.25, pivot X/Z centre et sol top+.004…+.028. Surface affleurante.
b=B();w=6.45/2;d=2.95/2
# Soil inside thin stone edging. 6 separate panels share exact plane, no overlap/z-fight.
for i in range(6):
 x0=-w+.06+(2*w-.12)*i/6;x1=-w+.06+(2*w-.12)*(i+1)/6
 # Soil top 0.012, not geometric construction platform.
 b.add([(x0,.012,-d+.06),(x1,.012,-d+.06),(x1,.012,d-.06),(x0,.012,d-.06)],[(3,2,1,0)],12 if i%2 else 15)
# edging segmented flush pavers; no masonry wall and no fake soil volume.
for side in [-1,1]:
 za=-d if side<0 else d-.06;zb=za+.06
 for i in range(13):
  x0=-w+i*2*w/13+(0 if i==0 else .002);x1=-w+(i+1)*2*w/13
  b.block(x0,x1,.004,.028,za,zb,14 if i%4 else 3,top=14,c=.005)
for side in [-1,1]:
 xa=-w if side<0 else w-.06;xb=xa+.06
 for j in range(6):
  z0=-d+.06+j*(2*d-.12)/6;z1=-d+.06+(j+1)*(2*d-.12)/6
  b.block(xa,xb,.004,.028,z0,z1,14 if j%3 else 3,top=14,c=.005)
garden=b.finish('CiteJardinInlay')
for o in [halle,frag,roof,garden]:o.select_set(True);o.data.calc_loop_triangles();print(o.name,len(o.data.loop_triangles))
bpy.context.view_layer.objects.active=halle;bpy.context.preferences.filepaths.save_version=0
bpy.context.scene.unit_settings.system='METRIC';bpy.context.scene.unit_settings.scale_length=1
bpy.ops.wm.save_as_mainfile(filepath=str(D/'HalleCite.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(D/'HalleCite.glb'),export_format='GLB',use_selection=True,export_yup=True,export_skins=False,export_animations=False,export_image_format='AUTO')
