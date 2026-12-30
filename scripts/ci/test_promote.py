import ast, copy, io, itertools, json, os, re, subprocess, tarfile, tempfile, unittest, zipfile
from pathlib import Path
from unittest.mock import patch
import promote as p

R=12; A=34; PR=56; W=78; RUN=90
BASE='1'*40; HEAD='2'*40; SYNTH='3'*40; TARGET='4'*40; TREE='5'*40
REPO={'id':R,'full_name':p.REPO};BRANCH='dot/release-test'
def fixture():
    pr={'id':100,'number':PR,'state':'closed','merged':True,'merge_commit_sha':TARGET,'user':{'id':A},'merged_by':{'id':A},
        'head':{'sha':HEAD,'ref':BRANCH,'repo':REPO},'base':{'sha':BASE,'ref':'main','repo':REPO}}
    run={'id':RUN,'workflow_id':W,'path':p.WORKFLOW,'status':'completed','conclusion':'success','event':'pull_request','run_attempt':1,
         'repository':REPO,'head_repository':REPO,'head_sha':HEAD,'head_branch':BRANCH,'actor':{'id':A},'triggering_actor':{'id':A},
         'pull_requests':[{'number':PR,'head':copy.deepcopy(pr['head']),'base':copy.deepcopy(pr['base'])}]}
    jobs=[{'name':name,'run_id':RUN,'run_attempt':1,'status':'completed','conclusion':'success' if name in p.PASS else 'skipped'} for name in sorted(p.PASS|p.SKIP)]
    return {'repo':REPO,'actor':A,'workflow_id':W,'target':TARGET,'live':TARGET,
            'target_commit':{'sha':TARGET,'tree':{'sha':TREE},'parents':[{'sha':BASE}]},'pr':pr,'run':run,'jobs':jobs,
            'target_associations':[copy.deepcopy(pr)],'head_associations':[copy.deepcopy(pr)],'recipe_runs':[copy.deepcopy(run)]}
def checkout():return {'sha':SYNTH,'tree':{'sha':TREE},'parents':[{'sha':BASE},{'sha':HEAD}]}

