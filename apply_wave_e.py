import json
from pathlib import Path

path = Path("data/index-situasi.json")
raw = json.loads(path.read_text(encoding="utf-8"))
is_wrapped = isinstance(raw, dict) and isinstance(raw.get("entries"), list)
entries = raw["entries"] if is_wrapped else raw

wave_e = [
    {
        "id": "3:159",
        "surah": 3,
        "ayah": 159,
        "audio_key": "003159",
        "note": "Musyawarah, kelembutan sikap, dan tawakal penuh setelah keputusan diambil.",
        "tags": ["ragu", "bimbang", "keputusan", "tawakal", "ikhtiar"]
    },
    {
        "id": "2:155",
        "surah": 2,
        "ayah": 155,
        "audio_key": "002155",
        "note": "Ujian rasa takut, lapar, dan berkurangnya harta/jiwa serta kabar gembira bagi yang sabar.",
        "tags": ["takut gagal", "cemas", "ujian", "sabar", "masa depan"]
    },
    {
        "id": "42:41",
        "surah": 42,
        "ayah": 41,
        "audio_key": "042041",
        "note": "Pembelaan bagi yang dizalimi, namun tetap dalam batas proporsional dan adil.",
        "tags": ["dizalimi", "sakit hati", "tidak adil", "keadilan", "pembelaan"]
    },
    {
        "id": "12:86",
        "surah": 12,
        "ayah": 86,
        "audio_key": "012086",
        "note": "Mengadukan kesedihan dan kepenatan batin hanya kepada Allah.",
        "tags": ["lelah batin", "sedih", "mengadu", "putus asa", "pasrah"]
    },
    {
        "id": "9:119",
        "surah": 9,
        "ayah": 119,
        "audio_key": "009119",
        "note": "Menjaga kejujuran dan kebersamaan dengan orang-orang yang benar.",
        "tags": ["jujur", "integritas", "amanah", "lurus", "kepercayaan"]
    },
    {
        "id": "65:3",
        "surah": 65,
        "ayah": 3,
        "audio_key": "065003",
        "note": "Kecukupan dari arah tak terduga bagi yang bertawakal setelah berikhtiar.",
        "tags": ["tawakal", "rezeki", "ikhtiar", "cukup", "tenang"]
    }
]

existing_ids = {str(x.get("id")) for x in entries if isinstance(x, dict)}
added = 0
skipped = []
issues = []

for item in wave_e:
    expected_key = f"{item['surah']:03d}{item['ayah']:03d}"
    if item["audio_key"] != expected_key:
        issues.append(f"audio_key mismatch on {item['id']}")
    if item["id"] in existing_ids:
        skipped.append(item["id"])
        continue
    entries.append(item)
    existing_ids.add(item["id"])
    added += 1

payload = {**raw, "entries": entries} if is_wrapped else entries
path.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
print(f"Added: {added} | Skipped: {skipped} | Total: {len(entries)} | Issues: {len(issues)}")
for err in issues:
    print("-", err)