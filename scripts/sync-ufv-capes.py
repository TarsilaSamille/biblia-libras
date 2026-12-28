#!/usr/bin/env python3
"""Gera src/data/ufv-capes-terms.json a partir do CSV público do Dicionário CAPES/UFV.

Fontes e licenças:
- Índice de links (MIT): https://github.com/Malta-Lab/ISLR_LIBRAS
  (video_downloads/links_videos_ufv.csv)
- Vídeos (CC BY-NC-SA): Dicionário Online Libras-Português — CEAD/UFV / CAPES
  https://sistemas.cead.ufv.br/capes/dicionario/

Não baixa nem redistribui os MP4s; apenas referencia as URLs públicas HTTPS da UFV.
"""

from __future__ import annotations

import csv
import io
import json
import re
import unicodedata
import urllib.request
from pathlib import Path

CSV_URL = (
    "https://raw.githubusercontent.com/Malta-Lab/ISLR_LIBRAS/"
    "main/video_downloads/links_videos_ufv.csv"
)
ROOT = Path(__file__).resolve().parent.parent
OUT_PATH = ROOT / "src" / "data" / "ufv-capes-terms.json"
TPS_PATH = ROOT / "src" / "data" / "glossary-terms.json"
UFSC_PATH = ROOT / "src" / "data" / "signbank-ufsc-terms.json"

STOP_FORMS = {
    "a", "o", "e", "de", "do", "da", "dos", "das", "em", "no", "na", "nos", "nas",
    "ao", "aos", "as", "os", "um", "uma", "uns", "umas", "ou", "se", "me", "te",
    "eu", "tu", "ele", "ela", "que", "com", "por", "para", "pelo", "pela", "mas",
    "nem", "sem", "sob", "num", "numa", "ja", "so", "ate", "ai", "la", "ca", "va",
    "to", "ta", "ne", "ex", "sr", "sra", "dr", "dra",
}

ALLOWED_HOST = "https://sistemas.cead.ufv.br/"


def norm(text: str) -> str:
    nfd = unicodedata.normalize("NFD", text)
    plain = "".join(ch for ch in nfd if unicodedata.category(ch) != "Mn")
    return re.sub(r"\s+", " ", plain).strip().lower()


def clean_term(raw: str) -> str:
    s = re.sub(r"[\s_-]*\d+$", "", raw.strip())
    s = re.sub(r"\s*\([^)]*\)\s*", " ", s)
    s = re.sub(r"\s*[_/]\s*", " ", s)
    s = re.sub(r"\s+", " ", s).strip(" -.,;:")
    return s


def display_case(term: str) -> str:
    if not term:
        return term
    if term.isupper() or term.islower():
        return term[:1].upper() + term[1:].lower()
    return term


def slugify(text: str) -> str:
    s = re.sub(r"[^a-z0-9]+", "-", norm(text)).strip("-")
    return s or "termo"


def load_csv(local_fallback: Path | None = None) -> str:
    if local_fallback and local_fallback.exists():
        return local_fallback.read_text(encoding="utf-8")
    req = urllib.request.Request(CSV_URL, headers={"User-Agent": "biblia-libras-sync/1.0"})
    with urllib.request.urlopen(req, timeout=20) as resp:
        return resp.read().decode("utf-8", errors="replace")


def main() -> None:
    tmp_csv = Path("/tmp/ufv_capes.csv")
    csv_text = load_csv(tmp_csv if tmp_csv.exists() else None)
    rows = list(csv.DictReader(io.StringIO(csv_text)))

    tps_terms = json.loads(TPS_PATH.read_text(encoding="utf-8"))
    tps_forms: set[str] = set()
    case_sensitive_forms: set[str] = set()
    for item in tps_terms:
        n_term = norm(item["term"])
        tps_forms.add(n_term)
        if item.get("caseSensitive"):
            case_sensitive_forms.add(n_term)
        for mf in item.get("matchForms", []):
            n_mf = norm(mf)
            tps_forms.add(n_mf)
            if item.get("caseSensitive"):
                case_sensitive_forms.add(n_mf)

    ufsc_forms: set[str] = set()
    if UFSC_PATH.exists():
        for item in json.loads(UFSC_PATH.read_text(encoding="utf-8")):
            for mf in item.get("matchForms", []):
                ufsc_forms.add(norm(mf))

    by_norm: dict[str, tuple[str, str]] = {}
    for row in rows:
        raw = (row.get("Palavra") or "").strip()
        link = (row.get("Link") or "").strip()
        if not raw or not link.startswith(ALLOWED_HOST) or not link.lower().endswith(".mp4"):
            continue
        cleaned = clean_term(raw)
        if len(cleaned) < 2 or not re.search(r"[A-Za-zÀ-ÿ]", cleaned):
            continue
        if len(cleaned.split()) > 3:
            continue
        n = norm(cleaned)
        if n in STOP_FORMS or n in case_sensitive_forms or len(n) < 2:
            continue
        if n not in by_norm:
            by_norm[n] = (display_case(cleaned), link)

    entries = []
    new_vs_all = 0
    for n in sorted(by_norm.keys()):
        term, url = by_norm[n]
        letter = norm(term)[:1].upper()
        if not ("A" <= letter <= "Z"):
            continue
        if n not in tps_forms and n not in ufsc_forms:
            new_vs_all += 1
        entries.append(
            {
                "id": f"ufv-{slugify(n)}",
                "term": term,
                "letter": letter,
                "matchForms": [n],
                "videoId": "",
                "videoUrl": url,
                "source": "ufv-capes",
                "context": "Dicionário Libras · CEAD/UFV / CAPES (CC BY-NC-SA)",
            }
        )

    entries.sort(key=lambda e: (e["letter"], norm(e["term"])))
    OUT_PATH.write_text(
        json.dumps(entries, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    print(f"Gerado {OUT_PATH}: {len(entries)} termos ({new_vs_all} inéditos vs TPS+UFSC).")


if __name__ == "__main__":
    main()
