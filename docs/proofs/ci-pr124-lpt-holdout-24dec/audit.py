"""Audit hors CI : python3 audit.py <dossier ZIP> <dossier scripts/ci>.
Aucun réseau, navigateur, écriture d'artefact ni modification de dépôt.
Exécuter sans -O (assertions actives). Les ZIP sont fournis séparément.
"""
import json, zipfile, hashlib, tarfile, io, sys, statistics, collections, itertools
from pathlib import Path
if not __debug__:
    raise RuntimeError("Assertions obligatoires")
if len(sys.argv) != 3:
    raise SystemExit(__doc__)
zip_root, ci = map(Path, sys.argv[1:])
sys.path.insert(0, str(ci.resolve()))
import planner, pilot
EXPECTED = {
    17763101293: "12320d902ce133184d84c0941d81afa9620ab715c0baf834c41cc2caa398cb38",
    17766371250: "f307c11da9b8389d52d7ba0fd36cffbc978157e90d4beefafb08327d5668d618",
    17764487697: "534e52f122525e38173d41913625606082ab37363c888db7d23cfde88fed76fe",
    17764734746: "4da9cbcaed5e51da175a59433ab987204180e0d92635753a9061d14c9b4dd37a",
    17767240778: "b08dab9c07b1ac80575cbc563d41abcb56ac2b0003d4d3b50f7cfe0f367a3606",
    17770210561: "3150fdbf50fb937f0fac180aa9460fdb1651dab87e0fce2ffb3ee1cab0da0006",
    17769968061: "bd012c00b96b00895721fd5af5d368350cb82e52d5b7829fdd46704ee75a9695",
    17768531923: "0dbfea4fe03d881a8f91335cf89415a49f841596227f427e15a2b020489c6eca",
}
def sha(x): return hashlib.sha256(x).hexdigest()
def get(id):
    hits = sorted(zip_root.rglob(f"github-actions-artifact-{id}.zip"))
    assert len(hits)==1, (id, len(hits))
    raw=hits[0].read_bytes()
    assert sha(raw)==EXPECTED[id], id
    return zipfile.ZipFile(io.BytesIO(raw))
def blob(path):
    raw=path.read_bytes()
    return hashlib.sha1(f"blob {len(raw)}\x00".encode()+raw).hexdigest()
assert blob(ci/"history.json")=="649f1ade80eb151ad989df9f7c9b6056c3eb0bca"
assert blob(ci/"planner.py")=="8373e38cde2760313d627f1b5a193aaa3954bbdf"
H=planner.read_strict(ci/"history.json")
rows=[(51573543337,17763101293,[17766371250,17764487697,17764734746]),(51582317330,17767240778,[17770210561,17769968061,17768531923])]
E=[];Ms=[];cases=[];actual=[];stats=[]
for run,b,ids in rows:
 raw=get(b).read('pilot-build.tgz'); tar=tarfile.open(fileobj=io.BytesIO(raw)); invraw=tar.extractfile('inventory.json').read(); sealraw=tar.extractfile('seal.json').read(); seal=json.loads(sealraw); ex=pilot.inventory(json.loads(invraw)); E.append(ex)
 assert sha(invraw)==seal['inventory_sha256']; p=planner.plan(ex,H); assert planner.digest(p)==seal['partition']['plan_sha256']; assert p['history_sha256']==seal['partition']['history_sha256']
 U={}; M=collections.Counter(); counts=collections.Counter(); lanes=[]; stat=[]; listing=[]
 for shard,id in enumerate(ids,1):
  z=get(id); lr=z.read('listing.json'); rr=json.loads(z.read('results.json')); proof=json.loads(z.read('proof.json')); lst=pilot.inventory(json.loads(lr)); res=pilot.report_cases(rr,listing=False); assert lst==res; assert not set(U)&set(res); U.update(res); listing.append(lst)
  assert proof=={'shard':shard,'archive_sha256':sha(raw),'source':seal['source'],'seal_sha256':sha(sealraw),'partition_sha256':planner.digest(p),'listing_sha256':sha(lr)}
  assert seal['source']['run']==str(run) and seal['source']['tree']=='62b904bb7740227236a31c9ca55ff19acbae3e45'; assert seal['source']['attempt']=='1'
  fs=set(x['file'] for x in res.values()); lanes.append(fs); per=0
  for spec,_ in pilot.specs(rr['suites']):
   for test in spec['tests']:
    n=test['results'][0]['duration'];assert type(n)==int and n>0;M[spec['file']]+=n; counts[spec['file']]+=1; per+=n
  stat.append([len(res),len(fs),per,rr['stats']['duration'],rr['stats']['startTime']]); print(run,shard,stat[-1])
 assert U==ex;planner.validate_lists(ex,H,p,listing)
 assert len(U)==583 and len(M)==192
 print('verified',run,'source',seal['source'],'partition digest',planner.digest(p),'inventory digest',planner.digest(ex),'predicted',[(r['cases'],len(r['files']),r['estimated_ms']) for r in p['lanes']], 'fallback',p['fallback_ms'])
 Ms.append(dict(M));cases.append(counts);actual.append(lanes);stats.append(stat)
