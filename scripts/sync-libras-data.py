#!/usr/bin/env python3
"""Sync and validate Scriptorium Libras video catalog, glossary, and Bible texts.

Sources:
  - Bíblia em Libras Comunicar (Pr. Adoniran Melo / PIB Curitiba) Google Sheet + Filipenses RSS
  - Bíblia TPS / DOT Brasil Google Sheet + newer OT/NT YouTube playlist RSS feeds
  - Local Portuguese Bible texts from /home/antigravity/TarsilaSamille/bible-data/bolls/

Outputs:
  - src/data/videos.json
  - src/data/glossary.json
  - src/data/catalog-meta.json
  - src/data/books.ts
  - public/bible/{NVIPT,NTLH,ARA,ACF11}/{bookId}.json
"""

from __future__ import annotations

import csv
import html
import io
import json
import os
import re
import sys
import unicodedata
import urllib.error
import urllib.request
import xml.etree.ElementTree as ET
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent
BIBLE_DATA_BOLLS = Path("/home/antigravity/TarsilaSamille/bible-data/bolls")

# Canal oficial @Glossarioemlibras (UC13Ls2u8g6cpG7B_QxI_pvg — Bíblia TPS / Kophós)
GLOSSARIO_EM_LIBRAS_PLAYLISTS = [
    ("PL9z6Iv_DWOm2DC_nH-n3dp1Y5cFWkYGe0", "A"),
    ("PL9z6Iv_DWOm3cCBOC1H5wp7BfjkJKeT3x", "B"),
    ("PL9z6Iv_DWOm2_YnJ1EfeG8Kc8eSec_SJR", "C"),
    ("PL9z6Iv_DWOm2mL2Bc_Woye72iI8pupxy3", "D"),
    ("PL9z6Iv_DWOm3cZEyHr6h8aRkmxLP-HRMo", "E"),
    ("PL9z6Iv_DWOm3L7WDtqDcEp1rY4rdowdvB", "F"),
    ("PL9z6Iv_DWOm2UNEOLC391iX_dp5YbnlNZ", "G"),
    ("PL9z6Iv_DWOm3M_tu1ioUHHiJ8H3NIyU6v", "G"),
    ("PL9z6Iv_DWOm28rlrov1wveLUJV6JkKbMO", "H"),
    ("PL9z6Iv_DWOm0OODvMvenKzNEB8SkNgN5j", "I"),
    ("PL9z6Iv_DWOm24QexJhdL-uQxF7mB_6KyS", "J"),
    ("PL9z6Iv_DWOm2Haqt9LeoN5WloY6Nx8-NT", "L"),
    ("PL9z6Iv_DWOm2OqL_anZ-J1W5YiVzf40u5", "M"),
    ("PL9z6Iv_DWOm25JhXf38KtLEsIWubSWXpG", "N"),
    ("PL9z6Iv_DWOm0RVa-aI7TOEdKniCjYwzZj", "O"),
    ("PL9z6Iv_DWOm0uoOrRuAmBMOwpBefjGPe_", "P"),
    ("PL9z6Iv_DWOm2cTl8qquhCldPYtpF94jlD", "Q"),
    ("PL9z6Iv_DWOm2qd_PZaUsas-IoT6mMhwvH", "R"),
    ("PL9z6Iv_DWOm3b8iNtexJTPUuOCKqaG0yA", "S"),
    ("PL9z6Iv_DWOm05KtcyXOg_L1JYo5p_E1nn", "T"),
    ("PL9z6Iv_DWOm1u-VmyFzPUIsbe09CB5fpx", "U"),
    ("PL9z6Iv_DWOm1xQpAKipLY93xEjfnqToAH", "V"),
    ("PL9z6Iv_DWOm3aCQjRuTUF7WUddRDGpAXO", "W"),
    ("PL9z6Iv_DWOm3YppglSz7r2UMRT3f8Au4Z", "X"),
    ("PL9z6Iv_DWOm0yYDdSP_i1AD38_TuaT-i8", "Z"),
    ("PL9z6Iv_DWOm2F3QtS1vpAfJb91G5T3VZm", "ESTER"),
]

# Nomes próprios bíblicos homógrafos de palavras comuns em português (exigir maiúscula inicial)
CASE_SENSITIVE_PROPER_NOUNS = {
    "sem",
    "sete",
    "asa",
    "er",
    "cos",
    "coz",
    "cita",
    "quarto",
    "lino",
    "regio",
    "urbano",
    "publio",
    "cara",
    "ara",
    "amo",
    "ate",
    "sol",
    "paz",
    "cana",
    "gaza",
    "bela",
    "justo",
    "justa",
}

# Substantivos/adjetivos bíblicos seguros para gerar plural/singular automático
SAFE_PLURAL_PAIRS = [
    ("profeta", "profetas"),
    ("sacerdote", "sacerdotes"),
    ("sumo sacerdote", "sumos sacerdotes"),
    ("levita", "levitas"),
    ("apostolo", "apostolos"),
    ("apóstolo", "apóstolos"),
    ("discipulo", "discípulos"),
    ("discípulo", "discípulos"),
    ("anjo", "anjos"),
    ("sacrificio", "sacrifícios"),
    ("sacrifício", "sacrifícios"),
    ("gentio", "gentios"),
    ("judeu", "judeus"),
    ("governador", "governadores"),
    ("oficial", "oficiais"),
    ("principe", "príncipes"),
    ("príncipe", "príncipes"),
    ("escriba", "escribas"),
    ("leproso", "leprosos"),
    ("pecado", "pecados"),
    ("estrangeiro", "estrangeiros"),
    ("inimigo", "inimigos"),
    ("patriarca", "patriarcas"),
    ("barbaro", "bárbaros"),
    ("bárbaro", "bárbaros"),
    ("concubina", "concubinas"),
    ("servo", "servos"),
    ("profecia", "profecias"),
    ("idolo", "ídolos"),
    ("ídolo", "ídolos"),
    ("escravo", "escravos"),
    ("cativo", "cativos"),
    ("provincia", "províncias"),
    ("província", "províncias"),
    ("nação", "nações"),
    ("aliança", "alianças"),
    ("templo", "templos"),
    ("altar", "altares"),
    ("sepulcro", "sepulcros"),
    ("sinagoga", "sinagogas"),
    ("trono", "tronos"),
    ("vinha", "vinhas"),
    ("figo", "figos"),
    ("oliveira", "oliveiras"),
    ("parametro", "parâmetros"),
    ("espirito", "espíritos"),
    ("espírito", "espíritos"),
]

