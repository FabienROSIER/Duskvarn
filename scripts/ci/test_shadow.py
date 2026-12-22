import copy, unittest, io, tarfile, zipfile, tempfile
from pathlib import Path
from shadow import validate, refuse, untar_build, zip_member, artifact
from unittest.mock import patch
R=123; A=456; P=12; W=789; RUN=333
BASE='1'*40; HEAD='2'*40; MERGE='3'*40; TARGET='4'*40; TREE='5'*40
REPO={'id':R,'full_name':'FabienROSIER/Duskvarn'}
B='dot/ci-promotion-shadow-main'; C='dot/ci-promotion-shadow-candidate'
def fixture():
    pr={'id':7890,'number':P,'state':'closed','merged':True,'merge_commit_sha':TARGET,'merged_by':{'id':A},'head':{'sha':HEAD,'ref':C,'repo':REPO},'base':{'sha':BASE,'ref':B,'repo':REPO}}
    run={'id':RUN,'workflow_id':W,'path':'.github/workflows/ci-shadow-recipe.yml','status':'completed','conclusion':'success','event':'pull_request','run_attempt':1,'repository':REPO,'head_repository':REPO,'head_sha':HEAD,'head_branch':C,'actor':{'id':A},'triggering_actor':{'id':A},'pull_requests':[{'number':P,'head':{'sha':HEAD,'ref':C,'repo':REPO},'base':{'sha':BASE,'ref':B,'repo':REPO}}]}
    jobs=[{'name':name,'run_id':RUN,'run_attempt':1,'status':'completed','conclusion':'success'} for name in ['build','shard (1)','shard (2)','shard (3)','gate']]
    association={k:v for k,v in pr.items() if k!='merged'}
    blobs={x:{'sha':'6'*40,'type':'file'} for x in ('base','head','checkout','target')}
    return {'target_associations':[copy.deepcopy(association)],'head_associations':[copy.deepcopy(association)],'recipe_runs':[copy.deepcopy(run)],'workflow_blobs':blobs,'repo':REPO,'actor':A,'workflow_id':W,'target':TARGET,'live':TARGET,'target_commit':{'sha':TARGET,'tree':{'sha':TREE},'parents':[{'sha':BASE}]},'checkout':{'sha':MERGE,'tree':{'sha':TREE},'parents':[{'sha':BASE},{'sha':HEAD}]},'pr':pr,'run':run,'jobs':jobs}
