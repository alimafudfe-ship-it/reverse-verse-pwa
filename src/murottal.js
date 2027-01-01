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
    repeat: "none",
    status: "idle",
    lastError: ""
  };

  let retryCount = 0;
  let nextTimer = null;
  let prefetchAudio = null;
  let prefetchedSrc = "";
  let playingBasmalah = false;
  let basmalahDoneForSurah = 0;
  let playSeq = 0;
  let activeSrc = "";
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

  function clearPrefetch() {
    if (prefetchAudio) {
      prefetchAudio.removeAttribute("src");
      prefetchAudio.load();
      prefetchAudio = null;
    }
    prefetchedSrc = "";
  }

  function getNextTarget() {
    if (state.repeat === "verse") return { surah: state.surah, ayat: state.ayat };
    if (state.ayat < state.totalAyat) return { surah: state.surah, ayat: state.ayat + 1 };
    if (state.repeat === "surah") return { surah: state.surah, ayat: 1 };
    return null;
  }

  function prefetchNextVerse() {
    if (!state.active) return;
    const next = getNextTarget();
    if (!next || (next.surah === state.surah && next.ayat === state.ayat) || next.ayat > state.totalAyat) return;
    const nextSrc = resolveAudioUrl(next.surah, next.ayat, state.qari);
    if (!nextSrc || nextSrc === prefetchedSrc) return;
    clearPrefetch();
    const probe = new Audio();
    probe.preload = "metadata";
    probe.src = nextSrc;
    prefetchAudio = probe;
    prefetchedSrc = nextSrc;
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

  async function setAudioSrcAndPlay(src, seq) {
    audioEl.playbackRate = state.playbackRate;
    audioEl.loop = false;
    activeSrc = src;
    if (audioEl.src !== src) {
      audioEl.src = src;
      audioEl.load();
    }
    try {
      await audioEl.play();
      return "ok";
    } catch (err) {
      if (seq !== playSeq) return "stale";
      if (err && err.name === "AbortError") return "aborted";
      return "blocked";
    }
  }

  async function playVerse(surah, ayat, { resetRetry = true, skipBasmalah = false } = {}) {
    clearTimer();
    if (resetRetry) retryCount = 0;

    const seq = ++playSeq;
    const prevSurah = state.surah;
    state.surah = Number(surah) || 2;
    state.ayat = Math.max(1, Number(ayat) || 1);
    if (prevSurah !== state.surah) {
      basmalahDoneForSurah = 0;
    }
    state.active = true;
    state.lastError = "";

    let verseObj = null;
    const cachedChunk = chunkCache.get(String(state.surah));
    if (cachedChunk) {
      const verses = cachedChunk.verses || {};
      const keys = Object.keys(verses).map(Number).filter(Boolean);
      state.totalAyat = keys.length || 1;
      verseObj = verses[String(state.ayat)] || null;
    }

    const shouldPlayBasmalah =
      !skipBasmalah &&
      state.ayat === 1 &&
      state.surah !== 1 &&
      state.surah !== 9 &&
      basmalahDoneForSurah !== state.surah;

    if (shouldPlayBasmalah) {
      playingBasmalah = true;
      const basmalahSrc = resolveAudioUrl(1, 1, state.qari);
      emit();
      const res = await setAudioSrcAndPlay(basmalahSrc, seq);
      if (seq !== playSeq) return verseObj;
      if (res === "ok") {
        state.status = "playing";
        emit();
      } else if (res === "blocked") {
        playingBasmalah = false;
        basmalahDoneForSurah = state.surah;
        state.status = "paused";
        state.lastError = "Autoplay ditahan browser; tekan Putar lagi.";
        emit();
      }
      return verseObj;
    }

    playingBasmalah = false;
    const src = resolveAudioUrl(state.surah, state.ayat, state.qari);
    emit();

    const res = await setAudioSrcAndPlay(src, seq);
    if (seq !== playSeq) return verseObj;

    if (res === "ok") {
      state.status = "playing";
      savePosition();
      emit();
      prefetchNextVerse();
    } else if (res === "blocked") {
      state.status = "paused";
      state.lastError = "Autoplay ditahan browser; tekan Putar lagi.";
      emit();
    }

    if (!cachedChunk) {
      try {
        const chunk = await loadChunk(state.surah);
        if (seq !== playSeq) return verseObj;
        const verses = chunk.verses || {};
        const keys = Object.keys(verses).map(Number).filter(Boolean);
        state.totalAyat = keys.length || 1;
        verseObj = verses[String(state.ayat)] || null;
        emit();
        prefetchNextVerse();
      } catch (err) {
        if (seq !== playSeq) return verseObj;
        state.lastError = err.message;
        emit();
      }
    }

    return verseObj;
  }

  function handleEnded() {
    if (!state.active) return;
    if (playingBasmalah) {
      playingBasmalah = false;
      basmalahDoneForSurah = state.surah;
      nextTimer = setTimeout(() => playVerse(state.surah, 1, { skipBasmalah: true }), 120);
      return;
    }
    if (state.repeat === "verse") {
      nextTimer = setTimeout(() => playVerse(state.surah, state.ayat, { skipBasmalah: true }), 120);
      return;
    }
    if (state.ayat < state.totalAyat) {
      nextTimer = setTimeout(() => playVerse(state.surah, state.ayat + 1, { skipBasmalah: true }), 140);
      return;
    }
    if (state.repeat === "surah") {
      basmalahDoneForSurah = 0;
      nextTimer = setTimeout(() => playVerse(state.surah, 1), 220);
      return;
    }
    stop();
  }

  function handleError() {
    if (!state.active) return;
    const currentSrc = audioEl.currentSrc || audioEl.src || "";
    if (activeSrc && currentSrc && !currentSrc.endsWith(activeSrc.split("/").pop())) {
      return;
    }
    if (playingBasmalah) {
      playingBasmalah = false;
      basmalahDoneForSurah = state.surah;
      nextTimer = setTimeout(() => playVerse(state.surah, 1, { skipBasmalah: true }), 160);
      return;
    }
    if (retryCount < 1) {
      retryCount += 1;
      nextTimer = setTimeout(() => playVerse(state.surah, state.ayat, { resetRetry: false, skipBasmalah: true }), 350);
      return;
    }
    state.lastError = `Audio ${state.surah}:${state.ayat} gagal, melewati ke ayat berikutnya.`;
    if (state.ayat < state.totalAyat) {
      nextTimer = setTimeout(() => playVerse(state.surah, state.ayat + 1, { skipBasmalah: true }), 250);
    } else {
      stop();
    }
  }

  function handleTimeUpdate() {
    if (!state.active || playingBasmalah || !audioEl.duration || Number.isNaN(audioEl.duration)) return;
    if (audioEl.currentTime / audioEl.duration >= 0.65) {
      prefetchNextVerse();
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
      if (!playingBasmalah) prefetchNextVerse();
    }).catch(() => {});
  }

  function stop() {
    clearTimer();
    clearPrefetch();
    playSeq += 1;
    activeSrc = "";
    playingBasmalah = false;
    basmalahDoneForSurah = 0;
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
    if (!playingBasmalah) prefetchNextVerse();
  });
  audioEl.addEventListener("timeupdate", handleTimeUpdate);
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
      if (!playingBasmalah) prefetchNextVerse();
      emit();
    },
    setQari(qari) {
      state.qari = qari;
      clearPrefetch();
      savePosition();
      emit();
    },
    destroy() {
      clearTimer();
      clearPrefetch();
      audioEl.removeEventListener("timeupdate", handleTimeUpdate);
      audioEl.removeEventListener("ended", handleEnded);
      audioEl.removeEventListener("error", handleError);
    }
  };
}
