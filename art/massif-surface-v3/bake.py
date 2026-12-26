"""Editable Blender materials and 512px seamless RG bake; no runtime mesh."""
import bpy, math, os, numpy as np, base64, hashlib
root=os.path.dirname(os.path.abspath(__file__))
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.render.engine='CYCLES';sc.cycles.samples=4;sc.cycles.device='CPU'
sc.view_settings.view_transform='Standard'
sc.render.image_settings.file_format='PNG';sc.render.image_settings.color_mode='RGBA';sc.render.image_settings.color_depth='8'
bpy.ops.mesh.primitive_plane_add(size=2)
plane=bpy.context.object;plane.name='Baking swatch — only source'
N=512
def material(name,rock):
 m=bpy.data.materials.new(name);m.use_nodes=True;n=m.node_tree.nodes;n.clear();l=m.node_tree.links
 def math_node(op,a,b=None):
  x=n.new('ShaderNodeMath');x.operation=op
  for i,q in enumerate([a,b]):
   if q is None:continue
   if isinstance(q,(float,int)):x.inputs[i].default_value=q
   else:l.new(q,x.inputs[i])
  return x.outputs[0]
 uv=n.new('ShaderNodeTexCoord');sep=n.new('ShaderNodeSeparateXYZ');l.new(uv.outputs['UV'],sep.inputs[0])
 u=math_node('MULTIPLY',sep.outputs['X'],math.tau);v=math_node('MULTIPLY',sep.outputs['Y'],math.tau)
 def loop(freqx,freqy):
  a=u;b=v
  combine=n.new('ShaderNodeCombineXYZ')
  for i,x in enumerate([math_node('MULTIPLY',math_node('COSINE',a),freqx),math_node('MULTIPLY',math_node('SINE',a),freqx),math_node('MULTIPLY',math_node('COSINE',b),freqy)]):l.new(x,combine.inputs[i])
  return combine.outputs[0],math_node('MULTIPLY',math_node('SINE',b),freqy)
 def noise(fx,fy,scale,detail):
  vec,w=loop(fx,fy);q=n.new('ShaderNodeTexNoise');q.noise_dimensions='4D';q.inputs['Scale'].default_value=scale;q.inputs['Detail'].default_value=detail;q.inputs['Roughness'].default_value=.55;l.new(vec,q.inputs['Vector']);l.new(w,q.inputs['W']);return q.outputs['Fac']
 if rock:
  # elongated torus-wrapped facets; distance-to-edge softened and mixed grain
  vec,w=loop(1.25,2.7);q=n.new('ShaderNodeTexVoronoi');q.voronoi_dimensions='4D';q.feature='DISTANCE_TO_EDGE';q.inputs['Scale'].default_value=1.1;l.new(vec,q.inputs['Vector']);l.new(w,q.inputs['W'])
  edge=math_node('MINIMUM',math_node('MULTIPLY',q.outputs['Distance'],5.0),1.0)
  a=math_node('ADD',math_node('MULTIPLY',edge,.31),math_node('MULTIPLY',noise(1.3,2.5,2.4,1),.54));a=math_node('ADD',a,math_node('MULTIPLY',noise(3,3,7,2),.15))
 else:
  a=math_node('ADD',math_node('MULTIPLY',noise(1,2,2.4,2),.60),math_node('MULTIPLY',noise(2,3,4.2,2),.30))
  a=math_node('ADD',a,math_node('MULTIPLY',noise(2,2,12,2),.10))
 ramp=n.new('ShaderNodeValToRGB');ramp.color_ramp.elements[0].position=.24;ramp.color_ramp.elements[0].color=(.02,.02,.02,1);ramp.color_ramp.elements[1].position=.76;ramp.color_ramp.elements[1].color=(.98,.98,.98,1);l.new(a,ramp.inputs[0])
 e=n.new('ShaderNodeEmission');l.new(ramp.outputs['Color'],e.inputs['Color']);o=n.new('ShaderNodeOutputMaterial');l.new(e.outputs[0],o.inputs['Surface'])
 return m
def bake(name,mat):
 im=bpy.data.images.new(name,width=N,height=N,alpha=True,float_buffer=False);im.colorspace_settings.name='Non-Color'
 plane.data.materials.clear();plane.data.materials.append(mat)
 tex=mat.node_tree.nodes.new('ShaderNodeTexImage');tex.image=im;mat.node_tree.nodes.active=tex
 bpy.ops.object.bake(type='EMIT',margin=0)
 pix=np.empty(N*N*4,dtype=np.float32);im.pixels.foreach_get(pix);im.pack()
 return pix.reshape(N,N,4)[:,:,0]
snow_mat=material('Neige soufflée douce',False);rock_mat=material('Ardoise facettée allongée',True)
snow=bake('Neige — bake source',snow_mat);rock=bake('Ardoise — bake source',rock_mat)
def normalize(x):
 # Preserve baked pattern; target neutral channel mean and enough visible variance.
 y=(x-x.mean())*min(2.6,.18/max(float(x.std()),1e-6))+.5
 return np.clip(y,.025,.975)
snow,rock=normalize(snow),normalize(rock)
rg=np.stack([snow,rock],axis=2);rgb=np.empty((N,N,4),dtype=np.float32);rgb[:,:,:2]=rg;rgb[:,:,2]=.5;rgb[:,:,3]=1
out=bpy.data.images.new('Masque RG final — non color',width=N,height=N,alpha=True);out.colorspace_settings.name='Non-Color';out.pixels.foreach_set(rgb.reshape(-1));out.filepath_raw=os.path.join(root,'surface-rg.png');out.file_format='PNG';out.save();out.pack();out.use_fake_user=True;out.filepath='//surface-rg.png'
plane.data.materials.clear();plane.data.materials.append(snow_mat);plane.data.materials.append(rock_mat)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(root,'MassifSurfaceV3.blend'))
print('BAKE',snow.min(),snow.max(),snow.mean(),snow.std(),rock.min(),rock.max(),rock.mean(),rock.std())
