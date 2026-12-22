"""Non-deploying shadow verifier; rejects missing/ambiguous GitHub evidence."""
import hashlib, io, json, os, re, subprocess, sys, tarfile, tempfile, urllib.request, zipfile
from pathlib import Path
import pilot
B='dot/ci-promotion-shadow-main'
C='dot/ci-promotion-shadow-candidate'
REPO='FabienROSIER/Duskvarn'
WORKFLOW='.github/workflows/ci-shadow-recipe.yml'
HEX=re.compile(r'[a-f0-9]{40}\Z')
MAX=200*1024*1024
JOBS={'build','shard (1)','shard (2)','shard (3)','gate'}
def refuse(ok,why):
    if not ok: raise ValueError(why)
def digest(b):return hashlib.sha256(b).hexdigest()
def valid_sha(v):refuse(isinstance(v,str) and HEX.fullmatch(v),'invalid sha');return v
def validate(e):
    repo=e['repo'];pr=e['pr'];run=e['run'];checkout=e['checkout'];target=e['target_commit']
    def same(r):return r['id']==repo['id']
    refuse(repo['full_name']==REPO and e['live']==e['target']==target['sha'],'wrong target or stale branch')
    refuse(len(target['parents'])==1,'squash required')
    base=valid_sha(target['parents'][0]['sha']);head=valid_sha(pr['head']['sha'])
    refuse(pr['state']=='closed' and pr['merged'] is True and pr['merge_commit_sha']==e['target'] and pr['merged_by']['id']==e['actor'],'wrong/untrusted merge')
    refuse(pr['head']['ref']==C and pr['base']['ref']==B and pr['base']['sha']==base and same(pr['base']['repo']) and same(pr['head']['repo']),'wrong PR branches, base or repo')
    # Commit association is independent of the run's mutable PR list.
    # Require the merged PR on BOTH commit endpoints, without filtering away
    # ambiguity. The full PR still has to attest the exact squash above.
    for associations in (e['target_associations'],e['head_associations']):
        a=only(associations,'ambiguous commit association')
        refuse(a['id']==pr['id'] and a['number']==pr['number'] and a['state']=='closed' and a['merge_commit_sha']==e['target'],'wrong commit-associated PR')
        refuse(a['head']['ref']==C and a['head']['sha']==head and same(a['head']['repo']) and a['base']['ref']==B and a['base']['sha']==base and same(a['base']['repo']),'wrong commit-associated branches or sha')
    refuse(run['workflow_id']==e['workflow_id'] and run['path']==WORKFLOW and run['event']=='pull_request' and run['run_attempt']==1 and run['status']=='completed' and run['conclusion']=='success','wrong workflow/event/attempt/state')
    refuse(same(run['repository']) and same(run['head_repository']) and run['head_sha']==head and run['head_branch']==C,'wrong run source')
    refuse(run['actor']['id']==e['actor']==run['triggering_actor']['id'],'untrusted run actor')
    # Query all matching runs, not just successes: retries/second runs cannot
    # be selected opportunistically after the fact.
    listed=only(e['recipe_runs'],'ambiguous recipe')
    fields=('id','workflow_id','path','event','run_attempt','status','conclusion','head_sha','head_branch','pull_requests')
    refuse(all(listed[k]==run[k] for k in fields) and same(listed['repository']) and same(listed['head_repository']),'unexpected listed recipe')
    associations=run['pull_requests']
    refuse(type(associations) is list and len(associations)<=1,'ambiguous run association')
    if associations:
        p=associations[0]
        refuse(p['number']==pr['number'] and p['head']['ref']==C and p['head']['sha']==head and same(p['head']['repo']) and p['base']['ref']==B and p['base']['sha']==base and same(p['base']['repo']),'wrong associated PR')
    # GitHub may omit the association on a completed, squash-merged run.
    # The EMPTY case proceeds ONLY with both independent commit associations,
    # unique exact run, exact synthetic parents and workflow/tree below.
    blobs=e['workflow_blobs']
    refuse(set(blobs)=={'base','head','checkout','target'},'missing workflow source')
    refuse(all(v['type']=='file' for v in blobs.values()) and len({valid_sha(v['sha']) for v in blobs.values()})==1,'recipe workflow source changed')
    valid_sha(checkout['sha'])
    refuse(checkout['tree']['sha']==target['tree']['sha'] and [p['sha'] for p in checkout['parents']]==[base,head],'tested tree or synthetic parents differ')
    names=set()
    for j in e['jobs']:
        refuse(j['name'] not in names and j['run_id']==run['id'] and j['run_attempt']==1 and j['status']=='completed' and j['conclusion']=='success','bad/duplicate job')
        names.add(j['name'])
    refuse(names==JOBS,'job set differs')
