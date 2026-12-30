import copy
import re
import unittest

from planner import plan, validate_lists

def sample():
    cases={}
    for stem,n in [("alpha",3),("beta",1),("charlie",1),("delta",1),("echo",2),("foxtrot",1),("golf",1),("hotel",1),("india",1),("juliet",1)]:
        f=stem+".spec.ts"
        for i in range(n):
            key=f"{stem}-{i}"
            cases[key]={"file":f,"line":i+1,"column":1,"title":[f,key]}
    history={"schema":1,"runs":[{"name":"old","jobs":[],"files":{
        "alpha.spec.ts":{"n":3,"ms":300},"beta.spec.ts":{"n":1,"ms":220},
        "charlie.spec.ts":{"n":1,"ms":210},"delta.spec.ts":{"n":1,"ms":200}, **{f+".spec.ts":{"n":1,"ms":100} for f in ("foxtrot","golf","hotel","india","juliet")}}}]}
    return cases,history

def lists_for(cases,p):
    return [{k:v for k,v in cases.items() if v["file"] in lane["files"]} for lane in p["lanes"]]

class Planner(unittest.TestCase):
    def test_exact_partition_deterministic_and_conservative_fallback(self):
        cases,h=sample()
        p=plan(cases,h)
        self.assertEqual(p["fallback_ms"],220)
        self.assertEqual([x["estimated_ms"] for x in p["lanes"]],[440,300,220,210,200,100,100,100,100,100])
        self.assertEqual([x["files"] for x in p["lanes"]],
            [["echo.spec.ts"],["alpha.spec.ts"],["beta.spec.ts"],["charlie.spec.ts"],["delta.spec.ts"],["foxtrot.spec.ts"],["golf.spec.ts"],["hotel.spec.ts"],["india.spec.ts"],["juliet.spec.ts"]])
        self.assertEqual(p,plan(dict(reversed(list(cases.items()))),h))
        validate_lists(cases,h,p,lists_for(cases,p))

    def test_recent_complete_runs_drive_estimate_without_losing_historical_validation(self):
        c,h=sample();old=h['runs'][0]
        h['runs']=[{**copy.deepcopy(old),'name':f'old-{i}'} for i in range(3)]
        for i in range(3):
            recent=copy.deepcopy(old);recent['name']=f'recent-{i}';recent['files']['alpha.spec.ts']['ms']=3000
            h['runs'].append(recent)
        p=plan(c,h);self.assertEqual(p['lanes'][0]['files'],['alpha.spec.ts']);self.assertEqual(p['lanes'][0]['estimated_ms'],3000)
        h['runs'][0]['files']['alpha.spec.ts']['ms']=0
        with self.assertRaises(ValueError):plan(c,h)

    def test_exact_ten_and_old_five_rejected(self):
        c,h=sample(); p=plan(c,h); l=lists_for(c,p)
        self.assertEqual([lane["shard"] for lane in p["lanes"]],list(range(1,11)))
        for bad in (l[:3],l[:5],l[:9],l+[l[0]],l[:8]+[l[9],l[8]]):
            with self.assertRaises(ValueError): validate_lists(c,h,p,bad)
        old=copy.deepcopy(p);old["lanes"]=old["lanes"][:5]
        with self.assertRaises(ValueError): validate_lists(c,h,old,l[:5])
        short={k:v for k,v in c.items() if v["file"]!="delta.spec.ts"}
        with self.assertRaises(ValueError): plan(short,h)

    def test_selector_is_anchored(self):
        cases,h=sample()
        p=plan(cases,h)
        pattern=p["lanes"][0]["selectors"][0]
        self.assertIsNotNone(re.search(pattern,"/home/runner/repo/tests/echo.spec.ts"))
        for bad in ["/tmp/tests/echoXspecYts","/tmp/tests/not-echo.spec.ts","/tmp/tests/echo.spec.ts.bak"]:
            self.assertIsNone(re.search(pattern,bad))

    def test_missing_extra_duplicate_and_changed_metadata_refused(self):
        c,h=sample()
        p=plan(c,h)
        l=lists_for(c,p)
        for variant in ["missing","extra","duplicate","changed","wrong_lane"]:
            altered=copy.deepcopy(l)
            k=next(iter(altered[0]))
            if variant=="missing": altered[0].pop(k)
            elif variant=="extra": altered[0]["unknown"]=copy.deepcopy(c[k])
            elif variant=="duplicate": altered[1][k]=copy.deepcopy(c[k])
            elif variant=="changed": altered[0][k]["line"]+=1
            else: altered[1][k]=altered[0].pop(k)
            with self.subTest(variant=variant), self.assertRaises(ValueError):
                validate_lists(c,h,p,altered)

    def test_tampered_plan_refused_even_when_lists_original(self):
        c,h=sample()
        p=plan(c,h)
        original=lists_for(c,p)
        changed=copy.deepcopy(p)
        changed["lanes"][0]["files"].append("beta.spec.ts")
        with self.assertRaises(ValueError): validate_lists(c,h,changed,original)

    def test_bad_history_and_filename_fail_closed(self):
        c,h=sample()
        for bad in (0,-1,True,"300",None):
            hh=copy.deepcopy(h)
            hh["runs"][0]["files"]["alpha.spec.ts"]["ms"]=bad
            with self.subTest(bad=bad), self.assertRaises(ValueError): plan(c,hh)
        c["echo-0"]["file"]="../outside.spec.ts"
        with self.assertRaises(ValueError): plan(c,h)

    def test_strict_json_refuses_duplicate_keys_and_nonfinite(self):
        import planner
        for raw in ('{"schema":1,"schema":1}', '{"cost":NaN}', '{"cost":Infinity}', '{"cost":-Infinity}'):
            with self.subTest(raw=raw), self.assertRaises(ValueError):
                planner.decode_json(raw)
        self.assertEqual(planner.decode_json('{"schema":1}'),{"schema":1})

    def test_boolean_integer_tampering_and_stale_list_refused(self):
        c,h=sample()
        p=plan(c,h)
        l=lists_for(c,p)
        changed=copy.deepcopy(p)
        changed["lanes"][0]["shard"]=True
        with self.assertRaises(ValueError): validate_lists(c,h,changed,l)
        changed=copy.deepcopy(l)
        key=next(k for k,v in changed[0].items() if v["line"]==1)
        changed[0][key]["line"]=True
        with self.assertRaises(ValueError): validate_lists(c,h,p,changed)
        stale=copy.deepcopy(l)
        stale[0][key]["line"]+=1
        with self.assertRaises(ValueError): validate_lists(c,h,p,stale)
        hh=copy.deepcopy(h);hh["schema"]=True
        with self.assertRaises(ValueError): plan(c,hh)

if __name__=="__main__":
    unittest.main()