class Provenance(unittest.TestCase):
    def test_real_recipe_18_native_jobs_and_artifacts(self):
        groups={f'paid-{i}' for i in range(1,16)}|{f'native-{i}' for i in range(1,4)}
        e=fixture()
        base_jobs=[j for j in e['jobs'] if not j['name'].startswith('native (') and j['name']!='native-verify']
        e['jobs']=base_jobs+[{"name":name,"run_id":RUN,"run_attempt":1,"status":"completed","conclusion":"success"} for name in sorted({f'native ({group})' for group in groups}|{'native-verify'})]
        p.validate_checkout(e,checkout())
        expected_native={f'native-1-{group}-evidence' for group in groups}
        self.assertEqual({name for name in p.NAMES if name.startswith('native-')},expected_native)
        for mutate in [lambda rows:rows.pop(), lambda rows:rows.append(copy.deepcopy(rows[-1])),lambda rows:rows[-1].update(conclusion='failure'),lambda rows:rows[-1].update(run_attempt=2),lambda rows:rows[-1].update(name='native (paid-16)')]:
            bad=copy.deepcopy(e);mutate(bad['jobs'])
            with self.assertRaises(ValueError):p.validate_checkout(bad,checkout())
    def test_exact(self):self.assertEqual(p.validate_checkout(fixture(),checkout()),SYNTH)
    def test_empty_run_association(self):
        e=fixture();e['run']['pull_requests']=[];e['recipe_runs'][0]['pull_requests']=[];p.validate_checkout(e,checkout())
    def test_negative_metadata(self):
        for mutate in [
            lambda e:e.update(live='9'*40),
            lambda e:e['pr'].update(merged=False),
            lambda e:e['pr'].update(merge_commit_sha='9'*40),
            lambda e:e['pr']['head'].update(repo={'id':999,'full_name':'fork/repo'}),
            lambda e:e['pr']['head'].update(ref='other'),
            lambda e:e['pr']['base'].update(sha='9'*40),
            lambda e:e['pr']['user'].update(id=999),
            lambda e:e['pr']['merged_by'].update(id=999),
            lambda e:e['target_associations'].clear(),
            lambda e:e['target_associations'].append(copy.deepcopy(e['target_associations'][0])),
            lambda e:e['head_associations'].clear(),
            lambda e:e['head_associations'][0].update(number=999),
            lambda e:e['run'].update(event='pull_request_target'),
            lambda e:e['run'].update(run_attempt=2),
            lambda e:e['run'].update(head_branch='other'),
            lambda e:e['run'].update(head_repository={'id':999,'full_name':'fork/repo'}),
            lambda e:e['run'].update(actor={'id':999}),
            lambda e:e['run'].update(workflow_id=999),
            lambda e:e['run'].update(conclusion='failure'),
            lambda e:e['recipe_runs'].append({**e['recipe_runs'][0],'id':RUN+1,'conclusion':'failure'}),
            lambda e:e['recipe_runs'][0].update(run_attempt=2),
            lambda e:e['jobs'].pop(),
            lambda e:e['jobs'].append(copy.deepcopy(e['jobs'][0])),
            lambda e:e['jobs'][0].update(run_attempt=2),
            lambda e:e['jobs'][0].update(conclusion='failure'),
            lambda e:e['jobs'].append({'name':'other','run_id':RUN,'run_attempt':1,'status':'completed','conclusion':'success'}),
        ]:
            with self.subTest(mutate=mutate):
                e=fixture();mutate(e)
                with self.assertRaises((ValueError,KeyError)):p.validate_checkout(e,checkout())
    def test_old_five_and_extra_shard_job_sets_refused(self):
        self.assertEqual({n for n in p.PASS if n.startswith("shard (")},{f"shard ({i})" for i in range(1,11)})
        self.assertEqual({n for n in p.NAMES if n.startswith("duskvarn-result-1-")},{f"duskvarn-result-1-{i}" for i in range(1,11)})
        e=fixture();e["jobs"]=[j for j in e["jobs"] if j["name"] not in {f"shard ({i})" for i in range(6,11)}]
        with self.assertRaises(ValueError):p.validate_checkout(e,checkout())
        e=fixture();e["jobs"].append({**e["jobs"][0],"name":"shard (11)"})
        with self.assertRaises(ValueError):p.validate_checkout(e,checkout())
    def test_nonempty_run_cannot_conflict(self):
        for mutate in [lambda a:a[0].update(number=999),lambda a:a.append(copy.deepcopy(a[0])),lambda a:a[0]['head'].update(sha='9'*40)]:
            e=fixture();mutate(e['run']['pull_requests']);e['recipe_runs'][0]['pull_requests']=copy.deepcopy(e['run']['pull_requests'])
            with self.assertRaises(ValueError):p.validate_checkout(e,checkout())
    def test_empty_association_without_independent_proof(self):
        for mutate in [lambda e:e['target_associations'].clear(),lambda e:e['head_associations'].clear(),lambda e:e['recipe_runs'].append(copy.deepcopy(e['recipe_runs'][0]))]:
            e=fixture();e['run']['pull_requests']=[];e['recipe_runs'][0]['pull_requests']=[];mutate(e)
            with self.assertRaises(ValueError):p.validate_checkout(e,checkout())
    def test_checkout_mismatch(self):
        for mutate in [lambda x:x['tree'].update(sha='9'*40),lambda x:x['parents'][0].update(sha='9'*40),lambda x:x['parents'].reverse(),lambda x:x.update(sha=TARGET)]:
            x=checkout();mutate(x)
            with self.assertRaises(ValueError):p.validate_checkout(fixture(),x)
    def test_consistent_wrong_head_rejected(self):
        e=fixture()
        for pr in [e['pr'],e['head_associations'][0],e['target_associations'][0],e['run']['pull_requests'][0],e['recipe_runs'][0]['pull_requests'][0]]:
            pr['head']['sha']='9'*40
        e['run']['head_sha']=e['recipe_runs'][0]['head_sha']='9'*40
        with self.assertRaisesRegex(ValueError,'synthetic checkout'):p.validate_checkout(e,checkout())

