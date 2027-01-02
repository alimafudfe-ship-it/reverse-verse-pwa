
(function attachNikahHelpers(g) {
  if (typeof g.isNikahContext !== "function") {
    g.isNikahContext = function isNikahContext() {
      try {
        const q = String(document.getElementById("situationInput")?.value || "").toLowerCase();
        const refText = String(document.getElementById("verseRef")?.textContent || "").toLowerCase();
        const nikahRefs = [
          "2:221","2:222","2:223","2:226","2:228","2:232","2:235",
          "4:3","4:4","4:19","4:20","4:21","4:22","4:23","4:24","4:25","4:127",
          "24:32","24:33","30:21","33:37","33:49","65:1","65:4"
        ];
        const hitRef = nikahRefs.some((r) => refText.includes("(" + r + ")") || refText.includes(r));
        return /\b(nikah|menikah|pernikahan|jodoh|walimah|mahar|pasangan|keluarga|poligami|talak|iddah|mahram)\b/.test(q) || hitRef;
      } catch (_) {
        return false;
      }
    };
  }
  if (typeof g.filterNikahFallback !== "function") {
    g.filterNikahFallback = function filterNikahFallback(list) {
      if (!Array.isArray(list)) return [];
      return list.filter((e) => {
        const tags = Array.isArray(e.tags) ? e.tags.map((t) => String(t).toLowerCase()) : [];
        if (tags.includes("nikah") || tags.includes("mapped-ref")) return true;
        const hay = `${e.source_ref || ""} ${e.note || ""} ${e.judul || ""} ${e.translation || ""}`.toLowerCase();
        return /\b(nikah|menikah|pernikahan|walimah|mahar|mitsaqan|iddah|mahram)\b/.test(hay);
      });
    };
  }
})(typeof globalThis !== "undefined" ? globalThis : window);

﻿function __rtClearDefaultRefInput() {
  const el = document.getElementById("situationInput");
  if (!el) return;
  const val = String(el.value || "").trim();
  if (val === "1:1" || val === "1:1-7" || val === "1:17") {
    el.value = "";
  }
}
function formatArabicVerseNumbers(raw) {
  const map = {
    "0": "٠", "1": "١", "2": "٢", "3": "٣", "4": "٤",
    "5": "٥", "6": "٦", "7": "٧", "8": "٨", "9": "٩"
  };
  const toIndic = (s) => String(s || "").replace(/[0-9]/g, (d) => map[d] || d);

  return String(raw || "")
    .replace(/^\uFEFF/, "")
    .replace(/\(\s*([0-9]+)\s*\)/g, (_m, d) => "\uFD3E" + toIndic(d) + "\uFD3F")
    .replace(/([\uFD3E\uFD3F﴿﴾])\s*([0-9٠-٩]+)\s*([\uFD3E\uFD3F﴿﴾])/g, (_m, _a, d, _b) => "\uFD3E" + toIndic(d) + "\uFD3F")
    .replace(/۝\s*([0-9٠-٩]+)/g, (_m, d) => "۝" + toIndic(d));
}

const SURAH_NAMES_ID = ['Al-Fatihah', 'Al-Baqarah', "Ali 'Imran", "An-Nisa'", "Al-Ma'idah", "Al-An'am", "Al-A'raf", 'Al-Anfal', 'At-Taubah', 'Yunus', 'Hud', 'Yusuf', "Ar-Ra'd", 'Ibrahim', 'Al-Hijr', 'An-Nahl', "Al-Isra'", 'Al-Kahf', 'Maryam', 'Ta Ha', "Al-Anbiya'", 'Al-Hajj', "Al-Mu'minun", 'An-Nur', 'Al-Furqan', "Asy-Syu'ara'", 'An-Naml', 'Al-Qasas', "Al-'Ankabut", 'Ar-Rum', 'Luqman', 'As-Sajdah', 'Al-Ahzab', "Saba'", 'Fatir', 'Ya Sin', 'As-Saffat', 'Sad', 'Az-Zumar', 'Ghafir', 'Fussilat', 'Asy-Syura', 'Az-Zukhruf', 'Ad-Dukhan', 'Al-Jasiyah', 'Al-Ahqaf', 'Muhammad', 'Al-Fath', 'Al-Hujurat', 'Qaf', 'Az-Zariyat', 'At-Tur', 'An-Najm', 'Al-Qamar', 'Ar-Rahman', "Al-Waqi'ah", 'Al-Hadid', 'Al-Mujadilah', 'Al-Hasyr', 'Al-Mumtahanah', 'As-Saff', "Al-Jumu'ah", 'Al-Munafiqun', 'At-Tagabun', 'At-Talaq', 'At-Tahrim', 'Al-Mulk', 'Al-Qalam', 'Al-Haqqah', "Al-Ma'arij", 'Nuh', 'Al-Jinn', 'Al-Muzzammil', 'Al-Muddassir', 'Al-Qiyamah', 'Al-Insan', 'Al-Mursalat', "An-Naba'", "An-Nazi'at", "'Abasa", 'At-Takwir', 'Al-Infitar', 'Al-Mutaffifin', 'Al-Insyiqaq', 'Al-Buruj', 'At-Tariq', "Al-A'la", 'Al-Gasyiyah', 'Al-Fajr', 'Al-Balad', 'Asy-Syams', 'Al-Lail', 'Ad-Duha', 'Asy-Syarh', 'At-Tin', "Al-'Alaq", 'Al-Qadr', 'Al-Bayyinah', 'Az-Zalzalah', "Al-'Adiyat", "Al-Qari'ah", 'At-Takasur', "Al-'Asr", 'Al-Humazah', 'Al-Fil', 'Quraisy', "Al-Ma'un", 'Al-Kausar', 'Al-Kafirun', 'An-Nasr', 'Al-Lahab', 'Al-Ikhlas', 'Al-Falaq', 'An-Nas'];
const SURAH_ALIAS_ID = {
  'al-faatiha': 'Al-Fatihah', 'al-fatiha': 'Al-Fatihah',
  'al-baqara': 'Al-Baqarah', 'aal-i-imraan': "Ali 'Imran", 'ali-imran': "Ali 'Imran",
  'an-nisaa': "An-Nisa'", 'al-maaida': "Al-Ma'idah", 'al-maida': "Al-Ma'idah",
  'al-anaam': "Al-An'am", 'al-araaf': "Al-A'raf", 'at-tawba': 'At-Taubah',
  'al-israa': "Al-Isra'", 'al-anbiyaa': "Al-Anbiya'", 'al-mumtahana': 'Al-Mumtahanah',
  'ash-shuara': "Asy-Syu'ara'", 'ash-shura': 'Asy-Syura', 'ad-dukhaan': 'Ad-Dukhan',
  'al-jathiya': 'Al-Jasiyah', 'al-mujadila': 'Al-Mujadilah', 'al-hashr': 'Al-Hasyr',
  'al-jumua': "Al-Jumu'ah", 'al-munafiqoon': 'Al-Munafiqun', 'at-taghabun': 'At-Tagabun',
  'at-talaaq': 'At-Talaq', 'al-qalam': 'Al-Qalam', 'al-muddaththir': 'Al-Muddassir',
  'al-qiyama': 'Al-Qiyamah', 'al-insan': 'Al-Insan', 'an-naba': "An-Naba'",
  'an-naziat': "An-Nazi'at", 'al-mutaffifin': 'Al-Mutaffifin', 'al-inshiqaq': 'Al-Insyiqaq',
  'al-ghashiya': 'Al-Gasyiyah', 'ash-shams': 'Asy-Syams', 'adh-dhuha': 'Ad-Duha',
  'ash-sharh': 'Asy-Syarh', 'al-alaq': "Al-'Alaq", 'al-bayyina': 'Al-Bayyinah',
  'az-zalzala': 'Az-Zalzalah', 'al-adiyat': "Al-'Adiyat", 'al-qaria': "Al-Qari'ah",
  'at-takathur': 'At-Takasur', 'al-asr': "Al-'Asr", 'al-kawthar': 'Al-Kausar',
  'al-masad': 'Al-Lahab'
};
function formatSurahNameID(surahNum, fallbackName = '') {
  const n = Number(surahNum);
  if (Number.isInteger(n) && n >= 1 && n <= 114) return SURAH_NAMES_ID[n - 1];
  const key = String(fallbackName || '').trim().toLowerCase().replace(/\s+/g, '-');
  return SURAH_ALIAS_ID[key] || fallbackName;
}

import { createMurottalPlayer, defaultEveryAyahUrl } from "./murottal.js";
import { matchLocalSituations } from "./matcher.js";

const INDEX_URL = "./data/index-situasi.json";
const META_URL = "./data/surah-meta.json";
const ALIAS_URL = "./data/alias_index.json";
const AUDIO_CDN_BASE = "https://everyayah.com/data/Alafasy_128kbps";

const surahCache = new Map();
let surahMeta = {};
let aliasIndex = {};

const state = {
  entries: [],
  candidates: [],
  activeIndex: 0,
  isLooping: false,
  rangeAudioQueue: [],
  rangeAudioIdx: 0,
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

/* RT_MOBILE_AUDIO_FALLBACK */
function rtBuildFallbackAudioUrls(surah, ayat, primaryUrl) {
  const sNum = Math.max(1, Math.min(114, Number(surah || 1)));
  const aNum = Math.max(1, Number(ayat || 1));
  const sPad = String(sNum).padStart(3, "0");
  const aPad = String(aNum).padStart(3, "0");
  const list = [];
  if (primaryUrl) list.push(primaryUrl);
  list.push("https://everyayah.com/data/Alafasy_128kbps/" + sPad + aPad + ".mp3");
  list.push("https://cdn.islamic.network/quran/audio/128/ar.alafasy/" + (sNum * 0 === 0 ? "" : "") + aNum + ".mp3");
  // Format islamic.network memakai nomor ayat global jika tersedia; fallback kedua pakai everyayah mirror
  const unique = [];
  for (const u of list) {
    if (u && !u.includes("cdn.islamic.network") && !unique.includes(u)) unique.push(u);
  }
  return unique;
}

function rtDescribeMediaError(audio) {
  const err = audio && audio.error;
  if (!err) return "play-rejected";
  const map = {
    1: "MEDIA_ERR_ABORTED",
    2: "MEDIA_ERR_NETWORK",
    3: "MEDIA_ERR_DECODE",
    4: "MEDIA_ERR_SRC_NOT_SUPPORTED"
  };
  return (map[err.code] || "ERR_" + err.code) + (err.message ? ": " + err.message : "");
}

function rtAttachMobileAudioGuards(audioEl, onFailStatus, getContextMeta) {
  if (!audioEl || audioEl.dataset.rtAudioGuarded === "1") return;
  audioEl.dataset.rtAudioGuarded = "1";
  audioEl.preload = "none";
  audioEl.crossOrigin = "anonymous";

  audioEl.addEventListener("error", () => {
    const meta = typeof getContextMeta === "function" ? getContextMeta() : {};
    const urls = rtBuildFallbackAudioUrls(meta.surah, meta.ayat, audioEl.currentSrc || audioEl.src);
    const idx = Number(audioEl.dataset.rtFallbackIdx || "0");
    if (idx + 1 < urls.length) {
      audioEl.dataset.rtFallbackIdx = String(idx + 1);
      audioEl.src = urls[idx + 1];
      audioEl.load();
      if (audioEl.dataset.rtWantPlay === "1") {
        audioEl.play().catch(() => {});
      }
      return;
    }
    if (typeof onFailStatus === "function") {
      onFailStatus("Audio gagal (" + rtDescribeMediaError(audioEl) + ")");
    }
  });
}

const setStatus = (m, err = false) => {
  el.status.textContent = m;
  el.status.classList.toggle("error", err);
};

function rtGetActiveQariBaseUrl() {
  const tenant = window.__RT_TENANT__;
  if (!tenant || !Array.isArray(tenant.qaris)) return "";
  const q = tenant.qaris.find((item) => item && item.id === tenant.selectedQari);
  return q && typeof q.baseUrl === "string" ? q.baseUrl.trim() : "";
}

function rtBuildQariUrl(surah, ayah, fallbackUrl) {
  const base = rtGetActiveQariBaseUrl();
  if (!base) return fallbackUrl;
  const sPad = String(Math.min(114, Math.max(1, Number(surah) || 1))).padStart(3, "0");
  const aPad = String(Math.max(1, Number(ayah) || 1)).padStart(3, "0");
  if (base.includes("{surah}") || base.includes("{ayah}")) {
    return base
      .replaceAll("{surah}", sPad)
      .replaceAll("{ayah}", aPad);
  }
  return `${base.replace(/\/+$/, "")}/${sPad}${aPad}.mp3`;
}

const buildAudioUrl = (entry) => {
  const [s, a] = String(entry.id || "1:1").split(":");
  const fallback = entry.audio_url
    ? entry.audio_url
    : entry.audio_key
      ? `${AUDIO_CDN_BASE}/${entry.audio_key}.mp3`
      : `${AUDIO_CDN_BASE}/${String(s || 1).padStart(3, "0")}${String(a || 1).padStart(3, "0")}.mp3`;
  if (entry.audio_url) return entry.audio_url;
  return rtBuildQariUrl(s, a, fallback);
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
  const rawRef = isObj
    ? (entryOrId.ayat || entryOrId.ref || entryOrId.id || "")
    : String(entryOrId);
  const refMatch = String(rawRef).match(/(\d+)\s*:\s*(\d+)/);
  const s = refMatch ? String(Number(refMatch[1])) : "";
  const a = refMatch ? String(Number(refMatch[2])) : "";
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
    note: isObj ? (entryOrId.note || entryOrId.catatan || "") : "",
    audio_key: (isObj && entryOrId.audio_key) || `${s.padStart(3, "0")}${a.padStart(3, "0")}`
  };
}

function syncVersePagerUI() {
  const counterEl =
    document.getElementById("resultCounter") ||
    document.querySelector("#resultCounter") ||
    document.querySelector("[data-verse-counter]");
  const altBtn =
    document.getElementById("nextCandidateBtn") ||
    document.querySelector("#nextCandidateBtn") ||
    document.querySelector("[data-action='alt-view']");
  if (!counterEl) return;

  const total = Array.isArray(state.candidates) ? state.candidates.length : 0;
  const idx = Math.max(0, Number(state.activeIndex) || 0);

  let host = counterEl.closest(".verse-pager-top");
  const parentEl = host ? host.parentElement : counterEl.parentElement;
  if (!parentEl) return;

  if (!host) {
    host = parentEl.querySelector(".verse-pager-top");
  }
  if (!host) {
    host = document.createElement("div");
    host.className = "verse-pager-top";

    const prevBtn = document.createElement("button");
    prevBtn.type = "button";
    prevBtn.className = "pager-prev";
    prevBtn.textContent = "\u2190";
    prevBtn.title = "Ayat sebelumnya";
    prevBtn.addEventListener("click", () => {
      const curTotal = Array.isArray(state.candidates) ? state.candidates.length : 0;
      if (curTotal <= 1) return;
      const curIdx = Math.max(0, Number(state.activeIndex) || 0);
      state.activeIndex = (curIdx - 1 + curTotal) % curTotal;
      renderActiveVerse();
    });

    const nextBtn = document.createElement("button");
    nextBtn.type = "button";
    nextBtn.className = "pager-next";
    nextBtn.textContent = "Next \u2192";
    nextBtn.addEventListener("click", () => {
      const curTotal = Array.isArray(state.candidates) ? state.candidates.length : 0;
      if (curTotal <= 1) return;
      const curIdx = Math.max(0, Number(state.activeIndex) || 0);
      state.activeIndex = (curIdx + 1) % curTotal;
      renderActiveVerse();
    });

    const noteEl = document.createElement("span");
    noteEl.className = "pager-note";

    host.append(prevBtn, counterEl, nextBtn, noteEl);
    if (!parentEl.contains(host) || host.parentElement !== parentEl) {
      parentEl.appendChild(host);
    }
  }

  const prevBtn = host.querySelector(".pager-prev");
  const nextBtn = host.querySelector(".pager-next");
  const noteEl = host.querySelector(".pager-note");

  counterEl.textContent = total > 1 ? `Ayat ${idx + 1} dari ${total}` : `${total || 1}/${total || 1}`;

  if (prevBtn && nextBtn && noteEl) {
    const hasMany = total > 1;
    prevBtn.hidden = !hasMany;
    nextBtn.hidden = !hasMany;
    if (hasMany) {
      const nextNum = idx + 2 <= total ? idx + 2 : 1;
      noteEl.textContent = `Ada ${total} ayat terkait kondisi ini \u2014 klik Next untuk ayat ke-${nextNum}.`;
    } else {
      noteEl.textContent = "";
    }
  }

  if (altBtn) {
    altBtn.hidden = true;
    altBtn.style.display = "none";
  }
}

