"""Contrôles fail-closed de la recette GitHub, Python stdlib uniquement."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import subprocess
import sys
import planner


def require(condition, reason):
    if not condition:
        raise ValueError(reason)


def read(path):
    return planner.read_strict(path)


def write(path, value):
    path.write_text(json.dumps(value, ensure_ascii=False, sort_keys=True, indent=2)+"\n",
                    encoding="utf-8")


def sha(path):
    with path.open("rb") as f:
        return hashlib.file_digest(f, "sha256").hexdigest()


def manifest(dist):
    require(dist.is_dir() and not dist.is_symlink(), "dist absent ou symbolique")
    files = {}
    for p in sorted(dist.rglob("*")):
        require(not ({".git", ".github"} & set(p.relative_to(dist).parts)),
                f"chemin exclu par upload-pages-artifact : {p}")
        require(not p.is_symlink(), f"lien symbolique interdit : {p}")
        if p.is_file():
            files[p.relative_to(dist).as_posix()] = sha(p)
        else:
            require(p.is_dir(), f"fichier non ordinaire : {p}")
    require("index.html" in files, "index.html absent")
    return files


def specs(suites, parents=()):
    for suite in suites:
        path = (*parents, suite["title"])
        yield from ((s, path) for s in suite.get("specs", []))
        yield from specs(suite.get("suites", []), path)


def report_cases(report, *, listing, merged=False):
    require(report.get("errors") == [], "erreur globale dans le reporter")
    cases = {}
    for spec, parents in specs(report["suites"]):
        for t in spec["tests"]:
            # La fusion blob native omet projectId. Le pilote .106 ne couvre
            # qu'un unique projet anonyme ; exiger ce profil, jamais deviner
            # un projectId pour une configuration multi-projet.
            require(t["projectName"] == "" and (t.get("projectId") == ""
                    or (merged and "projectId" not in t)), "projet Playwright inattendu")
            key = json.dumps([spec["id"], t["projectName"]],
                             ensure_ascii=False)
            require(key not in cases, f"identité dupliquée : {key}")
            require(t["expectedStatus"] == "passed", f"statut attendu autre que passed : {key}")
            cases[key] = {"file": spec["file"], "line": spec["line"], "column": spec["column"],
                          "title": [*parents, spec["title"]]}
            if not listing:
                results = t["results"]
                require(t["status"] == "expected" and len(results) == 1
                        and results[0]["status"] == "passed"
                        and type(results[0]["retry"]) is int and results[0]["retry"] == 0,
                        f"test absent, inattendu, ignoré ou flaky : {key}")
    stats = report["stats"]
    require(all(type(stats[k]) is int for k in ("expected","skipped","unexpected","flaky")), "statistiques non entières")
    require(stats["unexpected"] == 0 and stats["flaky"] == 0,
            "reporter signale échec/flaky")
    if listing:
        require(stats["expected"] == 0 and stats["skipped"] == len(cases), "inventaire reporter incohérent")
    else:
        require(stats["expected"] == len(cases) and stats["skipped"] == 0,
                "statistiques reporter incohérentes")
    require(bool(cases), "reporter vide")
    return cases


def inventory(report):
    return report_cases(report, listing=True)


def check_results(expected, reports, merged):
    require(len(reports) == planner.SHARD_COUNT, f"{planner.SHARD_COUNT} rapports requis")
    union = {}
    for i, report in enumerate(reports, 1):
        for key, case in report_cases(report, listing=False).items():
            require(key not in union, f"shard {i} : duplicata {key}")
            require(planner.canonical(expected.get(key)) == planner.canonical(case), f"shard {i} : test inconnu/modifié {key}")
            union[key] = case
    require(planner.canonical(union) == planner.canonical(expected), f"union incomplète ({len(union)}/{len(expected)})")
    require(planner.canonical(report_cases(merged, listing=False, merged=True)) == planner.canonical(expected), "rapport fusionné incomplet/différent")


def require_jobs(build, shards):
    require(build == shards == "success", f"jobs build/shards non verts : {build}/{shards}")


def partition(expected):
    return planner.plan(expected, read(Path(__file__).with_name("history.json")))


def partition_stamp(expected):
    p = partition(expected)
    return {"schema": "lpt-v1", "plan_sha256": planner.digest(p),
            "history_sha256": p["history_sha256"],
            "lanes": [{"shard": x["shard"], "cases": x["cases"],
                       "inventory_sha256": x["inventory_sha256"]} for x in p["lanes"]]}


def check_lane_listing(expected, plan, shard, raw):
    require(type(shard) is int and shard in planner.SHARDS, "lot invalide")
    actual = inventory(planner.decode_json(raw))
    wanted = planner.subset(expected, set(plan["lanes"][shard-1]["files"]))
    require(planner.canonical(actual) == planner.canonical(wanted), "listing natif du lot différent")


def check_lane_results(expected, plan, shard, report):
    require(type(shard) is int and shard in planner.SHARDS, "lot invalide")
    actual = report_cases(report,listing=False)
    wanted = planner.subset(expected, set(plan["lanes"][shard-1]["files"]))
    require(planner.canonical(actual) == planner.canonical(wanted), "résultats du lot différents")


def shard_proof(root, stamp, shard, bundle_sha, listing_raw):
    expected = inventory(read(root/"inventory.json"))
    check_lane_listing(expected, partition(expected), shard, listing_raw)
    return {"shard":shard,"archive_sha256":bundle_sha,"source":stamp["source"],
            "seal_sha256":sha(root/"seal.json"),
            "partition_sha256":stamp["partition"]["plan_sha256"],
            "listing_sha256":hashlib.sha256(listing_raw).hexdigest()}


def run_lane(root, stamp, shard, listing_path):
    expected=inventory(read(root/"inventory.json"))
    p=partition(expected)
    selectors=p["lanes"][shard-1]["selectors"]
    require(not listing_path.exists() and not listing_path.is_symlink(),"listing déjà présent")
    env={**os.environ,"PLAYWRIGHT_JSON_OUTPUT_FILE":str(listing_path.resolve())}
    env.pop("PLAYWRIGHT_BLOB_OUTPUT_FILE",None)
    subprocess.run(["npm","run","e2e","--","--list","--workers=1","--forbid-only","--reporter=json",*selectors],env=env,check=True)
    check_lane_listing(expected,p,shard,listing_path.read_bytes())
    subprocess.run(["npm","run","e2e","--","--workers=1","--forbid-only","--reporter=list,json,blob",*selectors],check=True)


def seal(root, source, count=None, files=None):
    expected = inventory(read(root/"inventory.json"))
    count = len(expected) if count is None else count
    files = len({t["file"] for t in expected.values()}) if files is None else files
    require(len(expected) == count, f"inventaire inattendu : {len(expected)} au lieu de {count}")
    require(len({t["file"] for t in expected.values()}) == files, "nombre de fichiers spec différent")
    write(root/"seal.json", {"source":source, "inventory_sha256":sha(root/"inventory.json"),
                             "dist":manifest(root/"dist"), "count":count, "files":files,
                             "partition":partition_stamp(expected)})


def verify(root, source):
    stamp = read(root/"seal.json")
    require(source == stamp["source"], "provenance incorrecte")
    require(sha(root/"inventory.json") == stamp["inventory_sha256"], "inventaire altéré")
    require(manifest(root/"dist") == stamp["dist"], "manifeste dist différent")
    expected = inventory(read(root/"inventory.json"))
    require(len(expected) == stamp["count"], "inventaire incomplet")
    require(len({t["file"] for t in expected.values()}) == stamp["files"], "fichiers spec incomplets")
    require(planner.canonical(stamp.get("partition")) == planner.canonical(partition_stamp(expected)), "partition absente ou différente")
    return stamp


def git(*args):
    return subprocess.check_output(["git",*args], text=True).strip()


def source():
    head = git("rev-parse","HEAD")
    require(head == os.environ["GITHUB_SHA"], "checkout != github.sha")
    return {"commit":head, "tree":git("rev-parse","HEAD^{tree}"),
            "lock": sha(Path("package-lock.json")),
            "run":os.environ["GITHUB_RUN_ID"],"attempt":os.environ["GITHUB_RUN_ATTEMPT"]}


def gate(root, reports, merged, build, shards, bundle_sha):
    require_jobs(build, shards)
    src = source()
    stamp = verify(root,src)
    expected=inventory(read(root/"inventory.json"))
    p=partition(expected)
    names = {f"duskvarn-result-{src['attempt']}-{i}" for i in planner.SHARDS}
    require(reports.is_dir() and not reports.is_symlink(), "répertoire rapports absent/symbolique")
    entries = list(reports.iterdir())
    require({d.name for d in entries} == names and
            all(d.is_dir() and not d.is_symlink() for d in entries),
            "ensemble des rapports de cette tentative différent")
    results = []
    for i in planner.SHARDS:
        d = reports/f"duskvarn-result-{src['attempt']}-{i}"
        proof = read(d/"proof.json")
        require(planner.canonical(proof) == planner.canonical(shard_proof(root,stamp,i,bundle_sha,(d/"listing.json").read_bytes())), f"preuve shard {i} différente")
        result=read(d/"results.json")
        check_lane_results(expected,p,i,result)
        results.append(result)
    expected=inventory(read(root/"inventory.json"))
    check_results(expected,results,read(merged))
    counts = [len(report_cases(r,listing=False)) for r in results]
    durations = [round(r["stats"]["duration"]/1000) for r in results]
    print(f"Gate vert : {sum(counts)}/{len(expected)}, {counts}, durées navigateur {durations}s ; 0 flaky/skip/fail")
    return sha(root/"seal.json")


def check_pages(root, expected_source, verified_seal, event, ref):
    require(event == "push" and ref == "refs/heads/main", "Pages réservé à main")
    verify(root, expected_source)
    require(sha(root/"seal.json") == verified_seal, "sceau différent du gate")
    require("build.txt" not in manifest(root/"dist") and "SHA256SUMS" not in manifest(root/"dist"),
            "métadonnées Pages déjà présentes")


def require_head(expected, actual):
    require(expected == actual, "main a avancé : déploiement obsolète refusé")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    cmds = parser.add_subparsers(dest="action",required=True)
    s = cmds.add_parser("seal")
    s.add_argument("root",type=Path)
    s.add_argument("--count",type=int)
    s.add_argument("--files",type=int)
    v=cmds.add_parser("verify")
    v.add_argument("root",type=Path)
    v.add_argument("--proof",type=Path)
    v.add_argument("--shard",type=int,choices=planner.SHARDS)
    v.add_argument("--archive-sha")
    v.add_argument("--listing",type=Path)
    l=cmds.add_parser("lane")
    l.add_argument("root",type=Path)
    l.add_argument("--shard",type=int,choices=planner.SHARDS,required=True)
    l.add_argument("--listing",type=Path,required=True)
    g=cmds.add_parser("gate")
    g.add_argument("root",type=Path)
    g.add_argument("reports",type=Path)
    g.add_argument("merged",type=Path)
    g.add_argument("--build",required=True)
    g.add_argument("--shards",required=True)
    g.add_argument("--archive-sha",required=True)
    g.add_argument("--github-output",type=Path)
    p=cmds.add_parser("pages")
    p.add_argument("root",type=Path)
    p.add_argument("--verified-seal",required=True)
    h=cmds.add_parser("require-head")
    h.add_argument("--actual",required=True)
    j=cmds.add_parser("require-jobs")
    j.add_argument("--build",required=True)
    j.add_argument("--shards",required=True)
    a=parser.parse_args()
    if a.action=="seal":
        seal(a.root,source(),a.count,a.files)
    elif a.action=="verify":
        stamp=verify(a.root,source())
        print(f"Dist vérifié : {len(stamp['dist'])} fichiers, {stamp['count']} tests inventoriés")
        if a.proof:
            require(a.shard and a.archive_sha and a.listing,"preuve sans numéro de shard / archive / listing")
            write(a.proof,shard_proof(a.root,stamp,a.shard,a.archive_sha,a.listing.read_bytes()))
    elif a.action=="lane":
        run_lane(a.root,verify(a.root,source()),a.shard,a.listing)
    elif a.action=="gate":
        seal_sha=gate(a.root,a.reports,a.merged,a.build,a.shards,a.archive_sha)
        if a.github_output:
            with a.github_output.open("a") as f: f.write(f"seal_sha={seal_sha}\n")
    elif a.action=="pages":
        check_pages(a.root,source(),a.verified_seal,os.environ["GITHUB_EVENT_NAME"],os.environ["GITHUB_REF"])
    elif a.action=="require-head":
        require_head(os.environ["GITHUB_SHA"],a.actual)
    elif a.action=="require-jobs":
        require_jobs(a.build,a.shards)


if __name__=="__main__":
    try:
        main()
    except (ValueError, KeyError, TypeError, OSError, subprocess.CalledProcessError) as exc:
        print(f"Gate CI refusé : {exc}",file=sys.stderr)
        sys.exit(1)
