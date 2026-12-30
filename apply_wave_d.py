import json
from pathlib import Path

path = Path('data/index-situasi.json')
raw = json.loads(path.read_text(encoding='utf-8'))
is_wrapped = isinstance(raw, dict) and isinstance(raw.get('entries'), list)
entries = raw['entries'] if is_wrapped else raw

wave_d = [
    {'id': '17:36', 'surah': 17, 'ayah': 36, 'audio_key': '017036', 'note': 'Tanggung jawab pendengaran, penglihatan, dan hati sebelum ikut menyebarkan kabar.', 'tags': ['ghibah', 'hoaks', 'fitnah', 'lisan', 'klarifikasi']},
    {'id': '3:134', 'surah': 3, 'ayah': 134, 'audio_key': '003134', 'note': 'Menahan amarah, memaafkan, dan berbuat baik saat emosi memuncak.', 'tags': ['marah', 'emosi', 'maaf', 'sabar', 'konflik']},
    {'id': '4:128', 'surah': 4, 'ayah': 128, 'audio_key': '004128', 'note': 'Islah dan kompromi realistis saat hubungan rumah tangga terasa hambar atau tegang.', 'tags': ['rumah tangga', 'pasangan', 'islah', 'keluarga', 'damai']},
    {'id': '4:58', 'surah': 4, 'ayah': 58, 'audio_key': '004058', 'note': 'Menunaikan amanah kepada yang berhak dan memutus perkara secara adil.', 'tags': ['amanah', 'tanggung jawab', 'kerja', 'kepercayaan', 'adil']},
    {'id': '14:7', 'surah': 14, 'ayah': 7, 'audio_key': '014007', 'note': 'Syukur sebagai penguat dan pembuka tambahan nikmat saat mulai bangkit.', 'tags': ['syukur', 'nikmat', 'pulih', 'evaluasi', 'tenang']},
    {'id': '39:53', 'surah': 39, 'ayah': 53, 'audio_key': '039053', 'note': 'Harapan taubat dan pintu kembali terbuka meski merasa jauh atau bersalah.', 'tags': ['menyesal', 'taubat', 'minder', 'bersalah', 'harapan']},
]

existing_ids = {str(x.get('id')) for x in entries if isinstance(x, dict)}
added = 0
skipped = []
issues = []

for item in wave_d:
    expected_key = f"{item['surah']:03d}{item['ayah']:03d}"
    if item['audio_key'] != expected_key:
        issues.append(f"audio_key mismatch on {item['id']}")
    if item['id'] in existing_ids:
        skipped.append(item['id'])
        continue
    entries.append(item)
    existing_ids.add(item['id'])
    added += 1

payload = {**raw, 'entries': entries} if is_wrapped else entries
path.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding='utf-8')
print(f'Added: {added} | Skipped: {skipped} | Total: {len(entries)} | Issues: {len(issues)}')
