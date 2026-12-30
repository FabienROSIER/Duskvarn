"""Strict optional PR-build promotion. Failure means a full build, never a deployment permit."""
import base64, hashlib, io, json, os, re, sys, tarfile, tempfile, urllib.request, zipfile
from pathlib import Path
import pilot

REPO = 'FabienROSIER/Duskvarn'
WORKFLOW = '.github/workflows/validate.yml'
HEX = re.compile(r'[a-f0-9]{40}\Z')
DIGEST = re.compile(r'[a-f0-9]{64}\Z')
VERSION = re.compile(r'(?:0|[1-9][0-9]*)\.(?:0|[1-9][0-9]*)\.(?:0|[1-9][0-9]*)\Z')
MAX = 200*1024*1024
NATIVE_GROUPS = tuple(g['id'] for g in json.loads(Path(__file__).with_name('native_manifest.json').read_text())['groups'])
PASS = {'build','verify','native-verify'} | {f'shard ({i})' for i in pilot.planner.SHARDS} | {f'native ({group})' for group in NATIVE_GROUPS}
SKIP = {'promotion','prepare-pages','deploy'}
NAMES = {'duskvarn-build-1','duskvarn-preuves-1'} | {f'duskvarn-result-1-{i}' for i in pilot.planner.SHARDS} | {f'native-1-{group}-evidence' for group in NATIVE_GROUPS}
CONTENT = {'src','art','docs','experiments','index.html','README.md','CHANGELOG.md','ROADMAP.md','TODOLIST.md'}
PACKAGES = {'package.json','package-lock.json'}
REQUIRED = {'.github','scripts','tests','playwright.config.ts','tsconfig.json','vite.config.ts'} | PACKAGES

class PromotionRejected(ValueError): pass

def require(ok, why):
    if not ok: raise PromotionRejected(why)
def digest(b): return hashlib.sha256(b).hexdigest()
def sha(v): require(isinstance(v,str) and HEX.fullmatch(v),'invalid sha'); return v
def sha256(v): require(isinstance(v,str) and DIGEST.fullmatch(v),'invalid digest'); return v
def only(rows, why): require(type(rows) is list and len(rows)==1,why); return rows[0]
def number(v): require(type(v) is int and v>0,'invalid API id'); return v
def same_repo(value,repo): return value['id']==repo['id'] and value['full_name']==repo['full_name']

def request(path,binary=False):
    # Fixed host. Token never forwarded to artifact storage redirects.
    req=urllib.request.Request('https://api.github.com/repos/'+REPO+path,headers={
        'Accept':'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28','User-Agent':'dusk-prod-promotion'})
    req.add_unredirected_header('Authorization','Bearer '+os.environ['GH_TOKEN'])
    with urllib.request.urlopen(req,timeout=60) as r:
        require(r.url.startswith('https://'),'non HTTPS redirect')
        b=r.read(MAX+1)
        require(len(b)<=MAX,'response too large')
    return b if binary else json.loads(b)

def list_all(path,key=None):
    rows=[]
    for page in range(1,11):
        data=request(path+('&' if '?' in path else '?')+f'per_page=100&page={page}')
        part=data[key] if key else data
        require(type(part) is list,'invalid page')
        rows.extend(part)
        if len(part)<100:
            if key and 'total_count' in data: require(len(rows)==data['total_count'],'list count mismatch')
            return rows
    raise ValueError('pagination ambiguous')

def current(): return sha(request('/git/ref/heads/main')['object']['sha'])
def git(*args): return pilot.git(*args)
def target_source():
    require(os.environ['GITHUB_EVENT_NAME']=='push' and os.environ['GITHUB_REF']=='refs/heads/main','not main push')
    require(os.environ['GITHUB_RUN_ATTEMPT']=='1','promotion not permitted on rerun')
    return pilot.source()

def same_pr(a,pr,repo,base,head,branch,target):
    require(a['id']==pr['id'] and a['number']==pr['number'] and a['state']=='closed' and a['merge_commit_sha']==target,'wrong commit-associated PR')
    for key,ref,commit in [('base','main',base),('head',branch,head)]:
        v=a[key];require(v['ref']==ref and v['sha']==commit and same_repo(v['repo'],repo),'wrong associated branches or sha')

