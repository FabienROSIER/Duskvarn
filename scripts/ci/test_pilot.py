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
        self.ids=list("abcdefghij")
        self.inv=m.inventory(report(self.ids, True))
        self.rs=[report(self.ids[i:i+1]) for i in range(10)]
        self.merged=report(self.ids)
    def test_exact(self): m.check_results(self.inv,self.rs,self.merged)
    def test_merged_native_project_id_omitted(self):
        for spec in self.merged["suites"][0]["specs"]:
            del spec["tests"][0]["projectId"]
        m.check_results(self.inv,self.rs,self.merged)
    def test_missing(self):
        with self.assertRaises(ValueError): m.check_results(self.inv,self.rs[:2],self.merged)
    def test_report_count_rejects_old_five_missing_and_extra(self):
        for rs in (self.rs[:3],self.rs[:5],self.rs[:9],self.rs+[self.rs[0]]):
            with self.assertRaises(ValueError):m.check_results(self.inv,rs,self.merged)
    def test_duplicate(self):
        with self.assertRaises(ValueError): m.check_results(self.inv,[self.rs[0],self.rs[0],*self.rs[2:]],self.merged)
    def test_unknown(self):
        with self.assertRaises(ValueError): m.check_results(self.inv,[self.rs[0],self.rs[1],report(["e","unexpected"]),*self.rs[3:]],self.merged)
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
        self.listing=report(list("abcdefghij"),True)
        for s,name in zip(self.listing["suites"][0]["specs"],["action-ready-android.spec.ts", *[f"{letter}.spec.ts" for letter in "bcdefghij"]]):s["file"]=name
        (self.root/"inventory.json").write_text(json.dumps(self.listing))
        self.source={"commit":"a"*40,"tree":"b"*40,"lock":"c"*64,"run":"12","attempt":"1"}
        m.seal(self.root,self.source,10,10)

    def test_partition_old_seal_refused(self):
        stamp=m.read(self.root/"seal.json");stamp.pop("partition",None)
        m.write(self.root/"seal.json",stamp)
        with self.assertRaises(ValueError): m.verify(self.root,self.source)
    def test_prior_three_lane_seal_rejected(self):
        stamp=m.verify(self.root,self.source)
        stamp["partition"]["lanes"]=stamp["partition"]["lanes"][:3]
        m.write(self.root/"seal.json",stamp)
        with self.assertRaises(ValueError): m.verify(self.root,self.source)
    def test_partition_lane_wrong_list_and_result(self):
        stamp=m.verify(self.root,self.source)
        expected=m.inventory(self.listing)
        p=m.partition(expected)
        lane=p["lanes"][0]
        import copy
        specs=[copy.deepcopy(s) for s in self.listing["suites"][0]["specs"] if s["file"] in lane["files"]]
        listing=copy.deepcopy(self.listing);listing["suites"][0]["specs"]=specs;listing["stats"]["skipped"]=len(specs)
        raw=json.dumps(listing).encode();m.check_lane_listing(expected,p,1,raw)
        wrong=copy.deepcopy(listing);wrong["suites"][0]["specs"][0]["line"]+=1
        with self.assertRaises(ValueError): m.check_lane_listing(expected,p,1,json.dumps(wrong).encode())
        result=copy.deepcopy(listing);result["stats"].update(expected=len(specs),skipped=0)
        for x in result["suites"][0]["specs"]:
            x["tests"][0].update(status="expected",results=[{"status":"passed","retry":0}])
        m.check_lane_results(expected,p,1,result)
        with self.assertRaises(ValueError): m.check_lane_results(expected,p,2,result)
        forged=copy.deepcopy(stamp);forged["partition"]["plan_sha256"]="0"*64
        m.write(self.root/"seal.json",forged)
        with self.assertRaises(ValueError):m.verify(self.root,self.source)
    def test_full_gate_partition_and_listing_digest(self):
        from unittest.mock import patch
        stamp=m.verify(self.root,self.source)
        p=m.partition(m.inventory(self.listing))
        reports=self.root/"reports";reports.mkdir()
        merged=copy.deepcopy(self.listing)
        for s in merged["suites"][0]["specs"]:
            s["tests"][0].update(status="expected",results=[{"status":"passed","retry":0}])
        merged["stats"].update(expected=10,skipped=0,duration=100)
        merged_path=self.root/"merged.json";m.write(merged_path,merged)
        bundle="f"*64
        for lane in p["lanes"]:
            i=lane["shard"];d=reports/f"duskvarn-result-1-{i}";d.mkdir()
            listing=copy.deepcopy(self.listing)
            listing["suites"][0]["specs"]=[s for s in listing["suites"][0]["specs"] if s["file"] in lane["files"]]
            listing["stats"]["skipped"]=len(listing["suites"][0]["specs"])
            m.write(d/"listing.json",listing)
            result=copy.deepcopy(merged)
            result["suites"][0]["specs"]=[s for s in result["suites"][0]["specs"] if s["file"] in lane["files"]]
            result["stats"]["expected"]=len(result["suites"][0]["specs"])
            m.write(d/"results.json",result)
            m.write(d/"proof.json",m.shard_proof(self.root,stamp,i,bundle,(d/"listing.json").read_bytes()))
        with patch.object(m,"source",return_value=self.source):
            m.gate(self.root,reports,merged_path,"success","success",bundle)
            d=reports/"duskvarn-result-1-1"
            for name in ("duskvarn-result-1-11","duskvarn-result-2-1","unexpected"):
                extra=reports/name;extra.mkdir()
                with self.assertRaises(ValueError):m.gate(self.root,reports,merged_path,"success","success",bundle)
                extra.rmdir()
            missing=reports/"duskvarn-result-1-10"
            missing.rename(reports/"duskvarn-result-2-10")
            with self.assertRaises(ValueError):m.gate(self.root,reports,merged_path,"success","success",bundle)
            (reports/"duskvarn-result-2-10").rename(missing)
            parked=self.root/"parked";missing.rename(parked)
            missing.symlink_to(parked,target_is_directory=True)
            with self.assertRaises(ValueError):m.gate(self.root,reports,merged_path,"success","success",bundle)
            missing.unlink();parked.rename(missing)
            proof_path=d/"proof.json";proof=m.read(proof_path)
            for field,value in (("attempt","2"),("run","99"),("tree","f"*40)):
                bad=copy.deepcopy(proof);bad["source"][field]=value;m.write(proof_path,bad)
                with self.assertRaises(ValueError):m.gate(self.root,reports,merged_path,"success","success",bundle)
            for field in ("archive_sha256","partition_sha256","seal_sha256"):
                bad=copy.deepcopy(proof);bad[field]="0"*64;m.write(proof_path,bad)
                with self.assertRaises(ValueError):m.gate(self.root,reports,merged_path,"success","success",bundle)
            m.write(proof_path,proof)
            raw=(d/"listing.json").read_bytes();(d/"listing.json").write_bytes(raw+b" ")
            with self.assertRaises(ValueError):m.gate(self.root,reports,merged_path,"success","success",bundle)
            (d/"listing.json").write_bytes(raw)
            good=(d/"results.json").read_bytes()
            (d/"results.json").write_bytes((reports/"duskvarn-result-1-2/results.json").read_bytes())
            with self.assertRaises(ValueError):m.gate(self.root,reports,merged_path,"success","success",bundle)
            (d/"results.json").write_bytes(good)
            r=m.read(d/"results.json");r["suites"][0]["specs"][0]["tests"][0]["results"][0]["retry"]=False
            m.write(d/"results.json",r)
            with self.assertRaises(ValueError):m.gate(self.root,reports,merged_path,"success","success",bundle)

    def test_lane_refuses_before_browser_and_uses_same_selectors(self):
        from unittest.mock import patch
        stamp=m.verify(self.root,self.source);expected=m.inventory(self.listing)
        p=m.partition(expected);lane=p["lanes"][0]
        listing=copy.deepcopy(self.listing)
        listing["suites"][0]["specs"]=[x for x in listing["suites"][0]["specs"] if x["file"] in lane["files"]]
        listing["stats"]["skipped"]=len(listing["suites"][0]["specs"])
        target=self.root/"listing.json"
        def write_wrong(*args,**kwargs):m.write(target,self.listing)
        with patch.object(m.subprocess,"run",side_effect=write_wrong) as run:
            with self.assertRaises(ValueError):m.run_lane(self.root,stamp,1,target)
            self.assertEqual(run.call_count,1)
        target.unlink()
        def write_right(*args,**kwargs):m.write(target,listing)
        with patch.object(m.subprocess,"run",side_effect=write_right) as run:
            m.run_lane(self.root,stamp,1,target)
            self.assertEqual(run.call_count,2)
            first,second=[c.args[0] for c in run.call_args_list]
            self.assertIn("--list",first);self.assertNotIn("--list",second)
            self.assertEqual(first[-len(lane["selectors"]):],lane["selectors"])
            self.assertEqual(second[-len(lane["selectors"]):],lane["selectors"])
            self.assertNotIn("--shard",second)
            self.assertIn("--workers=1",second);self.assertIn("--forbid-only",second)

    def test_dynamic_listing(self):
        m.seal(self.root,self.source)
        self.assertEqual(m.verify(self.root,self.source)["count"],10)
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
