import json,numpy as np,hashlib
from pathlib import Path
p=Path('docs/proofs/hero-gear-audit-24dec')
a=json.load(open('.hero-gear-audit-geometry.json'));b=json.load(open('.hero-gear-audit-new-geometry.json'))
out=[]
for n in b['normal']:
 old=next(s for s in a['normal'] if s['label']==n['label'])
 body=lambda s:next(m['verts'] for m in s['parts'] if m['name']=='Naufrage')
 v,w=np.array(body(old),dtype=np.float64),np.array(body(n),dtype=np.float64)
 assert v.tobytes()==w.tobytes()
 out.append({'state':n['label'],'bodySHA256':hashlib.sha256(v.tobytes()).hexdigest(),'bodyMaxDelta':float(np.max(np.abs(v-w))),'oldMeshes':[(m['name'],m['triangles']) for m in old['parts']],'newMeshes':[(m['name'],m['triangles']) for m in n['parts']]})
(p/'matched-body.json').write_text(json.dumps(out,indent=2))