def request(path,binary=False):
    # Auth header explicitly unredirected: never forwarded to artifact storage.
    url=f'https://api.github.com/repos/{REPO}'+path
    req=urllib.request.Request(url,headers={'Accept':'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28','User-Agent':'dusk-shadow-ci'})
    req.add_unredirected_header('Authorization','Bearer '+os.environ['GH_TOKEN'])
    with urllib.request.urlopen(req,timeout=90) as r:
        refuse(r.url.startswith('https://'),'non HTTPS redirect')
        b=r.read(MAX+1)
        refuse(len(b)<=MAX,'response too large')
    return b if binary else json.loads(b)
def list_all(path,key=None):
    rows=[]
    for page in range(1,11):
        data=request(path+('&' if '?' in path else '?')+f'per_page=100&page={page}')
        part=data[key] if key else data
        rows.extend(part)
        if len(part)<100:return rows
    raise ValueError('pagination ambiguous')
def only(rows,why):
    refuse(len(rows)==1,why);return rows[0]
def current():return request('/git/ref/heads/'+B)['object']['sha']
def zip_member(raw,name):
    with zipfile.ZipFile(io.BytesIO(raw)) as z:
        ns=z.namelist()
        refuse(len(ns)==len(set(ns)) and ns.count(name)==1,'ambiguous archive member')
        info=z.getinfo(name)
        refuse(info.file_size<=MAX,'oversize member')
        return z.read(info)
def artifact(run,items,name,repo_id):
    x=only([x for x in items if x['name']==name],'artifact missing/ambiguous: '+name)
    o=x['workflow_run']
    refuse(x['expired'] is False and o['id']==run['id'] and o['repository_id']==o['head_repository_id']==repo_id and o['head_sha']==run['head_sha'] and o['head_branch']==C,'artifact provenance mismatch')
    aid=x['id'];refuse(type(aid) is int and aid>0,'invalid artifact ID')
    raw=request(f'/actions/artifacts/{aid}/zip',True)
    refuse(x['digest']=='sha256:'+digest(raw),'ZIP digest mismatch')
    return raw
def untar_build(raw,root):
    with tarfile.open(fileobj=io.BytesIO(raw),mode='r:gz') as t:
        members=t.getmembers()
        names=set(); total=0
        for m in members:
            n=m.name.rstrip('/')
            refuse(n not in names and all(re.fullmatch(r'[A-Za-z0-9_.-]+',part) and not part.startswith('.') for part in n.split('/')),'unsafe/duplicate tar path')
            names.add(n)
            refuse(n in {'dist','seal.json','inventory.json'} or n.startswith('dist/'),'unexpected tar entry')
            refuse(m.isdir() or m.isfile(),'special tar entry')
            total+=m.size
            refuse(total<=MAX and len(names)<4000,'tar too large')
            p=root/n
            if m.isdir():p.mkdir(parents=True,exist_ok=True)
            else:
                p.parent.mkdir(parents=True,exist_ok=True)
                p.write_bytes(t.extractfile(m).read())
