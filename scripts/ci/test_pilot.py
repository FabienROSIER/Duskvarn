"""Tests de contrat du pilote, indépendants du navigateur."""
import copy
import importlib.util
import json
import pathlib
import tempfile
import unittest

P = pathlib.Path(__file__).with_name("pilot.py")
spec = importlib.util.spec_from_file_location("pilot", P)
m = importlib.util.module_from_spec(spec)
# Retarder l'import pour que RED signale précisément la fonctionnalité absente.
if P.exists():
    spec.loader.exec_module(m)

def report(ids, listing=False):
    return {"suites": [{"title":"a.spec.ts","specs":[{
        "id":i, "title":f"parcours {i}", "file":"a.spec.ts", "line":3, "column":2,
        "tests":[{"projectId":"","projectName":"","expectedStatus":"passed",
            "results":[] if listing else [{"status":"passed","retry":0}],
            "status":"skipped" if listing else "expected"}]} for i in ids]}],
        "errors":[], "stats":{"expected":0 if listing else len(ids),
        "skipped":len(ids) if listing else 0,"flaky":0,"unexpected":0}}

class Gate(unittest.TestCase):
    def setUp(self):
        self.ids=["a","b","c","d","e","f"]
        self.inv=m.inventory(report(self.ids, True))
        self.rs=[report(self.ids[i:i+2]) for i in (0,2,4)]
        self.merged=report(self.ids)
    def test_exact(self): m.check_results(self.inv,self.rs,self.merged)
    def test_merged_native_project_id_omitted(self):
        for spec in self.merged["suites"][0]["specs"]:
            del spec["tests"][0]["projectId"]
        m.check_results(self.inv,self.rs,self.merged)
    def test_missing(self):
        with self.assertRaises(ValueError): m.check_results(self.inv,self.rs[:2],self.merged)
    def test_duplicate(self):
        with self.assertRaises(ValueError): m.check_results(self.inv,[self.rs[0],self.rs[0],self.rs[2]],self.merged)
    def test_unknown(self):
        with self.assertRaises(ValueError): m.check_results(self.inv,[self.rs[0],self.rs[1],report(["e","unexpected"])],self.merged)
    def test_merged_missing(self):
        with self.assertRaises(ValueError): m.check_results(self.inv,self.rs,report(self.ids[:-1]))
    def test_wrong_title(self):
        self.rs[0]["suites"][0]["specs"][0]["title"]="autre"
        with self.assertRaises(ValueError): m.check_results(self.inv,self.rs,self.merged)
    def test_statuses(self):
        for status in ("skipped","unexpected","flaky"):
            with self.subTest(status=status):
                rs=copy.deepcopy(self.rs)
                rs[0]["suites"][0]["specs"][0]["tests"][0]["status"]=status
                with self.assertRaises(ValueError): m.check_results(self.inv,rs,self.merged)
    def test_retry_masks_fail(self):
        t=self.rs[0]["suites"][0]["specs"][0]["tests"][0]
        t["results"].insert(0,{"status":"failed","retry":0})
        with self.assertRaises(ValueError): m.check_results(self.inv,self.rs,self.merged)
    def test_no_result(self):
        self.rs[0]["suites"][0]["specs"][0]["tests"][0]["results"]=[]
        with self.assertRaises(ValueError): m.check_results(self.inv,self.rs,self.merged)
    def test_global_error(self):
        self.rs[0]["errors"]=[{"message":"erreur"}]
        with self.assertRaises(ValueError): m.check_results(self.inv,self.rs,self.merged)
    def test_non_success_job(self):
        for status in ("failure","cancelled","skipped"):
            for pair in [(status,"success"),("success",status)]:
                with self.assertRaises(ValueError): m.require_jobs(*pair)
        m.require_jobs("success","success")

class Manifest(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root=pathlib.Path(self.tmp.name)
        (self.root/"dist").mkdir()
        (self.root/"dist"/"index.html").write_bytes(b"abc")
        (self.root/"dist"/"a.js").write_bytes(b"def")
        self.listing=report(["a","b","c"],True)
        (self.root/"inventory.json").write_text(json.dumps(self.listing))
        self.source={"commit":"a"*40,"tree":"b"*40,"lock":"c"*64,"run":"12","attempt":"1"}
        m.seal(self.root,self.source,3,1)
    def test_good(self): m.verify(self.root,self.source)
    def test_modified(self):
        (self.root/"dist"/"a.js").write_text("ghi")
        with self.assertRaises(ValueError): m.verify(self.root,self.source)
    def test_removed(self):
        (self.root/"dist"/"a.js").unlink()
        with self.assertRaises(ValueError): m.verify(self.root,self.source)
    def test_added(self):
        (self.root/"dist"/".unexpected").write_text("ghi")
        with self.assertRaises(ValueError): m.verify(self.root,self.source)
    def test_symlink(self):
        (self.root/"dist"/"link").symlink_to(self.root/"dist"/"a.js")
        with self.assertRaises(ValueError): m.verify(self.root,self.source)
    def test_provenance(self):
        wrong={**self.source,"tree":"d"*40}
        with self.assertRaises(ValueError): m.verify(self.root,wrong)
    def test_inventory(self):
        (self.root/"inventory.json").write_text(json.dumps(report(["a","b"],True)))
        with self.assertRaises(ValueError): m.verify(self.root,self.source)

if __name__=="__main__": unittest.main()
