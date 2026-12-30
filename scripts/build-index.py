import json
import re
from pathlib import Path

ROOT = Path(r"C:\reverse-verse-pwa")
DATA = ROOT / "data"
SURAH_DIR = DATA / "surah"

index_path = DATA / "index-situasi.json"
alias_path = DATA / "alias_index.json"
meta_path = DATA / "surah-meta.json"

raw_index = json.loads(index_path.read_text(encoding="utf-8"))
entries = raw_index.get("entries", []) if isinstance(raw_index, dict) else raw_index
alias_map = json.loads(alias_path.read_text(encoding="utf-8"))
surah_meta = json.loads(meta_path.read_text(encoding="utf-8")) if meta_path.exists() else {}

# Kumpulkan kata kunci alias per potongan nama topik
topic_keywords = {}
for kata, topik_list in alias_map.items():
    kata_bersih = kata.strip().lower()
    for topik in topik_list:
        t = str(topik).lower()
        topic_keywords.setdefault(t, set()).add(kata_bersih)

# Baca ayat yang benar-benar ada di folder data/surah
ayah_ditemukan = set()
if SURAH_DIR.exists():
    for file in SURAH_DIR.glob("*.json"):
        try:
            isi = json.loads(file.read_text(encoding="utf-8"))
        except Exception:
            continue
        daftar = isi if isinstance(isi, list) else (isi.get("verses") or isi.get("ayahs") or isi.get("entries") or [])
        for v in daftar:
            s = v.get("surah") or v.get("surah_number") or v.get("chapter")
            a = v.get("ayah") or v.get("ayah_number") or v.get("verse")
            if s and a:
                ayah_ditemukan.add((int(s), int(a)))

# Perkaya tags pada entri yang sudah ada
existing_ids = set()
for item in entries:
    eid = str(item.get("id", "")).strip()
    existing_ids.add(eid)
    tags = set(x.lower() for x in item.get("tags", []))
    teks_acuan = f"{item.get('note', '')} {' '.join(tags)}".lower()

    for kata, topik_list in alias_map.items():
        kata_bersih = kata.strip().lower()
        if len(kata_bersih) >= 4 and kata_bersih in teks_acuan:
            tags.add(kata_bersih)
        for topik in topik_list:
            potongan = re.sub(r"^sinonim_(\d+_)?", "", str(topik).lower()).replace("_", " ")
            if any(t in tags for t in potongan.split() if len(t) >= 5):
                tags.add(kata_bersih)

    item["tags"] = sorted(tags)[:12]

# Buat cadangan entri dari ayat yang ada di folder surah (dibatasi agar tetap rapi)
tambahan = 0
for s, a in sorted(ayah_ditemukan):
    eid = f"{s}:{a}"
    if eid in existing_ids:
        continue
    nama_surah = ""
    if isinstance(surah_meta, dict):
        meta_s = surah_meta.get(str(s)) or {}
        nama_surah = meta_s.get("nama_latin") or meta_s.get("name") or f"Surah {s}"
    entries.append({
        "id": eid,
        "surah": nama_surah,
        "ayah": a,
        "tags": [f"surah-{s}"],
        "audio_key": f"{s:03d}{a:03d}",
        "note": ""
    })
    existing_ids.add(eid)
    tambahan += 1

# Backup dulu sebelum menimpa
backup_path = DATA / "index-situasi.backup.json"
backup_path.write_text(json.dumps({"entries": entries}, ensure_ascii=False, indent=2), encoding="utf-8")

# Simpan hasil akhir
if isinstance(raw_index, dict):
    raw_index["entries"] = entries
    index_path.write_text(json.dumps(raw_index, ensure_ascii=False, indent=2), encoding="utf-8")
else:
    index_path.write_text(json.dumps(entries, ensure_ascii=False, indent=2), encoding="utf-8")

print(f"Selesai. Total entri: {len(entries)} | Tambahan otomatis: {tambahan} | Backup: {backup_path.name}")