def validate_meta(e):
    repo=e['repo'];pr=e['pr'];run=e['run'];target=e['target'];commit=e['target_commit']
    require(repo['full_name']==REPO and e['live']==target==commit['sha'],'wrong target or stale main')
    require(len(commit['parents'])==1,'squash required')
    base=sha(commit['parents'][0]['sha']);head=sha(pr['head']['sha']);branch=pr['head']['ref']
    require(re.fullmatch(r'dot/[A-Za-z0-9][A-Za-z0-9_./-]*',branch) is not None,'untrusted branch')
    require(pr['merged'] is True and pr['state']=='closed' and pr['merge_commit_sha']==target and pr['merged_by']['id']==e['actor']==pr['user']['id'],'untrusted merge/PR actor')
    same_pr(pr,pr,repo,base,head,branch,target)
    for a in (e['target_associations'],e['head_associations']): same_pr(only(a,'ambiguous commit association'),pr,repo,base,head,branch,target)
    require(run['workflow_id']==e['workflow_id'] and run['path']==WORKFLOW and run['event']=='pull_request' and run['run_attempt']==1 and run['status']=='completed' and run['conclusion']=='success','wrong workflow/event/attempt/state')
    require(same_repo(run['repository'],repo) and same_repo(run['head_repository'],repo) and run['head_sha']==head and run['head_branch']==branch,'wrong run source')
    require(run['actor']['id']==e['actor']==run['triggering_actor']['id'],'untrusted run actor')
    listed=only(e['recipe_runs'],'ambiguous recipe')
    fields=('id','workflow_id','path','event','run_attempt','status','conclusion','head_sha','head_branch','pull_requests')
    require(all(listed[k]==run[k] for k in fields) and same_repo(listed['repository'],repo) and same_repo(listed['head_repository'],repo),'wrong listed run')
    ass=run['pull_requests'];require(type(ass) is list and len(ass)<=1,'ambiguous run association')
    if ass:
        a=ass[0]
        require(a['number']==pr['number'] and a['head']['sha']==head and a['head']['ref']==branch and a['head']['repo']['id']==repo['id'] and a['base']['sha']==base and a['base']['ref']=='main' and a['base']['repo']['id']==repo['id'],'wrong run-associated PR')
    names=set()
    for j in e['jobs']:
        name=j['name']
        require(name not in names and j['run_id']==run['id'] and j['run_attempt']==1 and j['status']=='completed','bad/duplicate job')
        require((name in PASS and j['conclusion']=='success') or (name in SKIP and j['conclusion']=='skipped'),'wrong job result')
        names.add(name)
    require(names==PASS|SKIP,'wrong job set')
    return base,head,branch

def validate_checkout(e,checkout):
    base,head,_=validate_meta(e)
    require(checkout['sha']!=e['target'] and checkout['tree']['sha']==e['target_commit']['tree']['sha'] and [p['sha'] for p in checkout['parents']]==[base,head],'synthetic checkout tree/parents differ')
    return sha(checkout['sha'])

def strict_json(data):
    def pairs(xs):
        d={}
        for k,v in xs:
            require(k not in d,'duplicate JSON key');d[k]=v
        return d
    return json.loads(data.decode('utf-8'),object_pairs_hook=pairs,parse_constant=lambda _: (_ for _ in ()).throw(ValueError('nonfinite JSON')))

def normalize_packages(package,lock):
    p=strict_json(package);l=strict_json(lock)
    v=p['version']
    require(isinstance(v,str) and VERSION.fullmatch(v) and l['version']==v and l['packages']['']['version']==v,'inconsistent root version')
    del p['version'];del l['version'];del l['packages']['']['version']
    # Canonical structured JSON, not Python equality (True==1).
    def canonical(v):return json.dumps(v,ensure_ascii=False,sort_keys=True,separators=(',',':'),allow_nan=False)
    return canonical(p),canonical(l)

def entries(tree):
    require(tree['truncated'] is False,'truncated tree')
    result={}
    for x in tree['tree']:
        path=x['path']
        require(path not in result and '/' not in path,'ambiguous root tree')
        result[path]=(x['mode'],x['type'],sha(x['sha']))
    require(REQUIRED<=set(result),'required policy path absent')
    return result

def policy_map(tree):return {k:v for k,v in entries(tree).items() if k not in CONTENT|PACKAGES}