def packages(v):
    return {'name':'duskvarn','version':v,'scripts':{'test':'node --test'},'dependencies':{'a':'1.0.0'}},{
            'name':'duskvarn','version':v,'lockfileVersion':3,'packages':{'':{'name':'duskvarn','version':v,'dependencies':{'a':'1.0.0'}},
             'node_modules/a':{'version':'1.0.0','integrity':'sha512-x'}}}
def normalized(ps):return p.normalize_packages(*(json.dumps(x).encode() for x in ps))
def tree():
    return {'truncated':False,'tree':[{'path':x,'mode':'040000' if x in {'.github','scripts','tests','src','docs'} else '100644',
        'type':'tree' if x in {'.github','scripts','tests','src','docs'} else 'blob','sha':'6'*40}
        for x in sorted(p.REQUIRED|{'src','docs','index.html'})]}
class Policy(unittest.TestCase):
    def test_version_only(self):self.assertEqual(normalized(packages('0.1.109')),normalized(packages('0.1.110')))
    def test_not_version_only(self):
        original=normalized(packages('0.1.109'))
        for mutate in [lambda a:a[0]['scripts'].update(test='true'),lambda a:a[0]['dependencies'].update(a='2.0.0'),
                       lambda a:a[1]['packages']['node_modules/a'].update(version='2.0.0'),lambda a:a[1]['packages']['node_modules/a'].update(integrity='sha512-y'),
                       lambda a:a[1].update(lockfileVersion=True),lambda a:a[1].update(lockfileVersion=3.0)]:
            q=packages('0.1.110');mutate(q);self.assertNotEqual(original,normalized(q))
    def test_bad_version_and_duplicates(self):
        p0,l=packages('0.1.109');l['packages']['']['version']='0.1.108'
        with self.assertRaises(ValueError):normalized((p0,l))
        with self.assertRaises(ValueError):p.normalize_packages(b'{"version":"0.1.109","version":"0.1.109"}',json.dumps(l).encode())
        with self.assertRaises(ValueError):normalized(packages('01.1.109'))
    def test_root_policy(self):
        a=tree();base=p.policy_map(a)
        for k in ('src','docs','index.html'):
            b=copy.deepcopy(a);next(x for x in b['tree'] if x['path']==k)['sha']='9'*40
            self.assertEqual(base,p.policy_map(b))
        for k in ('.github','scripts','tests','playwright.config.ts','tsconfig.json','vite.config.ts'):
            b=copy.deepcopy(a);next(x for x in b['tree'] if x['path']==k)['sha']='9'*40
            self.assertNotEqual(base,p.policy_map(b))
        b=copy.deepcopy(a);b['tree'].append({'path':'.npmrc','type':'blob','mode':'100644','sha':'9'*40})
        self.assertNotEqual(base,p.policy_map(b))
        a['truncated']=True
        with self.assertRaises(ValueError):p.policy_map(a)
    def test_blob_integrity(self):
        import base64,hashlib
        raw=b'{"version":"0.1.109"}';sha=hashlib.sha1(f'blob {len(raw)}\0'.encode()+raw).hexdigest()
        v={'type':'file','encoding':'base64','sha':sha,'size':len(raw),'content':base64.b64encode(raw).decode()}
        self.assertEqual(p.verify_blob(v,sha),raw)
        v['content']=base64.b64encode(b'other').decode()
        with self.assertRaises(ValueError):p.verify_blob(v,sha)
    def test_policy_special_path(self):
        commit={'tree':{'sha':TREE}}
        response={'sha':TREE,'truncated':False,'tree':[{'path':'scripts/ci/pilot.py','type':'blob','mode':'120000'}]}
        with patch('promote.request',return_value=response),self.assertRaises(ValueError):p.check_policy_dirs(commit)
    def test_policy_change_refused(self):
        a=(p.policy_map(tree()),normalized(packages('0.1.109')),'6'*40)
        b=(a[0],normalized(packages('0.1.110')),a[2]);p.validate_policy([a,b,b,b])
        with self.assertRaises(ValueError):p.validate_policy([a,b,(b[0],b[1],'9'*40),b])

