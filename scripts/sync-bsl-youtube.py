#!/usr/bin/env python3
"""Expand src/data/bsl/glossary-terms.json and src/data/bsl/videos.json from
verified, public, embeddable YouTube BSL videos using ONLY Python 3 stdlib.

Legal rules:
- NEVER scrapes or hotlinks bslsignbank.ucl.ac.uk.
- Verifies EVERY YouTube videoId returns HTTP 200 via the official oEmbed endpoint.
- Parses real chapter timestamps from public YouTube watch pages
  (ytInitialData macroMarkersListItemRenderer / attributedDescriptionBodyText).
- Preserves ALL existing entries in both JSON files.
"""

from __future__ import annotations

import json
import re
import sys
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
GLOSSARY_PATH = ROOT / "src" / "data" / "bsl" / "glossary-terms.json"
VIDEOS_PATH = ROOT / "src" / "data" / "bsl" / "videos.json"

HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 "
        "(KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
    ),
    "Accept-Language": "en-US,en;q=0.9",
    "Cookie": "CONSENT=YES+cb.20210328-17-p0.en+FX+999",
}

# Verified BSL compilation & topic videos with chapter timestamps.
# Format: (videoId, source_slug, context_label, split_mode)
#   split_mode:
#     "single" -> one entry per chapter
#     "pair"   -> split "WordA - WordB" opposites into separate A-Z entries
#     "comma"  -> split comma-separated word lists in each chapter
#     "space"  -> split whitespace-separated short words when appropriate
GLOSSARY_SOURCES: list[tuple[str, str, str, str]] = [
    ("lmbvHqjiMGc", "commanding-hands", "Commanding Hands · 100 Opposites in BSL", "pair"),
    ("cSb6zeDPjLY", "commanding-hands", "Commanding Hands · 50 Quick & Easy Signs", "single"),
    ("gMNHvXSW4iE", "commanding-hands", "Commanding Hands · 100 Basic Signs", "single"),
    ("zkUSXiNU66s", "commanding-hands", "Commanding Hands · Another 100 Basic Signs", "comma"),
    ("lnqEBG_2ikM", "commanding-hands", "Commanding Hands · 250+ Basic BSL Signs", "single"),
    ("07KG48ADhO8", "commanding-hands", "Commanding Hands · Health & Medical Signs", "single"),
    ("hGBSnBXAilc", "commanding-hands", "Commanding Hands · Family Members", "single"),
    ("BQs4mtZKPF8", "commanding-hands", "Commanding Hands · Time Vocabulary", "single"),
    ("uNuvtfkdMlA", "commanding-hands", "Commanding Hands · Christmas Vocabulary", "single"),
    ("J6gTygljEkk", "commanding-hands", "Commanding Hands · Easter Signs", "single"),
    ("Iz3h3B5jBz8", "commanding-hands", "Commanding Hands · Greetings & Manners", "single"),
    ("5HxLBsyvdgc", "commanding-hands", "Commanding Hands · Positive Signs", "single"),
    ("32D9rS27Snw", "commanding-hands", "Commanding Hands · Useful Everyday Signs", "single"),
    ("KCaBmBAzyzo", "commanding-hands", "Commanding Hands · Everyday Phrases", "single"),
    ("rY0B2lePTLE", "commanding-hands", "Commanding Hands · Seasonal Vocabulary", "single"),
    ("i-IF86y1z1k", "commanding-hands", "Commanding Hands · Colours", "single"),
    ("n09Rb3OTKfw", "commanding-hands", "Commanding Hands · Greetings & Manners", "single"),
    ("AEJuq2dXtug", "commanding-hands", "Commanding Hands · Days of the Week", "single"),
    ("VcsBboh0IW4", "commanding-hands", "Commanding Hands · Time", "single"),
    ("0A0o8DErenc", "commanding-hands", "Commanding Hands · Family Signs", "single"),
    ("IUUbnltlBU0", "commanding-hands", "Commanding Hands · Questions", "single"),
    ("nKgveRTPWd8", "commanding-hands", "Commanding Hands · 10 Useful Signs", "single"),
    ("Dbravu_XSDM", "commanding-hands", "Commanding Hands · Activities", "single"),
    ("hDIEIH5hr4U", "jessica-kellgren-fozard", "Jessica Kellgren-Fozard · Weather (BSL)", "single"),
    ("ae2QZRYOat4", "ndcs", "National Deaf Children's Society · Christianity", "single"),
    ("6OwAEMxHcSI", "commanding-hands", "Commanding Hands · Identity Signs", "single"),
    ("JJxCn_nv1yY", "commanding-hands", "Commanding Hands · Directional Verbs", "single"),
    ("Tcyd-5vtYpI", "commanding-hands", "Commanding Hands · Handshape Signs", "single"),
]