def verify_blob(value,expected):
    require(value['type']=='file' and value['encoding']=='base64' and value['sha']==expected,'content provenance mismatch')
    b=base64.b64decode(value['content'].replace('\n',''),validate=True)
    require(len(b)==value['size'] and hashlib.sha1(f'blob {len(b)}\0'.encode()+b).hexdigest()==expected,'content blob mismatch')
    return b

def policy_snapshot(commit):
    tree=sha(commit['tree']['sha'])
    raw=request('/git/trees/'+tree);require(raw['sha']==tree,'wrong tree response')
    e=entries(raw);policy=policy_map(raw)
    for path in PACKAGES:
        require(e[path][0:2]==('100644','blob'),'manifest not ordinary file')
    packs=[verify_blob(request('/contents/'+path+'?ref='+sha(commit['sha'])),e[path][2]) for path in ('package.json','package-lock.json')]
    # Explicit recipe blob corroborates the exact unchanged .github tree.
    w=request('/contents/'+WORKFLOW+'?ref='+sha(commit['sha']))
    require(w['type']=='file','workflow not ordinary file')
    workflow_sha=sha(w['sha']);verify_blob(w,workflow_sha)
    return policy,normalize_packages(*packs),workflow_sha

def validate_policy(snapshots):
    require(len(snapshots)>=3 and all(x==snapshots[0] for x in snapshots),'CI policy/tests/dependencies changed')

def check_policy_dirs(commit):
    # Symlink or submodule could redirect unchanged policy to mutable content.
    tree=request('/git/trees/'+sha(commit['tree']['sha'])+'?recursive=1')
    require(tree['sha']==commit['tree']['sha'] and tree['truncated'] is False,'recursive tree unavailable')
    paths=[x['path'] for x in tree['tree']]
    require(len(paths)==len(set(paths)),'ambiguous recursive tree')
    for x in tree['tree']:
        if x['path'].split('/')[0] not in CONTENT:
            require((x['mode'],x['type']) in {('040000','tree'),('100644','blob'),('100755','blob')},'special policy path')

def zip_member(raw,name):
    with zipfile.ZipFile(io.BytesIO(raw)) as z:
        ns=z.namelist();require(len(ns)==len(set(ns)) and ns.count(name)==1,'ambiguous archive member')
        info=z.getinfo(name);require(info.file_size<=MAX,'oversize member')
        return z.read(info)

def artifact(run,items,name,repo_id,branch):
    x=only([x for x in items if x['name']==name],'artifact missing/ambiguous: '+name);o=x['workflow_run']
    require(x['expired'] is False and o['id']==run['id'] and o['repository_id']==o['head_repository_id']==repo_id and o['head_sha']==run['head_sha'] and o['head_branch']==branch,'artifact provenance mismatch')
    aid=x['id'];require(type(aid) is int and aid>0,'invalid artifact ID')
    raw=request(f'/actions/artifacts/{aid}/zip',True)
    require(x['digest']=='sha256:'+digest(raw),'ZIP digest mismatch')
    return raw

def validate_native_evidence(get,source):
    """Re-authenticate PR native evidence; current-run native gate is still mandatory."""
    raw=Path(__file__).with_name('native_manifest.json').read_bytes();manifest=strict_json(raw)
    groups=manifest['groups'];keys=('tests','pass','fail','cancelled','skipped','todo')
    require(tuple(g['id'] for g in groups)==NATIVE_GROUPS and len(set(NATIVE_GROUPS))==18,'native group inventory differs')
    totals=dict.fromkeys(keys,0);files=[]
    for group in groups:
        name='native-1-'+group['id']+'-evidence';archive=get(name)
        with zipfile.ZipFile(io.BytesIO(archive)) as z:
            require(sorted(z.namelist())==['native.log','proof.json'],'native evidence member set differs')
        proof=strict_json(zip_member(archive,'proof.json'));log=zip_member(archive,'native.log')
        expected={'id':group['id'],'head':source['commit'],'tree':source['tree'],'run':source['run'],'attempt':'1','manifestSHA':digest(raw),'sourceTree':manifest['sourceTree'],'testsTree':manifest['testsTree'],'files':group['files'],'concurrency':group['concurrency'],'processExit':0,'logSHA':digest(log)}
        require(set(proof)==set(expected)|{'totals'} and all(pilot.planner.canonical(proof[k])==pilot.planner.canonical(v) for k,v in expected.items()),'native evidence identity mismatch')
        summary=proof['totals'];require(set(summary)==set(keys) and all(type(summary[k]) is int and summary[k]>=0 for k in keys),'native summary invalid')
        require(summary['tests']>0 and summary['tests']==summary['pass'] and all(summary[k]==0 for k in keys[2:]),'native tests not green')
        matches=re.findall(r'^[ℹ#]\s+(tests|pass|fail|cancelled|skipped|todo)\s+(\d+)\s*$',log.decode('utf-8'),re.M)
        require(all([int(v) for k2,v in matches if k2==k]==[summary[k]] for k in keys),'native log summary mismatch')
        for k in keys:totals[k]+=summary[k]
        files.extend(group['files'])
    require(len(files)==len(set(files))==manifest['expectedFiles'] and totals['tests']==totals['pass']==manifest['expectedTests'] and all(totals[k]==0 for k in keys[2:]),'native aggregate mismatch')