async function renderActiveVerse() {
  const candidate = state.candidates[state.activeIndex];
  if (!candidate) return el.card.classList.add("hidden");

  setStatus("Memuat teks surah...");
  const isRangeEntry = typeof candidate === "object" && candidate !== null && /^\d+\s*:\s*\d+\s*-\s*\d+$/.test(String(candidate.id || "").trim());
  const entry = isRangeEntry ? candidate : await resolveVerseText(candidate);
  state.candidates[state.activeIndex] = entry;

  el.card.classList.remove("hidden");
  const [curSurah, curAyahRaw] = String(entry.id || "1:1").split(":");
  window.__RT_CURRENT_SURAH__ = Number(curSurah) || 1;
  window.__RT_CURRENT_AYAH__ = Number(String(curAyahRaw || "1").split("-")[0]) || 1;
  el.ref.textContent = `QS. ${formatSurahNameID(curSurah, entry.surah)} (${entry.id})`;
  syncVersePagerUI();
  el.counter.textContent = `${state.activeIndex + 1} / ${state.candidates.length}`;
  el.arabic.textContent = entry.arab_uthmani ? (typeof formatArabicVerseNumbers === "function" ? formatArabicVerseNumbers(entry.arab_uthmani) : entry.arab_uthmani) : "(Teks Arab belum tersedia di chunk)";
  el.translation.textContent = entry.terjemahan || "(Terjemahan belum tersedia di chunk)";
  if (entry.note) {
    el.note.textContent = entry.note;
    el.note.classList.remove("hidden");
  } else {
    el.note.classList.add("hidden");
  }

  const rangeMatch = String(entry.id || "").match(/^(\d+):(\d+)-(\d+)$/);
  if (rangeMatch) {
    const sPad = String(Number(rangeMatch[1])).padStart(3, "0");
    const startA = Number(rangeMatch[2]);
    const endA = Number(rangeMatch[3]);
    state.rangeAudioQueue = [];
    for (let a = startA; a <= endA; a++) {
      state.rangeAudioQueue.push(rtBuildQariUrl(Number(rangeMatch[1]), a, `${AUDIO_CDN_BASE}/${sPad}${String(a).padStart(3, "0")}.mp3`));
    }
    state.rangeAudioIdx = 0;
  } else {
    state.rangeAudioQueue = [];
    state.rangeAudioIdx = 0;
  }

  const url = state.rangeAudioQueue.length ? state.rangeAudioQueue[0] : buildAudioUrl(entry);
  if (el.audio.src !== url) { el.audio.dataset.rtFallbackIdx = "0"; el.audio.src = url; el.audio.load(); }
  el.audio.loop = state.isLooping;
  el.audio.playbackRate = Number(el.rateSelect.value);
  el.playBtn.textContent = "Putar Audio";
  el.nextBtn.disabled = state.candidates.length <= 1;
  setStatus(`Menampilkan QS. ${formatSurahNameID(String(entry.id || '').split(':')[0], entry.surah)} (${entry.id}).`);
}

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

async function runSearch(raw) {
  const q = raw.trim();
  if (!q) return setStatus("Ketik situasi atau pilih topik di atas.");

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

  const matches = matchLocalSituations(q, state.entries, 5, aliasIndex);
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
    const [idxRes, metaRes, aliasRes] = await Promise.all([
      fetch(INDEX_URL),
      fetch(META_URL).catch(() => null),
      fetch(ALIAS_URL).catch(() => null)
    ]);
    if (!idxRes.ok) throw new Error(idxRes.status);
    const data = await idxRes.json();
    state.entries = data.entries || [];
    if (metaRes && metaRes.ok) {
      surahMeta = await metaRes.json();
    }
    initMurottalTab();
    initSituasiExport();
    mountAllSurahAyatPickers();
    if (aliasRes && aliasRes.ok) {
      aliasIndex = await aliasRes.json();
    }
    const totalSurah = Object.keys(surahMeta).length;
    const totalAliases = Object.keys(aliasIndex).length;
    setStatus(
      `Siap. ${state.entries.length} indeks situasi${totalAliases ? ` • ${totalAliases} alias sinonim` : ""}${totalSurah ? ` • ${totalSurah} surah siap lazy-load` : ""}.`
    );
    if (state.entries.length) {
      try {
        const fatihahRange = await resolveRangeVerse("1", 1, 7);
        state.candidates = [fatihahRange];
      } catch {
        state.candidates = [state.entries[0]];
      }
      state.activeIndex = 0;
      await renderActiveVerse();
    }
  } catch (err) {
    console.error("Init error:", err);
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
rtAttachMobileAudioGuards(el.audio, (msg) => setStatus(msg, true), () => ({ surah: window.__RT_CURRENT_SURAH__ || 1, ayat: 1 }));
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
  const surahIdName = formatSurahNameID(String(x.id || '').split(':')[0], x.surah);
  await navigator.clipboard?.writeText(`QS. ${surahIdName} (${x.id})\n${x.arab_uthmani}\n\n"${x.terjemahan}"`).catch(() => {});
  setStatus("Rujukan disalin.");
});
el.reportBtn.addEventListener("click", () => {
  const x = state.candidates[state.activeIndex];
  if (!x) return;
  const reportSurahName = formatSurahNameID(String(x.id || '').split(':')[0], x.surah);
  navigator.clipboard?.writeText(`Laporan: ${x.id} (${reportSurahName})`).catch(() => {});
  setStatus(`Laporan ${x.id} disiapkan.`);
});

init();

function getSituasiExportPayload() {
  const query = document.getElementById("situationInput")?.value?.trim() || "Cari Situasi";
  const section = document.getElementById("searchSection");
  const panel = section?.querySelector("section.panel");

  const cards = Array.from(
    section?.querySelectorAll(".result-card, .verse-card, .card, article") || []
  );

  const verses = cards.map((el, idx) => {
    const ref = el.querySelector(".verse-meta, .ref, h3, h4")?.textContent?.trim() || `Ayat ${idx + 1}`;
    const ar = el.querySelector(".arabic")?.textContent?.trim() || "";
    const tr = el.querySelector(".translation")?.textContent?.trim() || "";
    return { ref, ar, tr };
  });

  const resultCard = document.getElementById("resultCard");
  if (!verses.length && resultCard && !resultCard.classList.contains("hidden")) {
    const ref = document.getElementById("verseRef")?.textContent?.trim() || "Hasil";
    const ar = document.getElementById("arabicText")?.textContent?.trim() || "";
    const tr = document.getElementById("translationText")?.textContent?.trim() || "";
    if (ar || tr) verses.push({ ref, ar, tr });
  }

  let fallbackText = "";
  if (!verses.length && section) {
    const extraNodes = Array.from(section.children).filter((el) => el !== panel && el.id !== "searchExportActions");
    fallbackText = extraNodes.map((el) => el.innerText.trim()).filter(Boolean).join("\n\n");
  }

  return { query, verses, fallbackText };
}

function initSituasiExport() {
  const printBtn = document.getElementById("btnPrintSituasiPdf");
  const dlBtn = document.getElementById("btnDownloadSituasiTxt");

  printBtn?.addEventListener("click", () => {
    window.print();
  });

  dlBtn?.addEventListener("click", () => {
    const { query, verses, fallbackText } = getSituasiExportPayload();
    const lines = [
      "Ruang Tadabbur  Hasil Cari Situasi",
      `Kueri: ${query}`,
      `Tanggal: ${new Date().toLocaleString("id-ID")}`,
      "=".repeat(40),
      ""
    ];

    if (verses.length) {
      verses.forEach((v) => {
        lines.push(v.ref);
        if (v.ar) lines.push(v.ar);
        if (v.tr) lines.push(v.tr);
        lines.push("");
      });
    } else if (fallbackText) {
      lines.push(fallbackText);
    } else {
      lines.push("Belum ada hasil pencarian untuk diunduh.");
    }

    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const slug = query.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "hasil";
    const a = document.createElement("a");
    a.href = url;
    a.download = `ruang-tadabbur-${slug}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  });
}

function initMurottalTab() {
  const tabCari = document.getElementById("tabCariSituasi");
  const tabMurottal = document.getElementById("tabMurottalSurah");
  const panelCari = document.getElementById("searchSection");
  const panelMurottal = document.getElementById("panelMurottal");
  const selectSurah = document.getElementById("murottalSurahSelect");
  const inputAyat = document.getElementById("murottalStartAyat");
  const selectRepeat = document.getElementById("murottalRepeat");
  const playBtn = document.getElementById("murottalPlayBtn");
  const pauseBtn = document.getElementById("murottalPauseBtn");
  const stopBtn = document.getElementById("murottalStopBtn");
  const resumeSavedBtn = document.getElementById("murottalResumeSavedBtn");
  const statusEl = document.getElementById("murottalStatus");
  const previewEl = document.getElementById("murottalVersePreview");
  const audioEl = document.getElementById("murottalAudio");

  if (!panelMurottal || !audioEl) return;
  rtAttachMobileAudioGuards(audioEl, (msg) => { if (statusEl) statusEl.textContent = msg; }, () => ({ surah: Number(selectSurah?.value || 2), ayat: Number(inputAyat?.value || 1) }));

  const entries = Object.entries(surahMeta || {}).sort((a, b) => Number(a[0]) - Number(b[0]));
  if (selectSurah && entries.length) {
    selectSurah.innerHTML = entries
      .map(([num, meta]) => `<option value="${num}">${num}. ${formatSurahNameID(num, meta.name || `Surah ${num}`)}</option>`)
      .join("");
    selectSurah.value = "2";
  }

  const player = createMurottalPlayer({
    audioEl,
    audioBase: AUDIO_CDN_BASE,
    resolveAudioUrl: (surah, ayat, qari) => rtBuildQariUrl(surah, ayat, defaultEveryAyahUrl(surah, ayat, qari || AUDIO_CDN_BASE)),
    onStateChange(st) {
      if (statusEl) {
        const label =
          st.status === "playing" ? "Memutar" :
          st.status === "paused" ? "Dijeda" :
          st.status === "error" ? "Gangguan" : "Siap";
        const errPart = st.lastError ? ` (${st.lastError})` : "";
        statusEl.textContent = `${label}  QS ${st.surah}:${st.ayat} / ${st.totalAyat}${errPart}`;
      }
      if (pauseBtn) {
        pauseBtn.textContent = st.status === "paused" ? "Lanjut" : "Jeda";
      }
      if (previewEl) {
        loadSurahChunk(st.surah).then((chunk) => {
          const v = chunk?.verses?.[String(st.ayat)];
          const ar = v?.arab_uthmani || v?.arabic || v?.text || "";
          const tr = v?.terjemahan || v?.translation || "";
          const hasContent = Boolean(ar || tr);
          previewEl.classList.toggle("hidden", !hasContent);
          if (!hasContent) {
            previewEl.replaceChildren();
            return;
          }

          const refEl = document.createElement("div");
          refEl.className = "murottal-ref";
          refEl.textContent = `QS. ${st.surah}:${st.ayat}`;

          const arEl = document.createElement("div");
          arEl.className = "arabic";
          arEl.setAttribute("lang", "ar");
          arEl.setAttribute("dir", "rtl");
          arEl.textContent = ar;

          const trEl = document.createElement("p");
          trEl.className = "translation";
          trEl.style.margin = "0";
          trEl.textContent = tr;

          previewEl.replaceChildren(refEl, arEl, trEl);
        }).catch(() => {});
      }
    }
  });

  function syncMurottalSrcPreview() {
    const surah = Math.min(114, Math.max(1, Number(selectSurah?.value || 2)));
    const ayat  = Math.max(1, Number(inputAyat?.value || 1));
    const url   = rtBuildQariUrl(surah, ayat, defaultEveryAyahUrl(surah, ayat, AUDIO_CDN_BASE));
    if (audioEl.getAttribute("src") !== url) {
      audioEl.src = url;
      audioEl.load();
    }
    window.__RT_CURRENT_SURAH__ = surah;
    window.__RT_CURRENT_AYAH__  = ayat;

    if (previewEl) {
      loadSurahChunk(surah).then((chunk) => {
        const verses = chunk?.verses || {};
        const total = Object.keys(verses).map(Number).filter(Boolean).length || 1;
        if (statusEl) {
          statusEl.textContent = `Siap  QS ${surah}:${ayat} / ${total}`;
        }
        const v = verses[String(ayat)];
        const ar = v?.arab_uthmani || v?.arabic || v?.text || "";
        const tr = v?.terjemahan || v?.translation || "";
        const hasContent = Boolean(ar || tr);
        previewEl.classList.toggle("hidden", !hasContent);
        if (!hasContent) {
          previewEl.replaceChildren();
          return;
        }
        const refEl = document.createElement("div");
        refEl.className = "murottal-ref";
        refEl.textContent = `QS. ${surah}:${ayat}`;

        const arEl = document.createElement("div");
        arEl.className = "arabic";
        arEl.setAttribute("lang", "ar");
        arEl.setAttribute("dir", "rtl");
        arEl.textContent = ar;

        const trEl = document.createElement("p");
        trEl.className = "translation";
        trEl.style.margin = "0";
        trEl.textContent = tr;

        previewEl.replaceChildren(refEl, arEl, trEl);
      }).catch(() => {});
    }
  }

  function switchTab(mode) {
    const isMurottal = mode === "murottal";
    if (panelMurottal) {
      panelMurottal.hidden = !isMurottal;
      panelMurottal.classList.toggle("hidden", !isMurottal);
    }
    if (panelCari) {
      panelCari.hidden = isMurottal;
      panelCari.classList.toggle("hidden", isMurottal);
    }
    tabMurottal?.classList.toggle("active", isMurottal);
    tabCari?.classList.toggle("active", !isMurottal);
    if (isMurottal) {
      if (el?.audio && !el.audio.paused) el.audio.pause();
      syncMurottalSrcPreview();
    } else {
      player.stop();
    }
  }

  tabCari?.addEventListener("click", () => switchTab("cari"));
  tabMurottal?.addEventListener("click", () => switchTab("murottal"));

  playBtn?.addEventListener("click", async () => {
    const surah = Number(selectSurah?.value || 2);
    const ayat = Math.max(1, Number(inputAyat?.value || 1));
    const verse = await player.playVerse(surah, ayat);
    if (previewEl && verse) {
      previewEl.classList.remove("hidden");
    }
  });

  pauseBtn?.addEventListener("click", () => {
    if (player.state.status === "playing") player.pause();
    else player.resume();
  });

  stopBtn?.addEventListener("click", () => player.stop());
  selectRepeat?.addEventListener("change", () => player.setRepeat(selectRepeat.value));
  selectSurah?.addEventListener("change", () => { if (player.state.status !== "playing") syncMurottalSrcPreview(); });
  inputAyat?.addEventListener("change", () => { if (player.state.status !== "playing") syncMurottalSrcPreview(); });

  audioEl.addEventListener("click", () => {
    if (!audioEl.getAttribute("src") && player.state.status !== "playing") {
      const saved = player.loadSavedPosition();
      const surah = Number(selectSurah?.value || saved?.surah || 2);
      const ayat = Math.max(1, Number(inputAyat?.value || saved?.ayat || 1));
      player.playVerse(surah, ayat);
    }
  });

  resumeSavedBtn?.addEventListener("click", () => {
    const saved = player.loadSavedPosition();
    const surah = saved?.surah || 2;
    const ayat = saved?.ayat || 1;
    if (selectSurah) selectSurah.value = String(surah);
    if (inputAyat) inputAyat.value = String(ayat);
    player.playVerse(surah, ayat);
  });
}


function initTenantConfig() {
  const params = new URLSearchParams(window.location.search);
  if (params.get("mode") === "kiosk") {
    document.body.classList.add("rt-kiosk-mode");
  }

  window.__RT_TENANT__ = {
    qaris: [{ id: "default", label: "Qari Bawaan (Streaming)", baseUrl: "" }],
    maqamat: [{ id: "standard", label: "Murattal Standar", mode: "stream", items: [] }],
    selectedQari: "default",
    selectedMaqam: "standard"
  };

  fetch("./tenant.config.json", { cache: "no-store" })
    .then((res) => (res.ok ? res.json() : null))
    .then((cfg) => {
      if (!cfg || typeof cfg !== "object") return;
      applyTenantBanner(cfg);
      applyTenantAudioOptions(cfg);
      applyTenantSetupCta(cfg);

    })
    .catch(() => {});
}

function applyTenantBanner(cfg) {
  if (!cfg.showBanner) return;
  const hostMain = document.querySelector("main") || document.body;
  let banner = document.getElementById("rtTenantBanner");
  if (!banner) {
    banner = document.createElement("section");
    banner.id = "rtTenantBanner";
    banner.className = "rt-tenant-banner";
    const h2 = document.createElement("h2");
    const p = document.createElement("p");
    banner.append(h2, p);
    hostMain.prepend(banner);
  }
  const h2 = banner.querySelector("h2");
  const p = banner.querySelector("p");
  if (h2 && cfg.brandName) h2.textContent = String(cfg.brandName);
  if (p && cfg.tagline) p.textContent = String(cfg.tagline);
  if (cfg.bannerImage) {
    banner.style.backgroundImage = `url("${String(cfg.bannerImage).replace(/"/g, "")}")`;
  }
  banner.classList.add("is-active");
  document.body.classList.add("rt-has-tenant-banner");
}