assert E[0]==E[1] and cases[0]==cases[1] and actual[0]==actual[1]
# exact case identities including Playwright ID, retained path/title etc.
C=cases[0]; print('exact identity',planner.digest(E[0])); print('legacy identity',sha(('\n'.join(sorted('|'.join([v['file'],str(v['line']),str(v['column']),' › '.join(v['title'][1:])]) for v in E[0].values()))+'\n').encode()))
P,Q=Ms
R=lambda M,name:{'name':name,'files':{f:{'n':C[f],'ms':M[f]} for f in M}}
def fmt(x):return [round(n/1000,3) for n in x]
def costs(lanes,M):return [sum(M[f] for f in lane) for lane in lanes]
def report(name,hs):
 p=planner.plan(E[0],{'schema':1,'runs':hs});lanes=[l['files'] for l in p['lanes']]; a=costs(lanes,P);b=costs(lanes,Q)
 print(name,'cases',[l['cases'] for l in p['lanes']],'files',[len(l) for l in lanes],'est',fmt([l['estimated_ms'] for l in p['lanes']]),'PR',fmt(a),'prod',fmt(b),'changePR',round(100*(1-max(a)/max(costs(actual[0],P))),3),'changeProd',round(100*(1-max(b)/max(costs(actual[0],Q))),3),'moved',sum(len(set(lanes[i])^actual[0][i]) for i in range(3))//2)
 return lanes
history=H['runs']; L={}
for name,hs in [('baseline',history),('PRonly',[R(P,'pr')]),('prodonly',[R(Q,'prod')]),('PR+hist',history+[R(P,'pr')]),('prod+hist',history+[R(Q,'prod')]),('bothonly',[R(P,'pr'),R(Q,'prod')]),('both+hist',history+[R(P,'pr'),R(Q,'prod')])]:L[name]=report(name,hs)
print('floor',fmt([sum(P.values())/3,sum(Q.values())/3]),'sum',fmt([sum(P.values()),sum(Q.values())]))
B=planner.costs(E[0],H)[0]
for i,l in enumerate(actual[0]):
 a=costs([l],P)[0];b=costs([l],Q)[0];base=costs([l],B)[0];rat=[Q[f]/P[f] for f in l];print('lane',i+1,'ratio prod/pr',b/a,'pr predicted',a/base,'prod predicted',b/base,'median ratio',statistics.median(rat),'min max',min(rat),max(rat))
print('overall ratio',sum(Q.values())/sum(P.values()),'median',statistics.median(Q[f]/P[f] for f in P))
# Sensitivity: normalize each observed run original lane to common mean before fitting/replay; removes all original lane aggregate differences under pure multiplicative lane-speed assumption, not causal.
N=[]
for M in Ms:
 avg=sum(M.values())/3;norm={f:round(M[f]*avg/sum(M[z] for z in l)) for l in actual[0] for f in l};N.append(norm)
for name,Ls in L.items(): print('normalized sensitivity',name,fmt(costs(Ls,N[0])),fmt(costs(Ls,N[1])))
# runner-permutation sensitivity destination slowdown multipliers from observed baseline throughput vs mean; uncertainty not measurement
for name,Ls in L.items():
 print('speed scenario',name,[(round(min(max(x*y for x,y in zip(costs(Ls,n),perm)) for perm in itertools.permutations(factors))/1000,3),round(max(max(x*y for x,y in zip(costs(Ls,n),perm)) for perm in itertools.permutations(factors))/1000,3)) for n,M in zip(N,Ms) for factors in [[x/(sum(M.values())/3) for x in costs(actual[0],M)]]])
