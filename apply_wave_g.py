import json
from pathlib import Path

path = Path("data/index-situasi.json")
raw = json.loads(path.read_text(encoding="utf-8"))
is_wrapped = isinstance(raw, dict) and isinstance(raw.get("entries"), list)
entries = raw["entries"] if is_wrapped else raw

wave_g = [
    {"id":"2:286","surah":2,"ayah":286,"audio_key":"002286","note":"Beban yang diberikan tidak melampaui batas kemampuan; pengingat agar tidak memaksakan diri melampaui daya tahan.","tags":["kelelahan","burnout","kewalahan","beban","lelah"]},
    {"id":"94:6","surah":94,"ayah":6,"audio_key":"094006","note":"Penegasan bahwa kesulitan selalu diiringi kelapangan, bukan kondisi buntu selamanya.","tags":["jalan buntu","mentok","buntu","solusi","harapan"]},
    {"id":"39:53","surah":39,"ayah":53,"audio_key":"039053","note":"Pintu taubat dan harapan tetap terbuka meski merasa sudah terlalu jauh salah langkah.","tags":["menyesal","taubat","bersalah","kembali","ampunan"]},
    {"id":"49:12","surah":49,"ayah":12,"audio_key":"049012","note":"Menahan prasangka buruk, mencari-cari kesalahan, dan membicarakan orang di belakang.","tags":["suudzon","prasangka","ghibah","gosip","curiga"]},
    {"id":"13:28","surah":13,"ayah":28,"audio_key":"013028","note":"Jangkar ketenangan batin saat pikiran berisik dan gelisah sulit diredakan.","tags":["overthinking","gelisah","cemas","tenang","pikiran"]},
    {"id":"16:97","surah":16,"ayah":97,"audio_key":"016097","note":"Nilai kehidupan yang bermakna dan rasa cukup bagi siapa pun yang menjaga amal serta keimanan.","tags":["hidup bermakna","tujuan hidup","hampa","kosong","makna"]}
]

existing_ids = {str(x.get("id")) for x in entries if isinstance(x, dict)}
added = 0
skipped = []
issues = []

for item in wave_g:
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
