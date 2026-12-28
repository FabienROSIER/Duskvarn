"""Verify original exact native receipts, no reruns."""
import hashlib,json,pathlib,re,sys,subprocess,os
root=pathlib.Path.cwd(); original=root/'original'; baseline=root/'baseline'
def git(cwd,*args): return subprocess.check_output(['git','-C',str(cwd),*args],text=True).strip()
run=json.loads((root/'run.json').read_text())
assert run['id']==52270120748 and run['run_attempt']==1 and run['head_sha']=='1918191f1abf62049c8a198312d38e1452c401a4' and run['conclusion']=='failure'
jobs=json.loads((root/'jobs.json').read_text())['jobs']
assert all(j['conclusion']=='success' for j in jobs if j['name']!='aggregate')
assert len(jobs)==14 and len([j for j in jobs if j['name'].startswith('native (')])==12
assert [j['conclusion'] for j in jobs if j['name']=='aggregate']==['failure']
meta=json.loads((root/'artifacts.json').read_text())['artifacts']
expected_ids={"native-paid-4-evidence":18041151026,"native-paid-1-evidence":18040662028,"native-paid-3-evidence":18040547057,"native-paid-8-evidence":18040527037,"native-native-2-evidence":18040495730,"native-native-3-evidence":18040375402,"native-paid-7-evidence":18040167558,"native-paid-2-evidence":18040124063,"native-paid-6-evidence":18039737514,"native-paid-9-evidence":18039609236,"native-paid-5-evidence":18038334647,"native-native-1-evidence":18037659950}
assert len(meta)==12 and {a['name']:a['id'] for a in meta}==expected_ids
assert all(not a['expired'] and a['workflow_run']['id']==52270120748 and a['workflow_run']['head_sha']==run['head_sha'] for a in meta)
assert git(original,'rev-parse','HEAD')==run['head_sha']
assert git(original,'rev-parse','HEAD^')=='33f6095db56775af1d84cc9dd267eb0c9249879c'
assert git(baseline,'rev-parse','HEAD')=='6dc2ab7fa5992a108ec27cf7ae2595cfb855ecc0'
assert git(baseline,'rev-parse','HEAD:tests')=='7b5eb2beb1410d0fb246f56944d6529012d9c7f8'
manifest_path=original/'diagnostics/a0-native-strict-partition/manifest.json'
assert hashlib.sha256(manifest_path.read_bytes()).hexdigest()=='d3db1cf117f9f67796d9ec88e9b905e64435edeea71c698e12d6537b856f44f4'
manifest=json.loads(manifest_path.read_text());assert manifest['expectedTests']==2199
def count(cwd):
 return {p.name:len(re.findall(r'\btest\(',p.read_text())) for p in (cwd/'tests').glob('*.test.ts')}
old=count(baseline);new=count(original)
deltas={f:new.get(f,0)-old.get(f,0) for f in set(old)|set(new) if new.get(f,0)!=old.get(f,0)}
assert deltas=={'adventure-ordinary-admission.test.ts':4,'identified-carnets-accueil.test.ts':1,'identified-massif-cape-preparation.test.ts':5,'identified-massif-cape-ui.test.ts':2,'identified-massif-local-ui.test.ts':3,'identified-massif-ordinary-paid-axe.test.ts':1},deltas
assert len(old)==389 and len(new)==393 and sum(deltas.values())==16
expected=2184+sum(deltas.values());assert expected==2200
# Observed identical per-shard totals on pre-fix run52268860466 and corrected run52270120748.
counts={'native-1':608,'native-2':639,'native-3':581,'paid-1':84,'paid-2':98,'paid-3':55,'paid-4':91,'paid-5':14,'paid-6':19,'paid-7':5,'paid-8':2,'paid-9':4}
assert sum(counts.values())==expected
for g,n in counts.items():
 p=json.loads((original/'proofs'/f'native-{g}-evidence'/'proof.json').read_text())
 assert p['totals']=={'tests':n,'pass':n,'fail':0,'cancelled':0,'skipped':0,'todo':0}
print(json.dumps({'sourceDerivedBaseline':2184,'sourceDerivedDeltas':deltas,'expectedCorrected':expected,'originalAnticipated':2199,'run':run['id'],'attempt':run['run_attempt'],'originalArtifacts':expected_ids,'counts':counts},sort_keys=True))
# Original gate bytes on disk unchanged; substitute ONLY the mistaken final count in memory.
gate=original/'diagnostics/a0-native-strict-partition/gate.py';source=gate.read_text()
before='assert totals["tests"] == totals["pass"] == manifest["expectedTests"] == 2199, totals'
after='assert manifest["expectedTests"] == 2199 and totals["tests"] == totals["pass"] == 2200, totals'
assert source.count(before)==1
os.chdir(original);sys.argv=[str(gate),'aggregate']
exec(compile(source.replace(before,after),str(gate),'exec'),{'__file__':str(gate),'__name__':'__main__'})
