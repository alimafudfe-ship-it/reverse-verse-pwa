import json
import time
import urllib.request
from pathlib import Path

out_file = Path(r"C:\reverse-verse-pwa\quran_30juz_source.json")
surah_list = []

for s in range(1, 115):
    # Contoh ambil teks Arab Uthmani & terjemahan Indonesia dari API publik (sesuaikan endpoint jika perlu)
    url_ar = f"https://api.alquran.cloud/v1/surah/{s}/quran-uthmani"
    url_id = f"https://api.alquran.cloud/v1/surah/{s}/id.indonesian"

    data_ar = json.loads(urllib.request.urlopen(url_ar, timeout=30).read().decode("utf-8"))["data"]
    data_id = json.loads(urllib.request.urlopen(url_id, timeout=30).read().decode("utf-8"))["data"]

    verses = []
    for a_ar, a_id in zip(data_ar["ayahs"], data_id["ayahs"]):
        verses.append({
            "ayah": a_ar["numberInSurah"],
            "arab_uthmani": a_ar["text"],
            "terjemahan": a_id["text"],
        })

    surah_list.append({
        "number": s,
        "name_latin": data_ar["englishName"],
        "verses": verses,
    })
    print(f"Surah {s}/114 selesai")
    time.sleep(0.15)

out_file.write_text(json.dumps(surah_list, ensure_ascii=False), encoding="utf-8")
print("Tersimpan:", out_file)