function applyTenantAudioOptions(cfg) {
  const qaris = Array.isArray(cfg.qaris) ? cfg.qaris.filter((q) => q && q.id && q.label) : [];
  const maqamat = Array.isArray(cfg.maqamat) ? cfg.maqamat.filter((m) => m && m.id && m.label) : [];
  if (qaris.length <= 1 && maqamat.length <= 1) return;

  window.__RT_TENANT__.qaris = qaris.length ? qaris : window.__RT_TENANT__.qaris;
  window.__RT_TENANT__.maqamat = maqamat.length ? maqamat : window.__RT_TENANT__.maqamat;

  const audioEl = document.querySelector("audio");
  const anchor = (audioEl && audioEl.parentElement) || document.querySelector(".audio-controls");
  if (!anchor) return;

  let box = document.getElementById("rtAudioExtras");
  if (!box) {
    box = document.createElement("div");
    box.id = "rtAudioExtras";
    box.className = "rt-audio-extras";
    anchor.appendChild(box);
  }
  box.replaceChildren();

  if (qaris.length > 1) {
    const lbl = document.createElement("label");
    lbl.textContent = "Qari: ";
    const sel = document.createElement("select");
    sel.id = "rtQariSelect";
    qaris.forEach((q) => {
      const opt = document.createElement("option");
      opt.value = q.id;
      opt.textContent = q.label;
      sel.appendChild(opt);
    });
    sel.addEventListener("change", () => {
      window.__RT_TENANT__.selectedQari = sel.value;
      const activeAudio = audioEl || document.getElementById("audioPlayer") || document.querySelector("audio");
      const curId = (typeof state !== "undefined" && state.candidates && state.candidates[state.activeIndex]?.id) || "1:1";
      const rangeMatch = String(curId).match(/^(\d+):(\d+)-(\d+)$/);
      if (rangeMatch && typeof state !== "undefined") {
        const sNum = Number(rangeMatch[1]);
        const sPad = String(sNum).padStart(3, "0");
        const startA = Number(rangeMatch[2]);
        const endA = Number(rangeMatch[3]);
        state.rangeAudioQueue = [];
        for (let a = startA; a <= endA; a++) {
          const fb = `${AUDIO_CDN_BASE}/${sPad}${String(a).padStart(3, "0")}.mp3`;
          state.rangeAudioQueue.push(typeof rtBuildQariUrl === "function" ? rtBuildQariUrl(sNum, a, fb) : fb);
        }
        state.rangeAudioIdx = 0;
        if (activeAudio && state.rangeAudioQueue[0]) {
          const wasPlaying = !activeAudio.paused;
          activeAudio.dataset.rtSwitchingQari = "1";
          activeAudio.src = state.rangeAudioQueue[0];
          activeAudio.load();
          if (wasPlaying) activeAudio.play().catch(() => {});
          setTimeout(() => { delete activeAudio.dataset.rtSwitchingQari; }, 1200);
        }
        return;
      }
      /* RT_FORCE_AUDIO_SRC */
      const rtCurId = (typeof state !== "undefined" && state.candidates && state.candidates[state.activeIndex]?.id) || "1:1";
      const [sRaw, aRaw] = String(rtCurId).split(":");
      const sNum = Number(sRaw) || 1;
      const aNum = Number(aRaw) || 1;
      const fb = `${AUDIO_CDN_BASE}/${String(sNum).padStart(3, "0")}${String(aNum).padStart(3, "0")}.mp3`;
      const nextUrl = typeof rtBuildQariUrl === "function" ? rtBuildQariUrl(sNum, aNum, fb) : fb;
      if (activeAudio && nextUrl) {
        const wasPlaying = !activeAudio.paused;
        activeAudio.dataset.rtSwitchingQari = "1";
        activeAudio.src = nextUrl;
        activeAudio.load();
        if (wasPlaying) activeAudio.play().catch(() => {});
        setTimeout(() => { delete activeAudio.dataset.rtSwitchingQari; }, 1200);
      }
      /* Qari src sudah diset di atas; maqam hanya override lewat selector Irama */
    });
    lbl.appendChild(sel);
    box.appendChild(lbl);
  }

  if (maqamat.length > 1) {
    const lbl = document.createElement("label");
    lbl.textContent = "Irama: ";
    const sel = document.createElement("select");
    sel.id = "rtMaqamSelect";
    maqamat.forEach((m) => {
      const opt = document.createElement("option");
      opt.value = m.id;
      opt.textContent = m.label;
      sel.appendChild(opt);
    });
    sel.addEventListener("change", () => {
      window.__RT_TENANT__.selectedMaqam = sel.value;
      if (rtPlayTenantSelection(audioEl)) return;
      const chosen = window.__RT_TENANT__.maqamat.find((x) => x.id === sel.value);
      if (chosen && chosen.mode === "playlist" && Array.isArray(chosen.items) && chosen.items.length && audioEl) {
        const firstUrl = chosen.items[0].url;
        if (firstUrl) {
          audioEl.src = firstUrl;
          audioEl.play().catch(() => {});
        }
      }
    });
    lbl.appendChild(sel);
    box.appendChild(lbl);
  }

  box.classList.add("is-active");
  mountTenantAudioExtrasToMurottal();
  boxes.forEach((b) => {
    if (b === box) {
      b.classList.add("is-active");
      return;
    }
    const clone = box.cloneNode(true);
    clone.id = `${b.id}-inner`;
    const cQari = clone.querySelector("select#rtQariSelect");
    const cMaqam = clone.querySelector("select#rtMaqamSelect");
    if (cQari) {
      cQari.removeAttribute("id");
      cQari.value = window.__RT_TENANT__.selectedQari;
      cQari.addEventListener("change", () => {
        window.__RT_TENANT__.selectedQari = cQari.value;
        const mainQ = document.getElementById("rtQariSelect");
        if (mainQ) mainQ.value = cQari.value;
        const mAudio = document.getElementById("murottalAudio");
        const sNum = Number(window.__RT_CURRENT_SURAH__ || document.getElementById("murottalSurahSelect")?.value || 2);
        const aNum = Number(window.__RT_CURRENT_AYAH__ || document.getElementById("murottalStartAyat")?.value || 1);
        if (mAudio && typeof rtBuildQariUrl === "function") {
          const wasPlaying = !mAudio.paused;
          const fb = `${AUDIO_CDN_BASE}/${String(sNum).padStart(3, "0")}${String(aNum).padStart(3, "0")}.mp3`;
          mAudio.src = rtBuildQariUrl(sNum, aNum, fb);
          mAudio.load();
          if (wasPlaying) mAudio.play().catch(() => {});
        }
      });
    }
    if (cMaqam) {
      cMaqam.removeAttribute("id");
      cMaqam.value = window.__RT_TENANT__.selectedMaqam;
      cMaqam.addEventListener("change", () => {
        window.__RT_TENANT__.selectedMaqam = cMaqam.value;
        const mainM = document.getElementById("rtMaqamSelect");
        if (mainM) mainM.value = cMaqam.value;
        const mAudio = document.getElementById("murottalAudio");
        if (typeof rtPlayTenantSelection === "function") rtPlayTenantSelection(mAudio);
      });
    }
    b.replaceChildren(...clone.childNodes);
    b.classList.add("is-active");
  });
  boxes.forEach((b) => {
    if (b === box) {
      b.classList.add("is-active");
      return;
    }
    const clone = box.cloneNode(true);
    clone.id = `${b.id}-inner`;
    const cQari = clone.querySelector("select#rtQariSelect");
    const cMaqam = clone.querySelector("select#rtMaqamSelect");
    if (cQari) {
      cQari.removeAttribute("id");
      cQari.value = window.__RT_TENANT__.selectedQari;
      cQari.addEventListener("change", () => {
        window.__RT_TENANT__.selectedQari = cQari.value;
        const mainQ = document.getElementById("rtQariSelect");
        if (mainQ) mainQ.value = cQari.value;
        const mAudio = document.getElementById("murottalAudio");
        const sNum = Number(window.__RT_CURRENT_SURAH__ || document.getElementById("murottalSurahSelect")?.value || 2);
        const aNum = Number(window.__RT_CURRENT_AYAH__ || document.getElementById("murottalStartAyat")?.value || 1);
        if (mAudio && typeof rtBuildQariUrl === "function") {
          const wasPlaying = !mAudio.paused;
          const fb = `${AUDIO_CDN_BASE}/${String(sNum).padStart(3, "0")}${String(aNum).padStart(3, "0")}.mp3`;
          mAudio.src = rtBuildQariUrl(sNum, aNum, fb);
          mAudio.load();
          if (wasPlaying) mAudio.play().catch(() => {});
        }
      });
    }
    if (cMaqam) {
      cMaqam.removeAttribute("id");
      cMaqam.value = window.__RT_TENANT__.selectedMaqam;
      cMaqam.addEventListener("change", () => {
        window.__RT_TENANT__.selectedMaqam = cMaqam.value;
        const mainM = document.getElementById("rtMaqamSelect");
        if (mainM) mainM.value = cMaqam.value;
        const mAudio = document.getElementById("murottalAudio");
        if (typeof rtPlayTenantSelection === "function") rtPlayTenantSelection(mAudio);
      });
    }
    b.replaceChildren(...clone.childNodes);
    b.classList.add("is-active");
  });
}

initTenantConfig();


function applyTenantSetupCta(cfg) {
  if (cfg.showSetupCta === false) return;
  const text = String(cfg.setupCtaText || "Butuh spanduk lembaga, multi-qari, atau playlist maqamat?");
  const url = String(cfg.setupCtaUrl || "").trim();
  const host = document.querySelector("footer") || document.body;

  let bar = document.getElementById("rtSetupCta");
  if (!bar) {
    bar = document.createElement("div");
    bar.id = "rtSetupCta";
    bar.className = "rt-setup-cta";
    const mainEl = document.querySelector("main");
    if (mainEl && mainEl.parentNode) {
      mainEl.insertAdjacentElement("afterend", bar);
    } else {
      host.appendChild(bar);
    }
  }

  bar.replaceChildren();
  bar.append(document.createTextNode(text + " "));
  if (url && /^https?:\/\//i.test(url)) {
    const a = document.createElement("a");
    a.href = url;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.textContent = "Ajukan setup";
    bar.appendChild(a);
  }
}


