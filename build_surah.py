import json
from pathlib import Path

# Asumsi input: list/dict 114 surah dari sumber resmi yang sudah kamu simpan lokal
src_path = Path("quran_30juz_source.json")
out_dir = Path("data/surah")
out_dir.mkdir(parents=True, exist_ok=True)

raw = json.loads(src_path.read_text(encoding="utf-8"))
meta = {}

for s in raw:
    num = int(s["number"])
    name = s["name_latin"]
    verses_obj = {}
    for v in s["verses"]:
        verses_obj[str(v["ayah"])] = {
            "arab_uthmani": v["arab_uthmani"],
            "terjemahan": v["terjemahan"],
        }
    meta[str(num)] = {"name": name, "verses": len(verses_obj)}
    (out_dir / f"{num:03d}.json").write_text(
        json.dumps({"surah": num, "name": name, "verses": verses_obj}, ensure_ascii=False),
        encoding="utf-8",
    )

Path("data/surah-meta.json").write_text(
    json.dumps(meta, ensure_ascii=False, indent=2),
    encoding="utf-8",
)
print("Selesai memecah surah.")