class Artifacts(unittest.TestCase):
    def test_native_evidence_exact_and_tamper(self):
        raw=Path(p.__file__).with_name('native_manifest.json').read_bytes();manifest=json.loads(raw)
        source={'commit':SYNTH,'tree':TREE,'run':str(RUN),'attempt':'1'}
        rows={}
        for index,group in enumerate(manifest['groups']):
            count=manifest['expectedTests']-len(manifest['groups'])+1 if index==0 else 1
            totals={'tests':count,'pass':count,'fail':0,'cancelled':0,'skipped':0,'todo':0}
            log=''.join(f'# {k} {v}\n' for k,v in totals.items()).encode()
            proof={'id':group['id'],'head':SYNTH,'tree':TREE,'run':str(RUN),'attempt':'1','manifestSHA':p.digest(raw),'sourceTree':manifest['sourceTree'],'testsTree':manifest['testsTree'],'files':group['files'],'concurrency':group['concurrency'],'processExit':0,'totals':totals,'logSHA':p.digest(log)}
            rows['native-1-'+group['id']+'-evidence']=(proof,log)
        def archive(name,records):
            proof,log=records[name];out=io.BytesIO()
            with zipfile.ZipFile(out,'w') as z:z.writestr('proof.json',json.dumps(proof));z.writestr('native.log',log)
            return out.getvalue()
        p.validate_native_evidence(lambda name:archive(name,rows),source)
        name='native-1-paid-1-evidence'
        for mutate in [lambda proof:proof.update(attempt='2'),lambda proof:proof.update(run='91'),lambda proof:proof.update(tree='9'*40),lambda proof:proof.update(head='9'*40),lambda proof:proof.update(manifestSHA='9'*64),lambda proof:proof.update(logSHA='9'*64),lambda proof:proof.update(files=[]),lambda proof:proof.update(processExit=1),lambda proof:proof['totals'].update(skipped=1),lambda proof:proof['totals'].update(pass_=False)]:
            bad=copy.deepcopy(rows);mutate(bad[name][0])
            with self.assertRaises((ValueError,KeyError)):p.validate_native_evidence(lambda n:archive(n,bad),source)
        bad=copy.deepcopy(rows);proof,log=bad[name];bad[name]=(proof,log+b'\n# pass 999\n');proof['logSHA']=p.digest(bad[name][1])
        with self.assertRaises(ValueError):p.validate_native_evidence(lambda n:archive(n,bad),source)
    def test_artifact_set_rejects_three_missing_extra_duplicate_before_download(self):
        e=fixture()
        old=['duskvarn-build-1','duskvarn-preuves-1']+[f'duskvarn-result-1-{i}' for i in range(1,4)]
        exact=sorted(p.NAMES)
        for names in (old,exact[:-1],exact+['duskvarn-result-1-11'],exact+[exact[0]],exact+['duskvarn-result-2-1']):
            with self.subTest(names=names), patch('promote.collect_meta',return_value=({},e,[],[],BRANCH)), patch('promote.list_all',return_value=[{'name':n} for n in names]), patch('promote.artifact') as artifact:
                with self.assertRaisesRegex(ValueError,'artifact set differs'):
                    p.promote(None,None)
                artifact.assert_not_called()
        with patch('promote.collect_meta',return_value=({},e,[],[],BRANCH)), patch('promote.list_all',return_value=[{'name':n} for n in exact]), patch('promote.artifact',side_effect=RuntimeError('download sentinel')) as artifact:
            with self.assertRaisesRegex(RuntimeError,'download sentinel'):
                p.promote(None,None)
            artifact.assert_called_once()
    def test_provenance(self):
        run=fixture()['run'];raw=b'archive not executed'
        row={'name':'duskvarn-build-1','expired':False,'id':100,'digest':'sha256:'+p.digest(raw),
             'workflow_run':{'id':RUN,'repository_id':R,'head_repository_id':R,'head_sha':HEAD,'head_branch':BRANCH}}
        with patch('promote.request',return_value=raw):
            self.assertEqual(p.artifact(run,[row],row['name'],R,BRANCH),raw)
            for mutate in [lambda rows:rows.clear(),lambda rows:rows.append(copy.deepcopy(rows[0])),
                           lambda rows:rows[0].update(expired=True),lambda rows:rows[0].update(digest='sha256:'+'9'*64),
                           lambda rows:rows[0]['workflow_run'].update(id=999),lambda rows:rows[0]['workflow_run'].update(head_repository_id=999),
                           lambda rows:rows[0]['workflow_run'].update(head_branch='other'),lambda rows:rows[0]['workflow_run'].update(head_sha='9'*40)]:
                rows=[copy.deepcopy(row)];mutate(rows)
                with self.assertRaises(ValueError):p.artifact(run,rows,row['name'],R,BRANCH)
    def test_tar_strict(self):
        for name,kind,accept in [('dist/index.html',tarfile.REGTYPE,True),('dist/../evil',tarfile.REGTYPE,False),('dist/.git/x',tarfile.REGTYPE,False),('dist/link',tarfile.SYMTYPE,False),('other',tarfile.REGTYPE,False)]:
            with self.subTest(name=name), tempfile.TemporaryDirectory() as d:
                f=io.BytesIO()
                with tarfile.open(fileobj=f,mode='w:gz') as t:
                    i=tarfile.TarInfo(name);i.type=kind;i.size=1 if kind==tarfile.REGTYPE else 0;t.addfile(i,io.BytesIO(b'x'))
                if accept:
                    p.untar_build(f.getvalue(),Path(d));self.assertEqual((Path(d)/name).read_bytes(),b'x')
                else:
                    with self.assertRaises(ValueError):p.untar_build(f.getvalue(),Path(d))
    def test_zip_duplicate(self):
        f=io.BytesIO()
        with zipfile.ZipFile(f,'w') as z:z.writestr('proof.json','{}')
        self.assertEqual(p.zip_member(f.getvalue(),'proof.json'),b'{}')
        with self.assertRaises(ValueError):p.zip_member(f.getvalue(),'wrong.json')