COMUNICAR_SHEET_URL = (
    "https://docs.google.com/spreadsheets/d/e/"
    "2PACX-1vTQrxSX15xpJgo2eZuHFhEme1BA_KmEIEdXin7xsjpp-KS6-hd113HFylD2ZF7w3aIMftZyRqjdH-Sx/pub?output=csv"
)
DOT_SHEET_URL = (
    "https://docs.google.com/spreadsheets/d/e/"
    "2PACX-1vTkGtQEl4TrbIigi-ebyvcn8zY6yq-0r7FCqtHdFXKxCxhM1d4IRI9EzXjAsJp001d4d5pDBrSHaKFY/pub?output=csv"
)

COMUNICAR_EXTRA_PLAYLISTS = [
    ("fp", "PLGgdBY7YRhxZYQFEoEPElziKa8w8b9IuY"),  # Filipenses
]

DOT_EXTRA_PLAYLISTS = [
    # Ageu 1-2
    ("ag", "PL_U7ccQnnRusMtI4ET3I-6HseU21VXZG5"),
    ("ag", "PL_U7ccQnnRuvb_ewGyN0t7ZV7SGzO_pnr"),
    # Neemias 1-13
    ("ne", "PL_U7ccQnnRutfql7omwusExYIyGXCjbSG"),
    ("ne", "PL_U7ccQnnRuv2eMEHUGmDa1wkRQXznJFk"),
    ("ne", "PLbuy9YNHUQN8"),
    ("ne", "PLbbI7xbnOq-I"),
    ("ne", "PLYrzzT2oR_rk"),
    ("ne", "PLaUAr3XmVQkg"),
    ("ne", "PLH2pWGpQi4ZY"),
    ("ne", "PLOo_ne9m4sW8"),
    ("ne", "PLBvAFSikeO7Y"),
    ("ne", "PLJBQZaHrvltk"),
    ("ne", "PLagrK3qV1w3U"),
    ("ne", "PLS0HQv_dKGnQ"),
    ("ne", "PLERozvjeJQRs"),
    # Ester 1, 7-10
    ("et", "PL_U7ccQnnRuv4zxwBQPbAQdKI0vgzPX16"),
    ("et", "PL_U7ccQnnRutzGJVlS-n3Xblnlg3tRerD"),
    ("et", "PL_U7ccQnnRus3G6soKiu55lrbRN0M607p"),
    ("et", "PL_U7ccQnnRuvAUp-VoyGeC05lbTIZ10DT"),
    ("et", "PL_U7ccQnnRutSEBO0ufTyReBtfhSUsQGz"),
    # 2 Coríntios 3
    ("2co", "PL_U7ccQnnRuvapmOKsCR4a3xqXropwXuI"),
    # Mateus 19-28
    ("mt", "PL_U7ccQnnRusgQMmD21Jk9VhTB6Ol5zTR"),
    ("mt", "PL_U7ccQnnRutBzehvIyU5o9AOXjo4B8Lf"),
    ("mt", "PL_U7ccQnnRusH4yvURUZRfNsDK30c2Qcg"),
    ("mt", "PL_U7ccQnnRus499o8Sd73m4tLoFnOkr07"),
    ("mt", "PL_U7ccQnnRuvrJLQs6AKLCnfBEt9EcvCG"),
    ("mt", "PL_U7ccQnnRuubXJAa6TT_XBtCYi0-iqS6"),
    ("mt", "PL_U7ccQnnRuu1rhbz_iE7TjE1bJ5wRKZF"),
    ("mt", "PL_U7ccQnnRusI4n6NwBl96R5UKc3L_lW8"),
    ("mt", "PL_U7ccQnnRut7QfEhB9jjTq1KaovlaDE1"),
]

# Known typo in the 2021 Comunicar sheet (verified against playlist PLGgdBY7YRhxYM8dy83M6udA3-MjQiFUeK)
VIDEO_ID_OVERRIDES = {
    "hPcWNaHDMK1": "hPcWNaHDMK0",
}

BIBLE_VERSIONS = [
    ("NVIPT", "NVI", "Nova Versão Internacional"),
    ("NTLH", "NTLH", "Nova Tradução na Linguagem de Hoje"),
    ("ARA", "ARA", "Almeida Revista e Atualizada"),
    ("ACF11", "ACF", "Almeida Corrigida Fiel"),
]