function rtPlayTenantSelection(audioEl) {
  audioEl = audioEl || document.getElementById("audioPlayer") || document.querySelector("audio");
  const state = window.__RT_TENANT__;
  if (!state || !audioEl) return false;

  const maqam = (state.maqamat || []).find((m) => m.id === state.selectedMaqam);
  if (maqam && maqam.mode === "playlist" && Array.isArray(maqam.items)) {
    const first = maqam.items.find((it) => it && it.url && /^https?:\/\//i.test(String(it.url).trim()));
    if (first) {
      audioEl.pause();
      audioEl.src = String(first.url).trim();
      audioEl.load();
      audioEl.play().catch(() => {});
      return true;
    }
  }

  const qari = (state.qaris || []).find((q) => q.id === state.selectedQari);
  if (qari && qari.baseUrl && /^https?:\/\//i.test(String(qari.baseUrl).trim())) {
    const base = String(qari.baseUrl).trim().replace(/\/+$/, "");
    // Contoh pola surah 3-digit (001.mp3) jika player bawaan memakai surah aktif
    const surahNum = Number(window.__RT_CURRENT_SURAH__ || 1);
    const pad3 = String(Math.min(114, Math.max(1, surahNum))).padStart(3, "0");
    const candidate = base.includes("{surah}")
      ? base.replace("{surah}", pad3)
      : `${base}/${pad3}.mp3`;
    audioEl.pause();
    audioEl.src = candidate;
    audioEl.load();
    audioEl.play().catch(() => {});
    return true;
  }
  return false;
}


window.addEventListener("DOMContentLoaded", () => {
  const audio = document.getElementById("audioPlayer") || document.querySelector("audio");
  if (!audio || audio.dataset.rtFallbackBound) return;
  audio.dataset.rtFallbackBound = "1";
  audio.addEventListener("error", () => {
    const tenant = window.__RT_TENANT__;
    if (!tenant || tenant.selectedQari === "default") return;
    const s = String(window.__RT_CURRENT_SURAH__ || 1).padStart(3, "0");
    const a = String(window.__RT_CURRENT_AYAH__ || 1).padStart(3, "0");
    const fallback = `https://everyayah.com/data/Alafasy_128kbps/${s}${a}.mp3`;
    if (audio.dataset && audio.dataset.rtSwitchingQari === "1") return;
    if (audio.src && audio.src !== fallback) {
      tenant.selectedQari = "default";
      const sel = document.getElementById("rtQariSelect");
      if (sel) sel.value = "default";
      audio.src = fallback;
      audio.load();
    }
  });
});



function mountTenantAudioExtrasToMurottal() {
  const srcBox = document.getElementById("rtAudioExtras");
  const mAudio = document.getElementById("murottalAudio");
  if (!srcBox || !mAudio || !mAudio.parentElement) return;
  if (document.getElementById("rtAudioExtrasMurottal")) return;

  const box = document.createElement("div");
  box.id = "rtAudioExtrasMurottal";
  box.className = "rt-audio-extras is-active";

  const srcQari = srcBox.querySelector("#rtQariSelect");
  const srcMaqam = srcBox.querySelector("#rtMaqamSelect");

  if (srcQari) {
    const lbl = document.createElement("label");
    lbl.textContent = "Qari: ";
    const sel = srcQari.cloneNode(true);
    sel.id = "rtQariSelectMurottal";
    sel.value = srcQari.value;
    sel.addEventListener("change", () => {
      window.__RT_TENANT__.selectedQari = sel.value;
      srcQari.value = sel.value;
      const sNum = Number(document.getElementById("murottalSurahSelect")?.value || window.__RT_CURRENT_SURAH__ || 2);
      const aNum = Number(document.getElementById("murottalStartAyat")?.value || window.__RT_CURRENT_AYAH__ || 1);
      const wasPlaying = !mAudio.paused;
      const fb = `${AUDIO_CDN_BASE}/${String(sNum).padStart(3, "0")}${String(aNum).padStart(3, "0")}.mp3`;
      mAudio.src = rtBuildQariUrl(sNum, aNum, fb);
      mAudio.load();
      if (wasPlaying) mAudio.play().catch(() => {});
    });
    lbl.appendChild(sel);
    box.appendChild(lbl);
  }

  if (srcMaqam) {
    const lbl = document.createElement("label");
    lbl.textContent = "Irama: ";
    const sel = srcMaqam.cloneNode(true);
    sel.id = "rtMaqamSelectMurottal";
    sel.value = srcMaqam.value;
    sel.addEventListener("change", () => {
      window.__RT_TENANT__.selectedMaqam = sel.value;
      srcMaqam.value = sel.value;
      if (typeof rtPlayTenantSelection === "function") rtPlayTenantSelection(mAudio);
    });
    lbl.appendChild(sel);
    box.appendChild(lbl);
  }

  if (box.childNodes.length) {
    mAudio.parentElement.appendChild(box);
  }
}
// RT_QARI_MAP_OVERRIDE
(() => {
  const QARI_DIR_MAP = {
    default: "Alafasy_128kbps",
    alafasy: "Alafasy_128kbps",
    misyari: "Menshawi_16kbps",
    minshawi: "Minshawy_Murattal_128kbps",
    husary: "Husary_128kbps",
    sudais: "Abdurrahmaan_As-Sudais_192kbps"
  };

  window.addEventListener("DOMContentLoaded", () => {
    const applyToBoth = () => {
      const t = window.__RT_TENANT__;
      if (!t) return;
      const qObj = (t.qaris || []).find((q) => q && q.id === t.selectedQari);
      const rawBase = (qObj && (qObj.baseUrl || qObj.url || qObj.folder)) || "";
      const key = String(t.selectedQari || "default").toLowerCase();
      const mappedDir = QARI_DIR_MAP[key];

      const rewriteUrl = (currentUrl, fallbackSurah, fallbackAyat) => {
        const m = String(currentUrl || "").match(/(\d{3})(\d{3})\.mp3(?:\?.*)?$/i);
        const s = m ? m[1] : String(fallbackSurah).padStart(3, "0");
        const a = m ? m[2] : String(fallbackAyat).padStart(3, "0");
        if (/^https?:\/\//i.test(rawBase)) {
          const clean = rawBase.replace(/\/+$/, "");
          return clean.includes("{surah}")
            ? clean.replace("{surah}", s).replace("{ayah}", a)
            : `${clean}/${s}${a}.mp3`;
        }
        if (mappedDir) {
          return `https://everyayah.com/data/${mappedDir}/${s}${a}.mp3`;
        }
        return currentUrl;
      };

      const targets = [
        { el: document.getElementById("audioPlayer"), s: window.__RT_CURRENT_SURAH__ || 1, a: 1 },
        { el: document.getElementById("murottalAudio"), s: window.__RT_CURRENT_SURAH__ || 2, a: 1 }
      ];

      targets.forEach(({ el, s, a }) => {
        if (!el) return;
        const nextUrl = rewriteUrl(el.src || el.getAttribute("src"), s, a);
        if (nextUrl && el.src !== nextUrl) {
          const wasPlaying = !el.paused;
          el.dataset.rtSwitchingQari = "1";
          el.pause();
          el.src = nextUrl;
          el.load();
          if (wasPlaying) el.play().catch(() => {});
          setTimeout(() => { delete el.dataset.rtSwitchingQari; }, 2000);
        }
      });
    };

    document.addEventListener("change", (ev) => {
      const id = ev.target && ev.target.id;
      if (id && (id.startsWith("rtQariSelect") || id.startsWith("rtMaqamSelect"))) {
        setTimeout(applyToBoth, 50);
      }
    });
  });
})();

// RT_MAQAM_EMPTY_GUARD
(() => {
  const RATE_MAP = {
    standard: 1.0,
    bayati: 0.96,
    hijaz: 1.03,
    nahawand: 0.98
  };

  document.addEventListener("change", (ev) => {
    const id = ev.target && ev.target.id;
    if (!id || !id.startsWith("rtMaqamSelect")) return;
    const t = window.__RT_TENANT__;
    const mId = (t && t.selectedMaqam) || ev.target.value || "standard";
    const mObj = (t && Array.isArray(t.maqamat) ? t.maqamat : []).find((m) => m && m.id === mId);
    const hasItems = Array.isArray(mObj && mObj.items) && mObj.items.length > 0;

    [document.getElementById("audioPlayer"), document.getElementById("murottalAudio")].forEach((el) => {
      if (!el) return;
      if (!hasItems) {
        el.playbackRate = RATE_MAP[mId] || 1.0;
      }
    });
  });
})();
// RT_AUDIO_SRC_QARI_INTERCEPTOR dinonaktifkan (pakai rtBuildQariUrl langsung)// RT_HIDE_EMPTY_MAQAM
(() => {
  const hideMaqamUi = () => {
    const t = window.__RT_TENANT__;
    const hasCurated = Array.isArray(t?.maqamat) && t.maqamat.some(
      (m) => m && m.mode === "playlist" && Array.isArray(m.items) && m.items.length > 0
    );
    if (hasCurated) return;

    document.querySelectorAll('select[id^="rtMaqamSelect"]').forEach((sel) => {
      const wrap = sel.closest("label") || sel.parentElement;
      if (wrap) wrap.style.display = "none";
      else sel.style.display = "none";
    });
  };

  window.addEventListener("DOMContentLoaded", () => {
    hideMaqamUi();
    setTimeout(hideMaqamUi, 300);
    setTimeout(hideMaqamUi, 1200);
  });
})();





// RT_ARABIC_VERSE_NUMBERS
(() => {
  window.__RT_CONVERT_ARABIC_NUMS__ = () => {
    if (typeof convertArabicDivs === "function") convertArabicDivs(document);
  };
  const run = () => {
    if (typeof convertArabicDivs === "function") convertArabicDivs(document);
  };
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", run, { once: true });
  } else {
    run();
  }
  const obs = new MutationObserver(() => run());
  const attach = () => {
    if (document.body) obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  };
  if (document.body) attach();
  else document.addEventListener("DOMContentLoaded", attach, { once: true });
})();

