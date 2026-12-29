#!/usr/bin/env python3
"""
Reproducible ASL glossary ingestion script using WLASL v0.3 YouTube sources.

- Only includes YouTube URLs from WLASL v0.3 (never hotlinks external .mp4 files).
- Verifies every candidate YouTube videoId live via YouTube oEmbed (HTTP 200 only).
- Preserves all existing curated (non-wlasl-*) entries in src/data/asl/glossary-terms.json.
- Selects up to 2 verified entries per gloss from distinct clean sources.
- Maps WLASL source "aslu" -> "lifeprint", others -> "asl-community".
- Converts frame_start/frame_end/fps -> startSeconds/endSeconds when applicable.
- Measures BSB English lexical coverage (token % and unique type %) across all 66 books.

Dataset: WLASL v0.3 (https://github.com/dxli94/WLASL)
License: C-UDA 1.0 (Computational Use of Data Agreement, non-commercial educational use)
"""

from __future__ import annotations

import argparse
import collections
import concurrent.futures
import glob
import json
import os
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from typing import Any

YT_ID_RE = re.compile(r"^[A-Za-z0-9_-]{11}$")
TOKEN_RE = re.compile(r"[a-z]+(?:'[a-z]+)?")

# Ordered from cleanest / highest-priority single-sign sources to multi-sign compilations
SOURCE_PRIORITY: list[str] = [
    "aslu",
    "asllex",
    "valencia-asl",
    "nabboud",
    "lillybauer",
    "scott",
    "northtexas",
    "asl5200",
]

SOURCE_RANK: dict[str, int] = {s: i for i, s in enumerate(SOURCE_PRIORITY)}

SOURCE_LABELS: dict[str, tuple[str, str]] = {
    # wlasl_source: (short_label, context_credit)
    "aslu": ("Lifeprint", "Lifeprint / ASLU (via WLASL v0.3)"),
    "asllex": ("ASL-LEX", "ASL-LEX (via WLASL v0.3)"),
    "valencia-asl": ("Valencia ASL", "Valencia ASL (via WLASL v0.3)"),
    "nabboud": ("Nadine Abboud", "Nadine Abboud (via WLASL v0.3)"),
    "lillybauer": ("Lilly Bauer", "Lilly Bauer (via WLASL v0.3)"),
    "scott": ("Scott", "Scott ASL (via WLASL v0.3)"),
    "northtexas": ("UNT", "UNT / North Texas (via WLASL v0.3)"),
    "asl5200": ("ASL5200", "ASL5200 (via WLASL v0.3)"),
}

USER_AGENT = "biblia-libras-wlasl-sync/1.0 (+https://github.com/TarsilaSamille/biblia-libras)"


def extract_youtube_id(url: str) -> str | None:
    if not url or ("youtube.com" not in url and "youtu.be" not in url):
        return None
    try:
        parsed = urllib.parse.urlparse(url.strip())
    except ValueError:
        return None
    host = parsed.netloc.lower()
    vid = ""
    if "youtu.be" in host:
        parts = [p for p in parsed.path.split("/") if p]
        if parts:
            vid = parts[0]
    elif "youtube.com" in host:
        if parsed.path.startswith("/watch"):
            qs = urllib.parse.parse_qs(parsed.query)
            vals = qs.get("v")
            if vals:
                vid = vals[0]
        elif parsed.path.startswith("/embed/") or parsed.path.startswith("/shorts/"):
            parts = [p for p in parsed.path.split("/") if p]
            if len(parts) >= 2:
                vid = parts[1]
    if vid and YT_ID_RE.match(vid):
        return vid
    return None


