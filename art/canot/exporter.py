"""Relivre les 3 originaux Blender Rivage : mêmes faces, mêmes pivots, seul l'atlas change."""
from pathlib import Path
import sys,bpy
D=Path(__file__).resolve().parent
scale=lambda x,lo,hi:max(0,min(1,(x-lo)/(hi-lo)))
names=['hull','port','starboard']
sc=bpy.context.scene
parts=[sc.objects[name] for name in names]
# Ne jamais sauvegarder par-dessus Rivage.blend. Les seuls mesh conservés restent éditables.
for o in bpy.data.objects[:]:
    if o not in parts:bpy.data.objects.remove(o,do_unlink=True)
mat=bpy.data.materials.new('Bois et patine marine');mat.use_nodes=True;mat.use_backface_culling=False
bs=mat.node_tree.nodes.get('Principled BSDF');bs.inputs['Roughness'].default_value=.88
tex=mat.node_tree.nodes.new('ShaderNodeTexImage');tex.image=bpy.data.images.load(str(D/'textures/canot-web.jpg'));tex.image.pack();tex.image.filepath='//textures/canot-web.jpg'
mat.node_tree.links.new(tex.outputs['Color'],bs.inputs['Base Color'])
oldtones=['46342d','644534','976642','c08b52','087e87','ffd177','d0a575','815637','926443',
          'e1b976','377673','163c46','fff6be','ce6530','dc4b23','a76935','ffd575','684633',
          'b85b30','f3cd82']
tiles=[0,1,2,3,4,5,6,7,7,8,9,10,11,12,12,8,8,2,14,15]
def srgb(code):return tuple(float(x)/255 for x in bytes.fromhex(code))
def hue(value):
    # Le générateur Rivage applique une très légère variation d'éclairage ;
    # comparer à chaque pigment d'origine avec la même plage de variation.
    def cost(code):
        r=synth[code]
        tone=max(.915,min(1.015,sum(x*y for x,y in zip(r,value))/sum(c*c for c in r)))
        return sum((x*tone-y)**2 for x,y in zip(r,value))
    return min(oldtones,key=cost)
synth={k:srgb(k) for k in oldtones}
def uv(k,u,v):
    col,row=(4,0) if k==16 else (k%4,k//4)
    return ((col+.028+.944*u)/5,1-(row+.050+.90*(1-v))/4)
for o in parts:
    g=o.data
    layer=g.uv_layers.new(name='Atlas');attr=g.color_attributes['Tint']
    hits={}
    for f in g.polygons:
        c=tuple(sum(attr.data[l].color_srgb[k] for l in f.loop_indices)/len(f.loop_indices) for k in range(3))
        tag=hue(c);k=tiles[oldtones.index(tag)];x0,y0,z0=f.center
        if o.name!='hull' and tag=='976642':k=13
        # Le moteur avance en +Z GLB, donc -Y Blender. Pigment de proue
        # uniquement sur son banc/lisses/étrave visibles d'en haut.
        if o.name=='hull' and all(g.vertices[v].co.y<-.95 for v in f.vertices) and ((f.normal.z>.35 and (y0 < -1.35 or abs(x0)<.31 and z0>.22)) or (y0 < -1.43 and z0>.49 and tag in ('c08b52','ffd177','976642','ce6530','dc4b23'))):k=16
        hits[k]=hits.get(k,0)+1
        for li in f.loop_indices:
            x,y,z=g.vertices[g.loops[li].vertex_index].co
            if o.name!='hull':
                sign=-1 if o.name=='port' else 1
                span={13:(.90,1.115),14:(1.115,1.425),15:(1.425,1.5601)}.get(k,(-.35,1.56))
                u=scale(x*sign,*span)
                v=scale(-y,-.145,.145) if abs(f.normal.z)>=abs(f.normal.y) else scale(z,-.19,.065)
            elif k==16:
                u=scale(x,-.75,.75);v=scale(-y,.95,1.98)
            elif k==6 or k==9 and abs(y0+.36)<.12 and abs(z0-.275)<.09 or k==2 and abs(f.normal.z)>.65:
                u=scale(x,-.75,.75);v=scale(y,y0-.22,y0+.22)
            elif k in (8,10,11,12):
                u=scale(y,y0-.22,y0+.22);v=scale(z,z0-.13,z0+.13)
            else:
                u=scale(-y,-1.77,1.99);v=scale(z,-.25,1.16)
                if k==7:v=scale(x,-.29,.29)
            layer.data[li].uv=uv(k,u,v)
    g.materials.clear();g.materials.append(mat)
    g.calc_loop_triangles();print(o.name,len(g.loop_triangles),'tuiles',hits)
    o.select_set(True)
bpy.context.view_layer.objects.active=parts[0]
sc['Contrat']='Coque et avirons de Rivage.blend ; aucun sommet déplacé, aucune face changée. Points de pose du moteur inchangés.'
sc['Planche privée SHA-256']='3adce60c758b4eeda1548fa0341a17a009ed42dcdc001b91a1d61372b3b5e961'
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(D/'Canot.blend'),compress=True)
for o in parts:o.location=(0,0,0)
bpy.ops.export_scene.gltf(filepath=str(D/'Canot.glb'),export_format='GLB',use_selection=True,
    export_yup=True,export_skins=False,export_animations=False,export_vertex_color='NONE')