// RT_ARABIC_INDIC_FINAL_SYNC
(() => {
  const INDIC_MAP = { "0": "", "1": "", "2": "", "3": "", "4": "", "5": "", "6": "", "7": "", "8": "", "9": "" };

  function toIndicDigits(str) {
    return String(str || "").replace(/[0-9-]/g, (d) => INDIC_MAP[d] || d);
  }

  function enhanceArabicElement(el) {
    if (!el || el.closest("#rtAudioExtras, #rtAudioExtrasMurottal")) return;

    const pattern = /(?:[\uFD3E\uFD3F]\s*([0-9\u0660-\u0669]+)\s*[\uFD3E\uFD3F]|\(\s*([0-9\u0660-\u0669]+)\s*\)|\u06DD\s*([0-9\u0660-\u0669]+))/g;
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const textNodes = [];
    let node;
    while ((node = walker.nextNode())) {
      if (node.parentElement?.closest(".rt-ayah-num")) continue;
      if (node.nodeValue && (pattern.test(node.nodeValue) || node.nodeValue.startsWith("\uFEFF"))) {
        pattern.lastIndex = 0;
        textNodes.push(node);
      }
      pattern.lastIndex = 0;
    }

    textNodes.forEach((textNode) => {
      const raw = textNode.nodeValue.replace(/^\uFEFF/, "");
      pattern.lastIndex = 0;
      if (!pattern.test(raw)) {
        if (raw !== textNode.nodeValue) textNode.nodeValue = raw;
        return;
      }
      pattern.lastIndex = 0;

      const frag = document.createDocumentFragment();
      let lastIndex = 0;
      let match;
      while ((match = pattern.exec(raw)) !== null) {
        if (match.index > lastIndex) {
          frag.appendChild(document.createTextNode(raw.slice(lastIndex, match.index)));
        }
        const badge = document.createElement("span");
        badge.className = "rt-ayah-num";
        badge.textContent = toIndicDigits(match[1] || match[2] || match[3] || "");
        frag.appendChild(badge);
        lastIndex = pattern.lastIndex;
      }
      if (lastIndex < raw.length) {
        frag.appendChild(document.createTextNode(raw.slice(lastIndex)));
      }
      textNode.parentNode?.replaceChild(frag, textNode);
    });
  }

  function enhanceTranslationElement(el) {
    if (!el || el.closest("#rtAudioExtras, #rtAudioExtrasMurottal")) return;

    const pattern = /\[(\d+)\]/g;
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const textNodes = [];
    let node;
    while ((node = walker.nextNode())) {
      if (node.parentElement?.closest(".rt-tr-num")) continue;
      if (node.nodeValue && pattern.test(node.nodeValue)) {
        pattern.lastIndex = 0;
        textNodes.push(node);
      }
      pattern.lastIndex = 0;
    }

    textNodes.forEach((textNode) => {
      const raw = textNode.nodeValue;
      pattern.lastIndex = 0;
      if (!pattern.test(raw)) return;
      pattern.lastIndex = 0;

      const frag = document.createDocumentFragment();
      let lastIndex = 0;
      let match;
      while ((match = pattern.exec(raw)) !== null) {
        if (match.index > lastIndex) {
          frag.appendChild(document.createTextNode(raw.slice(lastIndex, match.index)));
        }
        const badge = document.createElement("span");
        badge.className = "rt-tr-num";
        badge.textContent = match[1];
        frag.appendChild(badge);
        lastIndex = pattern.lastIndex;
      }
      if (lastIndex < raw.length) {
        frag.appendChild(document.createTextNode(raw.slice(lastIndex)));
      }
      textNode.parentNode?.replaceChild(frag, textNode);
    });
  }

  function syncArabicContainers(root = document) {
    const targets = root.querySelectorAll('.arabic, [lang="ar"], [dir="rtl"], #murottalVersePreview, .k-arabic, .kp-arabic');
    targets.forEach(enhanceArabicElement);

    const trTargets = root.querySelectorAll('.translation, #translationText, #murottalVersePreview .translation');
    trTargets.forEach(enhanceTranslationElement);
  }

  window.__RT_SYNC_ARABIC_NUMS__ = () => syncArabicContainers(document);

  let timer = null;
  const scheduleSync = () => {
    clearTimeout(timer);
    timer = setTimeout(() => syncArabicContainers(document), 30);
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", scheduleSync, { once: true });
  } else {
    scheduleSync();
  }

  const startObserver = () => {
    if (!document.body) return;
    const observer = new MutationObserver(() => scheduleSync());
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });
  };

  if (document.body) startObserver();
  else document.addEventListener("DOMContentLoaded", startObserver, { once: true });
})();
// RT_LEMBAR_KAJIAN_FEATURE (Multi-Sheet v2 - Clean)
(() => {
  const STORAGE_KEY_V2 = "rt_kajian_sheets_v2";
  const STORAGE_KEY_V1 = "rt_kajian_sheet_v1";
  let kajianFilterQuery = "";
  let kajianPreviewTimer = null;

  const todayLabel = () =>
    new Date().toLocaleDateString("id-ID", {
      weekday: "long", day: "numeric", month: "long", year: "numeric"
    });

  const makeSheet = (overrides = {}) => ({
    id: `sheet_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    title: "",
    host: "",
    date: todayLabel(),
    items: [],
    updatedAt: Date.now(),
    ...overrides
  });

  function loadStore() {
    try {
      const rawV2 = localStorage.getItem(STORAGE_KEY_V2);
      if (rawV2) {
        const parsed = JSON.parse(rawV2);
        const sheets = Array.isArray(parsed.sheets) && parsed.sheets.length
          ? parsed.sheets.map((s) => makeSheet({ ...s, items: Array.isArray(s.items) ? s.items : [] }))
          : [makeSheet({ title: "Kajian Utama" })];
        const activeId = sheets.some((s) => s.id === parsed.activeId) ? parsed.activeId : sheets[0].id;
        return { activeId, sheets };
      }
      const rawV1 = localStorage.getItem(STORAGE_KEY_V1);
      if (rawV1) {
        const v1 = JSON.parse(rawV1);
        const migrated = makeSheet({
          title: String(v1.title || "Kajian Utama"),
          host: String(v1.host || ""),
          date: String(v1.date || todayLabel()),
          items: Array.isArray(v1.items) ? v1.items : []
        });
        return { activeId: migrated.id, sheets: [migrated] };
      }
    } catch {}
    const initial = makeSheet({ title: "Kajian Utama" });
    return { activeId: initial.id, sheets: [initial] };
  }

  function saveStore(store) {
    try { localStorage.setItem(STORAGE_KEY_V2, JSON.stringify(store)); } catch {}
    const active = getActiveSheet(store);
    updateBadges(active.items.length, store.sheets.length);
  }

  function getActiveSheet(store) {
    return store.sheets.find((s) => s.id === store.activeId) || store.sheets[0];
  }

  function updateBadges(itemCount, sheetCount = 1) {
    const label = sheetCount > 1 ? `Lembar Kajian (${itemCount}  ${sheetCount} sheet)` : `Lembar Kajian (${itemCount})`;
    const b1 = document.getElementById("btnOpenKajianModal");
    const b2 = document.getElementById("btnOpenKajianFromCard");
    if (b1) b1.textContent = label;
    if (b2) b2.textContent = `Lihat ${label}`;
  }

  function renderSheetSelector(store) {
    const sel = document.getElementById("kajianSheetSelect");
    if (!sel) return;
    sel.replaceChildren();
    store.sheets.forEach((s, i) => {
      const opt = document.createElement("option");
      opt.value = s.id;
      opt.textContent = `${i + 1}. ${s.title.trim() || "Lembar Tanpa Judul"} (${s.items.length})`;
      if (s.id === store.activeId) opt.selected = true;
      sel.appendChild(opt);
    });
  }

  const cleanText = (node) => (node?.textContent || "").replace(/\s+/g, " ").trim();
  const toPad3 = (n) => String(Math.min(114, Math.max(1, Number(n) || 1))).padStart(3, "0");

  function normalizeQueryDigits(raw) {
    const map = {
      "": "0", "": "1", "": "2", "": "3", "": "4",
      "": "5", "": "6", "": "7", "": "8", "": "9",
      "": "0", "": "1", "": "2", "": "3", "": "4",
      "": "5", "": "6", "": "7", "": "8", "": "9"
    };
    return String(raw || "")
      .replace(/[--]/g, (d) => map[d] || d)
      .replace(/[]/g, "-")
      .trim();
  }

  function parseKajianQuery(raw) {
    const q = normalizeQueryDigits(raw);
    const rangeMatch = q.match(/^(\d{1,3})\s*:\s*(\d{1,3})\s*-\s*(\d{1,3})$/);
    if (rangeMatch) return { sNum: Number(rangeMatch[1]), startA: Number(rangeMatch[2]), endA: Number(rangeMatch[3]), isSurahOnly: false };
    const singleMatch = q.match(/^(\d{1,3})\s*:\s*(\d{1,3})$/);
    if (singleMatch) {
      const a = Number(singleMatch[2]);
      return { sNum: Number(singleMatch[1]), startA: a, endA: a, isSurahOnly: false };
    }
    const surahOnly = q.match(/^(\d{1,3})$/);
    if (surahOnly) return { sNum: Number(surahOnly[1]), startA: 1, endA: 7, isSurahOnly: true };
    return null;
  }

  async function fetchVerseForKajian(rawRef) {
    const parsed = parseKajianQuery(rawRef);
    if (!parsed || parsed.sNum < 1 || parsed.sNum > 114) {
      throw new Error("Format harus surah:ayat (mis. 2:255) atau rentang (mis. 1:1-7).");
    }
    const chunk = await loadSurahChunk(parsed.sNum);
    const versesObj = chunk?.verses || {};
    const maxVerse = Math.max(1, ...Object.keys(versesObj).map(Number).filter(Boolean));
    const startA = Math.max(1, Math.min(maxVerse, parsed.startA));
    const endA = parsed.isSurahOnly ? Math.min(maxVerse, 7) : Math.max(startA, Math.min(maxVerse, parsed.endA));
    if (endA - startA > 14) throw new Error("Rentang ayat maksimal 15 ayat.");

    const arParts = [];
    const trParts = [];
    for (let a = startA; a <= endA; a++) {
      const v = versesObj[String(a)];
      if (!v) continue;
      arParts.push(`${v.arab_uthmani || ""} (${a})`.trim());
      trParts.push(`[${a}] ${v.terjemahan || ""}`.trim());
    }
    if (!arParts.length && !trParts.length) throw new Error("Ayat tidak ditemukan.");

    const surahName = typeof formatSurahNameID === "function"
      ? formatSurahNameID(parsed.sNum, chunk.name || `Surah ${parsed.sNum}`)
      : (chunk.name || `Surah ${parsed.sNum}`);
    const refRange = startA === endA ? `${startA}` : `${startA}-${endA}`;
    const arJoined = arParts.join(" ");
    return {
      ref: `QS. ${surahName} (${parsed.sNum}:${refRange})`,
      arabic: typeof formatArabicVerseNumbers === "function" ? formatArabicVerseNumbers(arJoined) : arJoined,
      translation: trParts.join(" "),
      note: ""
    };
  }

  function formatWhatsAppText(sheet) {
    const lines = [`*${sheet.title.trim() || "LEMBAR KAJIAN"}*`];
    if (sheet.host.trim()) lines.push(`_${sheet.host.trim()}_`);
    if (sheet.date.trim()) lines.push(`Tanggal: ${sheet.date.trim()}`);
    lines.push("", "");
    sheet.items.forEach((item, idx) => {
      lines.push(`*${idx + 1}. ${item.ref}*`);
      if (item.arabic) lines.push(item.arabic);
      if (item.translation) lines.push(`"${item.translation}"`);
      if (item.note?.trim()) lines.push(`Catatan: ${item.note.trim()}`);
      lines.push("");
    });
    lines.push("", "_Disusun dengan Ruang Tadabbur_");
    return lines.join("\n");
  }

  function getFilteredItems(sheet) {
    const q = kajianFilterQuery.trim().toLowerCase();
    const mapped = sheet.items.map((item, idx) => ({ item, idx }));
    if (!q) return mapped;
    return mapped.filter(({ item }) =>
      `${item.ref || ""} ${item.translation || ""} ${item.note || ""}`.toLowerCase().includes(q)
    );
  }

  function renderModalList(sheet) {
    const listEl = document.getElementById("rtKajianList");
    if (!listEl) return;
    listEl.replaceChildren();
    const rows = getFilteredItems(sheet);
    if (!rows.length) {
      const empty = document.createElement("div");
      empty.className = "rt-kajian-empty";
      empty.textContent = kajianFilterQuery.trim()
        ? `Tidak ada ayat cocok dengan "${kajianFilterQuery.trim()}" di lembar ini.`
        : 'Belum ada ayat tersimpan di lembar ini. Pilih surah/ayat lalu klik "+ Ambil Ayat".';
      listEl.appendChild(empty);
      return;
    }
    rows.forEach(({ item, idx }) => {
      const card = document.createElement("div");
      card.className = "rt-kajian-item";
      const head = document.createElement("div");
      head.className = "rt-kajian-item-head";
      const title = document.createElement("strong");
      title.textContent = `${idx + 1}. ${item.ref}`;
      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.textContent = "Hapus";
      delBtn.style.padding = "4px 10px";
      delBtn.style.fontSize = "0.78rem";
      delBtn.addEventListener("click", () => {
        const store = loadStore();
        const cur = getActiveSheet(store);
        cur.items.splice(idx, 1);
        cur.updatedAt = Date.now();
        saveStore(store);
        renderSheetSelector(store);
        renderModalList(cur);
      });
      head.append(title, delBtn);

      const ar = document.createElement("div");
      ar.className = "k-arabic";
      ar.textContent = item.arabic;
      const tr = document.createElement("p");
      tr.className = "k-tr";
      tr.textContent = item.translation;
      const ta = document.createElement("textarea");
      ta.placeholder = "Tambahkan poin renungan / catatan kajian untuk ayat ini (opsional)...";
      ta.value = item.note || "";
      ta.addEventListener("input", () => {
        const store = loadStore();
        const cur = getActiveSheet(store);
        if (cur.items[idx]) {
          cur.items[idx].note = ta.value;
          cur.updatedAt = Date.now();
          saveStore(store);
        }
      });
      card.append(head, ar, tr, ta);
      listEl.appendChild(card);
    });
    if (typeof window.__RT_SYNC_ARABIC_NUMS__ === "function") {
      setTimeout(() => window.__RT_SYNC_ARABIC_NUMS__(), 20);
    }
  }

  function renderPrintArea(sheet) {
    const area = document.getElementById("rtKajianPrintArea");
    if (!area) return;
    area.replaceChildren();
    const header = document.createElement("div");
    header.className = "kp-header";
    const h1 = document.createElement("h1");
    h1.textContent = sheet.title.trim() || "Lembar Kajian";
    const meta = document.createElement("div");
    meta.className = "kp-meta";
    meta.textContent = [sheet.host.trim(), sheet.date.trim()].filter(Boolean).join("  ") || "Ruang Tadabbur";
    header.append(h1, meta);
    area.appendChild(header);

    sheet.items.forEach((item, idx) => {
      const box = document.createElement("div");
      box.className = "kp-item";
      const ref = document.createElement("div");
      ref.className = "kp-ref";
      ref.textContent = `${idx + 1}. ${item.ref}`;
      const ar = document.createElement("div");
      ar.className = "kp-arabic";
      ar.textContent = item.arabic;
      const tr = document.createElement("p");
      tr.className = "kp-tr";
      tr.textContent = item.translation;
      box.append(ref, ar, tr);
      if (item.note?.trim()) {
        const note = document.createElement("div");
        note.className = "kp-note";
        note.textContent = `Catatan: ${item.note.trim()}`;
        box.appendChild(note);
      }
      area.appendChild(box);
    });
    if (typeof window.__RT_SYNC_ARABIC_NUMS__ === "function") {
      setTimeout(() => window.__RT_SYNC_ARABIC_NUMS__(), 20);
    }
  }

  function syncModalFromStore(store) {
    const active = getActiveSheet(store);
    const titleIn = document.getElementById("kajianTitleInput");
    const hostIn = document.getElementById("kajianHostInput");
    const dateIn = document.getElementById("kajianDateInput");
    if (titleIn) titleIn.value = active.title;
    if (hostIn) hostIn.value = active.host;
    if (dateIn) dateIn.value = active.date;
    renderSheetSelector(store);
    renderModalList(active);
  }

  function openModal() {
    const backdrop = document.getElementById("rtKajianBackdrop");
    if (!backdrop) return;
    kajianFilterQuery = "";
    const store = loadStore();
    saveStore(store);
    syncModalFromStore(store);
    mountAllSurahAyatPickers();
    backdrop.classList.add("is-open");
  }

  const closeModal = () => document.getElementById("rtKajianBackdrop")?.classList.remove("is-open");

  function pushEntryToActive(entry) {
    const store = loadStore();
    const cur = getActiveSheet(store);
    const exists = cur.items.some((x) => x.ref === entry.ref);
    if (!exists) {
      cur.items.push(entry);
      cur.updatedAt = Date.now();
      saveStore(store);
    }
    kajianFilterQuery = "";
    syncModalFromStore(store);
    return exists;
  }

  function initLembarKajian() {
    const initialStore = loadStore();
    saveStore(initialStore);

    document.getElementById("kajianSheetSelect")?.addEventListener("change", (e) => {
      const store = loadStore();
      store.activeId = e.target.value;
      kajianFilterQuery = "";
      saveStore(store);
      syncModalFromStore(store);
    });

    document.getElementById("btnNewKajianSheet")?.addEventListener("click", () => {
      const store = loadStore();
      const next = makeSheet({ title: `Kajian ${store.sheets.length + 1}` });
      store.sheets.push(next);
      store.activeId = next.id;
      kajianFilterQuery = "";
      saveStore(store);
      syncModalFromStore(store);
    });

    document.getElementById("btnDuplicateKajianSheet")?.addEventListener("click", () => {
      const store = loadStore();
      const cur = getActiveSheet(store);
      const copy = makeSheet({
        title: `${cur.title || "Lembar Kajian"} (Salinan)`,
        host: cur.host,
        date: cur.date,
        items: cur.items.map((it) => ({ ...it }))
      });
      store.sheets.push(copy);
      store.activeId = copy.id;
      kajianFilterQuery = "";
      saveStore(store);
      syncModalFromStore(store);
    });

    document.getElementById("btnExportKajianJson")?.addEventListener("click", () => {
      const store = loadStore();
      const blob = new Blob([JSON.stringify(store, null, 2)], { type: "application/json;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `lembar-kajian-multisheet-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    });

    const importInput = document.getElementById("kajianImportFileInput");
    document.getElementById("btnImportKajianJson")?.addEventListener("click", () => importInput?.click());
    importInput?.addEventListener("change", async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const parsed = JSON.parse(await file.text());
        const incoming = Array.isArray(parsed.sheets) ? parsed.sheets : (Array.isArray(parsed.items) ? [parsed] : []);
        if (!incoming.length) throw new Error("Format JSON tidak dikenali.");
        const store = loadStore();
        incoming.forEach((s) => {
          store.sheets.push(makeSheet({
            title: String(s.title || "Import Kajian"),
            host: String(s.host || ""),
            date: String(s.date || todayLabel()),
            items: Array.isArray(s.items) ? s.items : []
          }));
        });
        store.activeId = store.sheets[store.sheets.length - 1].id;
        saveStore(store);
        syncModalFromStore(store);
      } catch (err) {
        alert(err?.message || "Gagal mengimpor JSON.");
      } finally {
        e.target.value = "";
      }
    });

    document.getElementById("btnSaveToKajian")?.addEventListener("click", () => {
      const ref = cleanText(document.getElementById("verseRef"));
      const arabic = cleanText(document.getElementById("arabicText"));
      const translation = cleanText(document.getElementById("translationText"));
      if (!ref || (!arabic && !translation)) return;
      const exists = pushEntryToActive({ ref, arabic, translation, note: "" });
      const btn = document.getElementById("btnSaveToKajian");
      if (btn) {
        btn.textContent = exists ? "Sudah di Lembar Kajian" : "Tersimpan ke Lembar Kajian!";
        setTimeout(() => { btn.textContent = "+ Simpan ke Lembar Kajian"; }, 1400);
      }
    });

    document.getElementById("btnOpenKajianModal")?.addEventListener("click", openModal);
    document.getElementById("btnOpenKajianFromCard")?.addEventListener("click", openModal);
    document.getElementById("btnCloseKajianModal")?.addEventListener("click", closeModal);
    document.getElementById("rtKajianBackdrop")?.addEventListener("click", (ev) => {
      if (ev.target.id === "rtKajianBackdrop") closeModal();
    });

    ["kajianTitleInput", "kajianHostInput", "kajianDateInput"].forEach((id) => {
      document.getElementById(id)?.addEventListener("input", () => {
        const store = loadStore();
        const cur = getActiveSheet(store);
        cur.title = document.getElementById("kajianTitleInput")?.value || "";
        cur.host = document.getElementById("kajianHostInput")?.value || "";
        cur.date = document.getElementById("kajianDateInput")?.value || "";
        cur.updatedAt = Date.now();
        saveStore(store);
        renderSheetSelector(store);
      });
    });

    document.getElementById("btnClearKajian")?.addEventListener("click", () => {
      const store = loadStore();
      const cur = getActiveSheet(store);
      if (!cur.items.length) return;
      cur.items = [];
      cur.updatedAt = Date.now();
      saveStore(store);
      renderSheetSelector(store);
      renderModalList(cur);
    });

    const addRefBtn = document.getElementById("btnAddRefToKajian");
    const addRefInput = document.getElementById("kajianAddRefInput");
    const addStatusEl = document.getElementById("rtKajianAddStatus");
    const setAddStatus = (msg, isErr = false) => {
      if (!addStatusEl) return;
      addStatusEl.textContent = msg;
      addStatusEl.style.color = isErr ? "#9b2c2c" : "#0b4f46";
    };

    const handleAddRef = async () => {
      const sSel = document.querySelector('#rtKajianPicker select[aria-label="Pilih Surah"]');
      const a1Sel = document.querySelector('#rtKajianPicker select[aria-label="Ayat Awal"]');
      const a2Sel = document.querySelector('#rtKajianPicker select[aria-label="Ayat Akhir"]');

      const typedRaw = normalizeQueryDigits(addRefInput?.value || "");
      const pickerRef = (sSel && a1Sel)
        ? (a2Sel && Number(a2Sel.value) > Number(a1Sel.value)
            ? `${sSel.value}:${a1Sel.value}-${a2Sel.value}`
            : `${sSel.value}:${a1Sel.value}`)
        : "";

      const raw = typedRaw || pickerRef;
      if (!raw) return setAddStatus("Pilih surah/ayat dulu.", true);
      if (addRefInput) addRefInput.value = raw;

      if (addRefBtn) addRefBtn.disabled = true;
      try {
        const parsed = parseKajianQuery(raw);
        if (!parsed) throw new Error("Format harus surah:ayat (mis. 2:1 atau 2:3-5).");

        const entry = await fetchVerseForKajian(raw);
        const expected = `(${parsed.sNum}:`;
        if (!String(entry?.ref || "").includes(expected)) {
          throw new Error(`Hasil tidak cocok: diminta ${raw}, dapat ${entry?.ref || "-"}`);
        }

        const exists = pushEntryToActive(entry);
        setAddStatus(exists ? `${entry.ref} sudah ada di lembar ini.` : `Masuk: ${entry.ref}`);
      } catch (err) {
        setAddStatus(err?.message || "Gagal mengambil ayat.", true);
      } finally {
        if (addRefBtn) addRefBtn.disabled = false;
      }
    };

    addRefInput?.addEventListener("input", () => {
      clearTimeout(kajianPreviewTimer);
      const v = (addRefInput.value || "").trim(); kajianFilterQuery = /^\d{1,3}(:\d{1,3}(-\d{1,3})?)?$/.test(v) ? "" : v; setAddStatus("");
      renderModalList(getActiveSheet(loadStore()));
    });

    addRefBtn?.addEventListener("click", handleAddRef);
    addRefInput?.addEventListener("keydown", (e) => {
      if (e.key === "Enter") { e.preventDefault(); handleAddRef(); }
    });

    document.getElementById("btnAddActiveToKajian")?.addEventListener("click", () => {
      const ref = cleanText(document.getElementById("verseRef"));
      const arabic = cleanText(document.getElementById("arabicText"));
      const translation = cleanText(document.getElementById("translationText"));
      if (!ref || (!arabic && !translation)) return setAddStatus("Belum ada ayat aktif di halaman utama.", true);
      const exists = pushEntryToActive({ ref, arabic, translation, note: "" });
      setAddStatus(exists ? `${ref} sudah ada di lembar ini.` : `Masuk (Ayat Aktif): ${ref}`);
      const listEl = document.getElementById("rtKajianList");
      if (listEl) listEl.scrollTop = listEl.scrollHeight;
    });

    document.getElementById("btnCopyKajianWa")?.addEventListener("click", async () => {
      const cur = getActiveSheet(loadStore());
      if (!cur.items.length) return;
      const text = formatWhatsAppText(cur);
      try {
        await navigator.clipboard.writeText(text);
        const btn = document.getElementById("btnCopyKajianWa");
        if (btn) { btn.textContent = "Tersalin! Tempel di WA"; setTimeout(() => { btn.textContent = "Salin untuk WhatsApp"; }, 1600); }
      } catch {
        prompt("Salin teks berikut untuk WhatsApp:", text);
      }
    });

    document.getElementById("btnPrintKajianPdf")?.addEventListener("click", () => {
      const cur = getActiveSheet(loadStore());
      if (!cur.items.length) return;
      renderPrintArea(cur);
      document.body.classList.add("rt-printing-kajian");
      window.print();
      setTimeout(() => document.body.classList.remove("rt-printing-kajian"), 400);
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initLembarKajian, { once: true });
  else initLembarKajian();
})();

