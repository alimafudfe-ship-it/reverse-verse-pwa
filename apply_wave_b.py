import json
from pathlib import Path

path = Path("data/index-situasi.json")
raw = json.loads(path.read_text(encoding="utf-8"))

is_wrapped = isinstance(raw, dict) and isinstance(raw.get("entries"), list)
entries = raw["entries"] if is_wrapped else raw

wave_b = [
    {
        "id": "2:255", "surah": 2, "ayah": 255, "audio_key": "002255",
        "note": "Pengingat penjagaan dan ketenangan batin saat malam hari atau pikiran tidak kunjung tenang.",
        "tags": ["insomnia", "susah tidur", "gelisah malam", "penjagaan"]
    },
    {
        "id": "4:36", "surah": 4, "ayah": 36, "audio_key": "004036",
        "note": "Menjaga hak sesama termasuk tetangga dekat, tetangga jauh, dan teman sejawat.",
        "tags": ["tetangga", "konflik lingkungan", "rukun", "adab sosial"]
    },
    {
        "id": "17:27", "surah": 17, "ayah": 27, "audio_key": "017027",
        "note": "Rem untuk perilaku konsumtif, impulsif, dan gaya hidup berlebihan.",
        "tags": ["konsumtif", "boros", "fomo", "keuangan"]
    },
    {
        "id": "49:6", "surah": 49, "ayah": 6, "audio_key": "049006",
        "note": "Kewajiban memeriksa kebenaran kabar (tabayyun) agar tidak ikut menyebar fitnah.",
        "tags": ["hoaks", "fitnah", "berita buruk", "tabayyun"]
    },
    {
        "id": "3:173", "surah": 3, "ayah": 173, "audio_key": "003173",
        "note": "Peneguhan hati saat menghadapi tekanan, ancaman, atau kekecewaan pada manusia.",
        "tags": ["hasbunallah", "tertekan", "kecewa", "tawakal"]
    },
    {
        "id": "39:53", "surah": 39, "ayah": 53, "audio_key": "039053",
        "note": "Harapan untuk kembali memperbaiki diri tanpa tenggelam dalam keputusasaan atas masa lalu.",
        "tags": ["merasa berdosa", "taubat", "penyesalan", "harapan"]
    },
    {
        "id": "42:41", "surah": 42, "ayah": 41, "audio_key": "042041",
        "note": "Posisi orang yang terzalimi dan batas sikap saat haknya dilanggar.",
        "tags": ["kezaliman", "hak dirampas", "sengketa", "keadilan"]
    },
    {
        "id": "4:58", "surah": 4, "ayah": 58, "audio_key": "004058",
        "note": "Kewajiban menunaikan amanah dan bersikap adil dalam tanggung jawab publik maupun usaha.",
        "tags": ["amanah", "kepercayaan", "integritas", "tanggung jawab"]
    },
]

existing_ids = {str(x.get("id")) for x in entries if isinstance(x, dict)}
added = 0
issues = []

for item in wave_b:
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