def untar_build(raw,root):
    with tarfile.open(fileobj=io.BytesIO(raw),mode='r:gz') as t:
        members=t.getmembers();names=set();total=0
        for m in members:
            n=m.name.rstrip('/')
            require(n not in names and all(re.fullmatch(r'[A-Za-z0-9_.-]+',part) and not part.startswith('.') for part in n.split('/')),'unsafe/duplicate tar path')
            names.add(n);require(n in {'dist','seal.json','inventory.json'} or n.startswith('dist/'),'unexpected tar entry')
            require(m.isdir() or m.isfile(),'special tar entry')
            total+=m.size;require(total<=MAX and len(names)<4000,'tar too large')
            p=root/n
            if m.isdir():p.mkdir(parents=True,exist_ok=True)
            else:
                p.parent.mkdir(parents=True,exist_ok=True);p.write_bytes(t.extractfile(m).read())

def collect_meta():
    src=target_source();target=sha(src['commit']);require(current()==target,'main moved')
    commit=request('/git/commits/'+target);ta=list_all('/commits/'+target+'/pulls')
    pr=request('/pulls/'+str(number(only(ta,'ambiguous target PR')['number'])));head=sha(pr['head']['sha'])
    ha=list_all('/commits/'+head+'/pulls')
    w=request('/actions/workflows/validate.yml')
    require(w['path']==WORKFLOW,'wrong workflow path')
    runs=list_all('/actions/workflows/'+str(number(w['id']))+'/runs?event=pull_request&head_sha='+head,'workflow_runs')
    run=request('/actions/runs/'+str(number(only(runs,'ambiguous recipe')['id'])))
    jobs=list_all('/actions/runs/'+str(number(run['id']))+'/attempts/1/jobs','jobs')
    e={'repo':request(''),'actor':int(os.environ['GITHUB_ACTOR_ID']),'workflow_id':w['id'],'target':target,'live':current(),
       'target_commit':commit,'pr':pr,'run':run,'jobs':jobs,'target_associations':ta,'head_associations':ha,'recipe_runs':runs}
    base,head,branch=validate_meta(e)
    commits=[request('/git/commits/'+base),request('/git/commits/'+head),commit]
    require([c['sha'] for c in commits]==[base,head,target] and commit['tree']['sha']==src['tree'],'wrong commit response')
    for c in commits:check_policy_dirs(c)
    policies=[policy_snapshot(c) for c in commits];validate_policy(policies)
    return src,e,commits,policies,branch

