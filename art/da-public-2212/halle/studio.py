"""Blender studio : réimport vrai GLB Halle et Cité antérieure, vraies surfaces natives, pas jeu."""
import bpy,math,json,gzip,sys
from pathlib import Path
from mathutils import Vector
D=Path(__file__).resolve().parent
def conv(p):return (p[0],-p[2],p[1])
def setup():
 bpy.ops.wm.read_factory_settings(use_empty=True)
 bpy.ops.import_scene.gltf(filepath=str(D/'HalleCite.glb'))
 parts={o.name:o for o in bpy.context.selected_objects if o.type=='MESH'}
 for o in parts.values():o.hide_render=True
 return parts
def clone(source,p,heading=0,scale=(1,1,1)):
 o=source.copy();o.data=source.data;o.hide_render=False;bpy.context.collection.objects.link(o);o.location=conv(p);o.rotation_euler.z=-heading;o.scale=(scale[0],scale[2],scale[1]);return o
def mesh(name,verts,faces,col):
 me=bpy.data.meshes.new(name);me.from_pydata([conv(v) for v in verts],[],faces);me.update();o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o);m=bpy.data.materials.new(name);m.diffuse_color=col;o.data.materials.append(m);return o
def lightcamera(loc,target,scale,res,filename,samples=10):
 s=bpy.context.scene
 def orient(o,p):o.rotation_euler=(Vector(p)-o.location).to_track_quat('-Z','Y').to_euler()
 bpy.ops.object.camera_add(location=conv(loc));cam=bpy.context.object;orient(cam,conv(target));cam.data.type='ORTHO';cam.data.ortho_scale=scale;s.camera=cam
 s.world=bpy.data.worlds.new('Studio');s.world.color=(.32,.32,.32)
 for pos,power,size in [((target[0]+2,10,target[2]+6),1700,7),((target[0]-6,7,target[2]-5),1050,5),((target[0]+5,7,target[2]-2),800,4)]:
  bpy.ops.object.light_add(type='AREA',location=conv(pos));o=bpy.context.object;o.data.energy=power;o.data.shape='DISK';o.data.size=size;orient(o,conv(target))
 s.render.engine='CYCLES';s.cycles.samples=samples;s.cycles.use_denoising=False;s.render.threads_mode='FIXED';s.render.threads=2
 s.render.resolution_x,s.render.resolution_y=res;s.render.resolution_percentage=100;s.render.image_settings.file_format='JPEG';s.render.image_settings.quality=86;s.render.filepath=str(D/filename);bpy.ops.render.render(write_still=True)
# Gallery close open portico, roof and raised native patch (studio floor 1.25 for garden only).
data=json.loads(gzip.decompress((D/'terrain.json.gz').read_bytes()))
parts=setup();clone(parts['HallePortique'],(-3,0,0));clone(parts['CiteToitNoye'],(0,.63,0));clone(parts['CiteJardinInlay'],(4.4,0,0))
# Close terrain under portique: crop native 42 sample, translated only for studio.
source=data['sites'][0]['grid'];ii=[i for i in range(73) if 31.3<=source[i*97][0]<=33.0];jj=[j for j in range(97) if 6.35<=source[j][2]<=10.1]
verts=[(source[i*97+j][0]-32.15-3,source[i*97+j][1],source[i*97+j][2]-8.28) for i in ii for j in jj];L=len(jj);faces=[(i*L+j,i*L+j+1,(i+1)*L+j+1,(i+1)*L+j) for i in range(len(ii)-1) for j in range(L-1)]
mesh('Sol natif sous portique (42)',verts,faces,(.56,.53,.42,1))
mesh('Sol témoin', [(-10,-.01,-10),(10,-.01,-10),(10,-.01,10),(-10,-.01,10)],[(3,2,1,0)],(.47,.49,.42,1))
lightcamera((-8,7.8,11),(0,1.25,0),12,(1280,720),'halle-studio.jpg')
for site in data['sites']+[dict(data['sites'][0],mask=True)]:
 seed,mode,sign=site['seed'],site['mode'],site['sign']
 # 42 both states, 317 drained to verify mirrored contact.
 if seed==317 and mode=='noye':continue
 if '--proof-mask' in sys.argv and not site.get('mask'):continue
 parts=setup();faces=[]
 for i in range(72):
  for j in range(96):
   k=i*97+j;f=(k,k+1,k+98,k+97);faces.append(f if sign==1 else f[::-1])
 mesh('Sol natif échantillons',site['grid'],faces,(.56,.53,.42,1))
 # Water at true seaHeight .024. Studio color flat only; game shader unchanged.
 mesh('Eau témoin à .024',[(24,.024,-25),(49,.024,-25),(49,.024,25),(24,.024,25)],[(3,2,1,0)],(.18,.42,.44,1))
 clone(parts['HallePortique'],(32.15,0,8.28*sign),scale=(1,1,sign));clone(parts['HalleFragments'],(32.15,0,8.28*sign),scale=(1,1,sign))
 if mode=='terrasses':clone(parts['CiteJardinInlay'],(37.025,1.25,13.725*sign),scale=(1,1,sign))
 else:
  for i,(x,z) in enumerate([(34.8,14.2),(36.3,15.77),(38.8,15.66)]):
   if i==0 and site.get('mask'):continue
   clone(parts['CiteToitNoye'],(x,-.25,z*sign),math.pi/4)
  clone(parts['CiteToitNoye'],(45.45,.25,-6.4),.53,scale=(1.46,.63,1.17))
 # Existing true Cité Blender — distinct active pieces and no duplicate generated here.
 bpy.ops.import_scene.gltf(filepath=str(D.parent/'cite/CiteOuvrage.glb'))
 old={o.name:o for o in bpy.context.selected_objects if o.type=='MESH'}
 for o in old.values():o.hide_render=True
 for n,p in [('CiteAnneauAppui',(37.1,2.175,9.52*sign)),('CiteMuretAppui',(42,1.31,9.52*sign)),('CiteTreuilAppui',(34,1.25,9.31*sign))]:clone(old[n],p)
 if mode=='terrasses':clone(old['CiteCaisson'],(42.08,1.55,13.5*sign),math.pi/2)
 else:clone(old['CiteCaisson'],(37.7,.05,13.55*sign))
 # Close angle over actual hall and garden, sign mirrored camera to compare.
 lightcamera((29,13,16*sign),(37,1.25,11*sign),20,(1120,790),f"halle-{seed}-{mode}{'-masque' if site.get('mask') else ''}.jpg")
