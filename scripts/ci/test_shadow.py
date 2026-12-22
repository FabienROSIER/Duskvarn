import copy, unittest, io, tarfile, zipfile, tempfile
from pathlib import Path
from shadow import validate, refuse, untar_build, zip_member
R=123; A=456; P=12; W=789; RUN=333
BASE='1'*40; HEAD='2'*40; MERGE='3'*40; TARGET='4'*40; TREE='5'*40
REPO={'id':R,'full_name':'FabienROSIER/Duskvarn'}
B='dot/ci-promotion-shadow-main'; C='dot/ci-promotion-shadow-candidate'
def fixture():
    pr={'number':P,'state':'closed','merged':True,'merge_commit_sha':TARGET,'merged_by':{'id':A},'head':{'sha':HEAD,'ref':C,'repo':REPO},'base':{'ref':B,'repo':REPO}}
    run={'id':RUN,'workflow_id':W,'path':'.github/workflows/ci-shadow-recipe.yml','status':'completed','conclusion':'success','event':'pull_request','run_attempt':1,'repository':REPO,'head_repository':REPO,'head_sha':HEAD,'head_branch':C,'actor':{'id':A},'triggering_actor':{'id':A},'pull_requests':[{'number':P,'head':{'sha':HEAD,'ref':C,'repo':REPO},'base':{'sha':BASE,'ref':B,'repo':REPO}}]}
    jobs=[{'name':name,'run_id':RUN,'run_attempt':1,'status':'completed','conclusion':'success'} for name in ['build','shard (1)','shard (2)','shard (3)','gate']]
    return {'repo':REPO,'actor':A,'workflow_id':W,'target':TARGET,'live':TARGET,'target_commit':{'sha':TARGET,'tree':{'sha':TREE},'parents':[{'sha':BASE}]},'checkout':{'sha':MERGE,'tree':{'sha':TREE},'parents':[{'sha':BASE},{'sha':HEAD}]},'pr':pr,'run':run,'jobs':jobs}
class Tests(unittest.TestCase):
    def test_exact(self): validate(fixture())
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
            lambda e:e['run'].update(pull_requests=[]),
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