# Additional verified HTTP 200 BSL Bible passage videos to merge into videos.json.
NEW_BIBLE_VIDEOS: list[dict] = [
    {
        "source": "bsl-community",
        "bookId": 9,
        "book": "1sm",
        "chapter": 1,
        "verseStart": 1,
        "verseEnd": 28,
        "label": "Ch. 1",
        "title": "1 Samuel 1 — BSL (Westminster Baptist Church)",
        "playlistId": "",
        "videoId": "-3loQYqfgTA",
    },
    {
        "source": "bsl-community",
        "bookId": 18,
        "book": "jó",
        "chapter": 9,
        "verseStart": 2,
        "verseEnd": 2,
        "label": "9:2",
        "title": "Job 9:2 — How Should Man Be Just with God? — BSL (Westminster Baptist Church)",
        "playlistId": "",
        "videoId": "GGxFQZ1Hgfg",
    },
    {
        "source": "bsl-community",
        "bookId": 19,
        "book": "sl",
        "chapter": 15,
        "verseStart": 1,
        "verseEnd": 5,
        "label": "Ch. 15",
        "title": "Psalm 15 — Who Is This Man? — BSL (Westminster Baptist Church)",
        "playlistId": "",
        "videoId": "9yXIoQNd4rI",
    },
    {
        "source": "bsl-community",
        "bookId": 19,
        "book": "sl",
        "chapter": 128,
        "verseStart": 1,
        "verseEnd": 6,
        "label": "Ch. 128",
        "title": "Psalm 128 — BSL (Westminster Baptist Church)",
        "playlistId": "",
        "videoId": "ATtSj6nl8pY",
    },
    {
        "source": "bsl-community",
        "bookId": 19,
        "book": "sl",
        "chapter": 129,
        "verseStart": 1,
        "verseEnd": 8,
        "label": "Ch. 129",
        "title": "Psalm 129 — BSL (Westminster Baptist Church)",
        "playlistId": "",
        "videoId": "-HWORZ-Dk18",
    },
    {
        "source": "bsl-community",
        "bookId": 19,
        "book": "sl",
        "chapter": 130,
        "verseStart": 1,
        "verseEnd": 8,
        "label": "Ch. 130",
        "title": "Psalm 130 — BSL (Westminster Baptist Church)",
        "playlistId": "",
        "videoId": "ml0vhxjp1VE",
    },
    {
        "source": "bsl-community",
        "bookId": 19,
        "book": "sl",
        "chapter": 132,
        "verseStart": 1,
        "verseEnd": 18,
        "label": "Ch. 132",
        "title": "Psalm 132 — BSL (Westminster Baptist Church)",
        "playlistId": "",
        "videoId": "as90lqphHFo",
    },
    {
        "source": "bsl-community",
        "bookId": 19,
        "book": "sl",
        "chapter": 133,
        "verseStart": 1,
        "verseEnd": 3,
        "label": "Ch. 133",
        "title": "Psalm 133 — BSL (Westminster Baptist Church)",
        "playlistId": "",
        "videoId": "0GeSfpg-B0c",
    },
    {
        "source": "bsl-community",
        "bookId": 23,
        "book": "is",
        "chapter": 22,
        "verseStart": 15,
        "verseEnd": 25,
        "label": "22:15–25",
        "title": "Isaiah 22:15–25 — Two Nails and a Sure Place — BSL (Westminster Baptist Church)",
        "playlistId": "",
        "videoId": "nPZ18j7_iPc",
    },
    {
        "source": "bsl-community",
        "bookId": 43,
        "book": "jo",
        "chapter": 20,
        "verseStart": 1,
        "verseEnd": 18,
        "label": "20:1–18",
        "title": "John 20:1–18 — BSL & English (Rev Mark Smith)",
        "playlistId": "",
        "videoId": "XsAncZ93twk",
    },
    {
        "source": "bsl-community",
        "bookId": 57,
        "book": "fm",
        "chapter": 1,
        "verseStart": 4,
        "verseEnd": 5,
        "label": "1:4–5",
        "title": "Philemon 4–5 — The Marks of a Christian — BSL (Deaf Bible Fellowship)",
        "playlistId": "",
        "videoId": "Ip-ZxdEABVM",
    },
    {
        "source": "bsl-community",
        "bookId": 66,
        "book": "ap",
        "chapter": 20,
        "verseStart": 11,
        "verseEnd": 15,
        "label": "20:11–15",
        "title": "Revelation 20:11–15 — One Day... — BSL (CFC Sign Language Community)",
        "playlistId": "",
        "videoId": "IKf4Pzz-MZ4",
    },
]

