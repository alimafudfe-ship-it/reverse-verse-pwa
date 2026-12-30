import json
from pathlib import Path

path = Path("data/index-situasi.json")
raw = json.loads(path.read_text(encoding="utf-8"))

is_wrapped = isinstance(raw, dict) and isinstance(raw.get("entries"), list)
entries = raw["entries"] if is_wrapped else raw

wave_a = [
    {
        "id": "2:280", "surah": 2, "ayah": 280, "audio_key": "002280",
        "note": "Keringanan dan sikap lapang saat menghadapi pihak yang kesulitan melunasi utang.",
        "tags": ["utang", "hutang piutang", "kesulitan ekonomi", "susah tidur utang"],
    },
    {
        "id": "2:282", "surah": 2, "ayah": 282, "audio_key": "002282",
        "note": "Prinsip pencatatan dan kejelasan akad agar tidak memicu sengketa utang-piutang.",
        "tags": ["akad", "utang piutang", "transaksi", "konflik utang"],
    },
    {
        "id": "3:134", "surah": 3, "ayah": 134, "audio_key": "003134",
        "note": "Menahan amarah, memaafkan, dan mengendalikan lisan saat emosi memuncak.",
        "tags": ["kontrol emosi", "amarah", "lisan", "memaafkan"],
    },
    {
        "id": "17:53", "surah": 17, "ayah": 53, "audio_key": "017053",
        "note": "Adab bertutur kata yang lebih baik agar tidak memicu konflik sosial.",
        "tags": ["adab bicara", "lisan", "konflik komunikasi", "tetangga"],
    },
    {
        "id": "2:286", "surah": 2, "ayah": 286, "audio_key": "002286",
        "note": "Beban hidup tidak melampaui batas kemampuan; doa memohon keringanan dan kekuatan.",
        "tags": ["tekanan hidup", "cemas", "beban mental", "doa"],
    },
    {
        "id": "2:155", "surah": 2, "ayah": 155, "audio_key": "002155",
        "note": "Ujian rasa takut, lapar, dan berkurangnya harta/hasil usaha sebagai panggilan sabar.",
        "tags": ["ujian hidup", "kecemasan", "ekonomi", "sabar"],
    },
    {
        "id": "94:5", "surah": 94, "ayah": 5, "audio_key": "094005",
        "note": "Pengingat bahwa bersama kesulitan ada kemudahan yang menyertai.",
        "tags": ["jalan keluar", "buntu", "harapan", "kelapangan"],
    },
    {
        "id": "20:25", "surah": 20, "ayah": 25, "audio_key": "020025",
        "note": "Doa melapangkan dada dan memudahkan urusan saat menghadapi tugas atau ujian berat.",
        "tags": ["ujian", "seleksi", "grogi", "doa dimudahkan"],
    },
]

existing_ids = {str(x.get("id")) for x in entries if isinstance(x, dict)}
added = 0
issues = []

for item in wave_a:
    expected_key = f"{item['surah']:03d}{item['ayah']:03d}"
    if item["audio_key"] != expected_key:
        issues.append(f"audio_key mismatch on {item['id']}")
    if item["id"] in existing_ids:
        continue
    entries.append(item)
    existing_ids.add(item["id"])
    added += 1

payload = {**raw, "entries": entries} if is_wrapped else entries
path.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
print(f"Added: {added} | Total entries: {len(entries)} | Issues found: {len(issues)}")
for err in issues:
    print(" -", err)