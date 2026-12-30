import json
from pathlib import Path

path = Path("data/index-situasi.json")
raw = json.loads(path.read_text(encoding="utf-8"))
is_wrapped = isinstance(raw, dict) and isinstance(raw.get("entries"), list)
entries = raw["entries"] if is_wrapped else raw

wave_c = [
    {
        "id": "2:286",
        "surah": 2,
        "ayah": 286,
        "audio_key": "002286",
        "note": "Batas beban sesuai kemampuan dan doa saat merasa kewalahan atau takut gagal.",
        "tags": ["burnout", "kewalahan", "takut gagal", "beban kerja", "doa"]
    },
    {
        "id": "2:282",
        "surah": 2,
        "ayah": 282,
        "audio_key": "002282",
        "note": "Prinsip pencatatan dan kejelasan dalam transaksi atau utang-piutang.",
        "tags": ["utang", "piutang", "transaksi", "akad", "keuangan"]
    },
    {
        "id": "49:12",
        "surah": 49,
        "ayah": 12,
        "audio_key": "049012",
        "note": "Larangan berburuk sangka, mencari-cari kesalahan, dan menggunjing sesama.",
        "tags": ["ghibah", "suudzon", "gosip", "buruk sangka", "lisan"]
    },
    {
        "id": "113:5",
        "surah": 113,
        "ayah": 5,
        "audio_key": "113005",
        "note": "Perlindungan dari kedengkian orang yang iri hati.",
        "tags": ["iri", "hasad", "dengki", "perlindungan", "doa"]
    },
    {
        "id": "94:5",
        "surah": 94,
        "ayah": 5,
        "audio_key": "094005",
        "note": "Kabar bahwa bersama kesulitan selalu ada kemudahan.",
        "tags": ["sempit rezeki", "buntu", "putus asa", "harapan", "ujian"]
    },
    {
        "id": "13:28",
        "surah": 13,
        "ayah": 28,
        "audio_key": "013028",
        "note": "Ketenangan hati melalui mengingat Allah saat pikiran gelisah.",
        "tags": ["gelisah", "overthinking", "susah tidur", "tenang", "dzikir"]
    }
]

existing_ids = {str(x.get("id")) for x in entries if isinstance(x, dict)}
added = 0
issues = []

for item in wave_c:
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
    print("-", err)
