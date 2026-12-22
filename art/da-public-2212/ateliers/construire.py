"""Planche prospective planche-ateliers.svg. Les pièces nouvelles utilisent le même atlas peint d'origine.
Dérive réelle de Etabli.blend, sans reconstruire ni modifier sa géométrie d'origine."""
import bpy,math,random
from pathlib import Path
from mathutils import Vector
D=Path(__file__).resolve().parent
A=D.parent.parent/'etabli'
src=(A/'exporter.py').read_text()
# Réemploi des fonctions bois polygonal, UV et lathe existantes, pas des primitives du moteur.
helpers=src[src.index("TILES="):src.index("# +X is the vise end")].replace('bpy.ops.wm.read_factory_settings(use_empty=True)','')
exec(helpers,globals())
bpy.ops.wm.open_mainfile(filepath=str(A/'Etabli.blend'))
bench=bpy.data.objects['Workbench'];bench.name='WorkbenchII'
for o in bpy.data.objects[:]:
 if o is not bench:bpy.data.objects.remove(o,do_unlink=True)
mat=bench.data.materials[0]
# Planche : traverses diagonales basses, bois patiné; tout nouveau volume dans l'enveloppe d'origine.
for k,(a,b) in enumerate([((-.69,-.394,.46),(.69,-.394,.86)),((-.69,-.423,.86),(.69,-.423,.46))]):
 wood('Renfort face',a,b,.11,.050,'boisclair',up=(0,1,0),rag=.02)
# Trois enroulements réels sur croisement de la face avant.
for t in [-.058,0,.058]:
 wood('Lien de chanvre',(t-.025,-.456,.605),(t+.026,-.456,.714),.025,.018,'noeud',up=(0,1,0),rag=.01)
# Dos renforcé, lisible quel que soit le sens de pose.
wood('Renfort dos',(-.69,.374,.47),(.69,.374,.86),.10,.052,'boisclair',up=(0,1,0))
# Tablette arrière volontairement basse (sous la bobine existante) : réserve organisée, aucun nouvel outil.
wood('Tablette arrière',(-.40,.402,1.22),(.64,.402,1.22),.138,.065,'boisclair',mid=True,rag=.015)
for x in [-.33,.57]:
 wood('Pieds tablette',(x,.41,1.055),(x,.41,1.195),.072,.075,'pied',up=(1,0,0))
# Pierre à dresser sur partie arrière du plateau, pierre consommée au niveau II et pas de métal.
wood('Pierre à dresser',(.32,-.335,1.132),(.70,-.335,1.132),.14,.11,'silex',rag=.03)
def finish(name):
 m=bpy.data.meshes.new(name);m.from_pydata(V,[],F);m.update()
 o=bpy.data.objects.new(name,m);bpy.context.collection.objects.link(o);m.materials.append(mat)
 for name_g,ids in GROUPS.items():o.vertex_groups.new(name=name_g).add(ids,1,'REPLACE')
 uvlay=m.uv_layers.new(name='Atlas')
 for f,uvs in zip(m.polygons,Uvs):
  for j,uv0 in zip(f.loop_indices,uvs):uvlay.data[j].uv=uv0
 o['reference']='planche-ateliers.svg'
 return o
extra=finish("Etabli II - renfort et tablette");bpy.ops.object.select_all(action='DESELECT');bench.select_set(True);extra.select_set(True);bpy.context.view_layer.objects.active=bench;bpy.ops.object.join();bench.name='WorkbenchII';bench['reference']='planche-ateliers.svg';bench['provenance']='Etabli.blend géométrie et UV d’origine conservées; additions selon planche'
# Caillebotis : dessus +.1125, emprise exactement ±.75; 8 lames, deux traverses et 4 appuis pierre.
V.clear();F.clear();Uvs.clear();GROUPS.clear()
# Lames : largeur .167 (interstices .019), face top plane constante, extrémités biseautées.
# Coordonnées Blender x,y,z = jeu x,-z,y.
for i in range(8):
 center=-.651+i*.186
 wood('Lattes',(-.749,center,.065),(.749,center,.065),.165,.0948,['plateau','boisclair'][i%2],rag=0,mid=False)
for x in [-.52,.52]:
 wood('Traverses',(x,-.73,-.032),(x,.73,-.032),.12,.10,'pied',rag=0)
for x in [-.63,.63]:
 for z in [-.61,.61]:
  lathe('Appuis pierre',(x,z,-.15),(x,z,-.071),[(0,.085),(.22,.112),(.72,.106),(1,.086)],'silex',n=6,irreg=.04,ang=.3)
 # Little flat wooden pins on top are not decorative protrusions.
deck=finish('Caillebotis');deck['pivot']='center surface terrain, Y=0; game +X blade direction';deck['thermal']='native square ±.75; no collider, no elevation, no rain cover'
bpy.ops.object.select_all(action='DESELECT');bench.select_set(True);deck.select_set(True)
bpy.context.view_layer.objects.active=bench
for o in [bench,deck]:
 o.data.calc_loop_triangles();print(o.name,len(o.data.loop_triangles))
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(D/'Ateliers.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(D/'Ateliers.glb'),export_format='GLB',use_selection=True,export_yup=True,export_skins=False,export_animations=False,export_image_format='AUTO')