def main():
    refuse(os.environ['GITHUB_REF']=='refs/heads/'+B and os.environ['GITHUB_EVENT_NAME']=='push','not shadow push')
    sha=valid_sha(os.environ['GITHUB_SHA']);base=request('/git/commits/'+sha)
    refuse(current()==sha,'stale shadow base')
    target_associations=list_all('/commits/'+sha+'/pulls')
    pr=request('/pulls/'+str(only(target_associations,'ambiguous target PR')['number']))
    head=valid_sha(pr['head']['sha'])
    w=request('/actions/workflows/ci-shadow-recipe.yml')
    head_associations=list_all('/commits/'+head+'/pulls')
    recipe_runs=list_all('/actions/workflows/'+str(w['id'])+'/runs?event=pull_request&head_sha='+head,'workflow_runs')
    run=only(recipe_runs,'ambiguous recipe')
    run=request('/actions/runs/'+str(run['id']))
    jobs=list_all('/actions/runs/'+str(run['id'])+'/attempts/1/jobs','jobs')
    repo=request('');items=list_all('/actions/runs/'+str(run['id'])+'/artifacts','artifacts')
    names=[x['name'] for x in items]
    refuse(len(names)==5 and set(names)=={'pilot-build','pilot-merged','pilot-result-1','pilot-result-2','pilot-result-3'},'artifact set differs')
    # No CI policy modifications since seed; candidate is only a harmless docs marker.
    parent=valid_sha(base['parents'][0]['sha'])
    delta=subprocess.check_output(['git','diff','--name-only',parent,sha],text=True).splitlines()
    refuse(delta==['docs/experiences/shadow-promotion-marker.md'],'shadow candidate changed policy or product')
    archive=artifact(run,items,'pilot-build',repo['id'])
    tgz=zip_member(archive,'pilot-build.tgz')
    bundle_sha=digest(tgz)
    with tempfile.TemporaryDirectory() as d:
        root=Path(d);untar_build(tgz,root)
        stamp=pilot.read(root/'seal.json');source=stamp['source']
        checkout=request('/git/commits/'+valid_sha(source['commit']))
        refuse(checkout['sha']==source['commit'],'checkout response mismatch')
        refs={'base':parent,'head':head,'checkout':source['commit'],'target':sha}
        workflow_blobs={k:request('/contents/'+WORKFLOW+'?ref='+valid_sha(v)) for k,v in refs.items()}
        validate({'repo':repo,'actor':int(os.environ['GITHUB_ACTOR_ID']),'workflow_id':w['id'],'target':sha,'live':current(),'target_commit':base,'checkout':checkout,'pr':pr,'run':run,'jobs':jobs,
                  'target_associations':target_associations,'head_associations':head_associations,'recipe_runs':recipe_runs,'workflow_blobs':workflow_blobs})
        refuse(source['tree']==base['tree']['sha'] and source['run']==str(run['id']) and source['attempt']=='1' and source['lock']==pilot.sha(Path('package-lock.json')),'seal source mismatch')
        pilot.verify(root,source)
        inv=pilot.inventory(pilot.read(root/'inventory.json'))
        refuse(inv==pilot.inventory(pilot.read(Path('shadow-inventory.json'))),'independent main inventory differs')
        results=[]
        for i in range(1,4):
            raw=artifact(run,items,f'pilot-result-{i}',repo['id'])
            proof=json.loads(zip_member(raw,'proof.json'))
            refuse(proof=={'shard':i,'archive_sha256':bundle_sha,'source':source,'seal_sha256':pilot.sha(root/'seal.json')},'shard proof mismatch')
            results.append(json.loads(zip_member(raw,'results.json')))
        merged=json.loads(zip_member(artifact(run,items,'pilot-merged',repo['id']),'results.json'))
        pilot.check_results(inv,results,merged)
        refuse(current()==sha,'shadow base advanced during validation')
        # Only a simulation manifest, never a Pages artifact or deploy permission.
        files=stamp['dist'];refuse(not {'build.txt','SHA256SUMS'}&set(files),'reserved metadata present')
        lines=''.join(f'{v}  ./{k}\n' for k,v in sorted({**files,'build.txt':digest((sha+'\n').encode())}.items()))
        Path('shadow-proof').mkdir()
        (Path('shadow-proof')/'SHA256SUMS.simulation').write_text(lines)
        (Path('shadow-proof')/'proof.json').write_text(json.dumps({'run':run['id'],'tested_commit':source['commit'],'target_commit':sha,'tree':source['tree'],'archive_sha256':bundle_sha,'tests':len(inv),'files':len(files),'manifest_sha256':digest(lines.encode())},indent=2))
        print(f'SHADOW SUCCESS, no deploy: {len(inv)} tests, {len(files)} runtime files, exact tree {source["tree"]}, reused artifact {bundle_sha}')
if __name__=='__main__':main()
