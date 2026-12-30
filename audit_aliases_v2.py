import json
from pathlib import Path

base = Path(".")
situasi = json.loads((base / "data/index-situasi.json").read_text(encoding="utf-8"))
alias_idx = json.loads((base / "data/alias_index.json").read_text(encoding="utf-8"))

entries = situasi.get("entries", situasi) if isinstance(situasi, dict) else situasi

# Kumpulkan topik & ayat yang benar-benar ada di index-situasi.json
covered_topics = set()
covered_ayat_ids = set()

for item in entries:
    if not isinstance(item, dict):
        continue
    for k in ("topik", "topic", "slug", "id"):
        if item.get(k):
            covered_topics.add(str(item[k]).strip())
    for aid in item.get("ayat_ids", item.get("ids", [])):
        covered_ayat_ids.add(str(aid).strip())

topics_map = alias_idx.get("topics", alias_idx) if isinstance(alias_idx, dict) else {}

# Balikkan alias_index: target_topic -> daftar alias
targets = {}
for alias_key, val in topics_map.items():
    target = str(val).strip() if not isinstance(val, (dict, list)) else str(val)
    targets.setdefault(target, []).append(str(alias_key))

uncovered_targets = sorted([t for t in targets if t not in covered_topics])
covered_targets = sorted([t for t in targets if t in covered_topics])

print(f"Total kunci alias          : {len(topics_map)}")
print(f"Total target topik unik    : {len(targets)}")
print(f"Target sudah ter-cover      : {len(covered_targets)}")
print(f"Target belum ter-cover     : {len(uncovered_targets)}")
print("\n--- Daftar Target Uncovered ---")
for t in uncovered_targets:
    print(f"- {t} (jumlah alias: {len(targets[t])})")