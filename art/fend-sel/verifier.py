"""Static validation of the delivered Blender export; see frames for pose/screen tests."""
import sys
import json,struct,hashlib
from io import BytesIO
from pathlib import Path
from PIL import Image
from optimiser_gltf import read
p=Path(__file__).resolve().parent
f=p/'Fend-Sel.glb';g,b=read(f)
full='--full' in sys.argv
assert f.stat().st_size<=(300000 if full else 240000)
assert len(g['meshes'])==len(g['skins'])==len(g['materials'])==1
assert not g.get('animations') and not g.get('extensionsRequired')
assert not g['materials'][0].get('emissiveTexture') and not any(g['materials'][0].get('emissiveFactor',[0,0,0]))
assert all(min(n.get('scale',[1]))>0 for n in g['nodes'])
assert len(g['meshes'][0]['primitives'])==1
m=g['meshes'][0]['primitives'][0];assert m.get('mode',4)==4
tri=g['accessors'][m['indices']]['count']//3
assert (3200<=tri<=3600) if full else (1700<=tri<=2200)
pa=g['accessors'][m['attributes']['POSITION']]
assert abs(pa['min'][1])<1e-6 and 1.68<pa['max'][1]<1.76
assert 2.92<pa['max'][0]-pa['min'][0]<3.10
assert 1.53<pa['max'][2]<1.68 and -.1-1.11<pa['min'][2]<-.91
nodes={n['name']:n for n in g['nodes']}
joint_names={g['nodes'][i]['name'] for i in g['skins'][0]['joints']}
hierarchy={('Anchor','Body'),('Body','Plate_Center')}
for s in ('L','R'):
    hierarchy.update([('Body','Plate_'+s),('Body','Arm_'+s),('Arm_'+s,'Claw_'+s),
                      ('Claw_'+s,'Jaw_'+s),('Claw_'+s,'Tip_'+s)])
for k in ('FL','FR','BL','BR'):
    hierarchy.update([('Anchor','Leg_'+k),('Leg_'+k,'Shin_'+k),('Shin_'+k,'Sole_'+k)])
assert len(joint_names)==25
assert all(a in joint_names and c in joint_names and c in {g['nodes'][i]['name'] for i in nodes[a]['children']} for a,c in hierarchy)
attrs=m['attributes'];assert 'WEIGHTS_1' not in attrs and 'JOINTS_1' not in attrs
w=g['accessors'][attrs['WEIGHTS_0']];assert w['normalized'] and w['componentType']==5121
v=g['bufferViews'][w['bufferView']];payload=b[v['byteOffset']:v['byteOffset']+v['byteLength']]
weights=list(struct.iter_unpack('4B',payload));assert len(weights)==pa['count'] and all(sum(k)==255 for k in weights)
maximum=max(sum(z>0 for z in k) for k in weights);assert 0<maximum<=4
tex=[]
for im in g['images']:
    v=g['bufferViews'][im['bufferView']]
    blob=b[v['byteOffset']:v['byteOffset']+v['byteLength']]
    assert 'uri' not in im
    i=Image.open(BytesIO(blob));i.verify()
    tex.append({'name':im['name'],'size':i.size,'bytes':len(blob),'format':im['mimeType']})
assert sorted(x['size'] for x in tex)==[(256,256),(512,512)]
o={
 'source':'Blender 4.3.2',
 'bytes':f.stat().st_size,'sha256':hashlib.sha256(f.read_bytes()).hexdigest(),'triangles':tri,
 'exportedVertices':pa['count'],'bounds':[pa['min'],pa['max']],'materials':1,'primitives':1,'bones':len(joint_names),
 'maxInfluences':maximum,'animations':0,'emissive':False,'textures':tex,'hierarchy':sorted(hierarchy),
}
s=json.dumps(o,indent=2,ensure_ascii=False)+'\n';(p/'preuves'/'gltf.json').write_text(s);print(s,end='')