# Canonical 66 books: (id, abbrev, name, testament, group)
CANONICAL_BOOKS = [
    (1, "gn", "Gênesis", "AT", "Pentateuco"),
    (2, "ex", "Êxodo", "AT", "Pentateuco"),
    (3, "lv", "Levítico", "AT", "Pentateuco"),
    (4, "nm", "Números", "AT", "Pentateuco"),
    (5, "dt", "Deuteronômio", "AT", "Pentateuco"),
    (6, "js", "Josué", "AT", "Históricos"),
    (7, "jz", "Juízes", "AT", "Históricos"),
    (8, "rt", "Rute", "AT", "Históricos"),
    (9, "1sm", "1 Samuel", "AT", "Históricos"),
    (10, "2sm", "2 Samuel", "AT", "Históricos"),
    (11, "1rs", "1 Reis", "AT", "Históricos"),
    (12, "2rs", "2 Reis", "AT", "Históricos"),
    (13, "1cr", "1 Crônicas", "AT", "Históricos"),
    (14, "2cr", "2 Crônicas", "AT", "Históricos"),
    (15, "ed", "Esdras", "AT", "Históricos"),
    (16, "ne", "Neemias", "AT", "Históricos"),
    (17, "et", "Ester", "AT", "Históricos"),
    (18, "jo_ot", "Jó", "AT", "Poéticos"),
    (19, "sl", "Salmos", "AT", "Poéticos"),
    (20, "pv", "Provérbios", "AT", "Poéticos"),
    (21, "ec", "Eclesiastes", "AT", "Poéticos"),
    (22, "ct", "Cânticos", "AT", "Poéticos"),
    (23, "is", "Isaías", "AT", "Profetas Maiores"),
    (24, "jr", "Jeremias", "AT", "Profetas Maiores"),
    (25, "lm", "Lamentações", "AT", "Profetas Maiores"),
    (26, "ez", "Ezequiel", "AT", "Profetas Maiores"),
    (27, "dn", "Daniel", "AT", "Profetas Maiores"),
    (28, "os", "Oséias", "AT", "Profetas Menores"),
    (29, "jl", "Joel", "AT", "Profetas Menores"),
    (30, "am", "Amós", "AT", "Profetas Menores"),
    (31, "ob", "Obadias", "AT", "Profetas Menores"),
    (32, "jn", "Jonas", "AT", "Profetas Menores"),
    (33, "mq", "Miquéias", "AT", "Profetas Menores"),
    (34, "na", "Naum", "AT", "Profetas Menores"),
    (35, "hc", "Habacuque", "AT", "Profetas Menores"),
    (36, "sf", "Sofonias", "AT", "Profetas Menores"),
    (37, "ag", "Ageu", "AT", "Profetas Menores"),
    (38, "zc", "Zacarias", "AT", "Profetas Menores"),
    (39, "ml", "Malaquias", "AT", "Profetas Menores"),
    (40, "mt", "Mateus", "NT", "Evangelhos"),
    (41, "mc", "Marcos", "NT", "Evangelhos"),
    (42, "lc", "Lucas", "NT", "Evangelhos"),
    (43, "jo", "João", "NT", "Evangelhos"),
    (44, "at", "Atos", "NT", "Histórico"),
    (45, "rm", "Romanos", "NT", "Cartas Paulinas"),
    (46, "1co", "1 Coríntios", "NT", "Cartas Paulinas"),
    (47, "2co", "2 Coríntios", "NT", "Cartas Paulinas"),
    (48, "gl", "Gálatas", "NT", "Cartas Paulinas"),
    (49, "ef", "Efésios", "NT", "Cartas Paulinas"),
    (50, "fp", "Filipenses", "NT", "Cartas Paulinas"),
    (51, "cl", "Colossenses", "NT", "Cartas Paulinas"),
    (52, "1ts", "1 Tessalonicenses", "NT", "Cartas Paulinas"),
    (53, "2ts", "2 Tessalonicenses", "NT", "Cartas Paulinas"),
    (54, "1tm", "1 Timóteo", "NT", "Cartas Paulinas"),
    (55, "2tm", "2 Timóteo", "NT", "Cartas Paulinas"),
    (56, "tt", "Tito", "NT", "Cartas Paulinas"),
    (57, "fm", "Filemom", "NT", "Cartas Paulinas"),
    (58, "hb", "Hebreus", "NT", "Cartas Gerais"),
    (59, "tg", "Tiago", "NT", "Cartas Gerais"),
    (60, "1pe", "1 Pedro", "NT", "Cartas Gerais"),
    (61, "2pe", "2 Pedro", "NT", "Cartas Gerais"),
    (62, "1jo", "1 João", "NT", "Cartas Gerais"),
    (63, "2jo", "2 João", "NT", "Cartas Gerais"),
    (64, "3jo", "3 João", "NT", "Cartas Gerais"),
    (65, "jd", "Judas", "NT", "Cartas Gerais"),
    (66, "ap", "Apocalipse", "NT", "Profético"),
]

# Avoid confusion between Jó (18) and João (43) in UI abbreviations:
BOOK_ABBREV_MAP = {ab: bid for bid, ab, _, _, _ in CANONICAL_BOOKS}
BOOK_ABBREV_MAP["jó"] = 18
BOOK_ABBREV_MAP["job"] = 18
BOOK_ABBREV_MAP["fl"] = 50
BOOK_ABBREV_MAP["php"] = 50
BOOK_BY_ID = {bid: (bid, ab, name, test, grp) for bid, ab, name, test, grp in CANONICAL_BOOKS}
# For Jó display abbrev use 'jó' (unique) while João keeps 'jo'
DISPLAY_ABBREV = {bid: ("jó" if bid == 18 else ab) for bid, ab, _, _, _ in CANONICAL_BOOKS}

HTML_TAG_RE = re.compile(r"<[^>]+>")
WS_RE = re.compile(r"\s+")
YT_ID_RE = re.compile(r"^[A-Za-z0-9_-]{11}$")


def fetch_text(url: str, timeout: int = 15) -> str:
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return resp.read().decode("utf-8", errors="replace")


def clean_text(raw: str) -> str:
    s = HTML_TAG_RE.sub(" ", html.unescape(raw))
    return WS_RE.sub(" ", s).strip()


def export_bible_texts() -> dict[int, dict[int, int]]:
    """Export 4 Portuguese Bible versions to public/bible/{ver}/{bookId}.json.

    Returns chapter -> verseCount map per bookId (from NVIPT) for validating video ranges.
    """
    chapter_counts: dict[int, int] = {}
    verse_counts: dict[int, dict[int, int]] = {}

    for ver_code, _, _ in BIBLE_VERSIONS:
        src_dir = BIBLE_DATA_BOLLS / ver_code
        if not src_dir.is_dir():
            raise RuntimeError(f"Missing bible-data version directory: {src_dir}")
        out_dir = ROOT / "public" / "bible" / ver_code
        out_dir.mkdir(parents=True, exist_ok=True)

        for bid, _, _, _, _ in CANONICAL_BOOKS:
            book_src = src_dir / str(bid)
            ch_files = sorted(
                (int(f.stem), f) for f in book_src.glob("*.json") if f.stem.isdigit()
            )
            payload: dict[str, list[dict[str, Any]]] = {}
            for ch_num, ch_path in ch_files:
                raw_verses = json.loads(ch_path.read_text(encoding="utf-8"))
                cleaned = []
                for rv in raw_verses:
                    v_num = int(rv["verse"])
                    t = clean_text(str(rv.get("text", "")))
                    cleaned.append({"v": v_num, "t": t})
                cleaned.sort(key=lambda x: x["v"])
                payload[str(ch_num)] = cleaned
                if ver_code == "NVIPT":
                    verse_counts.setdefault(bid, {})[ch_num] = (
                        cleaned[-1]["v"] if cleaned else 0
                    )
            if ver_code == "NVIPT":
                chapter_counts[bid] = len(ch_files)
            (out_dir / f"{bid}.json").write_text(
                json.dumps(payload, ensure_ascii=False, separators=(",", ":")),
                encoding="utf-8",
            )

    # Write src/data/books.ts
    books_ts_lines = [
        "export interface BibleBook {",
        "  id: number;",
        "  abbrev: string;",
        "  name: string;",
        "  testament: 'AT' | 'NT';",
        "  group: string;",
        "  chapters: number;",
        "}",
        "",
        "export const BIBLE_VERSIONS = [",
    ]
    for code, label, full_name in BIBLE_VERSIONS:
        books_ts_lines.append(
            f"  {{ code: '{code}', label: '{label}', name: '{full_name}' }},"
        )
    books_ts_lines += [
        "] as const;",
        "",
        "export type BibleVersionCode = (typeof BIBLE_VERSIONS)[number]['code'];",
        "",
        "export const BIBLE_BOOKS: BibleBook[] = [",
    ]
    for bid, _, name, test, grp in CANONICAL_BOOKS:
        ab = DISPLAY_ABBREV[bid]
        ch_count = chapter_counts[bid]
        books_ts_lines.append(
            f"  {{ id: {bid}, abbrev: '{ab}', name: '{name}', testament: '{test}', group: '{grp}', chapters: {ch_count} }},"
        )
    books_ts_lines += [
        "];",
        "",
        "export const BOOK_BY_ID = new Map<number, BibleBook>(BIBLE_BOOKS.map((b) => [b.id, b]));",
        "export const BOOK_BY_ABBREV = new Map<string, BibleBook>(BIBLE_BOOKS.map((b) => [b.abbrev, b]));",
        "",
    ]
    (ROOT / "src" / "data").mkdir(parents=True, exist_ok=True)
    (ROOT / "src" / "data" / "books.ts").write_text(
        "\n".join(books_ts_lines), encoding="utf-8"
    )
    print(f"Exported 4 PT Bible versions (66 books each) -> public/bible/ & src/data/books.ts")
    return verse_counts


