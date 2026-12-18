"""Build the read/edit source blend and independent full material web GLB."""
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parent))
from atelier_mesh import *
from fendsel import make_fend,make_rig
from optimiser_gltf import rewrite

def material():
    m=bpy.data.materials.new('Fend-Sel · ardoise, sel et laisse de mer')
    m.use_nodes=True;m.use_backface_culling=True
    nd=m.node_tree.nodes;lk=m.node_tree.links;bs=nd.get('Principled BSDF')
    bs.inputs['Metallic'].default_value=0.;bs.inputs['Roughness'].default_value=.89
    base=nd.new('ShaderNodeTexImage');base.label='Peinture originale 512 • ardoise, sel, lichen';base.location=(-630,200)
    base.image=bpy.data.images.load(str(TEX/'fend-sel-albedo-web.jpg'));base.image.colorspace_settings.name='sRGB';base.image.pack()
    orm=nd.new('ShaderNodeTexImage');orm.location=(-630,-140);orm.image=bpy.data.images.load(str(TEX/'fend-sel-orm.png'))
    orm.label='AO et rugosité 256';orm.image.colorspace_settings.name='Non-Color';orm.image.pack()
    sep=nd.new('ShaderNodeSeparateColor');sep.mode='RGB';sep.location=(-355,-140)
    lk.new(base.outputs['Color'],bs.inputs['Base Color'])
    lk.new(orm.outputs['Color'],sep.inputs['Color']);lk.new(sep.outputs['Green'],bs.inputs['Roughness'])
    lk.new(sep.outputs['Blue'],bs.inputs['Metallic'])
    group=bpy.data.node_groups.new('glTF Material Output','ShaderNodeTree');group.interface.new_socket(name='Occlusion',in_out='INPUT',socket_type='NodeSocketFloat')
    node=nd.new('ShaderNodeGroup');node.node_tree=group;node.location=(0,-300);lk.new(sep.outputs['Red'],node.inputs['Occlusion'])
    nd.active=base
    return m

def low_for_web(mesh,rig):
    obj=mesh.copy();obj.data=mesh.data.copy();bpy.context.collection.objects.link(obj)
    mesh.name='FendSel_Source';obj.name='FendSel'
    obj.modifiers.clear()
    bpy.ops.object.select_all(action='DESELECT');obj.select_set(True);bpy.context.view_layer.objects.active=obj
    protect=obj.vertex_groups.new(name='SILHOUETTE')
    for v in obj.data.vertices:
        x,y,z=v.co
        if z<.039 or z>1.58 or y<-1.468:
            protect.add([v.index],1.,'REPLACE')
        elif abs(x)>.98 and .86<z<1.10:
            protect.add([v.index],.55,'REPLACE')
    mod=obj.modifiers.new('GLB : les grands pans en priorité','DECIMATE');mod.decimate_type='COLLAPSE';mod.ratio=.626
    mod.use_collapse_triangulate=True;mod.vertex_group=protect.name;mod.invert_vertex_group=True;mod.vertex_group_factor=3.0
    bpy.ops.object.modifier_apply(modifier=mod.name)
    protect=obj.vertex_groups.get('SILHOUETTE')
    if protect is not None:obj.vertex_groups.remove(protect)
    for v in obj.data.vertices:
        pairs=[(g.group,g.weight) for g in sorted(v.groups,key=lambda a:a.weight,reverse=True)[:4] if g.weight>1e-6]
        assert pairs
        n=sum(w for _,w in pairs)
        for g in list(v.groups):obj.vertex_groups[g.group].remove([v.index])
        for i,w in pairs:obj.vertex_groups[i].add([v.index],w/n,'REPLACE')
    m=obj.modifiers.new('Fend-Sel · pose et repères','ARMATURE');m.object=rig
    obj.data.calc_loop_triangles();tris=len(obj.data.loop_triangles)
    assert 1700<=tris<=2200,tris
    bpy.ops.object.select_all(action='DESELECT');obj.select_set(True);rig.select_set(True);bpy.context.view_layer.objects.active=rig
    return tris

def main():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene=bpy.context.scene
    scene.unit_settings.system='METRIC';scene.unit_settings.scale_length=1
    d,feet,arms=make_fend();rig=make_rig(feet,arms)
    geom=bpy.data.meshes.new('Dalles, articulations et peau');geom.from_pydata(d.verts,[],d.polys);geom.update()
    mesh=bpy.data.objects.new('FendSel',geom);bpy.context.collection.objects.link(mesh);mesh.parent=rig
    geom.materials.append(material());uv=geom.uv_layers.new(name='Atlas du Fend-Sel')
    for polygon,coords,smooth in zip(geom.polygons,d.uvs,d.smooth):
      polygon.use_smooth=smooth
      for i,p in zip(polygon.loop_indices,coords):uv.data[i].uv=p
    groups={b.name:mesh.vertex_groups.new(name=b.name) for b in rig.data.bones if b.use_deform}
    for i,w in enumerate(d.weights):
      assert 0<len(w)<=4
      for name,wt in w.items():groups[name].add([i],wt/sum(w.values()),'REPLACE')
    skin=mesh.modifiers.new('Carapace et membres riggés','ARMATURE');skin.object=rig
    geom.calc_loop_triangles();tris=len(geom.loop_triangles)
    assert 1200<=tris<=3600,tris
    bpy.ops.object.select_all(action='DESELECT');rig.select_set(True);mesh.select_set(True);bpy.context.view_layer.objects.active=rig
    scene['Référence']='fend-sel-planche-01.png validée. Peinture et topologie indépendantes.'
    for screen in bpy.data.screens:
      for area in screen.areas:
        if area.type=='VIEW_3D':
          for s in area.spaces:
            if s.type=='VIEW_3D':
              s.region_3d.view_distance=5.8;s.region_3d.view_location=(0,0,.82)
              s.shading.color_type='MATERIAL'
    raw=OUT/'build-cache'/'Fend-Sel-brut.glb'
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(OUT/'Fend-Sel.blend'),compress=True)
    full='--full' in sys.argv
    web=tris if full else low_for_web(mesh,rig)
    bpy.ops.export_scene.gltf(filepath=str(raw),export_format='GLB',use_selection=True,
      export_yup=True,export_skins=True,export_animations=False,export_all_influences=False,export_def_bones=False,
      export_texcoords=True,export_normals=True,export_materials='EXPORT',export_image_format='AUTO')
    rewrite(raw,OUT/'Fend-Sel.glb')
    n=(OUT/'Fend-Sel.glb').stat().st_size
    assert n<=(300000 if full else 240000),n
    print('FEND-SEL source tris:',tris,'web tris:',web,'verts:',len(d.verts),'bones:',len(rig.data.bones),'GLB octets:',n)
if __name__=='__main__':main()
