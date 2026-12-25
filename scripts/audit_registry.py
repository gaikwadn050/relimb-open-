"""Validate source metadata only; no molecular or therapeutic predictions."""
import json
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parents[1]
REQUIRED = ("id", "species", "context", "url", "role", "status", "limitation")
HOSTS = {"www.ncbi.nlm.nih.gov", "explore.data.humancellatlas.org"}

def validate(rows):
    if not isinstance(rows, list) or not rows:
        raise ValueError("Dataset registry must contain at least one entry")
    seen = set()
    for row in rows:
        if not isinstance(row, dict) or any(not isinstance(row.get(k), str) or not row[k].strip() for k in REQUIRED):
            raise ValueError("Missing or invalid dataset metadata")
        if row["id"] in seen:
            raise ValueError(f"Duplicate ID: {row['id']}")
        seen.add(row["id"])
        url = urlparse(row["url"])
        if url.scheme != "https" or url.hostname not in HOSTS:
            raise ValueError(f"Unapproved source URL: {row['url']}")
    return rows

def main():
    rows = validate(json.loads((ROOT / "data/datasets.json").read_text(encoding="utf-8")))
    lines = ["# Dataset registry audit", "", f"Validated {len(rows)} metadata entries.", "",
             "This is a local metadata check, not an expression analysis or a live URL/permission check.", ""]
    for row in rows:
        lines += [f"## {row['id']}", f"- Species: {row['species']}",
                  f"- Context: {row['context']}", f"- Role: {row['role']}",
                  f"- Status: {row['status']}", f"- Source: {row['url']}",
                  f"- Limitation: {row['limitation']}", ""]
    target = ROOT / "research/registry-audit.md"
    target.write_text("\n".join(lines), encoding="utf-8")
    print(f"Validated {len(rows)} dataset metadata records; wrote {target.relative_to(ROOT)}.")

if __name__ == "__main__":
    main()