def strip_accents(text: str) -> str:
    return "".join(
        c for c in unicodedata.normalize("NFD", text) if unicodedata.category(c) != "Mn"
    )


def normalize_key(text: str) -> str:
    return WS_RE.sub(" ", strip_accents(text).lower().strip(" ,.;:!?'\"“”()"))


def format_term_display(raw: str) -> str:
    s = WS_RE.sub(" ", raw.strip(" ,.;:-"))
    if not s:
        return s
    # Convert ALL CAPS titles to readable Portuguese Title Case keeping short prepositions lowercase
    if s == s.upper():
        small = {"da", "de", "do", "das", "dos", "e", "em", "na", "no", "ou", "com", "para", "por", "a", "o", "ao"}
        words = s.split(" ")
        out = []
        for idx, w in enumerate(words):
            lw = w.lower()
            if idx > 0 and lw in small:
                out.append(lw)
            elif w in {"I", "II", "III", "IV", "INRI"}:
                out.append(w)
            elif "-" in w:
                out.append("-".join(p.capitalize() for p in w.split("-")))
            else:
                out.append(lw.capitalize())
        return " ".join(out)
    return s


def extract_chapter_glossary_terms(title: str, description: str) -> list[str]:
    if not description:
        return []
    lines = [ln.strip() for ln in description.splitlines() if ln.strip()]
    # Skip header line if it repeats the video title
    body_lines = []
    for ln in lines:
        if normalize_key(ln).startswith("corrigia falta"):
            continue
        if normalize_key(ln).startswith("glossario"):
            # Sometimes terms are on the same line after " - "
            parts = re.split(r"\s+-\s+", ln, maxsplit=1)
            if len(parts) == 2 and parts[1].strip():
                body_lines.append(parts[1].strip())
            continue
        body_lines.append(ln)
    joined = " ".join(body_lines)
    sep = "," if joined.count(",") >= 4 and joined.count(" - ") < 3 else r"\s*[-_]\s*"
    raw_items = re.split(sep, joined)
    out: list[str] = []
    seen: set[str] = set()
    for item in raw_items:
        t = item.strip(" ,.;:-_")
        if not t or len(t) < 2 or len(t) > 60:
            continue
        k = normalize_key(t)
        if k in seen or k.startswith("glossario") or k.startswith("capitulo"):
            continue
        seen.add(k)
        out.append(format_term_display(t))
    return out


def fetch_playlist_rss(playlist_id: str) -> list[tuple[str, str, str]]:
    url = f"https://www.youtube.com/feeds/videos.xml?playlist_id={playlist_id}"
    try:
        xml_text = fetch_text(url, timeout=12)
    except Exception as exc:
        print(f"  [WARN] RSS failed for {playlist_id}: {exc}")
        return []
    ns = {
        "atom": "http://www.w3.org/2005/Atom",
        "yt": "http://www.youtube.com/xml/schemas/2015",
        "media": "http://search.yahoo.com/mrss/",
    }
    try:
        root = ET.fromstring(xml_text)
    except ET.ParseError as exc:
        print(f"  [WARN] RSS XML parse failed for {playlist_id}: {exc}")
        return []
    out: list[tuple[str, str, str]] = []
    for entry in root.findall("atom:entry", ns):
        vid = (entry.findtext("yt:videoId", "", ns) or "").strip()
        title = html.unescape(entry.findtext("atom:title", "", ns) or "").strip()
        desc = html.unescape(entry.findtext("media:group/media:description", "", ns) or "").strip()
        if vid:
            out.append((vid, title, desc))
    return out


def _yt_browse(payload: dict[str, Any]) -> dict[str, Any]:
    body = json.dumps(
        {
            **payload,
            "context": {
                "client": {
                    "clientName": "WEB",
                    "clientVersion": "2.20250301.00.00",
                    "hl": "pt",
                    "gl": "BR",
                }
            },
        }
    ).encode("utf-8")
    req = urllib.request.Request(
        "https://www.youtube.com/youtubei/v1/browse?prettyPrint=false",
        data=body,
        headers={"Content-Type": "application/json", "User-Agent": "Mozilla/5.0"},
    )
    with urllib.request.urlopen(req, timeout=20) as resp:
        return json.loads(resp.read().decode("utf-8", errors="replace"))


