#!/usr/bin/env python3
"""LAB ONLY: deterministic complete-file LPT plan; never runs CI or browser."""
import argparse
import hashlib
import json
import re
from collections import Counter
from pathlib import Path
import sys

SHARD_COUNT = 10
SHARDS = tuple(range(1, SHARD_COUNT + 1))

FILE = re.compile(r"[a-z0-9][a-z0-9-]*\.spec\.ts\Z")

def require(condition, reason):
    if not condition:
        raise ValueError(reason)

def decode_json(raw):
    def pairs(items):
        result={}
        for key,value in items:
            require(key not in result, "clé JSON dupliquée")
            result[key]=value
        return result
    def forbidden(value):
        raise ValueError(f"constante JSON non finie : {value}")
    return json.loads(raw, object_pairs_hook=pairs, parse_constant=forbidden)

def read_strict(path):
    return decode_json(path.read_bytes())

def canonical(value):
    return json.dumps(value, ensure_ascii=False, sort_keys=True, allow_nan=False,
                      separators=(",",":")).encode("utf-8")

def digest(value):
    return hashlib.sha256(canonical(value)).hexdigest()

def positive(v):
    return type(v) is int and v > 0

def median_ceil(values):
    rows = sorted(values)
    middle = len(rows)//2
    return rows[middle] if len(rows)%2 else (rows[middle-1]+rows[middle]+1)//2

def costs(expected, history):
    require(isinstance(expected,dict) and bool(expected),"inventaire vide/invalide")
    counts = Counter()
    for key, case in expected.items():
        require(isinstance(key,str) and bool(key) and isinstance(case,dict) and
                set(case)=={"file","line","column","title"} and positive(case["line"]) and
                positive(case["column"]) and isinstance(case["title"],list) and
                all(isinstance(t,str) for t in case["title"]),"identité invalide")
        name=case.get("file")
        require(isinstance(name,str) and FILE.fullmatch(name),"spec hors format")
        counts[name]+=1
    require(len(counts)>=SHARD_COUNT,f"{SHARD_COUNT} fichiers entiers minimum")
    require(isinstance(history,dict) and type(history.get("schema")) is int and history.get("schema")==1 and
            isinstance(history.get("runs"),list) and bool(history["runs"]),"historique invalide")
    rates = {name:[] for name in counts}
    seen=set()
    for index,run in enumerate(history["runs"]):
        require(isinstance(run,dict) and isinstance(run.get("name"),str) and
                bool(run["name"]) and run["name"] not in seen and
                isinstance(run.get("files"),dict) and bool(run["files"]),"run invalide")
        seen.add(run["name"])
        for name,row in run["files"].items():
            require(isinstance(name,str) and FILE.fullmatch(name) and isinstance(row,dict) and
                    positive(row.get("n")) and positive(row.get("ms")),"mesure invalide")
            if name in rates and index>=max(0,len(history["runs"])-3):
                rates[name].append((row["ms"]+row["n"]-1)//row["n"])
    known={name:median_ceil(values) for name,values in rates.items() if values}
    require(bool(known),"aucune mesure commune")
    ordered=sorted(known.values())
    fallback=ordered[(9*len(ordered)+9)//10-1]   # nearest-rank p90
    return {f:counts[f]*known.get(f,fallback) for f in counts}, fallback

def subset(expected, names):
    return {k:v for k,v in expected.items() if v["file"] in names}

def plan(expected, history):
    weights,fallback=costs(expected,history)
    lanes=[{"shard":i,"files":[],"estimated_ms":0} for i in SHARDS]
    for name in sorted(weights,key=lambda f:(-weights[f],f)):
        lane=min(lanes,key=lambda x:(x["estimated_ms"],x["shard"]))
        lane["files"].append(name)
        lane["estimated_ms"]+=weights[name]
    seen={}
    for lane in lanes:
        lane["files"].sort()
        require(bool(lane["files"]),"lot vide")
        selected=subset(expected,set(lane["files"]))
        require(not(set(seen)&set(selected)),"identité attribuée plusieurs fois")
        seen.update(selected)
        lane["cases"]=len(selected)
        lane["inventory_sha256"]=digest(selected)
        lane["selectors"]=[r"(?:^|/)tests/"+re.escape(f)+r"$" for f in lane["files"]]
    require(seen==expected,"union plan incomplète")
    return {"schema":1,"inventory_sha256":digest(expected),
            "history_sha256":digest(history),"fallback_ms":fallback,
            "count":len(expected),"files":len(weights),"lanes":lanes}

def validate_lists(expected,history,proposed,listed):
    require(canonical(proposed)==canonical(plan(expected,history)),"plan différent du recalcul exact")
    require(isinstance(listed,list) and len(listed)==SHARD_COUNT,f"{SHARD_COUNT} listes requises")
    union={}
    for lane,actual in zip(proposed["lanes"],listed):
        selected=subset(expected,set(lane["files"]))
        require(canonical(actual)==canonical(selected),f"liste réelle différente du lot {lane['shard']}")
        require(not(set(union)&set(actual)),"identité réelle dupliquée")
        union.update(actual)
    require(canonical(union)==canonical(expected),"union réelle incomplète")

def main():
    # Keep the existing fail-closed Playwright inventory parser: no new interpretation.
    root=Path(__file__).resolve().parents[2]
    sys.path.insert(0,str(root/"scripts"/"ci"))
    from pilot import inventory
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("inventory",type=Path)
    parser.add_argument("history",type=Path)
    parser.add_argument("--check-plan",type=Path)
    parser.add_argument("--actual-lists",type=Path,nargs=SHARD_COUNT)
    args=parser.parse_args()
    expected=inventory(read_strict(args.inventory))
    history=read_strict(args.history)
    if args.check_plan is not None or args.actual_lists is not None:
        require(args.check_plan is not None and args.actual_lists is not None,
                f"plan et {SHARD_COUNT} listes exactes requis")
        validate_lists(expected,history,read_strict(args.check_plan),
                       [inventory(read_strict(p)) for p in args.actual_lists])
        print(f"Union réelle exacte : {len(expected)} cas ; {len({x['file'] for x in expected.values()})} fichiers")
    else:
        print(canonical(plan(expected,history)).decode("utf-8"))

if __name__=="__main__":
    main()
