#!/usr/bin/env python3
"""Extrai sinais individuais das playlists bíblicas de Hellen Pereira Lima no YouTube.

Gera src/data/hellen-biblia-terms.json usando apenas metadados públicos (yt-dlp --flat-playlist)
e embute via iframe oficial do YouTube (zero download/re-hospedagem).
"""

from __future__ import annotations

import json
import re
import subprocess
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT_PATH = ROOT / "src" / "data" / "hellen-biblia-terms.json"

PLAYLISTS = [
    ("PLpsSf8_dvPLEPKniyNd5kqL4-pteQYHsd", "Nomes de Deus"),
    ("PLpsSf8_dvPLHSYtwZSNG5fGrX6hRMNx_I", "Verbos"),
    ("PLpsSf8_dvPLEW5nCJJHpmvYLgestZ_kLx", "Verbos dos Conselhos"),
    ("PLpsSf8_dvPLGlTyzDyhyt464N8EjRtssZ", "Adjetivos"),
    ("PLpsSf8_dvPLHDrniw569XUlYTDYRkNsKQ", "Pecados"),
    ("PLpsSf8_dvPLF6o_M6AgmSoI0yILbmZQ4I", "Personagens"),
    ("PLpsSf8_dvPLG6yuI3bfPAtY_OejORgOdq", "Animais"),
    ("PLpsSf8_dvPLF42_NIXH4fH-qp4NFC088b", "Lugares"),
    ("PLpsSf8_dvPLEcL415BpkYlaXoZrtVQxxZ", "Materiais"),
    ("PLpsSf8_dvPLF8ISPvDyqpcUazMeVZ4OjT", "Armas"),
    ("PLpsSf8_dvPLFiOvp8B1NgJ0KbL0wTOYDd", "Funções"),
]


def norm(text: str) -> str:
    nfd = unicodedata.normalize("NFD", text)
    plain = "".join(ch for ch in nfd if unicodedata.category(ch) != "Mn")
    return re.sub(r"\s+", " ", plain).strip().lower()


def clean_title(raw: str) -> str:
    s = raw.strip()
    # Remove prefixos "LIBRAS BÍBLIA - " e sufixos "(Adjetivo/Sentimento)"
    s = re.sub(r"^libras\s+b[ií]blia\s*[-–:]\s*", "", s, flags=re.IGNORECASE)
    s = re.sub(r"^sinal\s+(?:de\s+)?", "", s, flags=re.IGNORECASE)
    s = re.sub(r"\s+em\s+libras\b.*$", "", s, flags=re.IGNORECASE)
    s = re.sub(r"\s*\([^)]*\)\s*", " ", s)
    s = re.sub(r"\s+", " ", s).strip(" -.,;:")
    return s


def extract_forms(cleaned: str) -> tuple[str, list[str]]:
    # Mantém primeiro termo como display; separa pares com "/" ou " x " em matchForms
    display = re.split(r"\s+[xX]\s+|\s*/\s*", cleaned)[0].strip()
    parts = re.split(r"\s*/\s*|\s+[xX]\s+", cleaned)
    forms: list[str] = []
    for p in parts:
        np = norm(p)
        if 2 <= len(np) <= 35 and len(np.split()) <= 3 and np not in forms:
            forms.append(np)
    return display, forms


def main() -> None:
    entries: list[dict] = []
    seen_vid: set[str] = set()

    for pid, cat in PLAYLISTS:
        try:
            out = subprocess.check_output(
                ["yt-dlp", "--flat-playlist", "--print", "%(id)s\t%(duration)s\t%(title)s", f"https://www.youtube.com/playlist?list={pid}"],
                text=True, stderr=subprocess.DEVNULL, timeout=45
            )
        except Exception as exc:
            print(f"WARN {cat} ({pid}): {exc}")
            continue
        added = 0
        for line in out.splitlines():
            parts = line.split("\t", 2)
            if len(parts) != 3:
                continue
            vid, dur, raw_title = parts
            if len(vid) != 11 or vid in seen_vid:
                continue
            if dur.isdigit() and int(dur) > 120:
                continue
            if "louvor" in raw_title.lower() or "devoção" in raw_title.lower():
                continue
            cleaned = clean_title(raw_title)
            if len(cleaned) < 2:
                continue
            display, forms = extract_forms(cleaned)
            if not forms or len(display) < 2:
                continue
            letter = norm(display)[:1].upper()
            if not ("A" <= letter <= "Z"):
                continue
            seen_vid.add(vid)
            entries.append(
                {
                    "id": f"hellen-{vid}",
                    "term": display,
                    "letter": letter,
                    "matchForms": forms,
                    "videoId": vid,
                    "source": "glossario-tps",
                    "context": f"Hellen Pereira Lima · {cat}",
                }
            )
            added += 1
        print(f"OK {cat}: {added} sinais")

    entries.sort(key=lambda e: (e["letter"], norm(e["term"])))
    OUT_PATH.write_text(
        json.dumps(entries, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    print(f"Gerado {OUT_PATH}: {len(entries)} sinais bíblicos de palavra única.")


if __name__ == "__main__":
    main()
