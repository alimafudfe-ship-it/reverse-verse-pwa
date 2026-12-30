$base = "C:\reverse-verse-pwa"
$utf8 = New-Object System.Text.UTF8Encoding($false)

$sw = @'
const STATIC_CACHE = "rv-static-v2";
const AUDIO_CACHE = "rv-audio-v2";
const MAX_AUDIO_ITEMS = 25;
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./src/app.js",
  "./src/matcher.js",
  "./data/index-situasi.json",
  "./data/surah-meta.json"
];

async function trimAudioCache() {
  const cache = await caches.open(AUDIO_CACHE);
  const keys = await cache.keys();
  if (keys.length <= MAX_AUDIO_ITEMS) return;
  const removeCount = keys.length - MAX_AUDIO_ITEMS;
  for (let i = 0; i < removeCount; i++) {
    await cache.delete(keys[i]);
  }
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE).then((c) => c.addAll(CORE_ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((names) =>
      Promise.all(
        names
          .filter((n) => n !== STATIC_CACHE && n !== AUDIO_CACHE)
          .map((n) => caches.delete(n))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  if (url.pathname.endsWith(".mp3")) {
    event.respondWith(
      caches.open(AUDIO_CACHE).then(async (cache) => {
        const hit = await cache.match(req);
        if (hit) return hit;
        const fresh = await fetch(req);
        if (fresh.ok) {
          await cache.put(req, fresh.clone());
          await trimAudioCache();
        }
        return fresh;
      })
    );
    return;
  }

  if (url.pathname.endsWith(".json")) {
    event.respondWith(
      fetch(req)
        .then((fresh) => {
          if (fresh.ok) {
            const copy = fresh.clone();
            caches.open(STATIC_CACHE).then((c) => c.put(req, copy));
          }
          return fresh;
        })
        .catch(() => caches.match(req))
    );
    return;
  }

  event.respondWith(
    caches.match(req).then((cached) => cached || fetch(req))
  );
});
'@
[IO.File]::WriteAllText("$base\sw.js", $sw, $utf8)

$app = @'
import { matchLocalSituations } from "./matcher.js";

const INDEX_URL = "./data/index-situasi.json";
const META_URL = "./data/surah-meta.json";
const AUDIO_CDN_BASE = "https://everyayah.com/data/Alafasy_128kbps";

const surahCache = new Map();
let surahMeta = {};

const state = {
  entries: [],
  candidates: [],
  activeIndex: 0,
  isLooping: false,
  debounceTimer: null
};

const el = {
  form: document.getElementById("searchForm"),
  input: document.getElementById("situationInput"),
  chips: document.getElementById("quickChips"),
  status: document.getElementById("statusMsg"),
  card: document.getElementById("resultCard"),
  ref: document.getElementById("verseRef"),
  counter: document.getElementById("resultCounter"),
  arabic: document.getElementById("arabicText"),
  translation: document.getElementById("translationText"),
  note: document.getElementById("noteText"),
  audio: document.getElementById("audioPlayer"),
  playBtn: document.getElementById("playBtn"),
  loopBtn: document.getElementById("loopBtn"),
  rateSelect: document.getElementById("rateSelect"),
  nextBtn: document.getElementById("nextCandidateBtn"),
  copyBtn: document.getElementById("copyBtn"),
  reportBtn: document.getElementById("reportBtn")
};

const setStatus = (m, err = false) => {
  el.status.textContent = m;
  el.status.classList.toggle("error", err);
};

const buildAudioUrl = (entry) => {
  if (entry.audio_url) return entry.audio_url;
  if (entry.audio_key) return `${AUDIO_CDN_BASE}/${entry.audio_key}.mp3`;
  const [s, a] = String(entry.id).split(":");
  return `${AUDIO_CDN_BASE}/${String(s).padStart(3, "0")}${String(a).padStart(3, "0")}.mp3`;
};

async function loadSurahChunk(surahNum) {
  const key = String(Number(surahNum));
  if (surahCache.has(key)) return surahCache.get(key);
  const pad = key.padStart(3, "0");
  const res = await fetch(`./data/surah/${pad}.json`);
  if (!res.ok) throw new Error(`Chunk ${pad}.json belum tersedia`);
  const data = await res.json();
  surahCache.set(key, data);
  return data;
}

async function resolveVerseText(entryOrId) {
  const isObj = typeof entryOrId === "object" && entryOrId !== null;
  const id = isObj ? entryOrId.id : String(entryOrId);
  const [sRaw, aRaw] = id.split(":");
  const s = String(Number(sRaw));
  const a = String(Number(aRaw));
  const meta = surahMeta[s];

  let verse = null;
  let chunkName = meta?.name || `Surah ${s}`;
  try {
    const chunk = await loadSurahChunk(s);
    chunkName = chunk.name || chunkName;
    verse = chunk.verses?.[a] || null;
  } catch {
    verse = null;
  }

  return {
    id: `${s}:${a}`,
    surah: chunkName,
    ayah: Number(a),
    arab_uthmani: verse?.arab_uthmani || (isObj ? entryOrId.arab_uthmani : "") || "",
    terjemahan: verse?.terjemahan || (isObj ? entryOrId.terjemahan : "") || "",
    note: isObj ? (entryOrId.note || "") : "",
    audio_key: (isObj && entryOrId.audio_key) || `${s.padStart(3, "0")}${a.padStart(3, "0")}`
  };
}

async function renderActiveVerse() {
  const candidate = state.candidates[state.activeIndex];
  if (!candidate) return el.card.classList.add("hidden");

  setStatus("Memuat teks surah...");
  const entry = await resolveVerseText(candidate);
  state.candidates[state.activeIndex] = entry;

  el.card.classList.remove("hidden");
  el.ref.textContent = `QS. ${entry.surah} (${entry.id})`;
  el.counter.textContent = `${state.activeIndex + 1} / ${state.candidates.length}`;
  el.arabic.textContent = entry.arab_uthmani || "(Teks Arab belum tersedia di chunk)";
  el.translation.textContent = entry.terjemahan || "(Terjemahan belum tersedia di chunk)";
  if (entry.note) {
    el.note.textContent = entry.note;
    el.note.classList.remove("hidden");
  } else {
    el.note.classList.add("hidden");
  }

  const url = buildAudioUrl(entry);
  if (el.audio.src !== url) el.audio.src = url;
  el.audio.loop = state.isLooping;
  el.audio.playbackRate = Number(el.rateSelect.value);
  el.playBtn.textContent = "Putar Audio";
  el.nextBtn.disabled = state.candidates.length <= 1;
  setStatus(`Menampilkan QS. ${entry.surah} (${entry.id}).`);
}

async function runSearch(raw) {
  const q = raw.trim();
  if (!q) return setStatus("Ketik situasi atau pilih topik di atas.");

  const m = q.match(/^(\d{1,3}):(\d{1,3})$/);
  if (m) {
    const s = Number(m[1]);
    const a = Number(m[2]);
    const meta = surahMeta[String(s)];
    if (!meta) return setStatus(`Surah ${s} tidak valid (1-114).`, true);
    if (a < 1 || a > Number(meta.verses)) {
      return setStatus(`Ayat ${a} di luar rentang ${meta.name} (1-${meta.verses}).`, true);
    }
    const localMatch = state.entries.find((x) => x.id === `${s}:${a}`);
    state.candidates = [localMatch || `${s}:${a}`];
    state.activeIndex = 0;
    await renderActiveVerse();
    return;
  }

  const matches = matchLocalSituations(q, state.entries, 5);
  if (!matches.length) {
    return setStatus(`Belum ada ayat cocok untuk "${q}". Coba ketik surah:ayat (mis. 2:255).`, true);
  }
  state.candidates = matches;
  state.activeIndex = 0;
  await renderActiveVerse();
}

async function init() {
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  }
  try {
    const [idxRes, metaRes] = await Promise.all([
      fetch(INDEX_URL),
      fetch(META_URL).catch(() => null)
    ]);
    if (!idxRes.ok) throw new Error(idxRes.status);
    const data = await idxRes.json();
    state.entries = data.entries || [];
    if (metaRes && metaRes.ok) {
      surahMeta = await metaRes.json();
    }
    const totalSurah = Object.keys(surahMeta).length;
    setStatus(`Siap. ${state.entries.length} indeks situasi${totalSurah ? ` • ${totalSurah} surah siap lazy-load` : ""}.`);
    if (state.entries.length) {
      state.candidates = [state.entries[0]];
      state.activeIndex = 0;
      await renderActiveVerse();
    }
  } catch {
    setStatus("Gagal memuat data/index-situasi.json.", true);
  }
}

el.form.addEventListener("submit", (e) => {
  e.preventDefault();
  runSearch(el.input.value);
});
el.input.addEventListener("input", () => {
  clearTimeout(state.debounceTimer);
  state.debounceTimer = setTimeout(() => {
    if (el.input.value.trim().length >= 3) runSearch(el.input.value);
  }, 350);
});
el.chips.addEventListener("click", (e) => {
  const b = e.target.closest("button.chip");
  if (!b) return;
  el.chips.querySelectorAll(".chip").forEach((x) => x.classList.remove("active"));
  b.classList.add("active");
  el.input.value = b.dataset.query;
  runSearch(b.dataset.query);
});
el.playBtn.addEventListener("click", async () => {
  if (el.audio.paused) {
    try {
      await el.audio.play();
      el.playBtn.textContent = "Jeda Audio";
    } catch {
      setStatus("Audio gagal diputar.", true);
    }
  } else {
    el.audio.pause();
    el.playBtn.textContent = "Putar Audio";
  }
});
el.audio.addEventListener("ended", () => {
  if (!state.isLooping) el.playBtn.textContent = "Putar Audio";
});
el.loopBtn.addEventListener("click", () => {
  state.isLooping = !state.isLooping;
  el.audio.loop = state.isLooping;
  el.loopBtn.textContent = state.isLooping ? "Loop: Aktif" : "Loop: Mati";
});
el.rateSelect.addEventListener("change", () => {
  el.audio.playbackRate = Number(el.rateSelect.value);
});
el.nextBtn.addEventListener("click", () => {
  if (state.candidates.length > 1) {
    state.activeIndex = (state.activeIndex + 1) % state.candidates.length;
    renderActiveVerse();
  }
});
el.copyBtn.addEventListener("click", async () => {
  const x = state.candidates[state.activeIndex];
  if (!x) return;
  await navigator.clipboard?.writeText(`QS. ${x.surah} (${x.id})\n${x.arab_uthmani}\n\n"${x.terjemahan}"`).catch(() => {});
  setStatus("Rujukan disalin.");
});
el.reportBtn.addEventListener("click", () => {
  const x = state.candidates[state.activeIndex];
  if (!x) return;
  navigator.clipboard?.writeText(`Laporan: ${x.id} (${x.surah})`).catch(() => {});
  setStatus(`Laporan ${x.id} disiapkan.`);
});

init();
'@
[IO.File]::WriteAllText("$base\src\app.js", $app, $utf8)
Write-Host "Berhasil memperbarui sw.js dan src\app.js untuk lazy load 30 juz."