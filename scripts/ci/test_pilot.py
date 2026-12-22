"""Tests de contrat du pilote, indépendants du navigateur."""
import copy
import importlib.util
import json
import pathlib
import re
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
    def test_dynamic_listing(self):
        m.seal(self.root,self.source)
        self.assertEqual(m.verify(self.root,self.source)["count"],3)
    def test_pages(self):
        m.check_pages(self.root,self.source,m.sha(self.root/"seal.json"),"push","refs/heads/main")
    def test_pages_bad_seal(self):
        with self.assertRaises(ValueError):
            m.check_pages(self.root,self.source,"bad","push","refs/heads/main")
    def test_pages_pr(self):
        with self.assertRaises(ValueError):
            m.check_pages(self.root,self.source,m.sha(self.root/"seal.json"),"pull_request","refs/pull/1/merge")
    def test_pages_old_main(self):
        with self.assertRaises(ValueError): m.require_head("a","b")
        m.require_head("a","a")
    def test_listing_stats_mismatch(self):
        self.listing["stats"]["skipped"]=2
        with self.assertRaises(ValueError): m.inventory(self.listing)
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
    def test_pages_excludes_nested_git_components(self):
        for component in (".git",".github"):
            for nested in ("", "assets"):
                with self.subTest(component=component,nested=nested):
                    d=self.root/"dist"/nested/component
                    d.mkdir(parents=True,exist_ok=True)
                    (d/"file").write_text("interdit Pages")
                    try:
                        with self.assertRaises(ValueError): m.verify(self.root,self.source)
                        with self.assertRaises(ValueError): m.seal(self.root,self.source)
                    finally:
                        (d/"file").unlink()
                        d.rmdir()
    def test_symlink(self):
        (self.root/"dist"/"link").symlink_to(self.root/"dist"/"a.js")
        with self.assertRaises(ValueError): m.verify(self.root,self.source)
    def test_provenance(self):
        wrong={**self.source,"tree":"d"*40}
        with self.assertRaises(ValueError): m.verify(self.root,wrong)
    def test_inventory(self):
        (self.root/"inventory.json").write_text(json.dumps(report(["a","b"],True)))
        with self.assertRaises(ValueError): m.verify(self.root,self.source)

class Workflow(unittest.TestCase):
    def test_pages_artifact_qualified_by_attempt(self):
        # Vérification structurelle minimale stdlib ; aucun paquet YAML requis
        # dans le job de build. La revue CI valide également le YAML complet.
        y=(P.parents[2]/".github/workflows/validate.yml").read_text()
        expected="github-pages-${{ github.run_attempt }}"
        for action,key in (("upload-pages-artifact@v3","name"),("deploy-pages@v4","artifact_name")):
            with self.subTest(action=action):
                matches=re.findall(r"^        uses: actions/"+re.escape(action)+r"\n((?: {8,}[^\n]*\n)*)",y,re.M)
                # upload step uses '- uses:' at level 6, deploy uses at level 8.
                matches+=re.findall(r"^      - uses: actions/"+re.escape(action)+r"\n((?: {8,}[^\n]*\n)*)",y,re.M)
                self.assertEqual(len(matches),1)
                self.assertIn("        with:\n",matches[0])
                self.assertIn(f"          {key}: {expected}\n",matches[0])

if __name__=="__main__": unittest.main()