class Transfer(unittest.TestCase):
    def test_stale_and_rerun_refuse(self):
        with patch('promote.target_source',return_value={'commit':TARGET}),patch('promote.current',return_value='9'*40):
            with self.assertRaises(ValueError):p.collect_meta()
        with patch.dict(os.environ,{'GITHUB_EVENT_NAME':'push','GITHUB_REF':'refs/heads/main','GITHUB_RUN_ATTEMPT':'2'}):
            with self.assertRaises(ValueError):p.target_source()
    def test_transfer_exact_and_tamper(self):
        src={'commit':TARGET,'tree':TREE,'lock':'8'*64,'run':'200','attempt':'1'}
        candidate={**src,'commit':SYNTH,'run':str(RUN)}
        with tempfile.TemporaryDirectory() as d:
            root=Path(d);build=root/'build';build.mkdir();(build/'dist').mkdir()
            (build/'dist/index.html').write_bytes(b'game')
            report={'suites':[{'title':'a.spec.ts','specs':[{'id':'id','title':'cas','file':'a.spec.ts','line':3,'column':2,'tests':[{'projectId':'','projectName':'','expectedStatus':'passed','results':[],'status':'skipped'}]}]}],
                    'errors':[],'stats':{'expected':0,'skipped':1,'flaky':0,'unexpected':0}}
            spec=report['suites'][0]['specs'][0]
            for i,name in enumerate(['action-ready-android.spec.ts',*[f'{letter}.spec.ts' for letter in 'bcdefghij']]):
                if i==0: spec['file']=name
                else:
                    another=copy.deepcopy(spec);another.update(id=f'id-{i}',file=name);report['suites'][0]['specs'].append(another)
            report['stats']['skipped']=10
            p.pilot.write(build/'inventory.json',report);p.pilot.seal(build,candidate)
            f=io.BytesIO()
            with tarfile.open(fileobj=f,mode='w:gz') as t:
                for name in ('dist','seal.json','inventory.json'):t.add(build/name,arcname=name)
            raw=f.getvalue();bundle=root/'bundle';bundle.mkdir();(bundle/'pilot-build.tgz').write_bytes(raw)
            proof={'target':src,'candidate':candidate,'bundle_sha':p.digest(raw),'seal_sha':p.pilot.sha(build/'seal.json'),'count':10}
            p.pilot.write(bundle/'proof.json',proof)
            with patch('promote.target_source',return_value=src):
                out=root/'ok';out.mkdir()
                p.prepare(out,bundle,p.digest(raw),p.pilot.sha(bundle/'proof.json'))
                self.assertEqual((out/'dist/index.html').read_bytes(),b'game')
                with self.assertRaises(ValueError):p.prepare(out,bundle,p.digest(raw),'9'*64)
                with self.assertRaises(ValueError):p.prepare(out,bundle,'9'*64,p.pilot.sha(bundle/'proof.json'))
                wrong=copy.deepcopy(proof);wrong['target']['run']='201';p.pilot.write(bundle/'proof.json',wrong)
                out=root/'wrong';out.mkdir()
                with self.assertRaises(ValueError):p.prepare(out,bundle,p.digest(raw),p.pilot.sha(bundle/'proof.json'))
                p.pilot.write(bundle/'proof.json',proof);(bundle/'pilot-build.tgz').write_bytes(raw+b'tamper')
                with self.assertRaises(ValueError):p.prepare(out,bundle,p.digest(raw),p.pilot.sha(bundle/'proof.json'))