def _extract_playlist_items(obj: Any) -> tuple[list[tuple[str, str]], list[str]]:
    items: list[tuple[str, str]] = []
    conts: list[str] = []

    def walk(o: Any) -> None:
        if isinstance(o, dict):
            if "lockupViewModel" in o:
                lv = o["lockupViewModel"]
                cid = lv.get("contentId", "")
                title = ""
                try:
                    title = lv["metadata"]["lockupMetadataViewModel"]["title"]["content"]
                except Exception:
                    pass
                if cid and YT_ID_RE.match(cid):
                    items.append((cid, title))
            elif "playlistVideoRenderer" in o:
                r = o["playlistVideoRenderer"]
                cid = r.get("videoId", "")
                title = "".join(x.get("text", "") for x in r.get("title", {}).get("runs", []))
                if cid and YT_ID_RE.match(cid):
                    items.append((cid, title))
            if "continuationCommand" in o:
                tok = o["continuationCommand"].get("token")
                if tok:
                    conts.append(tok)
            for v in o.values():
                walk(v)
        elif isinstance(o, list):
            for v in o:
                walk(v)

    walk(obj)
    return items, conts


def build_plural_lookup() -> dict[str, set[str]]:
    lookup: dict[str, set[str]] = {}
    for sg, pl in SAFE_PLURAL_PAIRS:
        sg_n = normalize_key(sg)
        pl_n = normalize_key(pl)
        lookup.setdefault(sg_n, set()).add(pl.lower())
        lookup.setdefault(pl_n, set()).add(sg.lower())
    return lookup


PLURAL_LOOKUP = build_plural_lookup()


def parse_glossary_term_entry(vid: str, raw_title: str, playlist_label: str) -> dict[str, Any] | None:
    title = WS_RE.sub(" ", raw_title).strip()
    if not title or len(title) <= 1:
        # Skip single-letter cover cards ("A", "b", "c", ..., "Z")
        return None

    context_parts: list[str] = []
    working = title

    # Pattern: "Neemias 3 8   Hananias"
    m_ref = re.match(r"^((?:Neemias|Ester|Ageu|Mateus|Lucas|João|Atos)\s+\d+\s+\d+)\s+(.+)$", working, re.I)
    if m_ref:
        ref_parts = m_ref.group(1).split()
        if len(ref_parts) == 3:
            context_parts.append(f"{ref_parts[0].capitalize()} {ref_parts[1]}:{ref_parts[2]}")
        else:
            context_parts.append(m_ref.group(1))
        working = m_ref.group(2).strip()

    # Trailing reference like "Lc 3 38"
    m_end_ref = re.search(r"\s+((?:Mt|Mc|Lc|Jo|At|Rm|Gl|Ef|Fp|Cl|Hb|Tg|Ap)\s+\d+\s+\d+)\s*$", working, re.I)
    if m_end_ref:
        rp = m_end_ref.group(1).split()
        context_parts.append(f"{rp[0]} {rp[1]}:{rp[2]}")
        working = working[: m_end_ref.start()].strip()

    # Parenthetical qualifiers: "JOSÉ (PAI DE JESUS)"
    for pm in re.findall(r"\(([^)]+)\)", working):
        ctx = format_term_display(pm.strip())
        if ctx:
            context_parts.append(ctx)
    working = re.sub(r"\s*\([^)]*\)", "", working).strip()

    # Split "TERM - qualifier" (requiring whitespace around hyphen so BETE-ZUR / ADMOESTAI-VOS stay intact)
    dash_parts = re.split(r"\s+-\s+", working, maxsplit=1)
    primary_raw = dash_parts[0].strip()
    extra_synonyms: list[str] = []
    if len(dash_parts) == 2 and dash_parts[1].strip():
        qual = dash_parts[1].strip()
        # Keep genuine alias names like "TABITA - DORCAS", "MARIA DE CLÉOFAS - CLOPAS"
        if normalize_key(qual) in {"dorcas", "clopas"}:
            extra_synonyms.append(qual)
        else:
            context_parts.append(format_term_display(qual))

    # Split synonyms separated by "/" or " OU "
    raw_forms: list[str] = []
    for chunk in [primary_raw] + extra_synonyms:
        for p in re.split(r"\s*/\s*|\s+OU\s+", chunk, flags=re.I):
            p = p.strip(" ,.;:-")
            if len(p) >= 2:
                raw_forms.append(p)

    if not raw_forms:
        return None

    display_term = format_term_display(raw_forms[0])
    # Append parenthetical context only if primary_raw itself is ambiguous? Keep `term` clean and `context` separate.
    match_forms: list[str] = []
    seen_mf: set[str] = set()

    def add_form(val: str) -> None:
        v = WS_RE.sub(" ", val.strip(" ,.;:-")).lower()
        k = normalize_key(v)
        if not k or len(k) < 2 or k in seen_mf:
            return
        seen_mf.add(k)
        match_forms.append(k)

    for rf in raw_forms:
        add_form(rf)
        # Also support matching base name before "filho de ..." / "irmão de ..." / "mãe de ..."
        m_rel = re.match(
            r"^([A-Za-zÀ-ÿ-]+)\s+(?:filho|filha|irmão|irmao|mãe|mae|pai|sacerdote|profeta|profetisa|rei|rainha|curtidor|leproso|mago|iscariotes|de|da|do)\b",
            rf,
            re.I,
        )
        if m_rel:
            base_word = m_rel.group(1)
            base_norm = normalize_key(base_word)
            if len(base_norm) >= 3 and base_norm not in {"sumo", "bom", "nova", "novo", "grande", "santo", "santa", "mar", "rio", "monte", "porta", "torre", "vale", "rua", "ilha", "hora", "cem", "tres", "sete", "ano", "filho", "fruto", "arco", "arca", "casa", "povo", "reino"}:
                add_form(base_word)
        # Add safe singular/plural pairs
        rn = normalize_key(rf)
        if rn in PLURAL_LOOKUP:
            for alt in PLURAL_LOOKUP[rn]:
                add_form(alt)

    if not match_forms:
        return None

    first_letter_raw = strip_accents(display_term[0]).upper() if display_term else ""
    letter = first_letter_raw if first_letter_raw.isalpha() else "#"
    case_sensitive = any(f in CASE_SENSITIVE_PROPER_NOUNS for f in match_forms)
    context = " · ".join(dict.fromkeys(c for c in context_parts if c))

    entry: dict[str, Any] = {
        "id": f"tps-gloss-{vid}",
        "term": display_term,
        "letter": letter,
        "matchForms": match_forms,
        "videoId": vid,
        "source": "glossario-tps",
    }
    if context:
        entry["context"] = context
    if case_sensitive:
        entry["caseSensitive"] = True
    return entry


