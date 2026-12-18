"""Blender 4.3 — origine dans la paume, manche sur +Y local de Grip_R."""
from pathlib import Path
from math import sin, cos, tau
from random import Random
import bpy

root = Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
rng = Random(42)
# Bandes de l'atlas : bois, corde, cortex, silex, éclat, fil, résine.
palette = ['a6572b','ffc26c','182541','2c5069','518a9a','c8f6ea','4b211c','20877e']
atlas = bpy.data.images.new('Bois et silex', width=256, height=128)
pixels = []
for y in range(128):
    for x in range(256):
        band = x // 32
        u = x + 1.4*sin(y*.08+x*.2)
        grain = sin(u*1.6)+.6*sin(u*3.1)
        if band == 1:
            grain = sin(x*.65+y*.8)
        elif 2 <= band <= 5:
            grain = sin(.4*((x-16)**2+(y-28)**2)**.5)*.4
        light = .97 + grain*.105 + rng.choice([-.025,0,.025])
        pixels.extend(min(1,c*light/255) for c in bytes.fromhex(palette[band]))
        pixels.append(1)
atlas.pixels[:] = pixels
atlas.filepath_raw = str(root/'atlas.png')
atlas.file_format = 'PNG'
atlas.save()
atlas.pack()

verts, faces, strips = [], [], []
def vertex(x,y,z):
    # Le fil pointe vers le bas et légèrement vers l'extérieur.
    verts.append((.6*x-.8*z, -.8*x-.6*z, y))
    return len(verts)-1

def face(ids, strip):
    faces.append(ids)
    strips.append(strip)

def shaft(rows, strip):
    rings = []
    for y,c,r,slope in rows:
        rings.append([vertex(c+r*cos(a), y+slope*cos(a), .86*r*sin(a))
                      for a in (i*tau/10 for i in range(10))])
    face(rings[0],strip)
    for lower,upper in zip(rings,rings[1:]):
        for i in range(10):
            face([lower[i-1],upper[i-1],upper[i],lower[i]],strip)
    face(rings[-1][::-1],strip)

shaft([(-.324,.024,.024,0),(-.302,.023,.042,0),(-.267,.017,.032,0),
       (-.11,0,.03,0),(.09,0,.031,0),(.22,.012,.038,0),
       (.31,.005,.051,0),(.388,-.006,.043,0),(.405,-.006,.03,0)],0)
# Lame bifaciale, ébauche sombre au talon et enlèvements triangulaires.
outline = [(-.115,.28),(-.09,.255),(.062,.253),(.163,.212),(.206,.194),
           (.228,.24),(.222,.259),(.24,.29),(.233,.341),(.216,.38),
           (.192,.415),(.105,.391),(.032,.371),(-.099,.356)]
rim = [vertex(x,y,0) for x,y in outline]
for side in (-1,1):
    ridge = [vertex(.05+(x-.05)*rng.uniform(.58,.8),.32+(y-.32)*.65,
                    side*rng.uniform(.028,.048)) for x,y in outline]
    peak = vertex(.055,.32,side*.063)
    for i in range(len(rim)):
        def facet(a,b,c,band):
            face([a,b,c] if side==1 else [c,b,a],band)
        facet(peak,ridge[i-1],ridge[i],rng.choice([2,3,3,4]))
        facet(ridge[i-1],rim[i-1],rim[i],5 if 5<=i<=10 else 3)
        facet(ridge[i-1],rim[i],ridge[i],rng.choice([3,4]))
for y,c,r,slope,band in [(-.263,.017,.036,0,6),(-.24,.015,.035,.005,7),
                         (.19,.01,.042,0,6),(.212,.01,.046,.006,1),
                         (.234,.01,.048,.006,1),(.31,0,.074,.071,1),
                         (.32,0,.08,-.071,1),(.387,-.006,.048,0,7)]:
    shaft([(y+d,c,r+dr,slope) for d,dr in [(-.013,-.004),(0,0),(.013,-.004)]],band)

# Poignée en cuir tressé, fil de cuivre et dragonne en corde.
for i in range(10):
    y=-.208+.026*i
    c=.011*max(0,-y-.09)/.118
    shaft([(y+d,c,r,.01) for d,r in [(-.015,.034),(0,.039),(.015,.034)]],7 if i%3==0 else 6)
for i in range(5):
    y=.203+i*.01
    shaft([(y-.004,.01,.048,.006),(y,.01,.05,.006),(y+.004,.01,.048,.006)],1)
for sign in [-1,1]:
    for j in range(3):
        shaft([(.316+d,0,.079+j*.002,sign*(.056+.014*j)) for d in (-.004,.004)],1)
loop=[]
for i in range(32):
    a=tau*i/32
    loop.append([vertex(.023+.056*cos(a)+.008*cos(b)*cos(a),
                        -.352+.079*sin(a)+.008*cos(b)*sin(a),.008*sin(b))
                 for b in (j*tau/6 for j in range(6))])
for i,row in enumerate(loop):
    for j in range(6):
        face([loop[i-1][j-1],row[j-1],row[j],loop[i-1][j]],1 if i%4==0 else 6)
mesh = bpy.data.meshes.new('Hache')
mesh.from_pydata(verts,[],faces)
mesh.update()
uv = mesh.uv_layers.new()
for poly,band in zip(mesh.polygons,strips):
    for j,k in enumerate(poly.loop_indices):
        u,v = [(3,4),(3,124),(28,124),(28,4)][j%4]
        if poly.loop_total>4:
            a = tau*j/poly.loop_total
            u,v = 16+12*cos(a),64+47*sin(a)
        uv.data[k].uv = ((32*band+u)/256,v/128)
obj = bpy.data.objects.new('Hache de silex',mesh)
bpy.context.collection.objects.link(obj)
mat = bpy.data.materials.new('Rivage')
mat.use_nodes = True
nodes = mat.node_tree.nodes
tex = nodes.new('ShaderNodeTexImage')
tex.image = atlas
tex.location = (-500,300)
shader = nodes.get('Principled BSDF')
shader.inputs['Roughness'].default_value = .77
mat.node_tree.links.new(tex.outputs['Color'],shader.inputs['Base Color'])
mesh.materials.append(mat)
bpy.context.preferences.filepaths.save_version = 0
bpy.ops.wm.save_as_mainfile(filepath=str(root/'Hache.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(root.parents[1]/'src/assets/hache.glb'),
                          export_format='GLB',export_animations=False)