WORKFLOW=Path(__file__).resolve().parents[2]/'.github/workflows/validate.yml'
def job_body(y,name):
    m=re.search(r'^  '+re.escape(name)+r':\n((?:    [^\n]*\n|\n)*)',y,re.M)
    if not m:raise AssertionError(name)
    return m.group(1)
def condition(y,name):
    lines=job_body(y,name).splitlines()
    for i,line in enumerate(lines):
        if line.startswith('    if: '):
            v=line[len('    if: '):]
            if v!='>-':return v
            parts=[]
            for l in lines[i+1:]:
                if not l.startswith('      '):break
                parts.append(l.strip())
            return ' '.join(parts)
    raise AssertionError('missing job condition')
def evaluate(expr,fields,cancelled):
    expr=expr.replace('always()','True').replace('cancelled()',str(cancelled))
    expr=re.sub(r'\b(?:github|needs)\.[a-zA-Z0-9_.-]+',lambda m:repr(fields[m.group()]),expr)
    expr=expr.replace('&&',' and ').replace('||',' or ')
    expr=re.sub(r'!(?!=)',' not ',expr).strip()
    tree=ast.parse(expr,mode='eval')
    permitted=(ast.Expression,ast.BoolOp,ast.And,ast.Or,ast.UnaryOp,ast.Not,ast.Compare,ast.Eq,ast.NotEq,ast.Constant)
    if any(not isinstance(n,permitted) for n in ast.walk(tree)):raise AssertionError('unsupported expression')
    return bool(eval(compile(tree,'<workflow if>','eval'),{'__builtins__':{}},{}))
