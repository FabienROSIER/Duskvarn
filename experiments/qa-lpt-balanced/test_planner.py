import copy
import re
import unittest

from planner import plan, validate_lists

def sample():
    cases={}
    for stem,n in [("alpha",3),("beta",1),("charlie",1),("delta",1),("echo",2)]:
        f=stem+".spec.ts"
        for i in range(n):
            key=f"{stem}-{i}"
            cases[key]={"file":f,"line":i+1,"column":1,"title":[f,key]}
    history={"schema":1,"runs":[{"name":"old","jobs":[],"files":{
        "alpha.spec.ts":{"n":3,"ms":300},"beta.spec.ts":{"n":1,"ms":220},
        "charlie.spec.ts":{"n":1,"ms":210},"delta.spec.ts":{"n":1,"ms":200}}}]}
    return cases,history

def lists_for(cases,p):
    return [{k:v for k,v in cases.items() if v["file"] in lane["files"]} for lane in p["lanes"]]

class Planner(unittest.TestCase):
    def test_exact_partition_deterministic_and_conservative_fallback(self):
        cases,h=sample()
        p=plan(cases,h)
        self.assertEqual(p["fallback_ms"],220)
        self.assertEqual([x["estimated_ms"] for x in p["lanes"]],[440,500,430])
        self.assertEqual([x["files"] for x in p["lanes"]],
            [["echo.spec.ts"],["alpha.spec.ts","delta.spec.ts"],["beta.spec.ts","charlie.spec.ts"]])
        self.assertEqual(p,plan(dict(reversed(list(cases.items()))),h))
        validate_lists(cases,h,p,lists_for(cases,p))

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

if __name__=="__main__":
    unittest.main()
