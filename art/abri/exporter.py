"""Build and export a real Blender scene with just Frame and Cloth, clean origin."""
import sys
from pathlib import Path
import bpy
from mathutils import Euler
HERE=Path(__file__).resolve().parent
sys.path.insert(0,str(HERE))
from abri import frame,canvas
TEX=HERE/'textures'
def mats():
    albedo=bpy.data.images.load(str(TEX/'abri-albedo-web.jpg'));albedo.colorspace_settings.name='sRGB';albedo.pack()
    orm=bpy.data.images.load(str(TEX/'abri-orm.png'));orm.colorspace_settings.name='Non-Color';orm.pack()
    group=bpy.data.node_groups.new('glTF Material Output','ShaderNodeTree');group.interface.new_socket(name='Occlusion',in_out='INPUT',socket_type='NodeSocketFloat')
    result=[]
    for i,name in enumerate(['Abri · bois flotté et cordage','Abri · lin safran repris']):
        m=bpy.data.materials.new(name);m.use_nodes=True;m.use_backface_culling=i==0
        n=m.node_tree.nodes;lk=m.node_tree.links;bs=n.get('Principled BSDF');bs.inputs['Roughness'].default_value=.91
        tex=n.new('ShaderNodeTexImage');tex.label='Peinture originale 512 • bois, lin et chanvre';tex.location=(-625,215);tex.image=albedo
        a=n.new('ShaderNodeTexImage');a.label='AO et rugosité 256';a.location=(-625,-115);a.image=orm
        s=n.new('ShaderNodeSeparateColor');s.mode='RGB';s.location=(-360,-120)
        lk.new(tex.outputs['Color'],bs.inputs['Base Color'])
        lk.new(a.outputs['Color'],s.inputs['Color']);lk.new(s.outputs['Green'],bs.inputs['Roughness']);lk.new(s.outputs['Blue'],bs.inputs['Metallic'])
        h=n.new('ShaderNodeGroup');h.node_tree=group;h.location=(0,-270);lk.new(s.outputs['Red'],h.inputs['Occlusion']);n.active=tex
        result.append(m)
    return result
def from_tape(name,t,mat):
    geo=bpy.data.meshes.new(name);geo.from_pydata(t.vertices,[],t.faces);geo.update()
    ob=bpy.data.objects.new(name,geo);bpy.context.collection.objects.link(ob);geo.materials.append(mat)
    layer=geo.uv_layers.new(name='Atlas du rivage')
    for f,coords,smooth in zip(geo.polygons,t.maps,t.smooth):
        f.use_smooth=smooth
        for i,c in zip(f.loop_indices,coords):layer.data[i].uv=c
    geo.calc_loop_triangles()
    ob.select_set(True)
    return ob,len(geo.loop_triangles)
def main():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc=bpy.context.scene
    sc.unit_settings.system='METRIC';sc.unit_settings.scale_length=1
    materials=mats()
    frm,tf=from_tape('Frame',frame(),materials[0]);skin,tc=from_tape('Cloth',canvas(),materials[1])
    sc['Projet']='Duskvarn • Abri construit. Pas le refuge préexistant.'
    sc['Contrat']='Origine centre du sol. Avant -Y en Blender, +Z en glTF. Seule Cloth peut être retirée.'
    sc['Référence']='abri-planche-01.png — SHA-256 42f829a959a2639d87f1d7e8a3b1157dc259cdc6dd9f0c39b91ad6e166804d27'
    sc['Appuis']='(±1,70 ; ±1,23), bases -0,230 m ; quatre supports.'
    bpy.context.view_layer.objects.active=skin
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type=='VIEW_3D':
                for space in area.spaces:
                    if space.type=='VIEW_3D':
                        space.region_3d.view_distance=6.9;space.region_3d.view_location=(0,0,1.20)
                        space.region_3d.view_rotation=Euler((1.062,0,.49),'XYZ').to_quaternion()
                        space.shading.color_type='MATERIAL'
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(HERE/'Abri.blend'),compress=True)
    bpy.ops.export_scene.gltf(filepath=str(HERE/'Abri.glb'),export_format='GLB',use_selection=True,
        export_yup=True,export_skins=False,export_animations=False,export_texcoords=True,
        export_normals=True,export_materials='EXPORT',export_image_format='AUTO')
    assert tc<=270 and tf+tc<=1700,(tf,tc)
    print('ABRI | Frame:',tf,'triangles / Cloth:',tc,'triangles | GLB:',(HERE/'Abri.glb').stat().st_size,'octets')
if __name__=='__main__':main()
