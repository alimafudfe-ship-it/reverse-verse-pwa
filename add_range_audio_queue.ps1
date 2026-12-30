$appPath = "C:\reverse-verse-pwa\src\app.js"
$utf8 = New-Object System.Text.UTF8Encoding($false)

if (-not (Test-Path $appPath)) {
  throw "File tidak ditemukan: $appPath"
}

$content = [IO.File]::ReadAllText($appPath, [System.Text.Encoding]::UTF8)

if ($content -match "rangeAudioQueue") {
  Write-Host "Antrean audio rentang sudah ada di src\app.js."
  exit 0
}

$stateAnchor = "  isLooping: false,"
if (-not $content.Contains($stateAnchor)) {
  throw "Anchor state tidak ditemukan di src\app.js."
}
$content = $content.Replace(
  $stateAnchor,
  "  isLooping: false,`n  rangeAudioQueue: [],`n  rangeAudioIdx: 0,"
)

$renderAnchor = "  const url = buildAudioUrl(entry);"
$renderQueueBlock = @'
  const rangeMatch = String(entry.id || "").match(/^(\d+):(\d+)-(\d+)$/);
  if (rangeMatch) {
    const sPad = String(Number(rangeMatch[1])).padStart(3, "0");
    const startA = Number(rangeMatch[2]);
    const endA = Number(rangeMatch[3]);
    state.rangeAudioQueue = [];
    for (let a = startA; a <= endA; a++) {
      state.rangeAudioQueue.push(`${AUDIO_CDN_BASE}/${sPad}${String(a).padStart(3, "0")}.mp3`);
    }
    state.rangeAudioIdx = 0;
  } else {
    state.rangeAudioQueue = [];
    state.rangeAudioIdx = 0;
  }

  const url = state.rangeAudioQueue.length ? state.rangeAudioQueue[0] : buildAudioUrl(entry);
'@
if (-not $content.Contains($renderAnchor)) {
  throw "Anchor buildAudioUrl tidak ditemukan di src\app.js."
}
$content = $content.Replace($renderAnchor, $renderQueueBlock)

$endedOld = @'
el.audio.addEventListener("ended", () => {
  if (!state.isLooping) el.playBtn.textContent = "Putar Audio";
});
'@
$endedNew = @'
el.audio.addEventListener("ended", async () => {
  if (state.isLooping) return;
  if (state.rangeAudioQueue.length && state.rangeAudioIdx + 1 < state.rangeAudioQueue.length) {
    state.rangeAudioIdx += 1;
    el.audio.src = state.rangeAudioQueue[state.rangeAudioIdx];
    const ayatKe = state.rangeAudioIdx + 1;
    setStatus(`Memutar audio rentang (ayat ke-${ayatKe} dari ${state.rangeAudioQueue.length})...`);
    try {
      await el.audio.play();
      el.playBtn.textContent = "Jeda Audio";
      return;
    } catch {
      setStatus("Audio ayat berikutnya gagal diputar.", true);
    }
  }
  state.rangeAudioIdx = 0;
  el.playBtn.textContent = "Putar Audio";
});
'@
if (-not $content.Contains($endedOld)) {
  throw "Blok listener ended tidak ditemukan di src\app.js."
}
$content = $content.Replace($endedOld, $endedNew)

[IO.File]::WriteAllText($appPath, $content, $utf8)
Write-Host "Berhasil menambahkan antrean audio rentang ke src\app.js."