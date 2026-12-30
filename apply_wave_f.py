import json
from pathlib import Path

path = Path("data/index-situasi.json")
raw = json.loads(path.read_text(encoding="utf-8"))
is_wrapped = isinstance(raw, dict) and isinstance(raw.get("entries"), list)
entries = raw["entries"] if is_wrapped else raw

wave_f = [
    {"id":"4:54","surah":4,"ayah":54,"audio_key":"004054","note":"Mengingat karunia Allah yang luas agar tidak terjebak iri atau dengki pada sesama.","tags":["iri","hasad","dengki","cemburu","nikmat"]},
    {"id":"17:37","surah":17,"ayah":37,"audio_key":"017037","note":"Kerendahan hati dalam berjalan dan bersikap; kesombongan tidak mengubah realitas.","tags":["sombong","angkuh","ego","rendah hati","paling benar"]},
    {"id":"18:110","surah":18,"ayah":110,"audio_key":"018110","note":"Meluruskan niat agar amal tidak tercampur keinginan dipuji atau pamer.","tags":["riya","niat","ikhlas","pamer","ibadah"]},
    {"id":"2:156","surah":2,"ayah":156,"audio_key":"002156","note":"Kalimat istirja sebagai pegangan saat menghadapi kehilangan atau musibah mendadak.","tags":["duka","kehilangan","wafat","musibah","innalillah"]},
    {"id":"17:53","surah":17,"ayah":53,"audio_key":"017053","note":"Memilih tutur kata yang paling baik agar diskusi tidak berubah menjadi gesekan.","tags":["kata kasar","adab bicara","debat","lisan","komunikasi"]},
    {"id":"46:13","surah":46,"ayah":13,"audio_key":"046013","note":"Ketenangan dan rasa aman bagi yang meneguhkan sikap dan tidak larut dalam takut.","tags":["istiqamah","konsisten","kendor","bertahan","aman"]}
]

existing_ids = {str(x.get("id")) for x in entries if isinstance(x, dict)}
added = 0
skipped = []
issues = []

for item in wave_f:
    exp = f"{item['surah']:03d}{item['ayah']:03d}"
    if item["audio_key"] != exp:
        issues.append(f"mismatch {item['id']}")
    if item["id"] in existing_ids:
        skipped.append(item["id"])
        continue
    entries.append(item)
    existing_ids.add(item["id"])
    added += 1

payload = {**raw, "entries": entries} if is_wrapped else entries
path.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
print(f"Added: {added} | Skipped: {skipped} | Total: {len(entries)} | Issues: {len(issues)}")