function createSurahAyatPicker({ id, inputEl, onPick, compact = false }) {
  if (!inputEl || document.getElementById(id)) return;
  const wrap = document.createElement("div");
  wrap.id = id;
  wrap.style.cssText = (id === "rtSearchPicker" ? "display:flex;flex-wrap:wrap;gap:8px;flex:1 1 100%;width:100%;margin-bottom:4px;" : (compact ? "display:flex;flex-wrap:wrap;gap:8px;width:100%;margin-bottom:8px;" : "display:flex;flex-wrap:wrap;gap:8px;width:100%;margin-top:8px;")); if (false) compact
    ? "display:flex;flex-wrap:wrap;gap:8px;width:100%;margin-bottom:8px;"
    : "display:flex;flex-wrap:wrap;gap:8px;width:100%;margin-top:8px;";

  const surahSel = document.createElement("select");
  surahSel.setAttribute("aria-label", "Pilih Surah");
  surahSel.style.cssText = "flex:2 1 190px;min-height:40px;";

  const startSel = document.createElement("select");
  startSel.setAttribute("aria-label", "Ayat Awal");
  startSel.style.cssText = "flex:1 1 92px;min-height:40px;";

  const endSel = document.createElement("select");
  endSel.setAttribute("aria-label", "Ayat Akhir");
  endSel.style.cssText = "flex:1 1 92px;min-height:40px;";

  const metaEntries = Object.entries(surahMeta || {}).sort((a, b) => Number(a[0]) - Number(b[0]));
  const list = metaEntries.length
    ? metaEntries
    : SURAH_NAMES_ID.map((name, i) => [String(i + 1), { name, verses: 7 }]);

  list.forEach(([num, meta]) => {
    const opt = document.createElement("option");
    opt.value = String(num);
    opt.textContent = `${num}. ${formatSurahNameID(num, meta?.name || "")}`;
    surahSel.appendChild(opt);
  });

  const syncValue = (shouldTrigger = true) => {
    const s = surahSel.value;
    const a1 = Number(startSel.value || 1);
    const a2 = Math.min(a1 + 14, Math.max(a1, Number(endSel.value || a1)));
    const ref = a1 === a2 ? `${s}:${a1}` : `${s}:${a1}-${a2}`;
    if (id !== "rtSearchPicker" || shouldTrigger) {
      inputEl.value = ref;
    }
    if (inputEl.id === "kajianAddRefInput") {
      const st = document.getElementById("rtKajianAddStatus");
      if (st) st.textContent = "";
    }
    if (shouldTrigger && typeof onPick === "function") onPick(ref);
  };

  const fillAyat = (shouldTrigger = false) => {
    const total = Math.max(1, Number(surahMeta?.[surahSel.value]?.verses || 7));
    const prevStart = Math.min(total, Math.max(1, Number(startSel.value || 1)));
    startSel.replaceChildren();
    endSel.replaceChildren();
    for (let i = 1; i <= total; i++) {
      const o1 = document.createElement("option");
      o1.value = String(i);
      o1.textContent = `Ayat ${i}`;
      startSel.appendChild(o1);

      const o2 = document.createElement("option");
      o2.value = String(i);
      o2.textContent = `s.d. ${i}`;
      endSel.appendChild(o2);
    }
    startSel.value = String(prevStart);
    endSel.value = String(prevStart);
    syncValue(shouldTrigger);
  };

  surahSel.addEventListener("change", () => fillAyat(true));
  startSel.addEventListener("change", () => {
    if (Number(endSel.value) < Number(startSel.value)) endSel.value = startSel.value;
    syncValue(true);
  });
  endSel.addEventListener("change", syncValue.bind(null, true));

  wrap.append(surahSel, startSel, endSel);
  inputEl.parentElement?.insertBefore(wrap, inputEl);
  fillAyat(false);
}

function mountAllSurahAyatPickers() {
  const searchInput = document.getElementById("situationInput");
  const searchForm = document.getElementById("searchForm");
  if (searchInput && searchForm) {
    createSurahAyatPicker({
      id: "rtSearchPicker",
      inputEl: searchInput,
      compact: false,
      onPick: (ref) => runSearch(ref)
    });
  }
  const kajianInput = document.getElementById("kajianAddRefInput");
  if (kajianInput) {
    createSurahAyatPicker({
      id: "rtKajianPicker",
      inputEl: kajianInput,
      compact: true
    });
  }
}







(function __rtPageshowClean11() {
  if (window.__rtPageshowClean11Done) return;
  window.__rtPageshowClean11Done = true;
  const clean = () => {
    const el = document.getElementById("situationInput");
    if (!el) return;
    const v = String(el.value || "").trim();
    if (/^1:1(?:\s*[-]\s*7)?$/.test(v)) {
      el.value = "";
      el.dispatchEvent(new Event("input", { bubbles: true }));
    }
  };
  window.addEventListener("pageshow", () => setTimeout(clean, 0));
  setTimeout(clean, 400);
  setTimeout(clean, 1200);
})();


// RT_AUDIO_VOLUME_NORMALIZER
(() => {
  if (window.__rtInstallAudioNormalizer) return;
  window.__rtInstallAudioNormalizer = true;

  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;

  const nodesByEl = new WeakMap();
  let sharedCtx = null;

  function ensureContext() {
    if (!sharedCtx) {
      sharedCtx = new AudioCtx();
    }
    if (sharedCtx.state === "suspended") {
      sharedCtx.resume().catch(() => {});
    }
    return sharedCtx;
  }

  function attachNormalizer(audioEl) {
    if (!audioEl || nodesByEl.has(audioEl)) return;
    if (!audioEl.crossOrigin) {
      audioEl.crossOrigin = "anonymous";
    }

    const bind = () => {
      if (nodesByEl.has(audioEl)) return;
      try {
        const ctx = ensureContext();
        const source = ctx.createMediaElementSource(audioEl);

        // Leveler: menekan bagian keras lebih tegas tanpa menaikkan puncak
        const leveler = ctx.createDynamicsCompressor();
        leveler.threshold.value = -24;
        leveler.knee.value = 24;
        leveler.ratio.value = 6;
        leveler.attack.value = 0.003;
        leveler.release.value = 0.25;

        // Ceiling / Limiter: mencegah ayat keras makin meledak/clipping
        const limiter = ctx.createDynamicsCompressor();
        limiter.threshold.value = -3;
        limiter.knee.value = 2;
        limiter.ratio.value = 20;
        limiter.attack.value = 0.001;
        limiter.release.value = 0.1;

        const trimGain = ctx.createGain();
        trimGain.gain.value = 0.92;

        source.connect(leveler);
        leveler.connect(limiter);
        limiter.connect(trimGain);
        trimGain.connect(ctx.destination);

        nodesByEl.set(audioEl, { ctx, source, leveler, limiter, trimGain });
      } catch (_) {
        // Fallback aman: biarkan <audio> standar berjalan jika CORS memblokir Web Audio
      }
    };

    audioEl.addEventListener("play", () => {
      ensureContext();
      bind();
    }, { passive: true });
  }

  const initTargets = () => {
    ["audioPlayer", "murottalAudio"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) attachNormalizer(el);
    });
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initTargets, { once: true });
  } else {
    initTargets();
  }
})();


// RT_HADITH_BM_SUPPORT
(() => {
  const HADITH_URL = "./data/hadith-sahih-bm.json";
  let hadithEntries = [];
  let lastQuery = "";
  let rendering = false;
  let debounceTimer = null;

  const inputEl = document.getElementById("situationInput");
  const formEl = document.getElementById("searchForm");
  const chipsEl = document.getElementById("quickChips");

  const normalizeQuery = (raw) => {
    const q = String(raw || "").trim().toLowerCase();
    if (!q || /^\d{1,3}:\d{1,3}(-\d{1,3})?$/.test(q)) return "";
    return q;
  };

  const captureQuery = () => {
    const q = normalizeQuery(inputEl?.value);
    if (q) {
      lastQuery = q;
      scheduleRender();
    }
  };

  formEl?.addEventListener("submit", captureQuery, true);
  inputEl?.addEventListener("input", () => {
    const q = normalizeQuery(inputEl.value);
    if (q) lastQuery = q;
  }, { passive: true });
  chipsEl?.addEventListener("click", (e) => {
    const chip = e.target.closest("button.chip");
    const q = normalizeQuery(chip?.dataset?.query || chip?.textContent);
    if (q) {
      lastQuery = q;
      scheduleRender();
    }
  }, true);

  function pickHadith(query) {
    const validEntries = hadithEntries.filter(
      (h) => h && ((h.arab && String(h.arab).trim()) || (h.translation && String(h.translation).trim()))
    );
    if (!validEntries.length) return null;

    const q = normalizeQuery(query);
    if (!q) return null;

    const tokens = q.split(/[^a-z0-9\u0600-\u06ff]+/).filter(Boolean);
    const scored = validEntries
      .map((h) => {
        const tags = Array.isArray(h.tags) ? h.tags.map((t) => String(t).toLowerCase()) : [];
        const hay = `${h.collection || ""} ${h.translation || ""} ${h.note || ""} ${tags.join(" ")}`.toLowerCase();
        let score = 0;
        if (tags.some((t) => t === q || q.includes(t) || t.includes(q))) score += 8;
        tokens.forEach((tok) => {
          if (tags.includes(tok)) score += 4;
          else if (hay.includes(tok)) score += 1;
        });
        return { h, score };
      })
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score);

    return scored[0]?.h || null;
  }

  function renderHadithBox() {
    if (rendering) return;
    rendering = true;
    try {
      const box = document.getElementById("hadithBox");
      const refEl = document.getElementById("hadithRef");
      const arEl = document.getElementById("hadithArabic");
      const trEl = document.getElementById("hadithTranslation");
      if (!box || !refEl || !arEl || !trEl) return;

      const activeQuery = normalizeQuery(inputEl?.value) || lastQuery;
      const hit = pickHadith(activeQuery);
      if (!hit) {
        if (!box.classList.contains("hidden")) box.classList.add("hidden");
        return;
      }
      const num = hit.number ? ` No. ${hit.number}` : "";
      const nextRef = `Hadis Sahih  ${hit.collection || "Bukhari/Muslim"}${num}`;
      const nextAr = String(hit.arab || "").trim();
      const nextTr = String(hit.translation || "").trim();

      if (refEl.textContent !== nextRef) refEl.textContent = nextRef;
      if (arEl.textContent !== nextAr) arEl.textContent = nextAr;
      const arHidden = !nextAr;
      if (arEl.classList.contains("hidden") !== arHidden) arEl.classList.toggle("hidden", arHidden);
      if (trEl.textContent !== nextTr) trEl.textContent = nextTr;
      if (box.classList.contains("hidden")) box.classList.remove("hidden"); box.style.removeProperty("display");
    } finally {
      queueMicrotask(() => { rendering = false; });
    }
  }

  const scheduleRender = () => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(renderHadithBox, 80);
  };

  fetch(HADITH_URL)
    .then((r) => (r.ok ? r.json() : null))
    .then((data) => {
      hadithEntries = Array.isArray(data?.entries) ? data.entries : [];
      scheduleRender();
    })
    .catch(() => {});

  const card = document.getElementById("resultCard");
  if (card) {
    const obs = new MutationObserver((mutations) => {
      const touchedHadith = mutations.some((m) => m.target && m.target.closest && m.target.closest("#hadithBox"));
      if (touchedHadith) return;
      scheduleRender();
    });
    obs.observe(card, { childList: true, attributes: true, attributeFilter: ["class"] });
  }
})();

