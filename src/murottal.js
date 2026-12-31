const STORAGE_KEY = "rv_murottal_pos_v1";
const DEFAULT_AUDIO_BASE = "https://everyayah.com/data/Alafasy_128kbps";

export function defaultEveryAyahUrl(surah, ayat, qariBase = DEFAULT_AUDIO_BASE) {
  const s = String(Number(surah)).padStart(3, "0");
  const a = String(Number(ayat)).padStart(3, "0");
  const base = String(qariBase || DEFAULT_AUDIO_BASE).replace(/\/+$/, "");
  return `${base}/${s}${a}.mp3`;
}

export function createMurottalPlayer({
  audioEl,
  audioBase = DEFAULT_AUDIO_BASE,
  resolveAudioUrl = (surah, ayat, qari) => defaultEveryAyahUrl(surah, ayat, qari || audioBase),
  onStateChange
}) {
  const state = {
    active: false,
    surah: 2,
    ayat: 1,
    totalAyat: 286,
    qari: audioBase,
    playbackRate: 1,
    repeat: "none", // "none" | "verse" | "surah"
    status: "idle", // "idle" | "playing" | "paused" | "error"
    lastError: ""
  };

  let retryCount = 0;
  let nextTimer = null;
  const chunkCache = new Map();

  function loadSavedPosition() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.surah === "number" && typeof parsed.ayat === "number") {
        return parsed;
      }
    } catch (_) {}
    return null;
  }

  function savePosition() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ surah: state.surah, ayat: state.ayat, qari: state.qari })
      );
    } catch (_) {}
  }

  function emit() {
    if (typeof onStateChange === "function") onStateChange({ ...state });
  }

  function clearTimer() {
    if (nextTimer) {
      clearTimeout(nextTimer);
      nextTimer = null;
    }
  }

  async function loadChunk(surah) {
    const key = String(Number(surah));
    if (chunkCache.has(key)) return chunkCache.get(key);
    const pad = key.padStart(3, "0");
    const res = await fetch(`./data/surah/${pad}.json`);
    if (!res.ok) throw new Error(`Gagal memuat chunk ${pad}.json`);
    const data = await res.json();
    chunkCache.set(key, data);
    return data;
  }

  async function playVerse(surah, ayat, { resetRetry = true } = {}) {
    clearTimer();
    if (resetRetry) retryCount = 0;

    state.surah = Number(surah) || 2;
    state.ayat = Number(ayat) || 1;
    state.active = true;
    state.lastError = "";

    let verseObj = null;
    try {
      const chunk = await loadChunk(state.surah);
      const verses = chunk.verses || {};
      const keys = Object.keys(verses).map(Number).filter(Boolean);
      state.totalAyat = keys.length || 1;
      verseObj = verses[String(state.ayat)] || null;
    } catch (err) {
      state.lastError = err.message;
    }

    const src = resolveAudioUrl(state.surah, state.ayat, state.qari);
    audioEl.playbackRate = state.playbackRate;
    audioEl.loop = false;
    if (audioEl.src !== src) audioEl.src = src;

    savePosition();
    emit();

    try {
      await audioEl.play();
      state.status = "playing";
      emit();
    } catch (_) {
      state.status = "paused";
      state.lastError = "Autoplay ditahan browser; tekan Putar lagi.";
      emit();
    }

    return verseObj;
  }

  function handleEnded() {
    if (!state.active) return;
    if (state.repeat === "verse") {
      nextTimer = setTimeout(() => playVerse(state.surah, state.ayat), 250);
      return;
    }
    if (state.ayat < state.totalAyat) {
      nextTimer = setTimeout(() => playVerse(state.surah, state.ayat + 1), 350);
      return;
    }
    if (state.repeat === "surah") {
      nextTimer = setTimeout(() => playVerse(state.surah, 1), 500);
      return;
    }
    stop();
  }

  function handleError() {
    if (!state.active) return;
    if (retryCount < 1) {
      retryCount += 1;
      nextTimer = setTimeout(() => playVerse(state.surah, state.ayat, { resetRetry: false }), 500);
      return;
    }
    state.lastError = `Audio ${state.surah}:${state.ayat} gagal, melewati ke ayat berikutnya.`;
    if (state.ayat < state.totalAyat) {
      nextTimer = setTimeout(() => playVerse(state.surah, state.ayat + 1), 400);
    } else {
      stop();
    }
  }

  function pause() {
    clearTimer();
    audioEl.pause();
    state.status = "paused";
    emit();
  }

  function resume() {
    if (!audioEl.src) {
      const saved = loadSavedPosition();
      return playVerse(saved?.surah || state.surah, saved?.ayat || state.ayat);
    }
    audioEl.playbackRate = state.playbackRate;
    audioEl.play().then(() => {
      state.status = "playing";
      emit();
    }).catch(() => {});
  }

  function stop() {
    clearTimer();
    state.active = false;
    state.status = "idle";
    audioEl.pause();
    audioEl.removeAttribute("src");
    audioEl.load();
    emit();
  }

  audioEl.addEventListener("play", () => {
    if (!state.active) {
      const saved = loadSavedPosition();
      const s = saved?.surah || state.surah || 2;
      const a = saved?.ayat || state.ayat || 1;
      if (!audioEl.getAttribute("src")) {
        playVerse(s, a);
        return;
      }
      state.active = true;
      state.surah = s;
      state.ayat = a;
    }
    state.status = "playing";
    emit();
  });
  audioEl.addEventListener("ended", handleEnded);
  audioEl.addEventListener("error", handleError);

  return {
    state,
    loadSavedPosition,
    playVerse,
    pause,
    resume,
    stop,
    setRate(rate) {
      state.playbackRate = Number(rate) || 1;
      audioEl.playbackRate = state.playbackRate;
      emit();
    },
    setRepeat(mode) {
      state.repeat = mode;
      emit();
    },
    setQari(qari) {
      state.qari = qari;
      savePosition();
      emit();
    },
    destroy() {
      clearTimer();
      audioEl.removeEventListener("ended", handleEnded);
      audioEl.removeEventListener("error", handleError);
    }
  };
}