def fetch_glossario_em_libras() -> list[dict[str, Any]]:
    def fetch_one(pair: tuple[str, str]) -> tuple[str, list[tuple[str, str]]]:
        pid, lbl = pair
        try:
            r = _yt_browse({"browseId": "VL" + pid})
            its, cs = _extract_playlist_items(r)
            seen = {x[0] for x in its}
            queue = list(cs)
            visited: set[str] = set()
            while queue:
                tok = queue.pop(0)
                if tok in visited:
                    continue
                visited.add(tok)
                r2 = _yt_browse({"continuation": tok})
                its2, cs2 = _extract_playlist_items(r2)
                added = 0
                for x in its2:
                    if x[0] not in seen:
                        seen.add(x[0])
                        its.append(x)
                        added += 1
                if added > 0:
                    queue.extend(cs2)
            return lbl, its
        except Exception as exc:
            print(f"  [WARN] @Glossarioemlibras playlist {lbl} ({pid}) failed: {exc}")
            return lbl, []

    print(f"Harvesting {len(GLOSSARIO_EM_LIBRAS_PLAYLISTS)} @Glossarioemlibras playlists...")
    with ThreadPoolExecutor(max_workers=8) as pool:
        results = list(pool.map(fetch_one, GLOSSARIO_EM_LIBRAS_PLAYLISTS))

    seen_ids: set[str] = set()
    entries: list[dict[str, Any]] = []
    for lbl, items in results:
        for vid, title in items:
            if vid in seen_ids:
                continue
            parsed = parse_glossary_term_entry(vid, title, lbl)
            if parsed:
                seen_ids.add(vid)
                entries.append(parsed)
    print(f"  @Glossarioemlibras raw unique terms: {len(entries)}")
    return entries


def parse_range_from_title(
    book_id: int, title: str, verse_counts: dict[int, dict[int, int]]
) -> tuple[int, int, int, str] | None:
    """Parse (chapter, verseStart, verseEnd, label) from a YouTube title."""
    # Pattern 1: "Livro 1:1-14" or "Livro 1.1-14" or "Livro 1:15-2:5"
    m_cross = re.search(r"(\d+)\s*[:.]\s*(\d+)\s*[-–]\s*(\d+)\s*[:.]\s*(\d+)", title)
    if m_cross:
        ch = int(m_cross.group(1))
        vs = int(m_cross.group(2))
        max_v = verse_counts.get(book_id, {}).get(ch, vs)
        label = f"{ch}:{vs}–{m_cross.group(3)}:{m_cross.group(4)}"
        return (ch, vs, max_v, label)

    m = re.search(r"(\d+)\s*[:.]\s*(\d+)\s*(?:[-–a]\s*(\d+))?", title)
    if m:
        ch = int(m.group(1))
        vs = int(m.group(2))
        ve = int(m.group(3)) if m.group(3) else vs
        max_v = verse_counts.get(book_id, {}).get(ch, ve)
        if ve < vs:
            ve = max_v
        label = f"{ch}:{vs}" if vs == ve else f"{ch}:{vs}–{ve}"
        return (ch, vs, ve, label)

    # Pattern 2: "Ageu 1 Completo" / "Neemias 1 Completo" / "Ester 1 Completo em Libras"
    m_full = re.search(r"\b(\d+)\s+Completo\b", title, re.I)
    if m_full:
        ch = int(m_full.group(1))
        max_v = verse_counts.get(book_id, {}).get(ch, 1)
        return (ch, 1, max_v, f"{ch}:1–{max_v} (completo)")

    return None


def parse_sheet_rows(
    url: str,
    source: str,
    verse_counts: dict[int, dict[int, int]],
) -> tuple[list[dict[str, Any]], int]:
    csv_text = fetch_text(url, timeout=20)
    rows = list(csv.DictReader(io.StringIO(csv_text)))
    entries: list[dict[str, Any]] = []
    skipped = 0
    for r in rows:
        book_ab = (r.get("book") or "").strip(" ,.").lower()
        vid = (r.get("videoId") or "").strip(" ,;.")
        if not book_ab or not vid:
            skipped += 1
            continue
        vid = VIDEO_ID_OVERRIDES.get(vid, vid)
        if not YT_ID_RE.match(vid):
            print(f"  [WARN] Invalid videoId format in {source}: {vid!r}")
            skipped += 1
            continue
        book_id = BOOK_ABBREV_MAP.get(book_ab)
        if not book_id:
            print(f"  [WARN] Unknown book abbrev in {source}: {book_ab!r}")
            skipped += 1
            continue
        try:
            ch = int((r.get("chapter") or "").strip())
            vs = int((r.get("verse_i") or "").strip())
            ve = int((r.get("verses_f") or "").strip())
        except ValueError:
            skipped += 1
            continue
        max_v = verse_counts.get(book_id, {}).get(ch, max(vs, ve))
        raw_label = clean_text(r.get("text") or r.get("textVideo") or "")
        # Fix malformed hb 5:11-6 (which actually goes to the end of ch. 5, v.14, continuing into ch. 6)
        if source == "comunicar" and book_id == 58 and ch == 5 and vs == 11 and ve == 6:
            ve = max_v
            label = "5:11–6:12"
        elif ve < vs:
            ve = max_v
            label = f"{ch}:{vs}–{ve}"
        else:
            ve = min(ve, max_v) if max_v else ve
            label = f"{ch}:{vs}" if vs == ve else f"{ch}:{vs}–{ve}"

        if raw_label and re.search(r"\d+:\d+-\d+:\d+", raw_label):
            label = raw_label.replace("-", "–").strip(" ,.")

        title = clean_text(r.get("textVideo") or "").strip(" ,.")
        entries.append(
            {
                "source": source,
                "bookId": book_id,
                "book": DISPLAY_ABBREV[book_id],
                "chapter": ch,
                "verseStart": vs,
                "verseEnd": ve,
                "label": label,
                "title": title,
                "playlistId": (r.get("playlistId") or "").strip(),
                "videoId": vid,
            }
        )
    return entries, skipped