def check_oembed(video_id: str, timeout: float = 8.0) -> tuple[str, int]:
    """Check YouTube oEmbed endpoint. Returns (video_id, http_status or 0 on error)."""
    oembed_url = (
        "https://www.youtube.com/oembed"
        f"?url=https://www.youtube.com/watch?v={video_id}&format=json"
    )
    req = urllib.request.Request(oembed_url, headers={"User-Agent": USER_AGENT})
    for attempt in range(2):
        try:
            with urllib.request.urlopen(req, timeout=timeout) as resp:
                status = getattr(resp, "status", 200)
                return video_id, int(status)
        except urllib.error.HTTPError as e:
            if e.code in (429, 500, 502, 503, 504) and attempt == 0:
                time.sleep(0.5)
                continue
            return video_id, int(e.code)
        except Exception:
            if attempt == 0:
                time.sleep(0.3)
                continue
            return video_id, 0
    return video_id, 0


def normalize_term(text: str) -> str:
    return re.sub(r"\s+", " ", text.strip().lower())


def base_term_for_dedup(term: str) -> str:
    # Strip trailing parenthetical source tag like " (LHTS)" or " (ASL-LEX)"
    return normalize_term(re.sub(r"\s*\([^)]*\)\s*$", "", term))


def format_display_term(gloss: str) -> str:
    cleaned = re.sub(r"\s+", " ", gloss.strip())
    if not cleaned:
        return cleaned
    return cleaned[0].upper() + cleaned[1:]


def get_letter(term: str) -> str:
    for ch in term:
        if ch.isalpha():
            return ch.upper()
    return "#"


def compute_segment_seconds(inst: dict[str, Any]) -> tuple[int | None, int | None]:
    fps = inst.get("fps") or 25
    try:
        fps = float(fps)
    except (TypeError, ValueError):
        fps = 25.0
    if fps <= 0:
        fps = 25.0

    frame_start = inst.get("frame_start")
    frame_end = inst.get("frame_end")
    try:
        fs = int(frame_start) if frame_start is not None else 1
    except (TypeError, ValueError):
        fs = 1
    try:
        fe = int(frame_end) if frame_end is not None else -1
    except (TypeError, ValueError):
        fe = -1

    start_sec: int | None = None
    end_sec: int | None = None

    if fs > 1:
        start_sec = max(0, int(round((fs - 1) / fps)))
    if fe > 0:
        computed_end = int(round(fe / fps))
        if computed_end > (start_sec or 0):
            end_sec = computed_end
        elif start_sec is not None:
            end_sec = start_sec + 1

    return start_sec, end_sec


def english_lookup_candidates(word: str) -> list[str]:
    """Mirror of basic English stemming from src/lib/glossaryMatcher.ts for coverage measurement."""
    out: list[str] = []
    w = word.lower()
    if len(w) <= 2:
        return out
    if w.endswith("ies") and len(w) > 4:
        out.append(w[:-3] + "y")
    if w.endswith("es") and len(w) > 3:
        out.append(w[:-2])
    if w.endswith("s") and not w.endswith("ss") and len(w) > 2:
        out.append(w[:-1])
    if w.endswith("ied") and len(w) > 4:
        out.append(w[:-3] + "y")
    if w.endswith("ed") and len(w) > 3:
        out.append(w[:-2])
        out.append(w[:-1])
        if len(w) > 4 and w[-3] == w[-4]:
            out.append(w[:-3])
    if w.endswith("ing") and len(w) > 4:
        stem = w[:-3]
        out.append(stem)
        out.append(stem + "e")
        if len(stem) > 2 and stem[-1] == stem[-2]:
            out.append(stem[:-1])
    if w.endswith("ly") and len(w) > 4:
        out.append(w[:-2])
    if w.endswith("er") and len(w) > 4:
        out.append(w[:-2])
        out.append(w[:-1])
    if w.endswith("est") and len(w) > 5:
        out.append(w[:-3])
        out.append(w[:-2])
    return out


