#!/usr/bin/env python3
"""
Auditoria periódica de vídeos privados/bloqueados no YouTube via oEmbed.
Uso:
  python3 scripts/check-private-videos.py
  python3 scripts/check-private-videos.py --remove
"""
import argparse
import concurrent.futures
import json
import pathlib
import re
import time
import urllib.error
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent / "src" / "data"
JSON_TARGETS = [
    "videos.json",
    "glossary.json",
    "sign-clips.json",
    "glossary-terms.json",
    "felipe-souza-terms.json",
    "hellen-biblia-terms.json",
    "asl/videos.json",
    "bsl/videos.json",
    "bsl/glossary-terms.json",
]
TS_TARGETS = ["course.ts", "kids.ts"]


def collect_ids() -> dict[str, list[str]]:
    by_file: dict[str, list[str]] = {}
    for name in JSON_TARGETS:
        p = ROOT / name
        if not p.exists():
            continue
        txt = p.read_text(encoding="utf-8")
        by_file[name] = sorted(set(re.findall(r'"videoId"\s*:\s*"([A-Za-z0-9_-]{11})"', txt)))
    for name in TS_TARGETS:
        p = ROOT / name
        if not p.exists():
            continue
        txt = p.read_text(encoding="utf-8")
        by_file[name] = sorted(set(re.findall(r"videoId:\s*['\"]([A-Za-z0-9_-]{11})['\"]", txt)))
    return by_file


def check_oembed(vid: str) -> tuple[str, int | str]:
    url = f"https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v={vid}&format=json"
    req = urllib.request.Request(url, headers={"User-Agent": "ScriptoriumLibrasAudit/1.0"})
    try:
        with urllib.request.urlopen(req, timeout=8) as resp:
            return vid, resp.status
    except urllib.error.HTTPError as e:
        return vid, e.code
    except Exception as e:
        return vid, str(e)


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--workers", type=int, default=20)
    parser.add_argument("--remove", action="store_true", help="Remove entradas com HTTP 401/403/404 dos JSONs de glossário")
    args = parser.parse_args()

    by_file = collect_ids()
    all_ids = sorted(set(i for ids in by_file.values() for i in ids))
    print(f"Verificando {len(all_ids)} videoIds únicos via YouTube oEmbed...")

    t0 = time.time()
    bad: dict[str, int | str] = {}
    with concurrent.futures.ThreadPoolExecutor(max_workers=args.workers) as ex:
        for idx, (vid, st) in enumerate(ex.map(check_oembed, all_ids), 1):
            if st != 200:
                bad[vid] = st
            if idx % 1000 == 0:
                print(f"  progresso: {idx}/{len(all_ids)} ({time.time() - t0:.1f}s) problemas={len(bad)}")

    print(f"Concluído em {time.time() - t0:.1f}s. Total com problema: {len(bad)}")
    for fname, ids in by_file.items():
        fbad = [(i, bad[i]) for i in ids if i in bad]
        if fbad:
            print(f"  {fname}: {len(fbad)} problemas -> {fbad[:15]}")
        else:
            print(f"  {fname}: OK ({len(ids)})")

    if args.remove and bad:
        removable_statuses = {401, 403, 404}
        bad_set = {k for k, v in bad.items() if v in removable_statuses}
        for name in ["glossary-terms.json", "felipe-souza-terms.json", "hellen-biblia-terms.json"]:
            p = ROOT / name
            data = json.loads(p.read_text(encoding="utf-8"))
            kept = [x for x in data if x.get("videoId") not in bad_set]
            removed = len(data) - len(kept)
            if removed:
                p.write_text(json.dumps(kept, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
                print(f"  REMOVIDO de {name}: {removed} entradas (restam {len(kept)})")


if __name__ == "__main__":
    main()
