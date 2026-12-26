# Blender art edit only, fictional game assets. No runtime, dimensions/real tool engineering.
import bpy,sys,math,json
from pathlib import Path
from mathutils import Vector
D=Path(__file__).parent;R=Path(sys.argv[sys.argv.index('--')+1]);kind=sys.argv[sys.argv.index('--')+2] if len(sys.argv)>sys.argv.index('--')+2 else 'A'
bpy.ops.wm.open_mainfile(filepath=str(R/'art/heros-lisibilite-v2/HerosLisibiliteV2.blend'))
exp=bpy.data.collections['EXPORT']
# Editable existing mesh sculpt. Correspondence with existing rim/cheek vertices
# retains authored topology, UV island identity, shaft and atlas.
def flat(p):
 return (.6*p.x-.8*p.y,p.z,-.8*p.x-.6*p.y)
# game local coordinate convention: u=.6*x+.8*z, v=-.8*x+.6*z, Blender (x,-z,y)
def xyz(u,y,v):return Vector((.6*u-.8*v,-(.8*u+.6*v),y))
def sculpt(n,changes):
 name='Hache'+str(n);c=bpy.data.collections['Sources editables - '+name];o=next(x for x in c.objects if 'silex' in x.name.lower())
 old=[x.co.copy() for x in o.data.vertices];original=[flat(p) for p in old]
 for i,(u,y,v) in changes.items():
  a,b,t=original[i];o.data.vertices[i].co=xyz(a if u is None else u,b if y is None else y,t if v is None else v)
 o.data.update();o.data.calc_loop_triangles();assert all(t.area>1e-10 for t in o.data.loop_triangles)
 # Exact original extrema must remain anchored in game coordinates.
 getbounds=lambda V:([min(x[i] for x in V) for i in range(3)],[max(x[i] for x in V) for i in range(3)])
 before=getbounds(old);after=getbounds([v.co for v in o.data.vertices]);assert max(abs(u-v) for a,b in zip(before,after) for u,v in zip(a,b))<1e-7,(name,before,after)
 # Editable collection remains complete, but only head geometry is changed.
 o['Planche prospective']='ed3d6294d6a954fbd2c0d4f0c6f2982b457ae2cdbc579b8431ec069d525e957f';o['Sculpture']='Silhouette de jeu; V3 indépendante, prises/UV/atlas intacts'
 c.hide_render=False;c.hide_viewport=False
 old_export=next(x for x in exp.objects if x.name==name)
 bpy.data.objects.remove(old_export,do_unlink=True)
 copies=[]
 for x in c.objects:
  y=x.copy();y.data=x.data.copy();exp.objects.link(y);copies.append(y)
 bpy.ops.object.select_all(action='DESELECT')
 for x in copies:x.select_set(True)
 bpy.context.view_layer.objects.active=copies[0];bpy.ops.object.join();export=bpy.context.object;export.name=name;export['Planche prospective']='ed3d6294d6a954fbd2c0d4f0c6f2982b457ae2cdbc579b8431ec069d525e957f';export['Modele complet']='Substitution entière; manche, ancrages et atlas déjà exacts'
 c.hide_render=True;c.hide_viewport=True
 print(name,'head edited',sum((v.co-p).length>1e-6 for v,p in zip(o.data.vertices,old)),'max aesthetic displacement',max((v.co-p).length for v,p in zip(o.data.vertices,old)))
 return o
def mirror(n,rows):
 # Preserve depth of the existing volumetric cheeks; preserve UV/normal splits.
 out={}
 for i,(u,y) in rows.items():out[n+i]=(u,y,None);out[2*n+i]=(u,y,None)
 return out
# Keep defining extrema exact and inner contact area close to original.
# I: asymmetric broad lower cheek, less pointed silhouette; II: angular twin lobes,
# deepen center graphic saddle, balance larger outer cheeks. All within prior game bounds.
a={2:(None,.405,None),3:(.192,.413,None),7:(.337,.151,None),9:(.143,.150,None),10:(.005,.253,None)}
a.update(mirror(11,{2:(None,.37),3:(.183,.374),7:(.279,.194),8:(.245,.165),9:(.154,.193),10:(.02,.277)}))
b={0:(None,.456,None),2:(-.118,.320,None),3:(.09325,.323,None),5:(None,.455,None),7:(.342,.169,None),9:(.125,.235,None),10:(-.112,.232,None),11:(-.222,.157,None),12:(-.285,.205,None)}
b.update(mirror(14,{0:(-.241,.414),2:(-.1168,.296),3:(.0922,.298),7:(.292,.201),8:(.2466,.173),9:(.124,.266),10:(-.106,.264),11:(-.218,.196),12:(-.239,.242)}))
b[42]=(None,.282,None);b[43]=(None,.282,None)
if kind=='B':
 # Second iteration: visibility correction applied only if measured A warrants it.
 for i in [2,3]:
  u,y,v=b[i];b[i]=(u,y+.012,v)
 for i in [16,17,30,31]:
  u,y,v=b[i];b[i]=(u,y+.008,v)
 b[42]=(None,.295,None);b[43]=(None,.295,None)
if kind=='C':
 # Aesthetic emphasis on the second lobe so its opposite silhouette is clearer.
 b.update({0:(-.300,.446,None),11:(-.245,.138,None),12:(-.301,.190,None)})
 b.update(mirror(14,{0:(-.251,.409),11:(-.232,.177),12:(-.253,.219)}))
for n,q in [(1,a),(2,b)]:sculpt(n,q)
for m in list(bpy.data.meshes):
 if not m.users:bpy.data.meshes.remove(m)
bpy.ops.object.select_all(action='DESELECT')
for x in exp.objects:x.select_set(True)
assert len(exp.objects)==4 and len([im for im in bpy.data.images if im.packed_file])==1
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(D/f'HerosSilhouettes-{kind}.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(D/f'heros-silhouettes-{kind}.glb'),use_selection=True,export_yup=True,export_extras=True)