SKIP_RE = re.compile(
    r"^(intro|introduction|outro|subscribe|summary|quiz|conclusion|ending|finish up|"
    r"vocabulary|example conversation|recap|thanks|thank you for watching|sign off|"
    r"goodbyes?|like and subscribe|bonus|wrap up|end|chapter \d+|part \d+|"
    r"how to sign|welcome|about|patreon|support|membership|links?|resources?|"
    r"disclaimer|regional variations?|british sign language animals|"
    r"using non-manual|what is)\b",
    re.IGNORECASE,
)


def parse_timestamp(ts: str) -> int:
    parts = [int(p) for p in ts.strip().split(":")]
    if len(parts) == 2:
        return parts[0] * 60 + parts[1]
    if len(parts) == 3:
        return parts[0] * 3600 + parts[1] * 60 + parts[2]
    return 0


def oembed_verify(video_id: str) -> dict | None:
    url = f"https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v={video_id}&format=json"
    req = urllib.request.Request(url, headers={"User-Agent": HEADERS["User-Agent"]})
    try:
        with urllib.request.urlopen(req, timeout=12) as resp:
            if resp.status == 200:
                return json.loads(resp.read().decode("utf-8", "replace"))
    except (urllib.error.URLError, urllib.error.HTTPError, json.JSONDecodeError, TimeoutError):
        return None
    return None


def fetch_chapters(video_id: str) -> tuple[list[tuple[int, str]], int | None]:
    """Fetch public YouTube watch page and extract (start_seconds, title) chapters."""
    url = f"https://www.youtube.com/watch?v={video_id}"
    req = urllib.request.Request(url, headers=HEADERS)
    html = urllib.request.urlopen(req, timeout=20).read().decode("utf-8", "replace")

    duration: int | None = None
    dur_m = re.search(r'"lengthSeconds":"(\d+)"', html)
    if dur_m:
        duration = int(dur_m.group(1))

    markers: list[tuple[int, str]] = []
    m = re.search(r"var ytInitialData = (\{.*?\});</script>", html)
    if m:
        try:
            data = json.loads(m.group(1))

            def walk(obj: object) -> None:
                if isinstance(obj, dict):
                    if "macroMarkersListItemRenderer" in obj:
                        r = obj["macroMarkersListItemRenderer"]
                        t_txt = r.get("title", {}).get("simpleText", "").strip()
                        tm = r.get("timeDescription", {}).get("simpleText", "").strip()
                        if t_txt and tm and re.match(r"^\d{1,2}:\d{2}(?::\d{2})?$", tm):
                            markers.append((parse_timestamp(tm), t_txt))
                    for v in obj.values():
                        walk(v)
                elif isinstance(obj, list):
                    for v in obj:
                        walk(v)

            walk(data)
        except json.JSONDecodeError:
            pass

    desc_chapters: list[tuple[int, str]] = []
    dm = re.search(r'"attributedDescriptionBodyText":\{"content":"((?:\\.|[^"\\])*)"', html)
    if not dm:
        dm = re.search(r'"attributedDescription":\{"content":"((?:\\.|[^"\\])*)"', html)
    if dm:
        try:
            desc = json.loads('"' + dm.group(1) + '"')
            for tm, label in re.findall(r"(?m)^[^\w\n]*(\d{1,2}:\d{2}(?::\d{2})?)\s+(.+)$", desc):
                desc_chapters.append((parse_timestamp(tm), label.strip()))
        except json.JSONDecodeError:
            pass

    chosen = markers if len(markers) >= len(desc_chapters) else desc_chapters
    # Deduplicate by start timestamp while preserving order
    seen_ts: set[int] = set()
    unique: list[tuple[int, str]] = []
    for sec, title in sorted(chosen, key=lambda x: x[0]):
        if sec in seen_ts:
            continue
        seen_ts.add(sec)
        unique.append((sec, title))
    return unique, duration