class Tests(unittest.TestCase):
    def test_exact(self): validate(fixture())
    def test_empty_association_with_independent_proof(self):
        e=fixture();e['run']['pull_requests']=[];e['recipe_runs'][0]['pull_requests']=[];validate(e)
    def test_negative(self):
        for mutate in [
            lambda e:e.update(live='9'*40),
            lambda e:e['checkout']['tree'].update(sha='9'*40),
            lambda e:e['checkout']['parents'][0].update(sha='9'*40),
            lambda e:e['pr'].update(merged=False),
            lambda e:e['pr']['head'].update(repo={'id':999}),
            lambda e:e['run'].update(event='pull_request_target'),
            lambda e:e['run'].update(run_attempt=2),
            lambda e:e['run'].update(head_branch='other'),
            lambda e:e['run'].update(head_repository={'id':999}),
            lambda e:e['run'].update(actor={'id':999}),
            lambda e:e['run'].update(pull_requests=[{'number':13}]),
            lambda e:e['run'].update(pull_requests=[e['run']['pull_requests'][0],e['run']['pull_requests'][0]]),
            lambda e:e['target_associations'].clear(),
            lambda e:e['target_associations'].append(copy.deepcopy(e['target_associations'][0])),
            lambda e:e['head_associations'].clear(),
            lambda e:e['head_associations'].append(copy.deepcopy(e['head_associations'][0])),
            lambda e:e['target_associations'][0].update(number=13),
            lambda e:e['head_associations'][0].update(merge_commit_sha='9'*40),
            lambda e:e['pr']['base'].update(sha='9'*40),
            lambda e:e['pr']['head'].update(sha='9'*40),
            lambda e:e['head_associations'][0]['head'].update(repo={'id':999}),
            lambda e:e['recipe_runs'].clear(),
            lambda e:e['recipe_runs'].append({**e['recipe_runs'][0],'id':RUN+1,'conclusion':'failure'}),
            lambda e:e['recipe_runs'][0].update(run_attempt=2),
            lambda e:e['recipe_runs'][0].update(head_branch='other'),
            lambda e:e['recipe_runs'][0].update(conclusion='failure'),
            lambda e:e['workflow_blobs']['checkout'].update(sha='9'*40),
            lambda e:e['workflow_blobs']['head'].update(type='symlink'),
            lambda e:e['workflow_blobs'].pop('base'),
            lambda e:e['jobs'].pop(1),
            lambda e:e['jobs'].append(copy.deepcopy(e['jobs'][1])),
            lambda e:e['jobs'][1].update(conclusion='skipped'),
            lambda e:e['jobs'][1].update(run_attempt=2),
            lambda e:e['run'].update(status='in_progress'),
            lambda e:e['run'].update(workflow_id=999),
        ]:
            with self.subTest(mutate=mutate):
                e=fixture();mutate(e)
                with self.assertRaises((ValueError,KeyError)):validate(e)
    def test_nonempty_association_cannot_conflict(self):
        for mutate in [
            lambda a:a[0].update(number=13),
            lambda a:a[0]['head'].update(sha='9'*40),
            lambda a:a[0]['base'].update(sha='9'*40),
            lambda a:a[0]['head'].update(repo={'id':999}),
            lambda a:a[0]['base'].update(ref='other'),
            lambda a:a.append(copy.deepcopy(a[0])),
        ]:
            with self.subTest(mutate=mutate):
                e=fixture();mutate(e['run']['pull_requests'])
                e['recipe_runs'][0]['pull_requests']=copy.deepcopy(e['run']['pull_requests'])
                with self.assertRaises((ValueError,KeyError)):validate(e)
    def test_consistent_but_wrong_head_rejected_by_checkout(self):
        e=fixture()
        for pr in [e['pr'],e['head_associations'][0],e['target_associations'][0],e['run']['pull_requests'][0],e['recipe_runs'][0]['pull_requests'][0]]:
            pr['head']['sha']='9'*40
        e['run']['head_sha']=e['recipe_runs'][0]['head_sha']='9'*40
        with self.assertRaisesRegex(ValueError,'tested tree or synthetic parents differ'):validate(e)
    def test_missing_run_pr_never_suffices(self):
        for mutate in [
            lambda e:e['head_associations'].clear(),
            lambda e:e['target_associations'].append(copy.deepcopy(e['target_associations'][0])),
            lambda e:e['checkout']['parents'][1].update(sha='9'*40),
            lambda e:e['recipe_runs'].append(copy.deepcopy(e['recipe_runs'][0])),
            lambda e:e['workflow_blobs']['target'].update(sha='9'*40),
        ]:
            with self.subTest(mutate=mutate):
                e=fixture();e['run']['pull_requests']=[];e['recipe_runs'][0]['pull_requests']=[];mutate(e)
                with self.assertRaises((ValueError,KeyError)):validate(e)
    def test_artifact_provenance(self):
        from shadow import digest
        run=fixture()['run'];raw=b'archive not executed'
        row={'name':'pilot-build','expired':False,'id':100,'digest':'sha256:'+digest(raw),
             'workflow_run':{'id':RUN,'repository_id':R,'head_repository_id':R,'head_sha':HEAD,'head_branch':C}}
        with patch('shadow.request',return_value=raw):
            self.assertEqual(artifact(run,[row],'pilot-build',R),raw)
            for mutate in [
                lambda rows:rows.clear(),
                lambda rows:rows.append(copy.deepcopy(rows[0])),
                lambda rows:rows[0].update(expired=True),
                lambda rows:rows[0].update(digest='sha256:'+'9'*64),
                lambda rows:rows[0]['workflow_run'].update(id=RUN+1),
                lambda rows:rows[0]['workflow_run'].update(head_repository_id=999),
                lambda rows:rows[0]['workflow_run'].update(head_branch='other'),
                lambda rows:rows[0]['workflow_run'].update(head_sha='9'*40),
            ]:
                with self.subTest(mutate=mutate):
                    rows=[copy.deepcopy(row)];mutate(rows)
                    with self.assertRaises(ValueError):artifact(run,rows,'pilot-build',R)
    def test_tar_strict(self):
        for name,kind,accept in [('dist/index.html',tarfile.REGTYPE,True),('dist/../evil',tarfile.REGTYPE,False),('dist/link',tarfile.SYMTYPE,False),('other',tarfile.REGTYPE,False)]:
            with self.subTest(name=name), tempfile.TemporaryDirectory() as d:
                f=io.BytesIO()
                with tarfile.open(fileobj=f,mode='w:gz') as t:
                    i=tarfile.TarInfo(name);i.type=kind;i.size=1 if kind==tarfile.REGTYPE else 0
                    t.addfile(i,io.BytesIO(b'x'))
                if accept:
                    untar_build(f.getvalue(),Path(d))
                    self.assertEqual((Path(d)/name).read_bytes(),b'x')
                else:
                    with self.assertRaises(ValueError):untar_build(f.getvalue(),Path(d))
    def test_zip_member(self):
        b=io.BytesIO()
        with zipfile.ZipFile(b,'w') as z:z.writestr('proof.json','{}')
        self.assertEqual(zip_member(b.getvalue(),'proof.json'),b'{}')
        with self.assertRaises(ValueError):zip_member(b.getvalue(),'wrong.json')
if __name__=='__main__':unittest.main()
