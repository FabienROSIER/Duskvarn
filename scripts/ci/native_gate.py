"""Exact production native inventory and same-run aggregate qualification."""
import collections
import hashlib
import json
import os
import pathlib
import re
import subprocess
import sys

ROOT = pathlib.Path(__file__).parent
manifest_path = ROOT / "native_manifest.json"
manifest = json.loads(manifest_path.read_text())
manifest_sha = hashlib.sha256(manifest_path.read_bytes()).hexdigest()

def git(*args):
    return subprocess.check_output(["git", *args], text=True).strip()

def exact_inventory():
    assert git("rev-parse", "HEAD:src") == manifest["sourceTree"], "source tree changed"
    assert git("rev-parse", "HEAD:tests") == manifest["testsTree"], "test tree changed"
    if os.environ.get("GITHUB_ACTIONS") == "true":
        assert git("rev-parse", "HEAD") == os.environ["GITHUB_SHA"], "wrong checkout"
        assert os.environ.get("GITHUB_RUN_ID", "").isdigit()
        assert os.environ.get("GITHUB_RUN_ATTEMPT", "").isdigit()
    expected = sorted(f for f in git("ls-tree", "-r", "--name-only", "HEAD", "tests").splitlines()
                      if re.fullmatch(r"tests/[^/]+\.test\.ts", f))
    flat = [f for g in manifest["groups"] for f in g["files"]]
    assert len(expected) == manifest["expectedFiles"] == 420
    assert len(flat) == len(set(flat)) and sorted(flat) == expected, "native inventory gap or duplicate"
    assert all(g["files"] and g["concurrency"] in (1, 2) for g in manifest["groups"])
    assert len({g["id"] for g in manifest["groups"]}) == len(manifest["groups"]) == 18
    return expected

def run_shard(shard):
    exact_inventory()
    group, = (g for g in manifest["groups"] if g["id"] == shard)
    command = ["node", "--experimental-strip-types", "--test",
               f"--test-concurrency={group['concurrency']}", *group["files"]]
    print(json.dumps({"group": group, "command": command, "manifestSHA": manifest_sha}), flush=True)
    with open("native.log", "w", encoding="utf-8") as log:
        proc = subprocess.Popen(command, stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
                                text=True, encoding="utf-8", errors="replace")
        for line in proc.stdout:
            print(line, end="", flush=True)
            log.write(line)
        code = proc.wait()
    summary = collections.defaultdict(list)
    for k, v in re.findall(r"^[ℹ#]\s+(tests|pass|fail|cancelled|skipped|todo)\s+(\d+)\s*$",
                           pathlib.Path("native.log").read_text(), re.M):
        summary[k].append(int(v))
    assert code == 0, f"node exited {code}"
    keys = ("tests", "pass", "fail", "cancelled", "skipped", "todo")
    assert all(len(summary[k]) == 1 for k in keys), f"missing/duplicate summary {summary}"
    totals = {k: summary[k][0] for k in keys}
    assert totals["tests"] > 0 and totals["pass"] == totals["tests"]
    assert all(totals[k] == 0 for k in keys[2:]), totals
    proof = dict(id=shard, sourceTree=manifest["sourceTree"], testsTree=manifest["testsTree"],
                 head=git("rev-parse", "HEAD"), tree=git("rev-parse", "HEAD^{tree}"),
                 manifestSHA=manifest_sha, run=os.environ.get("GITHUB_RUN_ID", "local"), attempt=os.environ.get("GITHUB_RUN_ATTEMPT", "local"), files=group["files"], concurrency=group["concurrency"],
                 processExit=code, totals=totals, logSHA=hashlib.sha256(pathlib.Path("native.log").read_bytes()).hexdigest())
    pathlib.Path("proof.json").write_text(json.dumps(proof, indent=2)+"\n")
    print(json.dumps(proof))

def aggregate():
    inventory = exact_inventory()
    attempt = os.environ.get("GITHUB_RUN_ATTEMPT", "local")
    found = list(pathlib.Path("proofs").glob(f"native-{attempt}-*-evidence/proof.json"))
    assert len(found) == len(manifest["groups"]), f"missing or extra evidence {found}"
    proofs = {p["id"]: p for p in (json.loads(f.read_text()) for f in found)}
    assert set(proofs) == {g["id"] for g in manifest["groups"]}
    keys = ("tests", "pass", "fail", "cancelled", "skipped", "todo")
    totals = dict.fromkeys(keys, 0)
    files = []
    for group in manifest["groups"]:
        p = proofs[group["id"]]
        assert p["head"] == git("rev-parse", "HEAD") and p["tree"] == git("rev-parse", "HEAD^{tree}")
        assert p["run"] == os.environ.get("GITHUB_RUN_ID", "local") and p["attempt"] == attempt
        assert p["manifestSHA"] == manifest_sha and p["sourceTree"] == manifest["sourceTree"] and p["testsTree"] == manifest["testsTree"]
        assert p["files"] == group["files"] and p["concurrency"] == group["concurrency"] and p["processExit"] == 0
        log = pathlib.Path("proofs") / f"native-{attempt}-{p['id']}-evidence" / "native.log"
        assert hashlib.sha256(log.read_bytes()).hexdigest() == p["logSHA"]
        raw = collections.defaultdict(list)
        for k, v in re.findall(r"^[ℹ#]\s+(tests|pass|fail|cancelled|skipped|todo)\s+(\d+)\s*$", log.read_text(), re.M):
            raw[k].append(int(v))
        assert all(raw[k] == [p["totals"][k]] for k in keys), "proof summary mismatch"
        assert p["totals"]["tests"] == p["totals"]["pass"] and all(p["totals"][k] == 0 for k in keys[2:])
        files.extend(p["files"])
        for k in keys:
            totals[k] += p["totals"][k]
    assert sorted(files) == inventory and len(files) == len(set(files)) == 420
    assert totals["tests"] == totals["pass"] == manifest["expectedTests"] == 2347, totals
    assert all(totals[k] == 0 for k in keys[2:]), totals
    print(json.dumps({"exactNativeGate":True,"files":len(files),"sourceTree":manifest["sourceTree"],
                      "testsTree":manifest["testsTree"],"manifestSHA":manifest_sha,"totals":totals},sort_keys=True))

if sys.argv[1] == "aggregate":
    aggregate()
elif sys.argv[1] == "inventory":
    print(json.dumps({"files":len(exact_inventory()),"manifestSHA":manifest_sha,"groups":[{"id":g["id"],"files":len(g["files"]),"concurrency":g["concurrency"]} for g in manifest["groups"]]}))
else:
    run_shard(sys.argv[1])