def clean_term(raw: str) -> str:
    s = raw.strip()
    # Strip leading chapter numbers like "1..Movie", "12. Apple", "3) Water"
    s = re.sub(r"^\d+[\.\)\-:\s]+", "", s).strip()
    # Strip trailing parenthetical notes like "(1)", "(alt)", "(BSL)"
    s = re.sub(r"\s*\([^)]*\)\s*$", "", s).strip()
    # Strip trailing punctuation
    s = re.sub(r"[\s\.,;:!]+$", "", s).strip()
    # Normalize spaces
    s = re.sub(r"\s+", " ", s)
    if not s:
        return ""
    # Title-case only if ALL CAPS or all lowercase
    if s.isupper() or s.islower():
        # Preserve short acronyms? Keep simple clean title case
        s = " ".join(
            w.capitalize() if not w.startswith("'") else w
            for w in s.split(" ")
        )
    return s


def norm_form(text: str) -> str:
    s = text.lower().strip()
    s = re.sub(r"[^\w\s'-]", " ", s)
    s = re.sub(r"\s+", " ", s).strip(" -'")
    return s


def letter_of(term: str) -> str:
    for ch in term:
        if "a" <= ch.lower() <= "z":
            return ch.upper()
    return "#"


def expand_chapter_terms(raw_title: str, split_mode: str) -> list[str]:
    title = raw_title.strip()
    if not title or SKIP_RE.search(title):
        return []
    # Strip leading numbering before checking split
    title = re.sub(r"^\d+[\.\)\-:\s]+", "", title).strip()
    if not title or SKIP_RE.search(title):
        return []

    if split_mode == "pair":
        parts = [clean_term(p) for p in re.split(r"\s+[-–—/]\s+", title)]
        return [p for p in parts if len(p) >= 2 and not SKIP_RE.search(p)]
    if split_mode == "comma":
        parts = [clean_term(p) for p in title.split(",")]
        return [p for p in parts if len(p) >= 2 and not SKIP_RE.search(p)]
    cleaned = clean_term(title)
    if len(cleaned) < 2 or SKIP_RE.search(cleaned):
        return []
    return [cleaned]


def match_forms_for(term: str) -> list[str]:
    forms: list[str] = []
    # If term contains " / ", index each side too
    for part in re.split(r"\s*/\s*", term):
        nf = norm_form(part)
        if len(nf) >= 2 and nf not in forms:
            forms.append(nf)
    # Also strip trailing question mark / exclamation already done in norm_form
    full = norm_form(term)
    if len(full) >= 2 and full not in forms:
        forms.append(full)
    return forms


