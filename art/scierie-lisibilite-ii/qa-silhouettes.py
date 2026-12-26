"""CPU projection of real glTF triangles; not a screenshot or a GPU benchmark."""
from pathlib import Path
import struct,json,sys,math
import numpy as np
from PIL import Image,ImageDraw

def glb(path):
 b=Path(path).read_bytes(); n=struct.unpack_from('<I',b,12)[0];j=json.loads(b[20:20+n]);return j,b[28+n:]
def array(j,b,i):
 ac=j['accessors'][i];bv=j['bufferViews'][ac['bufferView']]; dt={5126:'<f4',5125:'<u4',5123:'<u2',5121:'u1'}[ac['componentType']];size={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[ac['type']];assert 'byteStride' not in bv;return np.frombuffer(b,dtype=dt,count=ac['count']*size,offset=bv.get('byteOffset',0)+ac.get('byteOffset',0)).reshape(-1,size)
def mesh(path,name):
 j,b=glb(path);o=next(n for n in j['nodes'] if n['name']==name);p=j['meshes'][o['mesh']]['primitives'][0];return array(j,b,p['attributes']['POSITION']),array(j,b,p['indices']).reshape(-1,3)
def mask(v,f,yaw,pitch):
 ca,sa=math.cos(yaw),math.sin(yaw);cp,sp=math.cos(pitch),math.sin(pitch);uv=np.stack((v[:,0]*ca+v[:,2]*sa,(v[:,0]*sa-v[:,2]*ca)*sp+v[:,1]*cp),axis=1)*135+np.array((180,35));im=Image.new('1',(360,360));draw=ImageDraw.Draw(im);q=[tuple(x) for x in uv];
 for t in f:draw.polygon([q[i] for i in t],fill=1)
 return np.asarray(im,dtype=np.bool_)
def measures(base,model):
 scores=[]
 for pitch in [25,45,65]:
  for yaw in range(0,360,45):
   a=mask(*base,math.radians(yaw),math.radians(pitch));b=mask(*model,math.radians(yaw),math.radians(pitch));scores.append(np.logical_xor(a,b).sum()/np.logical_or(a,b).sum())
 return np.array(scores)
if __name__=='__main__':
 base=mesh(sys.argv[1],'Sawmill');old=mesh(sys.argv[2],'Scierie');new=mesh(sys.argv[3],'Scierie');a,b=measures(base,old),measures(base,new)
 print('Former II relative to I:',a.min(),a.mean(),a.max());print('New II relative to I:',b.min(),b.mean(),b.max());print('per yaw/pitch old / new',np.round(np.stack((a,b),1),4).tolist());assert b.min()>a.min()+.025 and b.mean()>a.mean()+.04,'New silhouette not sufficiently stronger across camera angles'
