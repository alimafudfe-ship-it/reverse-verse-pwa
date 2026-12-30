$base = "C:\reverse-verse-pwa"
$utf8 = New-Object System.Text.UTF8Encoding($false)

$json = @'
{
  "version": "1.1.0",
  "entries": [
    {
      "id": "2:200",
      "surah": "Al-Baqarah",
      "ayah": 200,
      "tags": ["dzikir", "syukur", "keluarga", "sabar", "ibadah"],
      "audio_key": "002200",
      "note": "Mengingat Allah dengan sungguh-sungguh setelah rangkaian ibadah."
    },
    {
      "id": "2:153",
      "surah": "Al-Baqarah",
      "ayah": 153,
      "tags": ["sabar", "shalat", "ujian", "keluarga", "tenang"],
      "audio_key": "002153",
      "note": "Meminta pertolongan lewat sabar dan shalat saat tertekan."
    },
    {
      "id": "2:255",
      "surah": "Al-Baqarah",
      "ayah": 255,
      "tags": ["dzikir", "perlindungan", "amanah", "tawakal", "tenang"],
      "audio_key": "002255",
      "note": "Ayat Kursi: pengingat kekuasaan dan penjagaan Allah."
    },
    {
      "id": "3:173",
      "surah": "Ali 'Imran",
      "ayah": 173,
      "tags": ["tawakal", "rezeki", "gelisah", "sabar", "amanah"],
      "audio_key": "003173",
      "note": "Cukuplah Allah sebagai penolong saat menghadapi tekanan."
    },
    {
      "id": "4:58",
      "surah": "An-Nisa",
      "ayah": 58,
      "tags": ["amanah", "kerja", "tanggung jawab", "adil", "usaha"],
      "audio_key": "004058",
      "note": "Menunaikan amanah kepada yang berhak dan bersikap adil."
    },
    {
      "id": "13:28",
      "surah": "Ar-Ra'd",
      "ayah": 28,
      "tags": ["dzikir", "gelisah", "tenang", "hati", "sabar"],
      "audio_key": "013028",
      "note": "Hati menjadi tenteram dengan mengingat Allah."
    },
    {
      "id": "14:7",
      "surah": "Ibrahim",
      "ayah": 7,
      "tags": ["syukur", "rezeki", "nikmat", "usaha", "keluarga"],
      "audio_key": "014007",
      "note": "Syukur membuka tambahan nikmat; kufur mengundang azab."
    },
    {
      "id": "25:74",
      "surah": "Al-Furqan",
      "ayah": 74,
      "tags": ["keluarga", "doa", "pasangan", "anak", "syukur"],
      "audio_key": "025074",
      "note": "Doa memohon pasangan dan keturunan yang menyejukkan mata."
    },
    {
      "id": "65:2",
      "surah": "At-Talaq",
      "ayah": 2,
      "tags": ["rezeki", "gelisah", "keluar", "takwa", "usaha"],
      "audio_key": "065002",
      "note": "Jalan keluar dan rezeki dari arah yang tak disangka."
    },
    {
      "id": "65:3",
      "surah": "At-Talaq",
      "ayah": 3,
      "tags": ["rezeki", "tawakal", "gelisah", "amanah", "usaha"],
      "audio_key": "065003",
      "note": "Bertawakal kepada Allah sebagai pencukup kebutuhan."
    },
    {
      "id": "94:5",
      "surah": "Ash-Sharh",
      "ayah": 5,
      "tags": ["sabar", "gelisah", "ujian", "lapang", "rezeki"],
      "audio_key": "094005",
      "note": "Bersama kesulitan ada kemudahan."
    },
    {
      "id": "94:6",
      "surah": "Ash-Sharh",
      "ayah": 6,
      "tags": ["sabar", "lapang", "harapan", "tenang", "ujian"],
      "audio_key": "094006",
      "note": "Penegasan berulang bahwa kemudahan menyertai kesulitan."
    }
  ]
}
'@

[IO.File]::WriteAllText("$base\data\index-situasi.json", $json, $utf8)
Write-Host "Berhasil memperbarui data\index-situasi.json (12 entri)."