def validate_video_ids(video_ids: list[str]) -> dict[str, dict[str, Any]]:
    """Validate unique YouTube video IDs via oEmbed (parallel)."""

    def check(vid: str) -> tuple[str, dict[str, Any]]:
        url = f"https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v={vid}&format=json"
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
            with urllib.request.urlopen(req, timeout=8) as resp:
                data = json.loads(resp.read().decode("utf-8", errors="replace"))
                return (vid, {"ok": True, "title": clean_text(data.get("title", "")), "author": clean_text(data.get("author_name", ""))})
        except urllib.error.HTTPError as e:
            return (vid, {"ok": False, "status": e.code})
        except Exception as e:
            return (vid, {"ok": False, "error": str(e)})

    print(f"Validating {len(video_ids)} unique YouTube video IDs via oEmbed...")
    with ThreadPoolExecutor(max_workers=24) as pool:
        return dict(pool.map(check, video_ids))


def main() -> int:
    verse_counts = export_bible_texts()

    # 1. Sheet entries
    comunicar_sheet, com_skipped = parse_sheet_rows(
        COMUNICAR_SHEET_URL, "comunicar", verse_counts
    )
    dot_sheet, dot_skipped = parse_sheet_rows(DOT_SHEET_URL, "dot", verse_counts)
    print(f"Comunicar sheet: {len(comunicar_sheet)} entries (skipped {com_skipped})")
    print(f"DOT sheet: {len(dot_sheet)} entries (skipped {dot_skipped})")

    # 2. Extra YouTube RSS playlists
    comunicar_rss: list[dict[str, Any]] = []
    for book_ab, pid in COMUNICAR_EXTRA_PLAYLISTS:
        book_id = BOOK_ABBREV_MAP[book_ab]
        items = fetch_playlist_rss(pid)
        print(f"  Comunicar RSS {book_ab} ({pid}): {len(items)} items")
        for vid, title, _desc in items:
            if not YT_ID_RE.match(vid):
                continue
            parsed = parse_range_from_title(book_id, title, verse_counts)
            if not parsed:
                continue
            ch, vs, ve, label = parsed
            comunicar_rss.append(
                {
                    "source": "comunicar",
                    "bookId": book_id,
                    "book": DISPLAY_ABBREV[book_id],
                    "chapter": ch,
                    "verseStart": vs,
                    "verseEnd": ve,
                    "label": label,
                    "title": title,
                    "playlistId": pid,
                    "videoId": vid,
                }
            )

    dot_rss_videos: list[dict[str, Any]] = []
    glossary_raw: list[dict[str, Any]] = []
    for book_ab, pid in DOT_EXTRA_PLAYLISTS:
        book_id = BOOK_ABBREV_MAP[book_ab]
        items = fetch_playlist_rss(pid)
        if items:
            print(f"  DOT RSS {book_ab} ({pid}): {len(items)} items")
        for vid, title, desc in items:
            if not YT_ID_RE.match(vid):
                continue
            if re.search(r"gloss[aá]rio|sinais\s+de", title, re.I):
                m_ch = re.search(r"(?:cap[ií]tulo\s*)?(\d+)", title, re.I)
                ch = int(m_ch.group(1)) if m_ch else 0
                terms = extract_chapter_glossary_terms(title, desc)
                entry_g: dict[str, Any] = {
                    "id": f"dot-{book_ab}-{vid}",
                    "title": title,
                    "bookId": book_id,
                    "book": DISPLAY_ABBREV[book_id],
                    "bookName": BOOK_BY_ID[book_id][2],
                    "chapter": ch,
                    "videoId": vid,
                    "source": "dot",
                }
                if terms:
                    entry_g["terms"] = terms
                glossary_raw.append(entry_g)
                continue
            parsed = parse_range_from_title(book_id, title, verse_counts)
            if not parsed:
                continue
            ch, vs, ve, label = parsed
            dot_rss_videos.append(
                {
                    "source": "dot",
                    "bookId": book_id,
                    "book": DISPLAY_ABBREV[book_id],
                    "chapter": ch,
                    "verseStart": vs,
                    "verseEnd": ve,
                    "label": label,
                    "title": title,
                    "playlistId": pid,
                    "videoId": vid,
                }
            )

    all_raw_videos = comunicar_sheet + comunicar_rss + dot_sheet + dot_rss_videos

    # 2b. Word-level glossary from @Glossarioemlibras + optional curated timestamped sign-clips.json
    glossary_terms_raw = fetch_glossario_em_libras()
    sign_clips_path = ROOT / "src" / "data" / "sign-clips.json"
    sign_clips_raw: list[dict[str, Any]] = []
    if sign_clips_path.is_file():
        loaded_clips = json.loads(sign_clips_path.read_text(encoding="utf-8"))
        if isinstance(loaded_clips, list):
            sign_clips_raw = loaded_clips
            print(f"  Loaded {len(sign_clips_raw)} curated sign-clips from sign-clips.json")

    # 3. Validate all unique videoIds via YouTube oEmbed
    unique_ids = sorted(
        {v["videoId"] for v in all_raw_videos}
        | {g["videoId"] for g in glossary_raw}
        | {t["videoId"] for t in glossary_terms_raw if YT_ID_RE.match(str(t.get("videoId", "")))}
        | {c["videoId"] for c in sign_clips_raw if YT_ID_RE.match(str(c.get("videoId", "")))}
    )
    checks = validate_video_ids(unique_ids)

    # 4. Filter valid, enrich missing titles, deduplicate
    valid_videos: list[dict[str, Any]] = []
    seen_vid_keys: set[tuple[Any, ...]] = set()
    dropped_com_sheet = 0
    dropped_dot_sheet = 0
    dropped_rss = 0
    sheet_com_ids = {v["videoId"] for v in comunicar_sheet}
    sheet_dot_ids = {v["videoId"] for v in dot_sheet}
    seen_dropped_com: set[str] = set()
    seen_dropped_dot: set[str] = set()
    dropped_dot_by_book: dict[str, int] = {}

    for entry in all_raw_videos:
        vid = entry["videoId"]
        info = checks.get(vid, {"ok": False})
        if not info.get("ok"):
            if entry["source"] == "comunicar" and vid in sheet_com_ids:
                if vid not in seen_dropped_com:
                    seen_dropped_com.add(vid)
                    dropped_com_sheet += 1
            elif entry["source"] == "dot" and vid in sheet_dot_ids:
                if vid not in seen_dropped_dot:
                    seen_dropped_dot.add(vid)
                    dropped_dot_sheet += 1
                    bk = entry["book"]
                    dropped_dot_by_book[bk] = dropped_dot_by_book.get(bk, 0) + 1
            else:
                dropped_rss += 1
            continue

        if not entry.get("title"):
            entry["title"] = info.get("title", "")

        dedup_key = (
            entry["source"],
            entry["bookId"],
            entry["chapter"],
            entry["verseStart"],
            entry["verseEnd"],
            vid,
        )
        if dedup_key in seen_vid_keys:
            continue
        seen_vid_keys.add(dedup_key)
        valid_videos.append(entry)

    # Sort canonically: bookId, chapter, verseStart, verseEnd, source (comunicar first)
    valid_videos.sort(
        key=lambda v: (
            v["bookId"],
            v["chapter"],
            v["verseStart"],
            v["verseEnd"],
            0 if v["source"] == "comunicar" else 1,
            v["videoId"],
        )
    )

    valid_glossary: list[dict[str, Any]] = []
    seen_gloss_ids: set[str] = set()
    for g in glossary_raw:
        vid = g["videoId"]
        if not checks.get(vid, {}).get("ok"):
            continue
        if vid in seen_gloss_ids:
            continue
        seen_gloss_ids.add(vid)
        valid_glossary.append(g)

    valid_glossary.sort(key=lambda g: (g["bookId"], g["chapter"], g["title"]))

    valid_glossary_terms: list[dict[str, Any]] = []
    dropped_glossary_terms = 0
    seen_term_ids: set[str] = set()
    for t in glossary_terms_raw:
        vid = t["videoId"]
        if not checks.get(vid, {}).get("ok"):
            dropped_glossary_terms += 1
            continue
        if t["id"] in seen_term_ids:
            continue
        seen_term_ids.add(t["id"])
        valid_glossary_terms.append(t)

    valid_clips = 0
    for c in sign_clips_raw:
        vid = str(c.get("videoId", ""))
        if not YT_ID_RE.match(vid) or not checks.get(vid, {}).get("ok"):
            continue
        term = str(c.get("term", "")).strip()
        if not term:
            continue
        raw_mf = c.get("matchForms") or [term]
        match_forms = [normalize_key(str(m)) for m in raw_mf if normalize_key(str(m))]
        if not match_forms:
            continue
        first_letter_raw = strip_accents(term[0]).upper()
        letter = first_letter_raw if first_letter_raw.isalpha() else "#"
        clip_entry: dict[str, Any] = {
            "id": str(c.get("id") or f"clip-{vid}-{c.get('startSeconds', 0)}"),
            "term": term,
            "letter": letter,
            "matchForms": match_forms,
            "videoId": vid,
            "source": "clip",
        }
        if c.get("context"):
            clip_entry["context"] = str(c["context"])
        if c.get("startSeconds") is not None:
            clip_entry["startSeconds"] = int(c["startSeconds"])
        if c.get("endSeconds") is not None:
            clip_entry["endSeconds"] = int(c["endSeconds"])
        if c.get("caseSensitive"):
            clip_entry["caseSensitive"] = True
        valid_glossary_terms.append(clip_entry)
        valid_clips += 1

    valid_glossary_terms.sort(
        key=lambda t: (
            t["letter"],
            normalize_key(t["term"]),
            t.get("context", ""),
            t["id"],
        )
    )

    # 5. Compute metadata stats
    com_videos = [v for v in valid_videos if v["source"] == "comunicar"]
    dot_videos = [v for v in valid_videos if v["source"] == "dot"]
    com_books = sorted({v["bookId"] for v in com_videos})
    dot_books = sorted({v["bookId"] for v in dot_videos})
    all_books = sorted({v["bookId"] for v in valid_videos})
    nt_books_covered = [b for b in all_books if b >= 40]
    ot_books_covered = [b for b in all_books if b < 40]

    meta = {
        "updatedAt": datetime.now(timezone.utc).isoformat(),
        "totalVideos": len(valid_videos),
        "totalBooks": len(all_books),
        "ntBooksCovered": len(nt_books_covered),
        "otBooksCovered": len(ot_books_covered),
        "glossaryVideos": len(valid_glossary),
        "glossaryTerms": len(valid_glossary_terms),
        "glossaryClips": valid_clips,
        "glossaryTermsInvalidDropped": dropped_glossary_terms,
        "sources": {
            "comunicar": {
                "name": "Bíblia em Libras Comunicar",
                "videos": len(com_videos),
                "uniqueVideoIds": len({v["videoId"] for v in com_videos}),
                "books": len(com_books),
                "sheetInvalidDropped": dropped_com_sheet,
                "extraAddedFromRss": len(
                    [v for v in comunicar_rss if checks.get(v["videoId"], {}).get("ok")]
                ),
            },
            "dot": {
                "name": "Bíblia TPS / DOT Brasil",
                "videos": len(dot_videos),
                "uniqueVideoIds": len({v["videoId"] for v in dot_videos}),
                "books": len(dot_books),
                "sheetPrivateOrInvalidDropped": dropped_dot_sheet,
                "sheetDroppedByBook": dropped_dot_by_book,
                "extraAddedFromRss": len(
                    [v for v in dot_rss_videos if checks.get(v["videoId"], {}).get("ok")]
                ),
            },
        },
        "rssInvalidDropped": dropped_rss,
        "notes": [
            "Glossário individual integrado do canal oficial @Glossarioemlibras (Bíblia TPS / Kophós).",
            "Planilha de glossário palavra a palavra de 2021 retornou HTTP 410 Gone.",
            "ID hPcWNaHDMK1 (Colossenses 1:15-29) corrigido para hPcWNaHDMK0.",
        ],
    }

    data_dir = ROOT / "src" / "data"
    data_dir.mkdir(parents=True, exist_ok=True)
    (data_dir / "videos.json").write_text(
        json.dumps(valid_videos, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    (data_dir / "glossary.json").write_text(
        json.dumps(valid_glossary, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    (data_dir / "glossary-terms.json").write_text(
        json.dumps(valid_glossary_terms, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    (data_dir / "catalog-meta.json").write_text(
        json.dumps(meta, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )

    print("\n=== CATALOG SYNC SUMMARY ===")
    print(json.dumps(meta, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    sys.exit(main())