def main() -> None:
    existing_glossary: list[dict] = json.loads(GLOSSARY_PATH.read_text(encoding="utf-8"))
    existing_ids = {e["id"] for e in existing_glossary}
    existing_vid_term = {
        (e["videoId"], e["term"].strip().lower()) for e in existing_glossary
    }
    # Preserve every existing entry verbatim
    merged_glossary: list[dict] = list(existing_glossary)
    new_channels: dict[str, str] = {}

    print(f"Loaded {len(existing_glossary)} existing BSL glossary entries.")

    added_total = 0
    for vid, source_slug, context_label, split_mode in GLOSSARY_SOURCES:
        meta = oembed_verify(vid)
        if not meta:
            print(f"SKIP {vid} ({context_label}): oEmbed verification failed")
            continue
        author_name = meta.get("author_name", "")
        author_url = meta.get("author_url", "")
        if author_name and author_url:
            new_channels[author_name] = author_url

        try:
            chapters, duration = fetch_chapters(vid)
        except Exception as exc:
            print(f"WARN {vid} ({context_label}): watch page fetch failed: {exc}")
            continue
        if not chapters:
            print(f"WARN {vid} ({context_label}): no chapters found")
            continue

        added_here = 0
        for idx, (start_sec, raw_title) in enumerate(chapters):
            end_sec: int | None = None
            if idx + 1 < len(chapters):
                next_start = chapters[idx + 1][0]
                if next_start > start_sec:
                    end_sec = next_start
            elif duration and duration > start_sec:
                end_sec = duration

            terms = expand_chapter_terms(raw_title, split_mode)
            if not terms:
                continue

            for sub_idx, term in enumerate(terms):
                # Skip excessively long sentence-like entries (> 55 chars)
                if len(term) > 55:
                    continue
                if (vid, term.lower()) in existing_vid_term:
                    continue
                forms = match_forms_for(term)
                if not forms:
                    continue
                cid = (
                    f"bsl-clip-{vid}-{start_sec}"
                    if len(terms) == 1
                    else f"bsl-clip-{vid}-{start_sec}-{sub_idx + 1}"
                )
                if cid in existing_ids:
                    continue
                entry: dict = {
                    "id": cid,
                    "term": term,
                    "letter": letter_of(term),
                    "matchForms": forms,
                    "videoId": vid,
                    "source": source_slug,
                    "context": context_label,
                    "startSeconds": start_sec,
                }
                if end_sec is not None and end_sec > start_sec:
                    entry["endSeconds"] = end_sec
                merged_glossary.append(entry)
                existing_ids.add(cid)
                existing_vid_term.add((vid, term.lower()))
                added_here += 1
                added_total += 1
        print(f"OK   {vid} ({context_label}): +{added_here} entries from {len(chapters)} chapters")

    # Sort deterministically: letter, lowercase term, videoId, startSeconds
    merged_glossary.sort(
        key=lambda e: (
            e.get("letter", "#"),
            e.get("term", "").lower(),
            e.get("videoId", ""),
            e.get("startSeconds", 0),
        )
    )
    GLOSSARY_PATH.write_text(
        json.dumps(merged_glossary, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    print(f"\nWrote {GLOSSARY_PATH}: {len(merged_glossary)} total entries (+{added_total} new).")

    # Update src/data/bsl/videos.json
    existing_videos: list[dict] = json.loads(VIDEOS_PATH.read_text(encoding="utf-8"))
    existing_video_ids = {v["videoId"] for v in existing_videos}
    merged_videos = list(existing_videos)
    added_vids = 0
    for item in NEW_BIBLE_VIDEOS:
        vid = item["videoId"]
        if vid in existing_video_ids:
            continue
        meta = oembed_verify(vid)
        if not meta:
            print(f"SKIP Bible video {vid}: oEmbed failed")
            continue
        author_name = meta.get("author_name", "")
        author_url = meta.get("author_url", "")
        if author_name and author_url:
            new_channels[author_name] = author_url
        merged_videos.append(item)
        existing_video_ids.add(vid)
        added_vids += 1
        print(f"ADD  Bible video {vid}: {item['title']}")

    merged_videos.sort(
        key=lambda v: (v["bookId"], v["chapter"], v["verseStart"], v["verseEnd"])
    )
    VIDEOS_PATH.write_text(
        json.dumps(merged_videos, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    print(f"Wrote {VIDEOS_PATH}: {len(merged_videos)} total videos (+{added_vids} new).")

    print("\nVerified oEmbed channels used:")
    for name, url in sorted(new_channels.items()):
        print(f"  - {name}: {url}")


if __name__ == "__main__":
    sys.exit(main())
