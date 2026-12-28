#!/usr/bin/env python3
"""Gera src/data/signbank-ufsc-terms.json a partir do CSV público do Libras SignBank (UFSC).

Fontes e licenças:
- Índice de links (MIT): https://github.com/Malta-Lab/ISLR_LIBRAS
  (video_downloads/links_videos_ufsc_signbank.csv)
- Vídeos (CC BY-NC-SA 4.0): QUADROS, R. Libras Signbank — UFSC
  https://videos.nals.cce.ufsc.br/SignBank/

Não baixa nem redistribui os MP4s; apenas referencia as URLs públicas HTTPS da UFSC.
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
    "main/video_downloads/links_videos_ufsc_signbank.csv"
)
ROOT = Path(__file__).resolve().parent.parent
OUT_PATH = ROOT / "src" / "data" / "signbank-ufsc-terms.json"
TPS_PATH = ROOT / "src" / "data" / "glossary-terms.json"

# Evita destacar preposições/artigos/pronomes curtos no meio da leitura bíblica.
STOP_FORMS = {
    "a", "o", "e", "de", "do", "da", "dos", "das", "em", "no", "na", "nos", "nas",
    "ao", "aos", "as", "os", "um", "uma", "uns", "umas", "ou", "se", "me", "te",
    "eu", "tu", "ele", "ela", "que", "com", "por", "para", "pelo", "pela", "mas",
    "nem", "sem", "sob", "num", "numa", "ja", "so", "ate", "ai", "la", "ca", "va",
    "to", "ta", "ne", "ex", "sr", "sra", "dr", "dra",
}

ALLOWED_HOST = "https://videos.nals.cce.ufsc.br/"


def norm(text: str) -> str:
    nfd = unicodedata.normalize("NFD", text)
    plain = "".join(ch for ch in nfd if unicodedata.category(ch) != "Mn")
    return re.sub(r"\s+", " ", plain).strip().lower()


def clean_term(raw: str) -> str:
    # Remove sufixos numéricos de variantes ("ABACAXI2" -> "ABACAXI") e parênteses
    s = re.sub(r"[\s_-]*\d+$", "", raw.strip())
    s = re.sub(r"\s*\([^)]*\)\s*", " ", s)
    s = re.sub(r"\s*[_/]\s*", " ", s)
    s = re.sub(r"\s+", " ", s).strip(" -.,;:")
    return s


def display_case(term: str) -> str:
    # Mantém siglas curtas (ex.: ONG, CPF) e capitaliza termos em CAIXA ALTA
    if term.isupper() and len(term) > 3:
        return term[:1].upper() + term[1:].lower()
    if term.isupper() and len(term) <= 3:
        return term[:1].upper() + term[1:].lower()
    return term


def load_csv(local_fallback: Path | None = None) -> str:
    if local_fallback and local_fallback.exists():
        return local_fallback.read_text(encoding="utf-8")
    req = urllib.request.Request(CSV_URL, headers={"User-Agent": "biblia-libras-sync/1.0"})
    with urllib.request.urlopen(req, timeout=20) as resp:
        return resp.read().decode("utf-8", errors="replace")


def slugify(text: str) -> str:
    s = re.sub(r"[^a-z0-9]+", "-", norm(text)).strip("-")
    return s or "termo"


def main() -> None:
    tmp_csv = Path("/tmp/ufsc_signbank.csv")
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

    by_norm: dict[str, list[tuple[str, str]]] = {}
    for row in rows:
        raw = (row.get("Palavra") or "").strip()
        link = (row.get("Link") or "").strip()
        if not raw or not link.startswith(ALLOWED_HOST) or not link.lower().endswith(".mp4"):
            continue
        cleaned = clean_term(raw)
        if len(cleaned) < 2 or not re.search(r"[A-Za-zÀ-ÿ]", cleaned):
            continue
        # Ignora sequências puramente de soletração ou expressões com mais de 3 palavras
        if len(cleaned.split()) > 3:
            continue
        n = norm(cleaned)
        if n in STOP_FORMS or n in case_sensitive_forms or len(n) < 2:
            continue
        by_norm.setdefault(n, []).append((display_case(cleaned), link))

    entries = []
    for n in sorted(by_norm.keys()):
        candidates = by_norm[n]
        # Remove URLs duplicadas preservando ordem
        seen_urls: set[str] = set()
        unique_cands: list[tuple[str, str]] = []
        for label, url in candidates:
            if url not in seen_urls:
                seen_urls.add(url)
                unique_cands.append((label, url))

        # Limita a 1 entrada principal por termo (evita poluir o glossário A-Z)
        # Mantém até 2 vídeos apenas quando o termo não existe no TPS?
        # Para manter o bundle leve e limpo: 1 vídeo principal por termo limpo.
        term, url = unique_cands[0]
        letter = norm(term)[:1].upper()
        if not ("A" <= letter <= "Z"):
            continue
        entry = {
            "id": f"ufsc-{slugify(n)}",
            "term": term,
            "letter": letter,
            "matchForms": [n],
            "videoId": "",
            "videoUrl": url,
            "source": "signbank-ufsc",
            "context": "Libras Signbank · UFSC (CC BY-NC-SA 4.0)",
        }
        entries.append(entry)

    entries.sort(key=lambda e: (e["letter"], norm(e["term"])))
    OUT_PATH.write_text(
        json.dumps(entries, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )

    new_count = sum(1 for e in entries if e["matchForms"][0] not in tps_forms)
    variant_count = len(entries) - new_count
    print(f"Gerado {OUT_PATH}: {len(entries)} termos ({new_count} novos, {variant_count} variantes do TPS).")


if __name__ == "__main__":
    main()
