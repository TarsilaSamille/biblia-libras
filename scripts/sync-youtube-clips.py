#!/usr/bin/env python3
"""Extrai recortes com start/end dos capítulos oficiais do YouTube para src/data/sign-clips.json.

Usa apenas metadados públicos (yt-dlp --dump-json --skip-download) e embute via
iframe oficial do YouTube (com start/end), sem baixar nem re-hospedar vídeos.
"""

from __future__ import annotations

import json
import re
import subprocess
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT_PATH = ROOT / "src" / "data" / "sign-clips.json"

SOURCES = [
    ("Tb4Byr4gfRI", "Neto Libras · 100 Verbos"),
    ("Voc1vDfZR4c", "Academia de Libras · Verbos"),
    ("Ulvh5ecGPEM", "Neto Libras · 75 Sinais do Dia a Dia"),
    ("VHwO0fEvdZs", "Academia de Libras · Sinais Bíblicos"),
    ("lnNQAVRGhdM", "EvangeLibras · 40 Sinais da Igreja"),
    ("qluNF1u82d8", "Neto Libras · Livros da Bíblia (AT)"),
    ("YgGLKmN65xE", "Neto Libras · Livros da Bíblia (NT)"),
    ("L6YI7s8W0Zs", "Neto Libras · Personagens Bíblicos"),
    ("fXedubQsvXg", "Academia de Libras · 20 Adjetivos"),
    ("Xn_rDzXuIrw", "Prof. Raoni · Emoções e Sentimentos"),
    ("Nxm0Ism_BkE", "Neto Libras · Emoções"),
    ("skFCY5a1dns", "Libras é o Canal · Emoções"),
    ("ES4BLe3HI0g", "Prof. Raoni · Natureza e Animais"),
    ("i0OHj_FS69Q", "Neto Libras · Família"),
    ("OsV4KDkUv_E", "Bia LIBRAS · Corpo Humano"),
    ("I0gto3hYJJU", "Rodrigo Timóteo · Profissões"),
    ("z0ZoGHRuw80", "Neto Libras · Transporte"),
    ("MD_N43TlQ1U", "Academia de Libras · Lugares"),
    ("1wpB989ZUgg", "Neto Libras · Alimentos"),
    ("KTQevD22cQI", "Multiplying Libras · Adoração"),
    ("CAxPJz0cxPg", "Academia de Libras · Roupas"),
    ("KQ7B5Qdz7wM", "Academia de Libras · Dias da Semana"),
]

SKIP_PATTERNS = re.compile(
    r"^(proposta|apresenta|intro|dica |sinais de libras para igreja|untitled|<untitled|final|encerr|inscreva|conclus|b[oô]nus|obrigad)",
    re.IGNORECASE,
)


def norm(text: str) -> str:
    nfd = unicodedata.normalize("NFD", text)
    plain = "".join(ch for ch in nfd if unicodedata.category(ch) != "Mn")
    return re.sub(r"\s+", " ", plain).strip().lower()


def slugify(text: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", norm(text)).strip("-") or "sinal"


def clean_title(raw: str) -> str:
    s = raw.strip()
    s = re.sub(r"\s+em\s+libras\b.*$", "", s, flags=re.IGNORECASE)
    s = re.sub(r"\s*\([^)]*\)\s*", " ", s)
    s = re.sub(r"\s+", " ", s).strip(" -.,;:")
    return s


def match_forms_for(cleaned: str) -> list[str]:
    parts = [p.strip() for p in re.split(r"\s*/\s*", cleaned) if p.strip()]
    forms: list[str] = []
    for p in parts:
        # Remove negações em pares tipo "Gostar / Não gostar"
        if norm(p).startswith("nao "):
            continue
        np = norm(p)
        if len(np) >= 2 and np not in forms:
            forms.append(np)
    return forms


def fetch_chapters(video_id: str) -> list[dict]:
    cmd = ["yt-dlp", "--dump-json", "--skip-download", f"https://www.youtube.com/watch?v={video_id}"]
    out = subprocess.check_output(cmd, text=True, stderr=subprocess.DEVNULL, timeout=45)
    data = json.loads(out)
    return data.get("chapters") or []


def main() -> None:
    clips: list[dict] = []
    seen_ids: set[str] = set()

    for vid, context_label in SOURCES:
        try:
            chapters = fetch_chapters(vid)
        except Exception as exc:
            print(f"WARN {vid}: {exc}")
            continue
        added = 0
        for ch in chapters:
            raw_title = (ch.get("title") or "").strip()
            if not raw_title or SKIP_PATTERNS.search(raw_title):
                continue
            cleaned = clean_title(raw_title)
            if len(cleaned) < 2:
                continue
            forms = match_forms_for(cleaned)
            if not forms:
                continue
            start = int(ch.get("start_time") or 0)
            end_raw = ch.get("end_time")
            end = int(end_raw) if end_raw is not None else None
            if end is not None and end <= start:
                continue

            display = cleaned.split("/")[0].strip() if "não " in cleaned.lower() else cleaned
            letter = norm(display)[:1].upper()
            if not ("A" <= letter <= "Z"):
                continue
            cid = f"clip-{vid}-{start}"
            if cid in seen_ids:
                continue
            seen_ids.add(cid)
            entry: dict = {
                "id": cid,
                "term": display,
                "letter": letter,
                "matchForms": forms,
                "videoId": vid,
                "source": "clip",
                "context": context_label,
                "startSeconds": start,
            }
            if end is not None:
                entry["endSeconds"] = end
            clips.append(entry)
            added += 1
        print(f"OK {vid} ({context_label}): {added} clipes extraídos")

    clips.sort(key=lambda c: (c["letter"], norm(c["term"]), c["startSeconds"]))
    OUT_PATH.write_text(
        json.dumps(clips, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    print(f"Gerado {OUT_PATH}: {len(clips)} clipes com start/end.")


if __name__ == "__main__":
    main()
