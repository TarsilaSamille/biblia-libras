#!/usr/bin/env python3
"""Extrai sinais individuais do canal Felipe Souza (UCB1XfB-sc_Ferq8R16M6L2w) no YouTube.

Gera src/data/felipe-souza-terms.json usando apenas metadados públicos (yt-dlp --flat-playlist)
e embute via iframe oficial do YouTube (zero download/re-hospedagem).
"""

from __future__ import annotations

import json
import re
import subprocess
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT_PATH = ROOT / "src" / "data" / "felipe-souza-terms.json"
CHANNEL_URL = "https://www.youtube.com/channel/UCB1XfB-sc_Ferq8R16M6L2w/videos"

STOP_FORMS = {
    "a", "o", "e", "de", "do", "da", "dos", "das", "em", "no", "na", "nos", "nas",
    "ao", "aos", "as", "os", "um", "uma", "uns", "umas", "ou", "se", "me", "te",
    "eu", "tu", "ele", "ela", "que", "com", "por", "para", "pelo", "pela", "mas",
    "nem", "sem", "sob", "num", "numa", "ja", "so", "ate", "ai", "la", "ca", "va",
    "to", "ta", "ne", "ex", "sr", "sra", "dr", "dra",
}

SKIP_RE = re.compile(
    r"(\basl\b|lovelibras|live\b|desafio|música|musica|louvor|como\s+fazer|aprenda\s+a|curso\b|aula\b|dica\b|marca\s+de|carro\b|abeced[aá]rio|alfabeto)",
    re.IGNORECASE,
)


def norm(text: str) -> str:
    nfd = unicodedata.normalize("NFD", text)
    plain = "".join(ch for ch in nfd if unicodedata.category(ch) != "Mn")
    return re.sub(r"\s+", " ", plain).strip().lower()


def clean_title(raw: str) -> str | None:
    if SKIP_RE.search(raw):
        return None
    # Só aceita vídeos de vocabulário que mencionem "em Libras" ou "Sinal de"
    if not re.search(r"(em\s+libras|sinal\s+de)", raw, flags=re.IGNORECASE):
        return None
    s = raw.strip()
    s = re.sub(r"^sinal\s+de\s+", "", s, flags=re.IGNORECASE)
    s = re.sub(r"\s+em\s+libras\b.*$", "", s, flags=re.IGNORECASE)
    s = re.sub(r"\s*\([^)]*\)\s*", " ", s)
    s = re.sub(r"\s*#.*$", "", s)
    s = re.sub(r"\s+", " ", s).strip(" -.,;:!?|")
    if len(s) < 2 or len(s) > 60:
        return None
    return s


def extract_forms(cleaned: str) -> tuple[str, list[str]]:
    parts = [p.strip() for p in re.split(r"\s*[/|]\s*", cleaned) if p.strip()]
    display = parts[0] if parts else cleaned
    forms: list[str] = []
    for p in parts:
        np = norm(p)
        if 2 <= len(np) <= 30 and len(np.split()) <= 3 and np not in STOP_FORMS and np not in forms:
            forms.append(np)
    return display, forms


def main() -> None:
    cmd = [
        "yt-dlp",
        "--flat-playlist",
        "--playlist-end", "2000",
        "--print", "%(id)s\t%(duration)s\t%(title)s",
        CHANNEL_URL,
    ]
    out = subprocess.check_output(cmd, text=True, stderr=subprocess.DEVNULL, timeout=180)

    # Evita duplicar videoIds que já estão em TPS/Hellen
    existing_vids: set[str] = set()
    for fn in ("glossary-terms.json", "hellen-biblia-terms.json"):
        p = ROOT / "src" / "data" / fn
        if p.exists():
            for item in json.loads(p.read_text(encoding="utf-8")):
                if item.get("videoId"):
                    existing_vids.add(item["videoId"])

    # Também evita colidir com nomes próprios caseSensitive do TPS
    case_sensitive_forms: set[str] = set()
    tps_p = ROOT / "src" / "data" / "glossary-terms.json"
    if tps_p.exists():
        for item in json.loads(tps_p.read_text(encoding="utf-8")):
            if item.get("caseSensitive"):
                case_sensitive_forms.add(norm(item["term"]))
                for mf in item.get("matchForms", []):
                    case_sensitive_forms.add(norm(mf))

    entries: list[dict] = []
    seen_vid: set[str] = set(existing_vids)
    for line in out.splitlines():
        parts = line.split("\t", 2)
        if len(parts) != 3:
            continue
        vid, dur, raw_title = parts
        if len(vid) != 11 or vid in seen_vid:
            continue
        if dur.isdigit() and (int(dur) < 3 or int(dur) > 90):
            continue
        cleaned = clean_title(raw_title)
        if not cleaned:
            continue
        display, forms = extract_forms(cleaned)
        forms = [f for f in forms if f not in case_sensitive_forms]
        if not forms or len(display) < 2:
            continue
        letter = norm(display)[:1].upper()
        if not ("A" <= letter <= "Z"):
            continue
        seen_vid.add(vid)
        entries.append(
            {
                "id": f"felipe-{vid}",
                "term": display,
                "letter": letter,
                "matchForms": forms,
                "videoId": vid,
                "source": "glossario-tps",
                "context": "Felipe Souza · Dicionário Libras",
            }
        )

    entries.sort(key=lambda e: (e["letter"], norm(e["term"])))
    OUT_PATH.write_text(
        json.dumps(entries, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    print(f"Gerado {OUT_PATH}: {len(entries)} sinais individuais do canal Felipe Souza.")


if __name__ == "__main__":
    main()
