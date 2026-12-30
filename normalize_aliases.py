import json
from pathlib import Path

src = Path("data/alias_index.json")
raw = json.loads(src.read_text(encoding="utf-8"))
topics_map = raw.get("topics", raw) if isinstance(raw, dict) else {}

merged = {}
array_keys = 0

for alias_key, val in topics_map.items():
    if isinstance(val, list):
        array_keys += 1
        chosen = str(val[0]).strip() if val else ""
    else:
        chosen = str(val).strip()
    if chosen:
        merged[str(alias_key)] = chosen

out_obj = {"topics": merged} if isinstance(raw, dict) and "topics" in raw else merged
Path("data/alias_index.normalized.json").write_text(
    json.dumps(out_obj, ensure_ascii=False, indent=2), encoding="utf-8"
)

print(f"Total alias diproses : {len(merged)}")
print(f"Alias tadinya array   : {array_keys}")
print(f"Topik unik hasil     : {len(set(merged.values()))}")