/* RT_HADITH_SURAH_MATCHER_START */
(function () {
  if (window.__RT_HADITH_SURAH_MATCHER__) return;
  window.__RT_HADITH_SURAH_MATCHER__ = true;

  const state = {
    entries: [],
    tafsirEntries: [],
    loaded: false,
    tafsirLoaded: false,
    tafsirLoading: false,
    forceTafsir: false,
    showFullSanad: false,
    matched: [],
    index: 0,
    lastKey: "",
    syncTimer: null
  };

  function hasContent(e) {
    if (!e || typeof e !== "object") return false;
    const a = typeof (e.arab || e.arabic || e.matan) === "string" ? String(e.arab || e.arabic || e.matan).trim() : "";
    const t = typeof e.translation === "string" ? e.translation.trim() : "";
    return Boolean(a || t);
  }

  function parseRefText(txt) {
    const s = String(txt || "");
    const m = s.match(/\(\s*(\d{1,3})\s*:\s*(\d{1,3})\s*\)/) || s.match(/\b(\d{1,3})\s*:\s*(\d{1,3})\b/);
    if (!m) return null;
    const surah = Number(m[1]);
    const ayat = Number(m[2]);
    if (!Number.isFinite(surah) || !Number.isFinite(ayat)) return null;
    return { surah, ayat };
  }

  function getActiveVerseRef() {
    const selectors = [
      "#refBadge", "#ayatRef", "#verseRef", "#activeRef",
      ".verse-ref", ".ayat-ref", "[data-ref]"
    ];
    for (const sel of selectors) {
      const el = document.querySelector(sel);
      if (!el) continue;
      const parsed = parseRefText(el.getAttribute("data-ref") || el.textContent);
      if (parsed) return parsed;
    }
    const card = document.querySelector("#resultCard, #verseCard, .result-card, main");
    if (card) {
      const parsed = parseRefText(card.textContent.slice(0, 260));
      if (parsed) return parsed;
    }
    return null;
  }

  function getQueryText() {
    const inp = document.querySelector("#queryInput, #searchInput, input[type='search'], input[type='text']");
    return String(inp ? inp.value : "").trim().toLowerCase();
  }

  function scoreEntry(e, activeRef, query) {
    let score = 0;
    const eSurah = Number(e.surah || 0);
    const eAyat  = Number(e.ayat || 0);
    const isExact = Boolean(activeRef && eSurah === activeRef.surah && eAyat === activeRef.ayat);
    const isSurah = Boolean(activeRef && eSurah === activeRef.surah);

    if (e.verified && isExact) score += 6000;
    else if (e.verified && isSurah) score += 1200;

    if (isExact) score += 1500;
    else if (isSurah) score += 80;

    const hay = [
      e.kondisi_az || "",
      e.source_ref || "",
      e.note || "",
      Array.isArray(e.tags) ? e.tags.join(" ") : ""
    ].join(" ").toLowerCase();

    if (query) {
      const terms = query.split(/\s+/).filter(Boolean);
      for (const term of terms) {
        if (hay.includes(term)) score += isExact ? 40 : 5;
      }
    }
    return score;
  }

  function cleanTranslationText(raw) {
    return String(raw || "")
      .replace(/\[([^\]]+)\]/g, "$1")
      .replace(/\.\s*:/g, ":")
      .replace(/\s*:\s*:/g, ":")
      .replace(/\s{2,}/g, " ")
      .trim();
  }

  function splitTranslationSanad(cleaned) {
    const quoteIdx = cleaned.search(/["]/);
    if (quoteIdx > 25 && quoteIdx < 420) {
      return {
        sanad: cleaned.slice(0, quoteIdx).replace(/[:\s-]+$/, "").trim(),
        matan: cleaned.slice(quoteIdx).trim()
      };
    }
    const m = cleaned.match(/^(.*?(?:berkata|bersabda|meriwayatkan)[^:：]*[:：])\s*(.+)$/i);
    if (m && m[1].length < 420) {
      return {
        sanad: m[1].replace(/[:：]+$/, "").trim(),
        matan: m[2].trim()
      };
    }
    return { sanad: "", matan: cleaned };
  }

  function splitArabSanad(rawArab) {
    const s = String(rawArab || "").replace(/\s{2,}/g, " ").trim();
    const quoteMatch = s.match(/["]([^"]{12,})["]/);
    if (quoteMatch) {
      const start = s.indexOf(quoteMatch[0]);
      const end = start + quoteMatch[0].length;
      return {
        sanadPrefix: s.slice(0, start).trim(),
        matan: quoteMatch[1].trim(),
        sanadSuffix: s.slice(end).trim()
      };
    }
    const qalMatch = s.match(/(قال(?:\s+رسول\s+الله[^:：.-]{0,40})?\s*[:：-]?\s*)(.+)$/);
    if (qalMatch) {
      const idx = s.indexOf(qalMatch[1]);
      return {
        sanadPrefix: s.slice(0, idx + qalMatch[1].length).trim(),
        matan: qalMatch[2].trim(),
        sanadSuffix: ""
      };
    }
    return { sanadPrefix: "", matan: s, sanadSuffix: "" };
  }

  async function ensureTafsirLoaded() {
    if (state.tafsirLoaded || state.tafsirLoading) return;
    state.tafsirLoading = true;
    try {
      const r = await fetch("./data/hadith-tafsir-bukhari.json");
      if (r.ok) {
        const d = await r.json();
        state.tafsirEntries = Array.isArray(d && d.entries) ? d.entries.filter(hasContent) : [];
        state.tafsirLoaded = true;
      }
    } catch (_) {}
    state.tafsirLoading = false;
  }

  function ensurePager(box) {
    let pager = box.querySelector("[data-rt-hadith-pager]");
    if (pager) return pager;
    pager = document.createElement("div");
    pager.setAttribute("data-rt-hadith-pager", "1");
    pager.style.cssText = "display:flex;gap:8px;flex-wrap:wrap;align-items:center;justify-content:flex-end;margin-top:10px;font-size:12px;";

    const tafsirBtn = document.createElement("button");
    tafsirBtn.type = "button";
    tafsirBtn.setAttribute("data-rt-tafsir-btn", "1");
    tafsirBtn.textContent = "Muat Tafsir Bukhari";
    tafsirBtn.style.cssText = "padding:4px 10px;border-radius:8px;border:1px solid #0f766e;background:#f0fdfa;color:#0f766e;cursor:pointer;";

    const sanadBtn = document.createElement("button");
    sanadBtn.type = "button";
    sanadBtn.setAttribute("data-rt-sanad-btn", "1");
    sanadBtn.textContent = "Tampilkan Sanad Lengkap";
    sanadBtn.style.cssText = "padding:4px 10px;border-radius:8px;border:1px solid #d97706;background:#fffbeb;color:#92400e;cursor:pointer;margin-right:auto;";

    const prev = document.createElement("button");
    prev.type = "button";
    prev.textContent = "Prev Hadis";
    prev.style.cssText = "padding:4px 10px;border-radius:8px;border:1px solid #cbd5e1;background:#fff;cursor:pointer;";

    const info = document.createElement("span");
    info.setAttribute("data-rt-hadith-counter", "1");

    const next = document.createElement("button");
    next.type = "button";
    next.textContent = "Next Hadis";
    next.style.cssText = "padding:4px 10px;border-radius:8px;border:1px solid #cbd5e1;background:#fff;cursor:pointer;";

    sanadBtn.addEventListener("click", () => {
      state.showFullSanad = !state.showFullSanad;
      renderCurrent(box);
    });

    tafsirBtn.addEventListener("click", async () => {
      state.forceTafsir = !state.forceTafsir;
      if (state.forceTafsir && !state.tafsirLoaded) {
        tafsirBtn.textContent = "Memuat Tafsir...";
        await ensureTafsirLoaded();
      }
      state.index = 0;
      syncHadith();
    });

    prev.addEventListener("click", () => {
      if (!state.matched.length) return;
      state.index = (state.index - 1 + state.matched.length) % state.matched.length;
      renderCurrent(box);
    });
    next.addEventListener("click", () => {
      if (!state.matched.length) return;
      state.index = (state.index + 1) % state.matched.length;
      renderCurrent(box);
    });

    pager.append(sanadBtn, tafsirBtn, prev, info, next);
    return pager;
  }

  function escapeHtml(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderCurrent(box) {
    if (!box || !state.matched.length) return;
    const item = state.matched[state.index] || state.matched[0];
    const activeRef = getActiveVerseRef();
    const isExact = activeRef && Number(item.surah) === activeRef.surah && Number(item.ayat) === activeRef.ayat;
    const isSurah = activeRef && Number(item.surah) === activeRef.surah;
    const modeLabel = item._fromTafsir
      ? "Tafsir Bukhari (Lazy)"
      : (item.verified
          ? (isExact ? "Terverifikasi  Cocok Surah:Ayat" : "Terverifikasi")
          : (isExact ? "Cocok Surah:Ayat" : (isSurah ? "Cocok Surah" : "Fallback Topik A-Z")));

    const title = `${item.collection || "Hadis Sahih"} No. ${item.number || "-"} (${modeLabel})`.trim();

    const arabParts = splitArabSanad(((item.arab || item.arabic || item.matan || "") || item.arabic || item.matan || "") || item.arabic || item.matan || "");
    const hasArabSanad = Boolean(arabParts.sanadPrefix || arabParts.sanadSuffix);
    const arabHtml = ((item.arab || item.arabic || item.matan || "") || item.arabic || item.matan || "")
      ? `<div dir="rtl" style="font-size:1.35rem;line-height:2.05;margin:8px 0;">` +
        (state.showFullSanad && arabParts.sanadPrefix
          ? `<span style="opacity:.72;font-size:1.05rem;">${escapeHtml(arabParts.sanadPrefix)} </span>`
          : "") +
        `<span>${escapeHtml(arabParts.matan)}</span>` +
        (state.showFullSanad && arabParts.sanadSuffix
          ? `<div style="opacity:.72;font-size:.95rem;margin-top:6px;">${escapeHtml(arabParts.sanadSuffix)}</div>`
          : "") +
        `</div>`
      : "";

    const cleanedTr = cleanTranslationText(item.translation || "");
    const trParts = splitTranslationSanad(cleanedTr);
    const hasTrSanad = Boolean(trParts.sanad);
    const trHtml = cleanedTr
      ? `<div style="margin:8px 0;line-height:1.7;">` +
        (state.showFullSanad && trParts.sanad
          ? `<div style="font-size:.88rem;opacity:.78;margin-bottom:6px;padding:6px 10px;border-left:3px solid #d97706;background:rgba(217,119,6,.06);">${escapeHtml(trParts.sanad)}</div>`
          : "") +
        `<div>${escapeHtml(trParts.matan)}</div>` +
        `</div>`
      : "";

    const srcHtml = item.source_ref
      ? `<div style="font-size:12px;opacity:.75;margin-top:6px;">${escapeHtml(cleanTranslationText(item.source_ref))}</div>`
      : "";

    const pager = ensurePager(box);
    const counter = pager.querySelector("[data-rt-hadith-counter]");
    if (counter) counter.textContent = `${state.index + 1}/${state.matched.length}`;

    const sBtn = pager.querySelector("[data-rt-sanad-btn]");
    if (sBtn) {
      sBtn.style.display = (hasArabSanad || hasTrSanad) ? "inline-block" : "none";
      sBtn.textContent = state.showFullSanad ? "Ringkas Sanad" : "Tampilkan Sanad Lengkap";
    }

    const tBtn = pager.querySelector("[data-rt-tafsir-btn]");
    if (tBtn) {
      tBtn.textContent = state.forceTafsir ? "Kembali ke Hadis Utama" : "Muat Tafsir Bukhari";
    }

    const hasPrevNext = state.matched.length > 1;
    pager.children[2].style.display = hasPrevNext ? "inline-block" : "none";
    pager.children[3].style.display = hasPrevNext ? "inline-block" : "none";
    pager.children[4].style.display = hasPrevNext ? "inline-block" : "none";

    box.classList.remove("hidden"); box.style.removeProperty("display");
    box.innerHTML = `<div style="font-weight:600;">${escapeHtml(title)}</div>${arabHtml}${trHtml}${srcHtml}`;
    box.appendChild(pager);
  }

  
function isNikahContext() {
  try {
    const q = String(document.getElementById("situationInput")?.value || "").toLowerCase();
    const refText = String(document.getElementById("verseRef")?.textContent || "").toLowerCase();
    const nikahRefs = [
      "2:221","2:222","2:223","2:226","2:228","2:232","2:235",
      "4:3","4:4","4:19","4:20","4:21","4:22","4:23","4:24","4:25","4:127",
      "24:32","24:33","30:21","33:37","33:49","65:1","65:4"
    ];
    const hitRef = nikahRefs.some((r) => refText.includes("(" + r + ")") || refText.includes(r));
    return /\b(nikah|menikah|pernikahan|jodoh|walimah|mahar|pasangan|keluarga|poligami|talak|iddah|mahram)\b/.test(q) || hitRef;
  } catch (_) {
    return false;
  }
}

function filterNikahFallback(list) {
  if (!Array.isArray(list)) return [];
  return list.filter((e) => {
    const tags = Array.isArray(e.tags) ? e.tags.map((t) => String(t).toLowerCase()) : [];
    if (tags.includes("nikah") || tags.includes("mapped-ref")) return true;
    const hay = `${e.source_ref || ""} ${e.note || ""} ${e.judul || ""} ${e.translation || ""}`.toLowerCase();
    return /\b(nikah|menikah|pernikahan|walimah|mahar|mitsaqan|iddah|mahram)\b/.test(hay);
  });
}

async function syncHadith() {
    if (!state.loaded) return;
    const box = document.getElementById("hadithBox");
    if (!box) return;

    const activeRef = getActiveVerseRef();
    const query = getQueryText();
    const key = `${activeRef ? activeRef.surah + ":" + activeRef.ayat : "none"}|${query}|${state.forceTafsir ? "T" : "M"}`;

    const mainRanked = state.entries
      .map((e, i) => ({ e, i, s: scoreEntry(e, activeRef, query) }))
      .filter((x) => x.s > 0)
      .sort((a, b) => (b.s - a.s) || (a.i - b.i))
      .map((x) => x.e);

    const hasExactMain = Boolean(
      activeRef && mainRanked.some((e) => Number(e.surah) === activeRef.surah && Number(e.ayat) === activeRef.ayat)
    );

    if (state.forceTafsir || (!hasExactMain && activeRef)) {
      await ensureTafsirLoaded();
    }

    const tafsirRanked = state.tafsirLoaded
      ? state.tafsirEntries
          .map((e, i) => ({ e: Object.assign({}, e, { _fromTafsir: true }), i, s: scoreEntry(e, activeRef, query) }))
          .filter((x) => x.s > 0)
          .sort((a, b) => (b.s - a.s) || (a.i - b.i))
          .map((x) => x.e)
      : [];

    const exactOnly = mainRanked.filter((e) => activeRef && Number(e.surah) === activeRef.surah && Number(e.ayat) === activeRef.ayat);
    const curatedExact = exactOnly.filter((e) => e.verified);
    const combined = state.forceTafsir
      ? (tafsirRanked.length ? tafsirRanked : (exactOnly.length ? exactOnly : []))
      : (curatedExact.length ? curatedExact : (exactOnly.length ? exactOnly : (tafsirRanked.length ? tafsirRanked : [])));

    if (!combined.length) {
      if (activeRef && !state.forceTafsir) {
        const pager = ensurePager(box);
        const tBtn = pager.querySelector("[data-rt-tafsir-btn]");
        if (tBtn) tBtn.textContent = "Muat Tafsir Bukhari";
        const sBtn = pager.querySelector("[data-rt-sanad-btn]");
        if (sBtn) sBtn.style.display = "none";
        pager.children[2].style.display = "none";
        pager.children[3].style.display = "none";
        pager.children[4].style.display = "none";
        box.classList.remove("hidden"); box.style.removeProperty("display");
        box.innerHTML = `<div style="font-size:13px;opacity:.8;">Belum ada hadis terverifikasi khusus untuk QS. ${activeRef.surah}:${activeRef.ayat}.</div>`;
        box.appendChild(pager);
        return;
      }
      box.classList.add("hidden");
      return;
    }

    if (key !== state.lastKey) {
      state.lastKey = key;
      state.index = 0;
    }
    state.matched = combined;
    renderCurrent(box);
  }

  function scheduleSync() {
    clearTimeout(state.syncTimer);
    state.syncTimer = setTimeout(syncHadith, 80);
  }

  Promise.all([
    fetch("./data/hadith-curated.json").then((r) => (r.ok ? r.json() : null)).catch(() => null),
    fetch("./data/hadith-sahih-bm.json").then((r) => (r.ok ? r.json() : null)).catch(() => null)
  ])
    .then(([curated, main]) => {
      const cList = Array.isArray(curated && curated.entries)
        ? curated.entries.filter(hasContent).map((e) => Object.assign({}, e, { verified: true }))
        : [];
      const mList = Array.isArray(main && main.entries) ? main.entries.filter(hasContent) : [];
      state.entries = cList.concat(mList);
      state.loaded = true;
      syncHadith();
    })
    .catch(() => {});

  window.addEventListener("hashchange", scheduleSync);
  document.addEventListener("click", (ev) => {
    if (ev.target && ev.target.closest("button, [role='button'], .chip, .pill")) {
      scheduleSync();
    }
  });

  const target = document.getElementById("resultCard") || document.body;
  const obs = new MutationObserver((mutations) => {
    for (const m of mutations) {
      if (m.target && m.target.closest && m.target.closest("#hadithBox")) return;
    }
    scheduleSync();
  });
  obs.observe(target, { childList: true, subtree: true, characterData: true });
})();
/* RT_HADITH_SURAH_MATCHER_END */

/* RT_HADITH_BOX_VIS_GUARD */
(function(){const o=new MutationObserver(()=>{const b=document.getElementById("hadithBox");if(!b)return;if(b.innerHTML&&b.innerHTML.trim().length>20&&b.classList.contains("hidden")){b.classList.remove("hidden");b.style.removeProperty("display");}});o.observe(document.body,{subtree:true,attributes:true,attributeFilter:["class","style"]});})();


/* RT_HADITH_V2_STANDALONE_START */
(function () {
  if (window.__RT_HADITH_SURAH_MATCHER_V2__) return;
  window.__RT_HADITH_SURAH_MATCHER_V2__ = true;

  const state = {
    entries: [],
    tafsirEntries: [],
    loaded: false,
    tafsirLoaded: false,
    tafsirLoading: false,
    forceTafsir: false,
    showFullSanad: false,
    matched: [],
    index: 0,
    lastRefKey: "",
    syncTimer: null,
    rendering: false
  };

  function hasContent(e) {
    if (!e || typeof e !== "object") return false;
    const a = typeof (e.arab || e.arabic || e.matan) === "string" ? String(e.arab || e.arabic || e.matan).trim() : "";
    const t = typeof e.translation === "string" ? e.translation.trim() : "";
    return Boolean(a || t);
  }

  function parseRefText(txt) {
    const s = String(txt || "");
    const m = s.match(/\(\s*(\d{1,3})\s*:\s*(\d{1,3})\s*\)/) || s.match(/\b(\d{1,3})\s*:\s*(\d{1,3})\b/);
    if (!m) return null;
    const surah = Number(m[1]);
    const ayat = Number(m[2]);
    if (!Number.isFinite(surah) || !Number.isFinite(ayat) || surah < 1 || surah > 114 || ayat < 1) return null;
    return { surah, ayat };
  }

  function getActiveVerseRef() {
    const sels = ["#refBadge", "#ayatRef", "#verseRef", "#activeRef", ".verse-ref", ".ayat-ref", "[data-ref]"];
    for (const sel of sels) {
      const el = document.querySelector(sel);
      if (!el) continue;
      const p = parseRefText(el.getAttribute("data-ref") || el.textContent);
      if (p) return p;
    }
    const card = document.querySelector("#resultCard, #verseCard, .result-card, main");
    if (card) {
      const p = parseRefText(card.textContent.slice(0, 400));
      if (p) return p;
    }
    return null;
  }

  function esc(s) {
    return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function clean(raw) {
    return String(raw || "").replace(/\[([^\]]+)\]/g, "$1").replace(/\s{2,}/g, " ").trim();
  }

  function filterExact(list, ref) {
    if (!ref) return [];
    return list.filter((e) => Number(e.surah) === ref.surah && Number(e.ayat) === ref.ayat)
      .sort((a, b) => (b.verified ? 1 : 0) - (a.verified ? 1 : 0));
  }

  async function ensureTafsir() {
    if (state.tafsirLoaded || state.tafsirLoading) return;
    state.tafsirLoading = true;
    try {
      const r = await fetch("./data/hadith-tafsir-bukhari.json?v=" + Date.now());
      if (r.ok) {
        const d = await r.json();
        state.tafsirEntries = Array.isArray(d && d.entries) ? d.entries.filter(hasContent) : [];
        state.tafsirLoaded = true;
      }
    } catch (_) {}
    state.tafsirLoading = false;
  }

  function ensurePager(box) {
    let pager = box.querySelector("[data-rt-hadith-pager]");
    if (pager) return pager;
    pager = document.createElement("div");
    pager.setAttribute("data-rt-hadith-pager", "1");
    pager.style.cssText = "display:flex;gap:8px;flex-wrap:wrap;align-items:center;justify-content:flex-end;margin-top:10px;font-size:12px;";
    const mkBtn = (txt, attr, extra) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = txt;
      if (attr) b.setAttribute(attr, "1");
      b.style.cssText = "padding:4px 10px;border-radius:8px;border:1px solid #cbd5e1;background:#fff;cursor:pointer;" + (extra || "");
      return b;
    };
    const sanadBtn = mkBtn("Tampilkan Sanad Lengkap", "data-rt-sanad-btn", "border-color:#d97706;background:#fffbeb;color:#92400e;margin-right:auto;");
    const tafsirBtn = mkBtn("Muat Tafsir Bukhari", "data-rt-tafsir-btn", "border-color:#0f766e;background:#f0fdfa;color:#0f766e;");
    const prev = mkBtn("Prev Hadis", null, "");
    const info = document.createElement("span");
    info.setAttribute("data-rt-hadith-counter", "1");
    const next = mkBtn("Next Hadis", null, "");
    pager.append(sanadBtn, tafsirBtn, prev, info, next);
    return pager;
  }

  function writeBox(box, html) {
    state.rendering = true;
    try {
      const pager = ensurePager(box);
      box.classList.remove("hidden");
      box.style.removeProperty("display");
      box.innerHTML = html;
      box.appendChild(pager);
    } finally {
      setTimeout(() => { state.rendering = false; }, 0);
    }
  }

  function renderCurrent(box) {
    /* RT_V2_RENDER_ARAB_PATCH */
    if (box && Array.isArray(state.matched) && state.matched.length) {
      const __cur = state.matched[state.index] || state.matched[0];
      const __map = window.__RT_ARAB_MAP__ || {};
      const __hit = __map[String(__cur.id || "")] || __map[String(__cur.number || "")] || __map[String((__cur.surah || "") + ":" + (__cur.ayat || ""))] || "";
      const __ar = String(__cur.arab || __cur.arabic || __cur.matan || __hit || "").trim();
      if (__ar && !__cur.arab) __cur.arab = __ar;
    }
    if (!box || !state.matched.length) return;
    const item = state.matched[state.index] || state.matched[0];
    const modeLabel = item._fromTafsir ? "Tafsir Bukhari (Lazy)" : (item.verified ? "Terverifikasi  Cocok Surah:Ayat" : "Cocok Surah:Ayat");
    const title = (item.collection || "Hadis Sahih") + " No. " + (item.number || "-") + " (" + modeLabel + ")";
    const arabText = (item.arab || item.arabic || item.matan || "").trim();
    const arabHtml = arabText ? "<div dir=\"rtl\" style=\"font-size:1.35rem;line-height:2.05;margin:8px 0;\">" + esc(arabText) + "</div>" : "";
    const tr = clean(item.translation || "");
    const trHtml = tr ? "<div style=\"margin:8px 0;line-height:1.7;\">" + esc(tr) + "</div>" : "";
    const srcHtml = item.source_ref ? "<div style=\"font-size:12px;opacity:.75;margin-top:6px;\">" + esc(clean(item.source_ref)) + "</div>" : "";
    writeBox(box, "<div style=\"font-weight:600;\">" + esc(title) + "</div>" + arabHtml + trHtml + srcHtml);
    const pager = ensurePager(box);
    const counter = pager.querySelector("[data-rt-hadith-counter]");
    if (counter) counter.textContent = (state.index + 1) + "/" + state.matched.length;
    const tBtn = pager.querySelector("[data-rt-tafsir-btn]");
    if (tBtn) tBtn.textContent = state.forceTafsir ? "Kembali ke Hadis Utama" : "Muat Tafsir Bukhari";
    const multi = state.matched.length > 1 ? "inline-block" : "none";
    pager.children[2].style.display = multi;
    pager.children[3].style.display = multi;
    pager.children[4].style.display = multi;
  }

  async function syncHadith() {
    const box = document.getElementById("hadithBox");
    if (!box) return;
    const ref = getActiveVerseRef();
    const key = ref ? (ref.surah + ":" + ref.ayat + "|" + (state.forceTafsir ? "T" : "M")) : "none";
    if (key !== state.lastRefKey) { state.lastRefKey = key; state.index = 0; }
    if (!state.loaded) {
      writeBox(box, "<div style=\"font-size:13px;opacity:.8;\">Memuat data hadis" + (ref ? " untuk QS. " + ref.surah + ":" + ref.ayat : "") + "...</div>");
      return;
    }
    if (!ref) { box.classList.add("hidden"); return; }
    const exactMain = filterExact(state.entries, ref);
    let exactTafsir = [];
    if (state.forceTafsir) {
      await ensureTafsir();
      exactTafsir = filterExact(state.tafsirEntries, ref).map((e) => Object.assign({}, e, { _fromTafsir: true }));
    }
    /* RT_30_21_TAFSIR_HINT */
    let combined = state.forceTafsir ? exactTafsir : exactMain;
    if (!combined.length && (typeof globalThis.isNikahContext === "function" && globalThis.isNikahContext())) {
      const pool = state.forceTafsir
        ? ((state.tafsirEntries && state.tafsirEntries.length) ? state.tafsirEntries : (state.entries || []))
        : (state.entries || []);
      const fbFn = typeof globalThis.filterNikahFallback === "function" ? globalThis.filterNikahFallback : null;
      let fb = fbFn ? fbFn(pool) : [];
      if (!Array.isArray(fb) || !fb.length) {
        fb = [{
          collection: state.forceTafsir ? "Catatan Tafsir (Konteks Nikah)" : "Kurasi Ruang Tadabbur",
          number: "30:21",
          surah: 30,
          ayat: 21,
          translation: "Di antara tanda kekuasaan Allah adalah menciptakan pasangan agar tenteram (sakinah), penuh mawaddah dan rahmah; dalam pernikahan juga berlaku prinsip mu'asyarah bil ma'ruf.",
          tags: ["nikah", "fallback"]
        }];
      }
      combined = fb.slice(0, 3).map((e) => Object.assign({}, e, { _nikahFallback: true }));
    }
    if (!combined.length) {
      const msg = state.forceTafsir
        ? "Tidak ada entri Tafsir Bukhari khusus untuk QS. " + ref.surah + ":" + ref.ayat + "."
        : "Belum ada hadis terverifikasi khusus untuk QS. " + ref.surah + ":" + ref.ayat + " (fallback lintas-ayat dinonaktifkan).";
      writeBox(box, "<div style=\"font-size:13px;opacity:.85;\">" + esc(msg) + "</div>");
      const pager = ensurePager(box);
      pager.querySelector("[data-rt-sanad-btn]").style.display = "none";
      pager.querySelector("[data-rt-tafsir-btn]").textContent = state.forceTafsir ? "Kembali ke Hadis Utama" : "Muat Tafsir Bukhari";
      pager.children[2].style.display = "none";
      pager.children[3].style.display = "none";
      pager.children[4].style.display = "none";
      return;
    }
    state.matched = combined;
    renderCurrent(box);
  }

  if (!window.__RT_TAFSIR_DELEGATION__) {
    window.__RT_TAFSIR_DELEGATION__ = true;
    document.addEventListener("click", async (ev) => {
      const btn = ev.target && ev.target.closest("#hadithBox button");
      if (!btn) return;
      const box = document.getElementById("hadithBox");
      if (!box) return;
      const label = (btn.textContent || "").trim().toLowerCase();
      if (btn.hasAttribute("data-rt-tafsir-btn") || label.includes("tafsir") || label.includes("hadis utama")) {
        ev.preventDefault(); ev.stopPropagation();
        state.forceTafsir = !state.forceTafsir; state.index = 0;
        if (state.forceTafsir && !state.tafsirLoaded) {
          btn.disabled = true; btn.textContent = "Memuat Tafsir...";
          await ensureTafsir();
          btn.disabled = false;
        }
        await syncHadith();
        return;
      }
      if (label.includes("prev hadis") && state.matched.length) {
        ev.preventDefault(); ev.stopPropagation();
        state.index = (state.index - 1 + state.matched.length) % state.matched.length;
        renderCurrent(box);
      } else if (label.includes("next hadis") && state.matched.length) {
        ev.preventDefault(); ev.stopPropagation();
        state.index = (state.index + 1) % state.matched.length;
        renderCurrent(box);
      } else if (btn.hasAttribute("data-rt-sanad-btn")) {
        ev.preventDefault(); ev.stopPropagation();
        state.showFullSanad = !state.showFullSanad;
        renderCurrent(box);
      }
    }, true);
  }

  Promise.all([
    fetch("./data/hadith-curated.json?v=" + Date.now()).then((r) => (r.ok ? r.json() : null)).catch(() => null),
    fetch("./data/hadith-sahih-bm.json?v=" + Date.now()).then((r) => (r.ok ? r.json() : null)).catch(() => null)
  ]).then(([curated, main]) => {
    const cList = Array.isArray(curated && curated.entries) ? curated.entries.filter(hasContent).map((e) => Object.assign({}, e, { verified: true })) : [];
    const mList = Array.isArray(main && main.entries) ? main.entries.filter(hasContent) : [];
    const __map = {};
    cList.concat(mList).forEach((e) => {
      const txt = String(e.arab || e.arabic || e.matan || "").trim();
      if (!txt) return;
      if (e.id) __map[String(e.id)] = txt;
      if (e.number) __map[String(e.number)] = txt;
      if (e.surah && e.ayat) __map[String(e.surah) + ":" + String(e.ayat)] = txt;
    });
    window.__RT_ARAB_MAP__ = Object.assign({}, window.__RT_ARAB_MAP__ || {}, __map);
    state.entries = cList.concat(mList);
    state.loaded = true;
    syncHadith();
  }).catch(() => {});

  window.addEventListener("hashchange", () => { clearTimeout(state.syncTimer); state.syncTimer = setTimeout(syncHadith, 80); });
  const obs = new MutationObserver(() => { if (state.rendering) return; clearTimeout(state.syncTimer); state.syncTimer = setTimeout(syncHadith, 120); });
  obs.observe(document.getElementById("resultCard") || document.body, { childList: true, subtree: true });
})();
/* RT_HADITH_V2_STANDALONE_END */



