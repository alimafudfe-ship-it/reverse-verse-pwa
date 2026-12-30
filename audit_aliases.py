import json
from pathlib import Path

base = Path(".")
situasi = json.loads((base / "data/index-situasi.json").read_text(encoding="utf-8"))
alias_idx = json.loads((base / "data/alias_index.json").read_text(encoding="utf-8"))

# Kumpulkan semua ID ayat yang sudah terpakai di index-situasi.json
covered_ids = set()
entries = situasi.get("entries", situasi) if isinstance(situasi, dict) else situasi
for item in entries:
    for aid in item.get("ayat_ids", item.get("ids", [])):
        covered_ids.add(str(aid))

# Deteksi struktur alias_index.json (dict topik -> list alias / ids)
topics = alias_idx.get("topics", alias_idx) if isinstance(alias_idx, dict) else {}

uncovered = []
partial = []

for topic, payload in topics.items():
    if isinstance(payload, dict):
        ids = [str(x) for x in payload.get("ayat_ids", payload.get("ids", []))]
        aliases = payload.get("aliases", [])
    elif isinstance(payload, list):
        ids = [str(x) for x in payload]
        aliases = []
    else:
        ids, aliases = [], []

    hit = [i for i in ids if i in covered_ids]
    if not ids or not hit:
        uncovered.append((topic, len(aliases), ids))
    elif len(hit) < len(ids):
        partial.append((topic, len(hit), len(ids)))

print(f"Total topik alias : {len(topics)}")
print(f"Uncovered penuh   : {len(uncovered)}")
print(f"Partial coverage  : {len(partial)}")
print("\n--- Contoh 30 Topik Uncovered ---")
for t, n_alias, ids in uncovered[:30]:
    print(f"- {t} (aliases={n_alias}, ids={ids[:5]})")