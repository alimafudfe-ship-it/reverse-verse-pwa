$base = "C:\reverse-verse-pwa"
$utf8 = New-Object System.Text.UTF8Encoding($false)
New-Item -ItemType Directory -Force -Path "$base\src", "$base\data" | Out-Null

$manifest = @'
{
  "name": "Reverse Verse",
  "short_name": "ReverseVerse",
  "start_url": "./",
  "display": "standalone",
  "background_color": "#f8fafc",
  "theme_color": "#0f766e"
}
'@
[IO.File]::WriteAllText("$base\manifest.json", $manifest, $utf8)

$sw = @'
const CACHE_NAME = "reverse-verse-v1";
const CORE_ASSETS = ["./", "./index.html", "./manifest.json", "./src/app.js", "./src/matcher.js", "./data/index-situasi.json"];
self.addEventListener("install", (e) => e.waitUntil(caches.open(CACHE_NAME).then((c) => c.addAll(CORE_ASSETS))));
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  e.respondWith(caches.match(e.request).then((cached) => cached || fetch(e.request)));
});
'@
[IO.File]::WriteAllText("$base\sw.js", $sw, $utf8)

$matcher = @'
export function matchLocalSituations(query, entries, limit = 5) {
  const tokens = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (!tokens.length) return [];
  return entries
    .map((entry) => {
      const hay = `${entry.surah} ${(entry.tags || []).join(" ")} ${entry.terjemahan || ""}`.toLowerCase();
      const score = tokens.reduce((acc, t) => acc + (hay.includes(t) ? 1 : 0), 0);
      return { entry, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => x.entry);
}
'@
[IO.File]::WriteAllText("$base\src\matcher.js", $matcher, $utf8)

$data = @'
{
  "version": "1.0.0",
  "entries": [
    {
      "id": "2:200",
      "surah": "Al-Baqarah",
      "ayah": 200,
      "tags": ["dzikir", "syukur", "keluarga", "sabar"],
      "audio_key": "002200",
      "arab_uthmani": "فَإِذَا قَضَيْتُم مَّنَاسِكَكُمْ فَاذْكُرُوا اللَّهَ كَذِكْرِكُمْ آبَاءَكُمْ أَوْ أَشَدَّ ذِكْرًا",
      "terjemahan": "Apabila kamu telah menyelesaikan manasik, maka berzikirlah kepada Allah sebagaimana kamu menyebut nenek moyang kamu, bahkan lebih dari itu.",
      "note": "Contoh entri awal untuk uji coba 2:200 dan pencarian tag."
    }
  ]
}
'@
[IO.File]::WriteAllText("$base\data\index-situasi.json", $data, $utf8)

$app = @'
import { matchLocalSituations } from "./matcher.js";
const INDEX_URL = "./data/index-situasi.json";
const AUDIO_CDN_BASE = "https://everyayah.com/data/Alafasy_128kbps";
const state = { entries: [], candidates: [], activeIndex: 0, isLooping: false, debounceTimer: null };
const el = {
  form: document.getElementById("searchForm"), input: document.getElementById("situationInput"),
  chips: document.getElementById("quickChips"), status: document.getElementById("statusMsg"),
  card: document.getElementById("resultCard"), ref: document.getElementById("verseRef"),
  counter: document.getElementById("resultCounter"), arabic: document.getElementById("arabicText"),
  translation: document.getElementById("translationText"), note: document.getElementById("noteText"),
  audio: document.getElementById("audioPlayer"), playBtn: document.getElementById("playBtn"),
  loopBtn: document.getElementById("loopBtn"), rateSelect: document.getElementById("rateSelect"),
  nextBtn: document.getElementById("nextCandidateBtn"), copyBtn: document.getElementById("copyBtn"),
  reportBtn: document.getElementById("reportBtn")
};
const setStatus = (m, err = false) => { el.status.textContent = m; el.status.classList.toggle("error", err); };
const buildAudioUrl = (entry) => {
  if (entry.audio_url) return entry.audio_url;
  if (entry.audio_key) return `${AUDIO_CDN_BASE}/${entry.audio_key}.mp3`;
  const [s, a] = String(entry.id).split(":");
  return `${AUDIO_CDN_BASE}/${String(s).padStart(3,"0")}${String(a).padStart(3,"0")}.mp3`;
};
function renderActiveVerse() {
  const entry = state.candidates[state.activeIndex];
  if (!entry) return el.card.classList.add("hidden");
  el.card.classList.remove("hidden");
  el.ref.textContent = `QS. ${entry.surah} (${entry.id})`;
  el.counter.textContent = `${state.activeIndex + 1} / ${state.candidates.length}`;
  el.arabic.textContent = entry.arab_uthmani || "";
  el.translation.textContent = entry.terjemahan || "";
  if (entry.note) { el.note.textContent = entry.note; el.note.classList.remove("hidden"); } else el.note.classList.add("hidden");
  const url = buildAudioUrl(entry);
  if (el.audio.src !== url) el.audio.src = url;
  el.audio.loop = state.isLooping;
  el.audio.playbackRate = Number(el.rateSelect.value);
  el.playBtn.textContent = "Putar Audio";
  el.nextBtn.disabled = state.candidates.length <= 1;
}
function runSearch(raw) {
  const q = raw.trim();
  if (!q) return setStatus("Ketik situasi atau pilih topik di atas.");
  const m = q.match(/^(\d{1,3}):(\d{1,3})$/);
  if (m) {
    const id = `${Number(m[1])}:${Number(m[2])}`;
    const found = state.entries.find((x) => x.id === id);
    if (!found) return setStatus(`Ayat ${id} belum ada di indeks lokal MVP.`, true);
    state.candidates = [found]; state.activeIndex = 0;
    setStatus(`Menampilkan QS. ${found.surah} (${found.id}).`);
    return renderActiveVerse();
  }
  const matches = matchLocalSituations(q, state.entries, 5);
  if (!matches.length) return setStatus("Belum ada ayat yang cocok di indeks lokal.", true);
  state.candidates = matches; state.activeIndex = 0;
  setStatus(`Ditemukan ${matches.length} ayat untuk "${q}".`);
  renderActiveVerse();
}
async function init() {
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js").catch(() => {});
  try {
    const res = await fetch(INDEX_URL);
    if (!res.ok) throw new Error(res.status);
    const data = await res.json();
    state.entries = data.entries || [];
    setStatus(`Siap. ${state.entries.length} entri ayat dimuat.`);
    if (state.entries.length) { state.candidates = [state.entries[0]]; state.activeIndex = 0; renderActiveVerse(); }
  } catch { setStatus("Gagal memuat data/index-situasi.json.", true); }
}
el.form.addEventListener("submit", (e) => { e.preventDefault(); runSearch(el.input.value); });
el.input.addEventListener("input", () => { clearTimeout(state.debounceTimer); state.debounceTimer = setTimeout(() => { if (el.input.value.trim().length >= 3) runSearch(el.input.value); }, 350); });
el.chips.addEventListener("click", (e) => { const b = e.target.closest("button.chip"); if (!b) return; el.chips.querySelectorAll(".chip").forEach((x) => x.classList.remove("active")); b.classList.add("active"); el.input.value = b.dataset.query; runSearch(b.dataset.query); });
el.playBtn.addEventListener("click", async () => { if (el.audio.paused) { try { await el.audio.play(); el.playBtn.textContent = "Jeda Audio"; } catch { setStatus("Audio gagal diputar.", true); } } else { el.audio.pause(); el.playBtn.textContent = "Putar Audio"; } });
el.audio.addEventListener("ended", () => { if (!state.isLooping) el.playBtn.textContent = "Putar Audio"; });
el.loopBtn.addEventListener("click", () => { state.isLooping = !state.isLooping; el.audio.loop = state.isLooping; el.loopBtn.textContent = state.isLooping ? "Loop: Aktif" : "Loop: Mati"; });
el.rateSelect.addEventListener("change", () => { el.audio.playbackRate = Number(el.rateSelect.value); });
el.nextBtn.addEventListener("click", () => { if (state.candidates.length > 1) { state.activeIndex = (state.activeIndex + 1) % state.candidates.length; renderActiveVerse(); } });
el.copyBtn.addEventListener("click", async () => { const x = state.candidates[state.activeIndex]; if (!x) return; await navigator.clipboard?.writeText(`QS. ${x.surah} (${x.id})\n${x.arab_uthmani}\n\n"${x.terjemahan}"`).catch(() => {}); setStatus("Rujukan disalin."); });
el.reportBtn.addEventListener("click", () => { const x = state.candidates[state.activeIndex]; if (!x) return; navigator.clipboard?.writeText(`Laporan: ${x.id} (${x.surah})`).catch(() => {}); setStatus(`Laporan ${x.id} disiapkan.`); });
init();
'@
[IO.File]::WriteAllText("$base\src\app.js", $app, $utf8)

$html = @'
<!doctype html>
<html lang="id">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="theme-color" content="#0f766e" />
    <title>Reverse Verse - Pencari Ayat dari Situasi</title>
    <link rel="manifest" href="./manifest.json" />
    <style>
      :root{--bg:#f8fafc;--card:#fff;--text:#0f172a;--muted:#475569;--primary:#0f766e;--primary-soft:#ccfbf1;--border:#e2e8f0;--danger:#b91c1c}
      *{box-sizing:border-box}
      body{margin:0;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:var(--bg);color:var(--text);line-height:1.5}
      .app{max-width:680px;margin:0 auto;padding:16px 16px 40px}
      header h1{margin:0;font-size:1.35rem} header p{margin:4px 0 0;font-size:.9rem;color:var(--muted)}
      .panel{background:var(--card);border:1px solid var(--border);border-radius:14px;padding:14px;margin-bottom:14px}
      .search-row{display:flex;gap:8px}
      input[type="text"]{flex:1;padding:11px 12px;border:1px solid var(--border);border-radius:10px;font-size:.95rem}
      button{border:1px solid var(--border);background:var(--card);color:var(--text);border-radius:10px;padding:10px 14px;font-size:.9rem;font-weight:600;cursor:pointer}
      button.primary{background:var(--primary);border-color:var(--primary);color:#fff}
      button.chip{padding:6px 10px;font-size:.82rem;font-weight:500;border-radius:999px}
      button.chip.active{background:var(--primary-soft);border-color:var(--primary);color:#115e59}
      .chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}
      .status{font-size:.85rem;color:var(--muted);margin:8px 0 0}.status.error{color:var(--danger)}
      .verse-meta{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:12px;font-size:.9rem;color:var(--muted)}
      .arabic{direction:rtl;text-align:right;font-family:"Amiri","Scheherazade New","Traditional Arabic",serif;font-size:1.9rem;line-height:2.2;margin:8px 0 14px;color:#020617}
      .translation{margin:0 0 10px;font-size:.96rem}
      .note{background:#f1f5f9;border-radius:10px;padding:10px 12px;font-size:.86rem;color:#334155;margin-bottom:12px}
      .audio-controls{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding-top:8px;border-top:1px solid var(--border)}
      .audio-controls audio{width:100%;margin-top:6px}
      .actions-row{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
      .disclaimer{font-size:.78rem;color:var(--muted);margin-top:14px}.hidden{display:none}
    </style>
  </head>
  <body>
    <main class="app">
      <header><h1>Reverse Verse</h1><p>Cari ayat dari situasi sehari-hari atau lompat langsung (contoh: <strong>2:200</strong>).</p></header>
      <section class="panel">
        <form id="searchForm" class="search-row">
          <input id="situationInput" type="text" placeholder="Contoh: gelisah rezeki, sabar, atau 2:200" autocomplete="off" />
          <button type="submit" class="primary">Cari</button>
        </form>
        <div class="chips" id="quickChips">
          <button type="button" class="chip" data-query="rezeki">Gelisah rezeki</button>
          <button type="button" class="chip" data-query="sabar">Butuh sabar</button>
          <button type="button" class="chip" data-query="syukur">Syukur</button>
          <button type="button" class="chip" data-query="keluarga">Keluarga</button>
          <button type="button" class="chip" data-query="amanah">Amanah</button>
          <button type="button" class="chip" data-query="dzikir">Dzikir</button>
        </div>
        <p id="statusMsg" class="status">Memuat indeks ayat terverifikasi...</p>
      </section>
      <section id="resultCard" class="panel hidden" aria-live="polite">
        <div class="verse-meta"><strong id="verseRef">QS. - : -</strong><span id="resultCounter">1 / 1</span></div>
        <div id="arabicText" class="arabic" lang="ar" dir="rtl"></div>
        <p id="translationText" class="translation"></p>
        <div id="noteText" class="note hidden"></div>
        <div class="audio-controls">
          <button type="button" id="playBtn" class="primary">Putar Audio</button>
          <button type="button" id="loopBtn">Loop: Mati</button>
          <label style="font-size:.84rem;color:var(--muted)">Kecepatan: <select id="rateSelect"><option value="0.75">0.75x</option><option value="1" selected>1x</option><option value="1.25">1.25x</option></select></label>
          <audio id="audioPlayer" preload="none" controls></audio>
        </div>
        <div class="actions-row">
          <button type="button" id="nextCandidateBtn">Sudut pandang lain</button>
          <button type="button" id="copyBtn">Salin rujukan</button>
          <button type="button" id="reportBtn">Lapor salah teks/audio</button>
        </div>
        <p class="disclaimer">Alat bantu refleksi, bukan fatwa. Silakan verifikasi ke guru/ustaz atau mushaf resmi.</p>
      </section>
    </main>
    <script type="module" src="./src/app.js"></script>
  </body>
</html>
'@
[IO.File]::WriteAllText("$base\index.html", $html, $utf8)
Write-Host "Selesai membuat semua file Reverse Verse PWA."