"""Check raw route measurements against the exact original declared gate."""
import json
from pathlib import Path
p=Path('docs/proofs/j6-stair-gait-24dec')
j=json.loads((p/'retention-mobile-measurement.json').read_text());old=json.loads((p/'retention-measurement.json').read_text())
assert j['assets']['RetenuesHache.glb']['sha256']=='46ba5fedaed31d70d181257897dd49c78c2cdddbcb8aa55b8531c4d8cfe55fc6'
assert j['crossings']==old['crossings']==48
assert [t['samples'] for t in j['trials']]==[485,94]
for t,o in zip(j['trials'],old['trials']):
 assert t['bodyHash']==o['bodyHash'] and t['rootsHash']==o['rootsHash']
 print('offset',t['off'],'samples',t['samples'])
 for name in ['RetenueHaute','RetenueBasse']:
  r=[s['retention'][name] for s in t['results'].values()];rail=[s['byMesh'][name] for s in t['results'].values()]
  keys=['skinPairs','intendedZonePairs','otherPairs','axePairs','vestPairs','packNearFrames','packDeepFrames','packLooseFrames','probeMissing','crossingVertexDeepFrames']
  print(name,{k:sum(s[k] for s in r) for k in keys},'depth',max(s['crossingVertexMaxDepth'] for s in r),'shaft',min(s['shaftClearanceMin'] for s in r),'rail',sum(s['clipFrames'] for s in rail))
  assert all(s['otherPairs']==s['axePairs']==s['vestPairs']==s['crossingVertexDeepFrames']==s['packDeepFrames']==s['packLooseFrames']==s['probeMissing']==0 for s in r)
  assert sum(s['packNearFrames'] for s in r)==t['samples'] and sum(s['clipFrames'] for s in rail)==0
  assert min(s['shaftClearanceMin'] for s in r)>0
  assert max(s['crossingVertexMaxDepth'] for s in r)<=.005
