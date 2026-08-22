#!/usr/bin/env python3
"""DOCX → public/legal/*.json. Body text is copied as-is; no extra clauses."""
from __future__ import annotations

import json
import re
from pathlib import Path

from docx import Document
from docx.oxml.ns import qn

UPLOADS = Path("/home/ubuntu/.cursor/projects/workspace/uploads")
OUT = Path(__file__).resolve().parents[1] / "public" / "legal"

DOCS = [
    {
        "id": "terms",
        "match": "v1.2_20260813",
        "htmlPath": "/terms.html",
        "jsonPath": "/terms.json",
        "sourceFile": "HNHP_이용약관_v1.2_20260813.docx",
    },
    {
        "id": "privacy",
        "match": "v1.4_20260813",
        "htmlPath": "/privacy.html",
        "jsonPath": "/privacy.json",
        "sourceFile": "HNHP_개인정보처리방침_v1.4_20260813.docx",
    },
    {
        "id": "privacy-consent",
        "match": "v1.5_260813",
        "htmlPath": "/privacy-consent.html",
        "jsonPath": "/privacy-consent.json",
        "sourceFile": "HNHP_개인정보_수집이용동의서_v1.5_260813.docx",
    },
    {
        "id": "sensitive-consent",
        "match": "v1.4_260813",
        "htmlPath": "/sensitive-consent.html",
        "jsonPath": "/sensitive-consent.json",
        "sourceFile": "HNHP_민감정보_수집이용동의서_v1.4_260813.docx",
    },
]

HEADING_RE = re.compile(r"^제\d+조")
META_RE = re.compile(r"^(공고일자|시행일자|버전)\s*:\s*(.+?)\s*$")
BULLET_RE = re.compile(r"^·\s*")


def find_file(match: str) -> Path:
    hits = [p for p in UPLOADS.glob("*.docx") if match in p.name]
    if len(hits) != 1:
        raise SystemExit(f"expected 1 file for {match}, got {hits}")
    return hits[0]


def para_text(p_el) -> str:
    return "".join(t.text or "" for t in p_el.iter(qn("w:t")))


def cell_text(cell) -> str:
    parts = [p.text for p in cell.paragraphs]
    return " ".join(part.rstrip() for part in parts if part.strip() or part).strip()


def table_block(tbl_el, tables: list) -> dict:
    table = tables.pop(0)
    headers = [cell_text(c) for c in table.rows[0].cells]
    rows = [[cell_text(c) for c in row.cells] for row in table.rows[1:]]
    return {"type": "table", "headers": headers, "rows": rows}


def extract(path: Path) -> dict:
    doc = Document(str(path))
    tables = list(doc.tables)
    blocks: list[dict] = []
    title = ""
    meta = {"announcedDate": "", "effectiveDate": "", "version": ""}

    for child in doc.element.body.iterchildren():
        tag = child.tag.split("}")[-1]
        if tag == "tbl":
            blocks.append(table_block(child, tables))
            continue
        if tag != "p":
            continue
        text = para_text(child).strip()
        if not text:
            continue
        meta_m = META_RE.match(text)
        if meta_m:
            key, value = meta_m.group(1), meta_m.group(2).strip()
            if key == "공고일자":
                meta["announcedDate"] = value
            elif key == "시행일자":
                meta["effectiveDate"] = value
            elif key == "버전":
                meta["version"] = value
            continue
        if not title:
            title = text
            blocks.append({"type": "title", "text": text})
            continue
        if HEADING_RE.match(text):
            blocks.append({"type": "heading", "text": text})
            continue
        if BULLET_RE.match(text):
            item = BULLET_RE.sub("", text)
            if blocks and blocks[-1]["type"] == "list":
                blocks[-1]["items"].append(item)
            else:
                blocks.append({"type": "list", "items": [item]})
            continue
        blocks.append({"type": "paragraph", "text": text})

    return {
        "title": title,
        "version": meta["version"],
        "announcedDate": meta["announcedDate"],
        "effectiveDate": meta["effectiveDate"],
        "blocks": blocks,
        "meta": {
            "공고일자": meta["announcedDate"],
            "시행일자": meta["effectiveDate"],
            "버전": meta["version"],
        },
    }


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    catalog = []
    for spec in DOCS:
        src = find_file(spec["match"])
        extracted = extract(src)
        payload = {
            "id": spec["id"],
            "title": extracted["title"],
            "sourceFile": spec["sourceFile"],
            "version": extracted["version"],
            "announcedDate": extracted["announcedDate"],
            "effectiveDate": extracted["effectiveDate"],
            "language": "ko",
            "htmlPath": spec["htmlPath"],
            "jsonPath": spec["jsonPath"],
            "blocks": extracted["blocks"],
            "meta": extracted["meta"],
        }
        dest = OUT / f"{spec['id']}.json"
        dest.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        catalog.append(
            {
                "id": spec["id"],
                "title": payload["title"],
                "version": payload["version"],
                "announcedDate": payload["announcedDate"],
                "effectiveDate": payload["effectiveDate"],
                "htmlPath": payload["htmlPath"],
                "jsonPath": payload["jsonPath"],
                "sourceFile": spec["sourceFile"],
            }
        )
        print("wrote", dest.name, payload["title"], "blocks", len(payload["blocks"]))

    (OUT / "index.json").write_text(
        json.dumps({"updatedAt": catalog[0]["effectiveDate"], "documents": catalog}, ensure_ascii=False, indent=2)
        + "\n",
        encoding="utf-8",
    )


if __name__ == "__main__":
    main()
