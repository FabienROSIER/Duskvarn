"""True Blender edit of two original editable stone meshes (prospective 3c52dfd).
No runtime code, old handles and Pic/Veste collections/exports are retained.
"""
from pathlib import Path
import bpy,math,sys
from mathutils import Vector
root=Path(sys.argv[sys.argv.index('--')+1]);D=Path(__file__).parent
old=root/'art/heros-lisibilite/HerosLisibilite.blend';bpy.ops.wm.open_mainfile(filepath=str(old));exp=bpy.data.collections['EXPORT'];mat=next(iter(bpy.data.materials));node=next(n for n in mat.node_tree.nodes if n.type=='TEX_IMAGE');im=bpy.data.images.load(str(D/'heros-lisibilite-v2-pigments.png'),check_existing=False);im.pack();node.image=im
# Stone head authoring coordinates inherited from editable original. Deliberate sculpt edits inside existing envelope: sharpen single beard and two faceted wings, lower ridge toward centre for wider biseaux.
old1=[(-.112,.242),(-.108,.390),(.075,.421),(.194,.399),(.281,.468),(.345,.423),(.359,.324),(.333,.210),(.263,.115),(.20,.228),(.005,.241)]
r1=[(-.066,.269),(-.06,.360),(.075,.383),(.185,.363),(.255,.413),(.298,.385),(.313,.324),(.285,.236),(.261,.164),(.173,.256),(.02,.268)]
new1=[(-.112,.242),(-.108,.390),(.075,.421),(.184,.397),(.281,.468),(.338,.426),(.359,.324),(.325,.202),(.258,.115),(.176,.238),(.005,.241)]
nr1=[(-.066,.269),(-.06,.360),(.075,.383),(.172,.355),(.231,.395),(.273,.367),(.275,.316),(.240,.251),(.221,.196),(.140,.276),(.02,.268)]
old2=[(-.28,.448),(-.205,.486),(-.12,.349),(.095,.36),(.254,.481),(.333,.447),(.365,.337),(.34,.179),(.262,.128),(.112,.265),(-.093,.261),(-.207,.155),(-.282,.205),(-.313,.32)]
r2=[(-.242,.410),(-.202,.434),(-.12,.32),(.095,.329),(.243,.429),(.293,.399),(.315,.329),(.301,.214),(.261,.179),(.112,.293),(-.093,.29),(-.205,.20),(-.243,.239),(-.27,.32)]
new2=[(-.271,.44),(-.205,.486),(-.112,.342),(.088,.349),(.249,.481),(.329,.447),(.365,.337),(.328,.179),(.262,.128),(.123,.281),(-.09,.276),(-.193,.172),(-.274,.215),(-.313,.32)]
nr2=[(-.217,.392),(-.18,.414),(-.112,.313),(.088,.319),(.218,.409),(.263,.381),(.276,.316),(.256,.226),(.225,.195),(.123,.304),(-.09,.302),(-.182,.215),(-.218,.253),(-.239,.326)]
# Retain most of the already-proven stone envelope; trial 01 had reduced visible pixel surface.
# Iteration 02: 25% of contour sculpt and 40% of cheek-ridge sculpt; no expansion.
def interpolate(a,b,k):return [((1-k)*u+k*v,(1-k)*y+k*w) for (u,y),(v,w) in zip(a,b)]
new1,nr1=interpolate(old1,new1,.25),interpolate(r1,nr1,.40)
new2,nr2=interpolate(old2,new2,.25),interpolate(r2,nr2,.40)
def pt(u,y,v):return Vector((.6*u-.8*v,-(.8*u+.6*v),y))
def vertices(outline,ridge,thick,level):return [pt(u,y,0) for u,y in outline]+[pt(u,y,s*thick) for s in (-1,1) for u,y in ridge]+[pt(.045 if level==1 else 0,.325,s*thick*1.05) for s in (-1,1)]
for level,o0,r0,o1,r01,thick in [(1,old1,r1,new1,nr1,.058),(2,old2,r2,new2,nr2,.0535)]:
 name='Hache%d'%level;c=bpy.data.collections['Sources editables - '+name];c.hide_render=False;c.hide_viewport=False
 o=next(x for x in c.objects if 'silex' in x.name.lower());o.data.calc_loop_triangles();V0=vertices(o0,r0,thick,level);V1=vertices(o1,r01,thick,level);assert len(o.data.vertices)==len(V0)==len(V1)
 err=max((v.co-p).length for v,p in zip(o.data.vertices,V0));assert err<1e-6,(name,'vertex order mismatch',err)
 delta=[(v.co-p).length for v,p in zip(o.data.vertices,V1)];assert sum(x>1e-6 for x in delta)>8
 for v,p in zip(o.data.vertices,V1):v.co=p
 o.data.update();o.data.calc_loop_triangles();assert all(t.area>1e-9 for t in o.data.loop_triangles);o['planche']='3c52dfd6de5d83e084326adfd583f45b3caee6ad';o['Sculpture']='Biseau élargi dans gabarit actuel, facettes en silex; pose B séparée offline'
 old_export=next(x for x in exp.objects if x.name==name);bpy.data.objects.remove(old_export,do_unlink=True)
 copies=[]
 for x in c.objects:
  y=x.copy();y.data=x.data.copy();exp.objects.link(y);copies.append(y)
 bpy.ops.object.select_all(action='DESELECT')
 for x in copies:x.select_set(True)
 bpy.context.view_layer.objects.active=copies[0];bpy.ops.object.join();export=bpy.context.object;export.name=name;export['Planche prospective']='3c52dfd6de5d83e084326adfd583f45b3caee6ad';export['Modele complet']='Substitution entière, manche/grip déjà exacts'
 c.hide_render=True;c.hide_viewport=True
 print(name,'sculpt vertices changed',sum(x>1e-6 for x in delta),'max movement',max(delta),'triangle head',len(o.data.loop_triangles))
for im0 in list(bpy.data.images):
 if not im0.users:bpy.data.images.remove(im0)
for m in list(bpy.data.meshes):
 if not m.users:bpy.data.meshes.remove(m)
assert set(x.name for x in exp.objects)=={'Hache1','Hache2','Pic','Veste'} and len([i for i in bpy.data.images if i.packed_file])==1
bpy.ops.object.select_all(action='DESELECT')
for x in exp.objects:x.select_set(True)
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(D/'HerosLisibiliteV2.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(D/'heros-lisibilite-v2.glb'),use_selection=True,export_yup=True,export_extras=True)
