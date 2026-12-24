import bpy
from pathlib import Path
D=Path(__file__).parent;R=D.parents[1]
def collect(path):
 bpy.ops.wm.open_mainfile(filepath=str(path));out={}
 for lev in (1,2):
  col=bpy.data.collections['Sources editables - Hache%d'%lev]
  for o in col.objects:
   if 'silex' in o.name.lower():continue
   out[(lev,o.name)]=([tuple(v.co) for v in o.data.vertices],[tuple(p.vertices) for p in o.data.polygons],[tuple(u.uv) for u in o.data.uv_layers.active.data])
 return out
a=collect(R/'art/renforts-revision/HerosAmeliorations.blend');b=collect(D/'HerosLisibilite.blend');assert a.keys()==b.keys()
for k,(p,f,uv) in a.items():
 q,g,uv2=b[k];assert p==q and f==g and [(x,y*.5) for x,y in uv]==uv2
 print(k,'positions et topologie bit-identiques ; UV remappées exactement.')
assert len([i for i in bpy.data.images if i.packed_file])==1
print('Authentiques manches, prises, collets, talon et leur géométrie inchangés.')
