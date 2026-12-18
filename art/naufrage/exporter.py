from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parent))
from atelier_mesh import *
from personnage import character,rig_make
from optimiser_gltf import rewrite

def material_make():
    mat=bpy.data.materials.new('Naufrage • cire, toile, cuir et laiton salé');mat.use_nodes=True
    n=mat.node_tree.nodes;l=mat.node_tree.links;bs=n.get('Principled BSDF');bs.inputs['Roughness'].default_value=.79
    b=n.new('ShaderNodeTexImage');b.label='Albédo peint • 1024';b.location=(-620,230);b.image=bpy.data.images.load(str(TEX/'naufrage_albedo-web.jpg'));b.image.colorspace_settings.name='sRGB';b.image.pack();l.new(b.outputs['Color'],bs.inputs['Base Color'])
    r=n.new('ShaderNodeTexImage');r.label='R AO · G rugosité · B métal • 512';r.location=(-620,-90);r.image=bpy.data.images.load(str(TEX/'naufrage_orm.png'));r.image.colorspace_settings.name='Non-Color';r.image.pack();
    sep=n.new('ShaderNodeSeparateColor');sep.mode='RGB';sep.location=(-300,-70);l.new(r.outputs['Color'],sep.inputs['Color']);l.new(sep.outputs['Green'],bs.inputs['Roughness']);l.new(sep.outputs['Blue'],bs.inputs['Metallic']);
    # The well-known glTF output group is the real occlusion channel, not a duplicate bake into the base colour.
    group=bpy.data.node_groups.new('glTF Material Output','ShaderNodeTree');group.interface.new_socket(name='Occlusion',in_out='INPUT',socket_type='NodeSocketFloat');
    gl=n.new('ShaderNodeGroup');gl.node_tree=group;gl.location=(0,-380);l.new(sep.outputs['Red'],gl.inputs['Occlusion']);
    n.active=b;mat.diffuse_color=(.083,.19,.19,1);mat.use_backface_culling=True
    return mat


def mesh_make(d,rig,mat):
    mesh=bpy.data.meshes.new('Topologie du Naufrage');mesh.from_pydata(d.verts,[],d.polys);mesh.update();
    model=bpy.data.objects.new('Naufrage',mesh);bpy.context.collection.objects.link(model);model.parent=rig;mesh.materials.append(mat)
    layer=mesh.uv_layers.new(name='Atlas du rivage')
    for face, coords, smooth in zip(mesh.polygons,d.uvs,d.smooth):
      face.use_smooth=smooth
      for k,p in zip(face.loop_indices,coords):layer.data[k].uv=p
    groups={b.name:model.vertex_groups.new(name=b.name) for b in rig.data.bones if b.use_deform}
    for ix,w in enumerate(d.weights):
      positive={k:v for k,v in w.items() if v>1e-6};div=sum(positive.values());assert div>0 and len(positive)<=4
      for k,v in positive.items():groups[k].add([ix],v/div,'REPLACE')
    mod=model.modifiers.new('Armature — veste, membres, manteau','ARMATURE');mod.object=rig;mod.use_deform_preserve_volume=False
    mesh.calc_loop_triangles();return model,len(mesh.loop_triangles)


def export_glb(stem):
    raw=OUT/'build-cache'/f'{stem}-brut.glb';raw.parent.mkdir(exist_ok=True)
    bpy.ops.export_scene.gltf(filepath=str(raw),export_format='GLB',use_selection=True,
      export_yup=True,export_skins=True,export_animations=False,export_all_influences=False,export_def_bones=False,
      export_apply=False,export_texcoords=True,export_normals=True,export_materials='EXPORT',export_image_format='AUTO')
    rewrite(raw,OUT/f'{stem}.glb')
    assert (OUT/f'{stem}.glb').stat().st_size<=400000

def lower_lod(model,rig):
    # Source remains the original full adjusted mesh. LOD preserves the rig verbatim.
    copy=model.copy();copy.data=model.data.copy();bpy.context.collection.objects.link(copy)
    model.name='Naufrage_Source';copy.name='Naufrage'
    copy.modifiers.clear()
    bpy.ops.object.select_all(action='DESELECT');copy.select_set(True);bpy.context.view_layer.objects.active=copy
    protect=copy.vertex_groups.new(name='SAFETY_LOD')
    # Preserve outline apex and the binding/traction contour on ground.
    for p in copy.data.vertices:
      x,y,z=p.co
      if z<=.026 or z>=2.31:protect.add([p.index],1.0,'REPLACE')
      elif abs(x)<.23 and y<-.10 and 1.90<z<2.31:protect.add([p.index],.55,'REPLACE')
    mod=copy.modifiers.new('Silhouette portable, ~2.2k','DECIMATE');mod.decimate_type='COLLAPSE';mod.ratio=.448
    mod.use_collapse_triangulate=True;mod.vertex_group=protect.name;mod.invert_vertex_group=True;mod.vertex_group_factor=3.
    bpy.ops.object.modifier_apply(modifier=mod.name)
    protect=copy.vertex_groups.get('SAFETY_LOD')
    if protect is not None:copy.vertex_groups.remove(protect)
    for vertex in copy.data.vertices:
      weights=[p for p in sorted(vertex.groups,key=lambda g:g.weight,reverse=True)[:4] if p.weight>1e-6]
      assert weights
      keep=[(g.group,g.weight) for g in weights];den=sum(p[1] for p in keep)
      for g in list(vertex.groups):copy.vertex_groups[g.group].remove([vertex.index])
      for ix,w in keep:copy.vertex_groups[ix].add([vertex.index],w/den,'REPLACE')
    arm=copy.modifiers.new('Armature — mobile','ARMATURE');arm.object=rig
    copy.data.calc_loop_triangles();tris=len(copy.data.loop_triangles)
    assert 1700<=tris<=2300,tris
    bpy.ops.object.select_all(action='DESELECT');rig.select_set(True);copy.select_set(True);bpy.context.view_layer.objects.active=rig
    export_glb('Naufrage-web')
    return tris

def main():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene=bpy.context.scene;scene.unit_settings.system='METRIC';scene.unit_settings.scale_length=1.0
    rig=rig_make();model,tris=mesh_make(character(),rig,material_make());assert tris<=5000,tris
    bpy.ops.object.select_all(action='DESELECT');rig.select_set(True);model.select_set(True);bpy.context.view_layer.objects.active=rig
    scene['Asset']='Duskvarn — Le Naufrage, survivant insulaire. Atlas original peint, rig neutre.'
    for screen in bpy.data.screens:
      for area in screen.areas:
        if area.type=='VIEW_3D':
          for space in area.spaces:
            if space.type=='VIEW_3D':
              space.region_3d.view_distance=5.1;space.region_3d.view_location=(0,0,1.16)
              space.shading.color_type='MATERIAL'
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(OUT/'Naufrage.blend'),compress=True)
    export_glb('Naufrage')
    print('NAUFRAGE tris=',tris, 'verts=',len(model.data.vertices),'bones=',len(rig.data.bones),'GLB bytes=',(OUT/'Naufrage.glb').stat().st_size)
    small=lower_lod(model,rig)
    print('NAUFRAGE WEB tris=',small,'GLB bytes=',(OUT/'Naufrage-web.glb').stat().st_size)
if __name__=='__main__':main()