def promote(out,github_output):
    src,e,commits,policies,branch=collect_meta()
    run=e['run'];repo=e['repo']
    items=list_all('/actions/runs/'+str(number(run['id']))+'/artifacts','artifacts')
    names=[x['name'] for x in items];require(len(names)==len(NAMES) and set(names)==NAMES,'artifact set differs')
    def get(name):return artifact(run,items,name,repo['id'],branch)
    archive=get('duskvarn-build-1');tgz=zip_member(archive,'pilot-build.tgz');bundle=digest(tgz)
    with tempfile.TemporaryDirectory() as d:
        r=Path(d);untar_build(tgz,r);stamp=strict_json((r/'seal.json').read_bytes());source=stamp['source']
        checkout=request('/git/commits/'+sha(source['commit']))
        require(checkout['sha']==source['commit'],'wrong checkout response')
        validate_checkout(e,checkout)
        validate_policy([*policies,policy_snapshot(checkout)])
        require(source['tree']==src['tree'] and source['lock']==src['lock'] and source['run']==str(run['id']) and source['attempt']=='1','seal source mismatch')
        pilot.verify(r,source)
        validate_native_evidence(get,source)
        inv=pilot.inventory(strict_json((r/'inventory.json').read_bytes()))
        require(inv==pilot.inventory(pilot.read(Path('promotion-inventory.json'))),'independent inventory differs')
        results=[]
        for i in pilot.planner.SHARDS:
            raw=get(f'duskvarn-result-1-{i}')
            proof=strict_json(zip_member(raw,'proof.json'))
            expected_proof=pilot.shard_proof(r,stamp,i,bundle,zip_member(raw,'listing.json'))
            require(pilot.planner.canonical(proof)==pilot.planner.canonical(expected_proof),'shard proof mismatch')
            result=strict_json(zip_member(raw,'results.json'))
            pilot.check_lane_results(inv,pilot.partition(inv),i,result)
            results.append(result)
        merged=strict_json(zip_member(get('duskvarn-preuves-1'),'results.json'));pilot.check_results(inv,results,merged)
        require(current()==src['commit'],'main moved during verification')
        require(not {'build.txt','SHA256SUMS'}&set(stamp['dist']),'reserved metadata present')
        proof={'target':src,'candidate':source,'bundle_sha':bundle,'seal_sha':pilot.sha(r/'seal.json'),'count':len(inv)}
        out.mkdir(parents=True,exist_ok=False)
        (out/'pilot-build.tgz').write_bytes(tgz);pilot.write(out/'proof.json',proof)
        with github_output.open('a') as f:f.write(f"archive_sha={bundle}\nproof_sha={pilot.sha(out/'proof.json')}\n")
        print(f"Promotion eligible: {len(inv)} tests, tree {src['tree']}, reused exact archive {bundle}")

def prepare(root,bundle_dir,archive_sha,proof_sha):
    src=target_source()
    for name in ('proof.json','pilot-build.tgz'):
        f=bundle_dir/name;require(f.is_file() and not f.is_symlink(),'special transfer file')
    require((bundle_dir/'proof.json').stat().st_size<=65536,'oversize proof')
    require(pilot.sha(bundle_dir/'proof.json')==sha256(proof_sha),'wrong proof digest')
    proof=strict_json((bundle_dir/'proof.json').read_bytes())
    require(proof['target']==src and proof['bundle_sha']==sha256(archive_sha),'wrong target/attempt or archive proof')
    candidate=proof['candidate'];sha(candidate['commit'])
    require(candidate['tree']==src['tree'] and candidate['lock']==src['lock'] and candidate['attempt']=='1' and re.fullmatch(r'[1-9][0-9]*',candidate['run']) is not None,'wrong candidate provenance')
    require((bundle_dir/'pilot-build.tgz').stat().st_size<=MAX,'oversize archive')
    raw=(bundle_dir/'pilot-build.tgz').read_bytes()
    require(len(raw)<=MAX and digest(raw)==archive_sha,'archive digest mismatch')
    require(not any((root/p).exists() or (root/p).is_symlink() for p in ('dist','seal.json','inventory.json')),'unexpected build already exists')
    untar_build(raw,root)
    strict_json((root/'seal.json').read_bytes());strict_json((root/'inventory.json').read_bytes())
    stamp=pilot.verify(root,candidate)
    require(pilot.sha(root/'seal.json')==sha256(proof['seal_sha']) and stamp['count']==proof['count'],'wrong seal or count')
    require(not {'build.txt','SHA256SUMS'}&set(stamp['dist']),'reserved metadata present')

if __name__=='__main__':
    try:
        if sys.argv[1]=='preflight':collect_meta()
        elif sys.argv[1]=='promote':promote(Path(sys.argv[2]),Path(sys.argv[3]))
        elif sys.argv[1]=='prepare':prepare(Path('.'),Path(sys.argv[2]),sys.argv[3],sys.argv[4])
        elif sys.argv[1]=='transfer':
            with tempfile.TemporaryDirectory() as d:prepare(Path(d),Path(sys.argv[2]),sys.argv[3],sys.argv[4])
        else:raise ValueError('unknown action')
    except Exception as exc:
        # Never output a token, URL, payload or exception containing credentials.
        print('Promotion refused:',type(exc).__name__,str(exc) if isinstance(exc,PromotionRejected) else 'proof unavailable',file=sys.stderr)
        sys.exit(1)
