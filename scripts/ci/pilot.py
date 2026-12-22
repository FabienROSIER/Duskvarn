"""Contrôles fail-closed de la recette GitHub, Python stdlib uniquement."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import subprocess
import sys


def require(condition, reason):
    if not condition:
        raise ValueError(reason)


def read(path):
    return json.loads(path.read_text(encoding="utf-8"))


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
                        and results[0]["retry"] == 0,
                        f"test absent, inattendu, ignoré ou flaky : {key}")
    stats = report["stats"]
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
    require(len(reports) == 3, "trois rapports requis")
    union = {}
    for i, report in enumerate(reports, 1):
        for key, case in report_cases(report, listing=False).items():
            require(key not in union, f"shard {i} : duplicata {key}")
            require(expected.get(key) == case, f"shard {i} : test inconnu/modifié {key}")
            union[key] = case
    require(union == expected, f"union incomplète ({len(union)}/{len(expected)})")
    require(report_cases(merged, listing=False, merged=True) == expected, "rapport fusionné incomplet/différent")


def require_jobs(build, shards):
    require(build == shards == "success", f"jobs build/shards non verts : {build}/{shards}")


def seal(root, source, count=None, files=None):
    expected = inventory(read(root/"inventory.json"))
    count = len(expected) if count is None else count
    files = len({t["file"] for t in expected.values()}) if files is None else files
    require(len(expected) == count, f"inventaire inattendu : {len(expected)} au lieu de {count}")
    require(len({t["file"] for t in expected.values()}) == files, "nombre de fichiers spec différent")
    write(root/"seal.json", {"source":source, "inventory_sha256":sha(root/"inventory.json"),
                             "dist":manifest(root/"dist"), "count":count, "files":files})


def verify(root, source):
    stamp = read(root/"seal.json")
    require(source == stamp["source"], "provenance incorrecte")
    require(sha(root/"inventory.json") == stamp["inventory_sha256"], "inventaire altéré")
    require(manifest(root/"dist") == stamp["dist"], "manifeste dist différent")
    expected = inventory(read(root/"inventory.json"))
    require(len(expected) == stamp["count"], "inventaire incomplet")
    require(len({t["file"] for t in expected.values()}) == stamp["files"], "fichiers spec incomplets")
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
    stamp = verify(root,source())
    results = []
    for i in range(1,4):
        d = reports/f"duskvarn-result-{source()['attempt']}-{i}"
        proof = read(d/"proof.json")
        require(proof == {"shard":i, "archive_sha256":bundle_sha, "source":stamp["source"],
                        "seal_sha256":sha(root/"seal.json")}, f"preuve shard {i} différente")
        results.append(read(d/"results.json"))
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
    v.add_argument("--shard",type=int,choices=(1,2,3))
    v.add_argument("--archive-sha")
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
            require(a.shard and a.archive_sha,"preuve sans numéro de shard / archive")
            write(a.proof,{"shard":a.shard,"archive_sha256":a.archive_sha,
                           "source":stamp["source"],"seal_sha256":sha(a.root/"seal.json")})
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
    except (ValueError, KeyError, TypeError, OSError) as exc:
        print(f"Gate CI refusé : {exc}",file=sys.stderr)
        sys.exit(1)
