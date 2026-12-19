"""Construit cinq modules non surdimensionnés puis exporte les pivots à l'origine."""
from pathlib import Path
import random,bpy
from mathutils import Vector
D=Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.unit_settings.system='METRIC'
mat=bpy.data.materials.new('Pigments du Goulet');mat.use_nodes=True;mat.use_backface_culling=True
bs=mat.node_tree.nodes.get('Principled BSDF');bs.inputs['Roughness'].default_value=.86
tex=mat.node_tree.nodes.new('ShaderNodeTexImage');tex.image=bpy.data.images.load(str(D/'textures/ponton-web.jpg'));tex.image.pack();tex.image.filepath='//textures/ponton-web.jpg'
mat.node_tree.links.new(tex.outputs['Color'],bs.inputs['Base Color'])
def b2g(p):return (p[0],-p[2],p[1])
def uv(k,u,v):return ((k%4+.022+.956*u)/4,1-(k//4+.028+.944*(1-v))/2)
def part(name,N,profile,useTex,sizes,seed,display):
    r=random.Random(seed);V=[];F=[];Uvs=[]
    def add(ids,k,coords):F.append(ids);Uvs.append([uv(k,u,v) for u,v in coords])
    def chamfer(t,j):
        facew=.042 if name.startswith('Plank') else .09
        faceh=.19 if name.startswith('Plank') else .13
        edges=[(-.5,-.5+faceh),(-.5+facew,-.5),(.5-facew,-.5),(.5,-.5+faceh),
               (.5,.5-faceh),(.5-facew,.5),(-.5+facew,.5),(-.5,.5-faceh)]
        u,v=edges[j]
        trim=(.010+r.uniform(0,.026)) if t in (0,1) else (.002+r.uniform(0,.014))
        return (u*(1-trim),v*(1-trim*.78))
    for t in N:
        for j in range(8):
            u,v=chamfer(t,j)
            V.append(b2g(profile((t-.5)*sizes[0],u*sizes[1],v*sizes[2])))
    for i in range(len(N)-1):
        for j in range(8):
            q=(j+1)%8
            if name.startswith('Plank'):
                # In the actual world, the broad grain runs lengthwise; UV top faces include the flush pegs.
                k=useTex if j==5 else 3
                if j==5: v0,v1=.04,.96
                else:v0,v1=.09+.13*(j%3),.28+.13*(j%3)
            else:
                k=useTex;v0,v1=.10+.14*(j%4),.34+.14*(j%4)
            add((i*8+j,i*8+q,(i+1)*8+q,(i+1)*8+j),k,[(N[i],v0),(N[i],v1),(N[i+1],v1),(N[i+1],v0)])
    cap=[(.30+.43*j,.5+v*.80) for j,v in ((-.4,-.3),(-.28,-.43),(.28,-.43),(.41,-.3),(.4,.30),(.28,.43),(-.26,.43),(-.4,.28))]
    add(tuple(reversed(range(8))),6,cap[::-1])
    add(tuple(range((len(N)-1)*8,len(N)*8)),6,cap)
    me=bpy.data.meshes.new(name);me.from_pydata(V,[],F);me.update();me.materials.append(mat)
    layer=me.uv_layers.new(name='Atlas')
    for f,coords in zip(me.polygons,Uvs):
        for li,coord in zip(f.loop_indices,coords):layer.data[li].uv=coord
    o=bpy.data.objects.new(name,me);sc.collection.objects.link(o);o.location=b2g(display);o.select_set(True)
    me.calc_loop_triangles();print(name,'TRIS',len(me.loop_triangles))
    return o
def board(depth,width,height):return width,height,depth   # X,Y,Z basis and axial Z
def upright(up,u,v):return v,up,u    # local Z/X and axial Y
objects=[part('Plank'+c,[0,sp,1],board,k,(1.64,.57,.087),610+k,(.76*(k-1),0,.05)) for k,(c,sp) in enumerate(zip('ABC',[.45,.57,.36]))]
objects += [part('Stringer',[0,1],upright,4,(1,.16,.16),619,(1.27,0,0)),
            part('Pile',[0,1],upright,5,(.65,.24,.24),621,(1.61,0,0))]
for o in bpy.data.objects:o.select_set(o in objects)
bpy.context.view_layer.objects.active=objects[0]
sc['Contrat']='Origine d’export au centre de chaque pièce ; même repère X,Y,Z que le ponton de jeu après export. Aucun fanal dans ce lot.'
sc['Planche privée SHA-256']='54d0d4303bc64e955c1379dc192c92ea77bc922e60a055678532ddcd233f2721'
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(D/'Ponton.blend'),compress=True)
for o in objects:o.location=(0,0,0)
bpy.ops.export_scene.gltf(filepath=str(D/'Ponton.glb'),export_format='GLB',use_selection=True,export_yup=True,export_skins=False,export_animations=False,export_image_format='AUTO')