def measure_bsb_coverage(entries: list[dict[str, Any]], bsb_dir: str) -> dict[str, Any]:
    forms: set[str] = set()
    for e in entries:
        for mf in e.get("matchForms", []):
            forms.add(normalize_term(mf))

    token_counts: collections.Counter[str] = collections.Counter()
    files = sorted(glob.glob(os.path.join(bsb_dir, "*.json")))
    for path in files:
        with open(path, encoding="utf-8") as f:
            data = json.load(f)
        if not isinstance(data, dict):
            continue
        for verses in data.values():
            if not isinstance(verses, list):
                continue
            for v in verses:
                text = v.get("t", "") if isinstance(v, dict) else ""
                for tok in TOKEN_RE.findall(text.lower()):
                    token_counts[tok] += 1

    total_tokens = sum(token_counts.values())
    total_types = len(token_counts)
    exact_matched_tokens = 0
    exact_matched_types = 0
    stem_matched_tokens = 0
    stem_matched_types = 0

    for tok, cnt in token_counts.items():
        if tok in forms:
            exact_matched_tokens += cnt
            exact_matched_types += 1
            stem_matched_tokens += cnt
            stem_matched_types += 1
        else:
            cands = english_lookup_candidates(tok)
            if any(c in forms for c in cands):
                stem_matched_tokens += cnt
                stem_matched_types += 1

    return {
        "books": len(files),
        "total_tokens": total_tokens,
        "total_types": total_types,
        "exact_matched_tokens": exact_matched_tokens,
        "exact_token_pct": round(100.0 * exact_matched_tokens / total_tokens, 2) if total_tokens else 0.0,
        "exact_matched_types": exact_matched_types,
        "exact_type_pct": round(100.0 * exact_matched_types / total_types, 2) if total_types else 0.0,
        "stem_matched_tokens": stem_matched_tokens,
        "stem_token_pct": round(100.0 * stem_matched_tokens / total_tokens, 2) if total_tokens else 0.0,
        "stem_matched_types": stem_matched_types,
        "stem_type_pct": round(100.0 * stem_matched_types / total_types, 2) if total_types else 0.0,
    }


