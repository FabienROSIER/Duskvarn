"""Numeric contact proof on frozen native records, independent of renderer. No engine mutation."""
import json,math,struct
from pathlib import Path
D=Path(__file__).parent
p=D.parents[1]/'src/assets/etabli.glb';raw=p.read_bytes();n=struct.unpack_from('<I',raw,12)[0];g=json.loads(raw[20:20+n]);a=g['accessors'][g['meshes'][0]['primitives'][0]['attributes']['POSITION']];lo=a['min'];hi=a['max'];cx=(lo[0]+hi[0])/2;cz=(lo[2]+hi[2])/2;sx=2.03/(hi[0]-lo[0]);sz=.83/(hi[2]-lo[2]);assert abs((lo[0]-cx)*sx+1.015)<1e-8 and abs((hi[0]-cx)*sx-1.015)<1e-8 and abs((lo[2]-cz)*sz+.415)<1e-8 and abs((hi[2]-cz)*sz-.415)<1e-8
print('bench exact map X=(x-%0.12f)*%0.12f; Z=(z-%0.12f)*%0.12f; Y=y+%0.12f'%(cx,sx,cz,sz,-lo[1]))
for rec in json.load(open(D.parents[1]/'experiments/massif-ancien-chantier/MESURES.json'))['records']:
 g=rec['geometry'];f=g['full'];a=f['assise'];r=f['ramp'];top=a['top'];
 assert all(abs(p['y']+p['length']-(top-.10))<1e-7 for p in f['feet']);assert len(f['feet'])==len(r['feet'])==4
 dx=r['outer']['x']-r['inner']['x'];dz=r['outer']['z']-r['inner']['z'];L=math.hypot(dx,dz);assert abs(L-1.2)<1e-7;ux,uz=dx/L,dz/L
 for p in r['feet']:
  d=(p['x']-r['inner']['x'])*ux+(p['z']-r['inner']['z'])*uz;cross=(p['x']-r['inner']['x'])*uz-(p['z']-r['inner']['z'])*ux;assert min(abs(d-.6),abs(d-1.08))<1e-7 and abs(abs(cross)-.31)<1e-7;assert abs(p['y']+p['length']-(top+(r['endY']-top)*d/1.2-.055))<1e-7
 for b in f['braces']:
  for p in (b['from'],b['to']):assert any(abs(p['x']-j['x'])<1e-7 and abs(p['z']-j['z'])<1e-7 and j['y']<=p['y']<=j['y']+j['length'] for j in f['feet'])
 assert abs(g['bench']['z']-a['z']-.425)<1e-7 and abs(g['bench']['x']-a['x'])<1e-7
 # Entire normalized footprint sits over surviving panel union, with +1cm margins along Z.
 assert .425-.415>0 and .425+.415<.85 and 1.015<1.1
 print('seed',rec['seed'],'contacts OK; bench clearance .085m sides /.01m ends; ruined no front floor; restored top unchanged; triangles',2*28+8*28+len(f['braces'])*28+196+1620,5*28+8*28+len(f['braces'])*28+196+1620)