class Workflow(unittest.TestCase):
    def test_matrix(self):
        y=WORKFLOW.read_text()
        c={n:condition(y,n) for n in ('native-verify','promotion','build','shard','verify','prepare-pages','deploy')}
        statuses=('success','failure','skipped','cancelled')
        for event,ref,attempt in [('push','refs/heads/main','1'),('push','refs/heads/main','2'),('pull_request','refs/pull/42/merge','1'),('push','refs/heads/other','1')]:
            for cancel,native,qualified,pr,reuse,build,shard,verify in itertools.product((False,True),statuses,statuses,statuses,('true','false',''),statuses,statuses,statuses):
                fields={'github.event_name':event,'github.ref':ref,'github.run_attempt':attempt,
                    'needs.native.result':native,'needs.native-verify.result':qualified,
                    'needs.promotion.result':pr,'needs.promotion.outputs.reuse':reuse,'needs.build.result':build,'needs.shard.result':shard,'needs.verify.result':verify}
                eligible=event=='push' and ref=='refs/heads/main' and attempt=='1' and pr=='success' and reuse=='true'
                self.assertEqual(evaluate(c['native-verify'],fields,cancel),not cancel and native=='success')
                self.assertEqual(evaluate(c['promotion'],fields,cancel),not cancel and event=='push' and ref=='refs/heads/main' and attempt=='1')
                self.assertEqual(evaluate(c['build'],fields,cancel),not cancel and not eligible)
                self.assertEqual(evaluate(c['shard'],fields,cancel),not cancel and build=='success')
                self.assertEqual(evaluate(c['verify'],fields,cancel),not cancel and (build!='skipped' or shard!='skipped'))
                expect=not cancel and qualified=='success' and event=='push' and ref=='refs/heads/main' and ((eligible and (build,shard,verify)==('skipped',)*3) or (not eligible and (build,shard,verify)==('success',)*3))
                self.assertEqual(evaluate(c['prepare-pages'],fields,cancel),expect)
                for prepared in statuses:
                    fields['needs.prepare-pages.result']=prepared
                    self.assertEqual(evaluate(c['deploy'],fields,cancel),not cancel and event=='push' and ref=='refs/heads/main' and prepared=='success')
    def test_transitive_skip_regression(self):
        # PR111: promotion skipped, build green, but implicit success() skipped
        # shard due to its skipped ancestor. Every dependent job needs an explicit
        # status function and its own strict gate, not GitHub's implicit success().
        y=WORKFLOW.read_text()
        dependencies={'native-verify':'native','build':'promotion','shard':'build','verify':'[build, shard]',
                      'prepare-pages':'[promotion, build, shard, verify, native-verify]','deploy':'prepare-pages'}
        self.assertEqual(set(re.findall(r'^  ([a-z-]+):$',y.split('\njobs:\n',1)[1],re.M)),set(dependencies)|{'native','promotion'})
        for name,needs in dependencies.items():
            with self.subTest(job=name):
                self.assertIn('    needs: '+needs+'\n',job_body(y,name))
                self.assertIn('always()',condition(y,name))
                self.assertIn('!cancelled()',condition(y,name))
        self.assertNotIn('    needs:',job_body(y,'native'))
        self.assertNotIn('    needs:',job_body(y,'promotion'))
        self.assertIn('!cancelled()',condition(y,'promotion'))
        self.assertNotIn('needs.native-verify',condition(y,'promotion'))
        self.assertNotIn('needs.native-verify',condition(y,'build'))
        self.assertIn('python3 scripts/ci/native_gate.py aggregate',job_body(y,'native-verify'))
        self.assertIn('native-${{ github.run_attempt }}-*-evidence',job_body(y,'native-verify'))
        self.assertIn('python3 scripts/ci/native_gate.py ${{ matrix.group }}',job_body(y,'native'))
        self.assertIn('part: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]',job_body(y,'shard'))
        self.assertIn('for i in 1 2 3 4 5 6 7 8 9 10; do',job_body(y,'verify'))
        self.assertIn('timeout-minutes: 75',job_body(y,'shard'))
        self.assertIn('fail-fast: false',job_body(y,'shard'))
        self.assertIn('require-jobs --build "$BUILD" --shards "$SHARDS"',job_body(y,'verify'))
        # Real skip ancestors in the two valid routes; direct predecessor must
        # still have succeeded. These conditions must not admit failed jobs.
        for event,ref,attempt,promotion,reuse in [
            ('pull_request','refs/pull/111/merge','1','skipped',''),
            ('push','refs/heads/main','2','skipped',''),
            ('push','refs/heads/main','1','failure',''),
            ('push','refs/heads/main','1','success','false'),
            ('push','refs/heads/main','1','success','true')]:
            fields={'github.event_name':event,'github.ref':ref,'github.run_attempt':attempt,
                    'needs.promotion.result':promotion,'needs.promotion.outputs.reuse':reuse,'needs.native-verify.result':'success'}
            for name in ('build','shard','verify','prepare-pages','deploy'):
                runs=evaluate(condition(y,name),fields,False)
                fields['needs.'+name+'.result']='success' if runs else 'skipped'
            short=promotion=='success' and reuse=='true'
            self.assertEqual(tuple(fields['needs.'+n+'.result'] for n in ('build','shard','verify')),
                             ('skipped',)*3 if short else ('success',)*3)
            self.assertEqual(fields['needs.deploy.result'],'success' if event=='push' else 'skipped')
    def test_parallel_paths_never_publish_without_native(self):
        y=WORKFLOW.read_text()
        for native in ('failure','cancelled','skipped'):
            for reused in (False,True):
                fields={'github.event_name':'push','github.ref':'refs/heads/main','github.run_attempt':'1','needs.native-verify.result':native,'needs.promotion.result':'success','needs.promotion.outputs.reuse':'true' if reused else 'false'}
                self.assertEqual(evaluate(condition(y,'build'),fields,False),not reused)
                for name in ('build','shard','verify'):fields['needs.'+name+'.result']='skipped' if reused else 'success'
                self.assertFalse(evaluate(condition(y,'prepare-pages'),fields,False))

    def test_optional_transfer_decision(self):
        y=WORKFLOW.read_text();body=job_body(y,'promotion')
        decision=body.split('id: decision',1)[1]
        script='\n'.join(l[10:] for l in decision.split('        run: |\n',1)[1].splitlines() if l.startswith('          '))
        env={k:'success' for k in ('PROBE','INDEPENDENT','PROVE','ARCHIVE','TRANSIT')}
        env.update(ARCHIVE_SHA='a'*64,PROOF_SHA='b'*64,GITHUB_OUTPUT='/dev/stdout')
        def run(e):return subprocess.check_output(['bash','-e','-c',script],env={**os.environ,**e},text=True)
        self.assertIn('reuse=true',run(env))
        for key in ('PROBE','INDEPENDENT','PROVE','ARCHIVE','TRANSIT','ARCHIVE_SHA','PROOF_SHA'):
            for bad in ('','failure','skipped','cancelled'):
                r=run({**env,key:bad});self.assertIn('reuse=false',r);self.assertNotIn('reuse=true',r)
        self.assertNotIn('actions: write',body);self.assertNotIn('pages: write',body)
        self.assertIn('id: transit',body)
        independent=body.split('id: independent',1)[1].split('- name:',1)[0]
        self.assertNotIn('GH_TOKEN',independent)

if __name__=='__main__':unittest.main()