def main() -> int:
    parser = argparse.ArgumentParser(description="Sync WLASL v0.3 verified YouTube signs into ASL glossary.")
    parser.add_argument("--wlasl", default="/tmp/wlasl.json", help="Path to WLASL_v0.3.json")
    parser.add_argument("--output", default="src/data/asl/glossary-terms.json", help="Path to ASL glossary JSON")
    parser.add_argument("--bsb-dir", default="public/bible/BSB", help="Path to BSB Bible JSON directory")
    parser.add_argument("--workers", type=int, default=20, help="ThreadPoolExecutor worker count for oEmbed checks")
    parser.add_argument("--max-per-gloss", type=int, default=2, help="Max verified entries to add per gloss")
    args = parser.parse_args()

    if not os.path.exists(args.wlasl):
        print(f"ERROR: WLASL dataset not found at {args.wlasl}", file=sys.stderr)
        return 1

    with open(args.output, encoding="utf-8") as f:
        current_entries: list[dict[str, Any]] = json.load(f)

    # Preserve all existing curated (non-wlasl-*) entries intact
    preserved_entries = [e for e in current_entries if not str(e.get("id", "")).startswith("wlasl-")]
    print(f"Preserved existing curated entries: {len(preserved_entries)}")

    with open(args.wlasl, encoding="utf-8") as f:
        wlasl_data: list[dict[str, Any]] = json.load(f)

    # Collect unique candidate YouTube video IDs from WLASL
    candidate_vids: set[str] = set()
    for item in wlasl_data:
        for inst in item.get("instances", []):
            vid = extract_youtube_id(inst.get("url", ""))
            if vid:
                candidate_vids.add(vid)

    print(f"WLASL glosses: {len(wlasl_data)}")
    print(f"Unique candidate YouTube videoIds to verify via oEmbed: {len(candidate_vids)}")

    t0 = time.time()
    status_by_vid: dict[str, int] = {}
    status_counts: collections.Counter[int] = collections.Counter()

    with concurrent.futures.ThreadPoolExecutor(max_workers=args.workers) as executor:
        futures = [executor.submit(check_oembed, vid) for vid in sorted(candidate_vids)]
        done = 0
        total = len(futures)
        for fut in concurrent.futures.as_completed(futures):
            vid, status = fut.result()
            status_by_vid[vid] = status
            status_counts[status] += 1
            done += 1
            if done % 500 == 0 or done == total:
                elapsed = time.time() - t0
                ok = status_counts[200]
                print(f"  Verified {done}/{total} ({elapsed:.1f}s) — HTTP 200: {ok}, dropped: {done - ok}", flush=True)

    verified_vids = {vid for vid, st in status_by_vid.items() if st == 200}
    dead_count = len(candidate_vids) - len(verified_vids)
    print(f"\noEmbed verification complete in {time.time() - t0:.1f}s")
    print(f"  HTTP 200 verified unique YouTube IDs: {len(verified_vids)}")
    print(f"  Dead/dropped unique YouTube IDs:      {dead_count}")
    print(f"  Status breakdown: {dict(status_counts.most_common())}")

    # Track existing (normalized term, videoId) pairs and IDs to prevent duplicates
    seen_term_vid: set[tuple[str, str]] = set()
    existing_base_terms: set[str] = set()
    seen_ids: set[str] = set()

    for e in preserved_entries:
        seen_ids.add(str(e["id"]))
        bt = base_term_for_dedup(e.get("term", ""))
        existing_base_terms.add(bt)
        seen_term_vid.add((bt, str(e.get("videoId", ""))))
        for mf in e.get("matchForms", []):
            seen_term_vid.add((normalize_term(mf), str(e.get("videoId", ""))))

    new_entries: list[dict[str, Any]] = []
    source_added_counts: collections.Counter[str] = collections.Counter()
    glosses_added = 0

    for item in wlasl_data:
        raw_gloss = item.get("gloss", "")
        norm_gloss = normalize_term(raw_gloss)
        if not norm_gloss:
            continue

        # Collect verified YouTube instances for this gloss
        candidates: list[tuple[tuple[int, int, int], str, str, dict[str, Any]]] = []
        for inst in item.get("instances", []):
            vid = extract_youtube_id(inst.get("url", ""))
            if not vid or vid not in verified_vids:
                continue
            wlasl_src = (inst.get("source") or "unknown").strip().lower()
            rank = SOURCE_RANK.get(wlasl_src, 99)
            fs = inst.get("frame_start") or 1
            fe = inst.get("frame_end") or -1
            is_clipped = 1 if (fs > 1 or fe > 0) else 0
            # Prefer higher-priority clean source, then standalone unclipped videos
            sort_key = (rank, is_clipped, int(inst.get("instance_id") or 0))
            candidates.append((sort_key, wlasl_src, vid, inst))

        if not candidates:
            continue

        candidates.sort(key=lambda x: x[0])

        added_for_gloss = 0
        used_sources_for_gloss: set[str] = set()
        used_vids_for_gloss: set[str] = set()

        for _, wlasl_src, vid, inst in candidates:
            if added_for_gloss >= args.max_per_gloss:
                break
            if vid in used_vids_for_gloss:
                continue
            if (norm_gloss, vid) in seen_term_vid:
                continue
            # For multiple variants per gloss, require distinct sources
            if added_for_gloss > 0 and wlasl_src in used_sources_for_gloss:
                continue

            start_sec, end_sec = compute_segment_seconds(inst)
            short_label, context_credit = SOURCE_LABELS.get(
                wlasl_src, (wlasl_src, f"{wlasl_src} (via WLASL v0.3)")
            )
            entry_source = "lifeprint" if wlasl_src == "aslu" else "asl-community"

            display_term = format_display_term(raw_gloss)
            if added_for_gloss > 0 or norm_gloss in existing_base_terms:
                display_term = f"{display_term} ({short_label})"

            entry_id = f"wlasl-{wlasl_src}-{vid}"
            if start_sec is not None:
                entry_id = f"{entry_id}-{start_sec}"
            if entry_id in seen_ids:
                suffix = 2
                while f"{entry_id}-{suffix}" in seen_ids:
                    suffix += 1
                entry_id = f"{entry_id}-{suffix}"

            entry: dict[str, Any] = {
                "id": entry_id,
                "term": display_term,
                "letter": get_letter(display_term),
                "matchForms": [norm_gloss],
                "videoId": vid,
                "source": entry_source,
                "context": context_credit,
            }
            if start_sec is not None:
                entry["startSeconds"] = start_sec
            if end_sec is not None:
                entry["endSeconds"] = end_sec

            new_entries.append(entry)
            seen_ids.add(entry_id)
            seen_term_vid.add((norm_gloss, vid))
            used_sources_for_gloss.add(wlasl_src)
            used_vids_for_gloss.add(vid)
            source_added_counts[wlasl_src] += 1
            added_for_gloss += 1

        if added_for_gloss > 0:
            glosses_added += 1

    # Merge preserved curated entries FIRST, then new WLASL entries sorted alphabetically by term
    new_entries.sort(key=lambda e: (e["letter"], e["term"].lower(), e["id"]))
    merged = preserved_entries + new_entries

    with open(args.output, "w", encoding="utf-8") as f:
        json.dump(merged, f, ensure_ascii=False, indent=2)
        f.write("\n")

    unique_vids_final = len({e["videoId"] for e in merged})
    print(f"\nMerged glossary written to {args.output}")
    print(f"  Total entries:          {len(merged)} ({len(preserved_entries)} preserved + {len(new_entries)} added from WLASL)")
    print(f"  Glosses added/enriched: {glosses_added}")
    print(f"  Unique videoIds:        {unique_vids_final}")
    print(f"  WLASL entries by source: {dict(source_added_counts.most_common())}")

    if os.path.isdir(args.bsb_dir):
        print("\nMeasuring BSB English lexical coverage (66 books)...")
        cov_before = measure_bsb_coverage(preserved_entries, args.bsb_dir)
        cov_after = measure_bsb_coverage(merged, args.bsb_dir)
        print(f"  BEFORE (preserved {len(preserved_entries)} entries):")
        print(f"    Exact token coverage: {cov_before['exact_matched_tokens']:,}/{cov_before['total_tokens']:,} ({cov_before['exact_token_pct']}%)")
        print(f"    Exact type coverage:  {cov_before['exact_matched_types']:,}/{cov_before['total_types']:,} ({cov_before['exact_type_pct']}%)")
        print(f"    Stem token coverage:  {cov_before['stem_matched_tokens']:,}/{cov_before['total_tokens']:,} ({cov_before['stem_token_pct']}%)")
        print(f"    Stem type coverage:   {cov_before['stem_matched_types']:,}/{cov_before['total_types']:,} ({cov_before['stem_type_pct']}%)")
        print(f"  AFTER (merged {len(merged)} entries):")
        print(f"    Exact token coverage: {cov_after['exact_matched_tokens']:,}/{cov_after['total_tokens']:,} ({cov_after['exact_token_pct']}%)")
        print(f"    Exact type coverage:  {cov_after['exact_matched_types']:,}/{cov_after['total_types']:,} ({cov_after['exact_type_pct']}%)")
        print(f"    Stem token coverage:  {cov_after['stem_matched_tokens']:,}/{cov_after['total_tokens']:,} ({cov_after['stem_token_pct']}%)")
        print(f"    Stem type coverage:   {cov_after['stem_matched_types']:,}/{cov_after['total_types']:,} ({cov_after['stem_type_pct']}%)")

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
