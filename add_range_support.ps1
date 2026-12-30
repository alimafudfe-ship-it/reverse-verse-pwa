$appPath = "C:\reverse-verse-pwa\src\app.js"
$utf8 = New-Object System.Text.UTF8Encoding($false)

if (-not (Test-Path $appPath)) {
  throw "File tidak ditemukan: $appPath"
}

$content = [IO.File]::ReadAllText($appPath, [System.Text.Encoding]::UTF8)

if ($content -match "resolveRangeVerse") {
  Write-Host "Dukungan rentang surah:awal-akhir sudah ada di src\app.js."
  exit 0
}

$helperFn = @'
async function resolveRangeVerse(surahNum, startAyah, endAyah) {
  const s = String(Number(surahNum));
  const start = Number(startAyah);
  const end = Number(endAyah);
  const chunk = await loadSurahChunk(s);
  const name = chunk.name || surahMeta[s]?.name || `Surah ${s}`;

  const arabicParts = [];
  const translationParts = [];
  for (let a = start; a <= end; a++) {
    const v = chunk.verses?.[String(a)];
    if (!v) continue;
    arabicParts.push(`${v.arab_uthmani} (${a})`);
    translationParts.push(`[${a}] ${v.terjemahan}`);
  }

  return {
    id: `${s}:${start}-${end}`,
    surah: name,
    ayah: `${start}-${end}`,
    arab_uthmani: arabicParts.join(" "),
    terjemahan: translationParts.join(" "),
    note: `Rentang ayat ${start} s.d. ${end} (audio diputar dari ayat ${start}).`,
    audio_key: `${s.padStart(3, "0")}${String(start).padStart(3, "0")}`
  };
}

'@

$targetAnchor = "async function runSearch(raw) {"
if ($content -notmatch [regex]::Escape($targetAnchor)) {
  throw "Anchor 'async function runSearch(raw) {' tidak ditemukan di src\app.js."
}
$content = $content.Replace($targetAnchor, $helperFn + $targetAnchor)

$rangeBlock = @'
  const rangeMatch = q.match(/^(\d{1,3}):(\d{1,3})\s*-\s*(\d{1,3})$/);
  if (rangeMatch) {
    const s = Number(rangeMatch[1]);
    const start = Number(rangeMatch[2]);
    const end = Number(rangeMatch[3]);
    const maxVerses = Number(surahMeta[String(s)]?.verses || 0);
    if (!maxVerses) return setStatus(`Surah ${s} tidak valid (1-114).`, true);
    if (start < 1 || end < start || end > maxVerses) {
      return setStatus(`Rentang ${start}-${end} di luar batas ${surahMeta[String(s)].name} (1-${maxVerses}).`, true);
    }
    if (end - start + 1 > 15) {
      return setStatus("Maksimal 15 ayat per rentang agar tetap ringan.", true);
    }
    try {
      setStatus(`Memuat rentang ${s}:${start}-${end}...`);
      const rangeEntry = await resolveRangeVerse(s, start, end);
      state.candidates = [rangeEntry];
      state.activeIndex = 0;
      await renderActiveVerse();
    } catch {
      setStatus(`Gagal memuat chunk surah ${s}.`, true);
    }
    return;
  }

  const m = q.match(/^(\d{1,3}):(\d{1,3})$/);
'@

$singleMatchAnchor = "  const m = q.match(/^(\d{1,3}):(\d{1,3})$/);"
if ($content -notmatch [regex]::Escape($singleMatchAnchor)) {
  throw "Pola single match tidak ditemukan di src\app.js."
}
$content = $content.Replace($singleMatchAnchor, $rangeBlock)

# Cegah renderActiveVerse menimpa entry rentang dengan resolveVerseText(candidate)
$renderOld = @'
  setStatus("Memuat teks surah...");
  const entry = await resolveVerseText(candidate);
  state.candidates[state.activeIndex] = entry;
'@
$renderNew = @'
  setStatus("Memuat teks surah...");
  const isRangeEntry = typeof candidate === "object" && candidate !== null && String(candidate.id).includes("-");
  const entry = isRangeEntry ? candidate : await resolveVerseText(candidate);
  state.candidates[state.activeIndex] = entry;
'@
if ($content.Contains($renderOld)) {
  $content = $content.Replace($renderOld, $renderNew)
}

[IO.File]::WriteAllText($appPath, $content, $utf8)
Write-Host "Berhasil menambahkan dukungan rentang surah:awal-akhir ke src\app.js."