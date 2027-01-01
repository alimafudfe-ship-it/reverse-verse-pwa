const STOPWORDS = new Set([
  "sinonim", "dan", "yang", "di", "ke", "dari", "dalam", "dengan",
  "atau", "untuk", "pada", "karena", "saat", "tidak", "lebih", "seperti",
  "orang", "merasa", "fikih", "kisah", "doa", "keutamaan", "larangan",
  "fenomena", "perumpamaan", "keadaan", "sikap", "hukum", "masalah"
]);

const STEM_SYNONYMS = {
  pernikahan: ["nikah", "keluarga", "pasangan", "mitsaqan", "mahar", "walimah"],
  menikah: ["nikah", "pernikahan", "keluarga", "pasangan"],
  jodoh: ["nikah", "pasangan", "keluarga"],
  cerai: ["talak", "rumah tangga", "konflik", "keluarga"],
  keuangan: ["rezeki", "uang", "harta", "nafkah", "utang", "riba"],
  ketakutan: ["takut", "cemas", "gelisah", "perlindungan", "aman"],
  kegelisahan: ["gelisah", "cemas", "takut", "tenang", "dzikir"],
  kesabaran: ["sabar", "tabah", "ujian", "tawakal"],
  ibadah: ["salat", "shalat", "dzikir", "puasa", "sujud", "syukur"],
  ampunan: ["tobat", "taubat", "maaf", "istighfar", "rahmat"],
  pemimpin: ["amanah", "adil", "tanggung jawab", "jabatan"],
  kehidupan: ["dunia", "akhirat", "ujian", "syukur"],
  burnout: ["lelah", "kelelahan", "kewalahan", "beban", "sabar", "tenang", "istirahat"],
  kelelahan: ["burnout", "lelah", "kewalahan", "beban", "sabar"],
  overthinking: ["gelisah", "cemas", "takut", "tenang", "dzikir"],
  menyesal: ["taubat", "tobat", "ampunan", "istighfar", "maaf"],
  suudzon: ["prasangka", "curiga", "ghibah", "gosip"],
  "jalan buntu": ["mentok", "buntu", "solusi", "harapan", "sabar"],
  zakat: ["sedekah", "infak", "infaq", "harta", "nafkah", "fakir", "miskin", "rezeki"],
  infak: ["zakat", "infaq", "sedekah", "nafkah", "harta"],
  sedekah: ["zakat", "infak", "infaq", "harta", "rezeki"]
};

const FALLBACK_TAG_PRIORITY = [
  "keluarga", "sabar", "dzikir", "syukur", "amanah", "ibadah", "rezeki"
];

const WAVE_PRIORITY = {
  z: 104, y: 100, x: 96, w: 92, v: 88, u: 84, t: 80, s: 76, r: 72,
  q: 68, p: 64, o: 60, n: 56, m: 52, l: 48, k: 44, j: 40, i: 36, h: 32,
  g: 28, f: 24, e: 20, d: 16, c: 12, b: 8, a: 4
};

function getWavePriority(entry) {
  const id = String(entry?.id || "").toLowerCase();
  const waveField = String(entry?.wave || entry?.gelombang || "").toLowerCase();
  let match = id.match(/^wave[-_]?([a-z])(?:[-_]|$)/);
  if (match) return WAVE_PRIORITY[match[1]] || 0;
  match = waveField.match(/^([a-z])$/);
  if (match) return WAVE_PRIORITY[match[1]] || 0;
  if (entry?.situasi || entry?.judul || entry?.catatan) return 10;
  return 0;
}

function normalizeText(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/([^\p{L}\p{N}\s-]+)/gu, " ")
    .replace(/(\p{L})\1{2,}/gu, "$1$1")
    .replace(/\s+/g, " ")
    .trim();
}

function stemIndonesianToken(token) {
  let t = normalizeText(token);
  if (t.length <= 4) return t;
  t = t.replace(/^(meng|meny|men|mem|peng|peny|pen|pem|per|ber|ter|ke|se)-?/u, "");
  t = t.replace(/(kan|an|i|nya)$/u, "");
  return t.length >= 3 ? t : normalizeText(token);
}

function expandStemSynonyms(tokens, fullQuery = "") {
  const expanded = new Set(tokens);
  const normQuery = normalizeText(fullQuery);
  if (normQuery && Array.isArray(STEM_SYNONYMS[normQuery])) {
    STEM_SYNONYMS[normQuery].forEach((s) => expanded.add(normalizeText(s)));
  }
  for (const tok of tokens) {
    const stemmed = stemIndonesianToken(tok);
    if (stemmed && stemmed !== tok) expanded.add(stemmed);
    for (const key of [tok, stemmed]) {
      if (Array.isArray(STEM_SYNONYMS[key])) {
        STEM_SYNONYMS[key].forEach((s) => expanded.add(normalizeText(s)));
      }
    }
  }
  return Array.from(expanded).filter(Boolean);
}

function isNearMatch(token, haystackTokens) {
  if (token.length < 5) return false;
  return haystackTokens.some((h) => {
    if (Math.abs(h.length - token.length) > 1) return false;
    if (h.startsWith(token.slice(0, 4)) && h.endsWith(token.slice(-1))) return true;
    return false;
  });
}

function getAliasData(query, aliasIndex = {}, searchTerms = []) {
  const q = normalizeText(query);
  const matchedIds = new Set();
  const aliasTokens = new Set();
  if (!q || !aliasIndex || typeof aliasIndex !== "object") {
    return { matchedIds, aliasTokens };
  }
  const terms = Array.from(new Set([q, ...searchTerms.map(normalizeText).filter(Boolean)]));
  for (const term of terms) {
    if (Array.isArray(aliasIndex[term])) {
      aliasIndex[term].forEach((id) => matchedIds.add(String(id).toLowerCase()));
    }
  }
  for (const [alias, ids] of Object.entries(aliasIndex)) {
    const normAlias = normalizeText(alias);
    if (!normAlias) continue;
    const idList = Array.isArray(ids) ? ids.map((x) => String(x).toLowerCase()) : [];
    const hitAlias = terms.some(
      (term) => term.length >= 3 && (normAlias.includes(term) || term.includes(normAlias))
    );
    const hitId = terms.some(
      (term) => term.length >= 3 && idList.some((id) => id.includes(term))
    );
    if (hitAlias || hitId) {
      normAlias.split(" ").forEach((t) => {
        if (t.length >= 3 && !STOPWORDS.has(t)) aliasTokens.add(t);
      });
      idList.forEach((id) => matchedIds.add(id));
    }
  }
  for (const id of matchedIds) {
    id.split("_").forEach((tok) => {
      if (tok.length >= 4 && !/^\d+$/.test(tok) && !STOPWORDS.has(tok)) aliasTokens.add(tok);
    });
  }
  return { matchedIds, aliasTokens };
}

function buildFallbackCandidates(entries, limit) {
  const scored = entries.map((entry, idx) => {
    const tags = Array.isArray(entry.tags) ? entry.tags.map((t) => normalizeText(t)) : [];
    let tagScore = 0;
    FALLBACK_TAG_PRIORITY.forEach((prio, i) => {
      if (tags.includes(prio)) tagScore += (FALLBACK_TAG_PRIORITY.length - i);
    });
    return { entry, tagScore, waveScore: getWavePriority(entry), idx };
  });
  scored.sort((a, b) => (b.waveScore - a.waveScore) || (b.tagScore - a.tagScore) || (a.idx - b.idx));
  return scored.slice(0, Math.min(limit, entries.length)).map((x) => x.entry);
}

function diversifyBySurah(entries) {
  const buckets = new Map();
  const surahOrder = [];
  for (const entry of entries) {
    const surahKey = String(entry?.surah ?? "");
    if (!buckets.has(surahKey)) {
      buckets.set(surahKey, []);
      surahOrder.push(surahKey);
    }
    buckets.get(surahKey).push(entry);
  }
  const ordered = [];
  let added = true;
  while (added) {
    added = false;
    for (const surahKey of surahOrder) {
      const queue = buckets.get(surahKey);
      if (queue && queue.length > 0) {
        ordered.push(queue.shift());
        added = true;
      }
    }
  }
  return ordered;
}

function __rtTopicScore(entry, rawQuery) {
  const q = String(rawQuery || "").trim().toLowerCase();
  if (!q) return 0;
  const terms = q.split(/\s+/).filter(Boolean);
  const tags = Array.isArray(entry?.tags) ? entry.tags.map(t => String(t).toLowerCase()) : [];
  const note = String(entry?.note || entry?.catatan || "").toLowerCase();
  const judul = String(entry?.judul || "").toLowerCase();
  const situasi = String(entry?.situasi || "").toLowerCase();
  const isWave = String(entry?.id || "").toLowerCase().startsWith("wave-");

  let s = 0;
  if (tags.includes(q)) s += 120;
  if (judul.includes(q) || situasi.includes(q)) s += 70;
  if (note.includes(q)) s += 55;

  for (const term of terms) {
    if (tags.includes(term)) s += 45;
    else if (tags.some(t => t.includes(term))) s += 22;
    if (situasi.includes(term) || judul.includes(term)) s += 20;
    if (note.includes(term)) s += 16;
  }

  if (s > 0 && isWave) s -= 6;
  return s;
}
export function matchLocalSituations(query, entries = [], limit = 5, aliasIndex = {}, options = {}) {
  const q = normalizeText(query);
  const rawTokens = q.split(/\s+/).filter(Boolean);
  if (!Array.isArray(entries) || entries.length === 0) return [];
  if (!rawTokens.length) return buildFallbackCandidates(entries, limit);

  const expandedTerms = expandStemSynonyms(rawTokens, q);
  const { matchedIds, aliasTokens } = getAliasData(q, aliasIndex, expandedTerms);

  const ranked = entries
    .map((entry, idx) => {
      const entryId = String(entry.id || "").toLowerCase();
      const entryAyat = String(entry.ayat || "").toLowerCase();
      const entryTopic = String(entry.topic || entry.topic_id || entry.sinonim_id || "").toLowerCase();
      const tags = Array.isArray(entry.tags) ? entry.tags.map((t) => normalizeText(t)) : [];
      const judul = normalizeText(entry.judul || "");
      const situasi = normalizeText(entry.situasi || "");
      const noteText = normalizeText(entry.note || entry.catatan || "");
      const hayRaw = [entryId, entryAyat, entry.surah || "", judul, situasi, tags.join(" "), entry.terjemahan || "", noteText].join(" ");
      const hay = normalizeText(hayRaw);
      const hayTokens = hay.split(/\s+/).filter(Boolean);

      let score = 0;
      const reasons = new Set();

      for (const t of rawTokens) {
        if (situasi.includes(t) || judul.includes(t)) {
          score += 6;
          reasons.add(`situasi:${t}`);
        } else if (hay.includes(t)) {
          score += 3;
          reasons.add(`teks:${t}`);
        } else if (isNearMatch(t, hayTokens)) {
          score += 2;
          reasons.add(`mirip:${t}`);
        }
        const stemmed = stemIndonesianToken(t);
        if (stemmed && hay.includes(stemmed)) score += 2;
      }

      if (q && (situasi.includes(q) || judul.includes(q))) {
        score += 16;
        reasons.add("frasa-tepat");
      } else if (q && hay.includes(q)) {
        score += 5;
      }

      for (const term of expandedTerms) {
        if (tags.includes(term)) {
          score += 4;
          reasons.add(`tag:${term}`);
        } else if (situasi.includes(term) || judul.includes(term)) {
          score += 3;
        } else if (hay.includes(term)) {
          score += 2;
        }
      }

      if ((entryTopic && matchedIds.has(entryTopic)) || (entryId && matchedIds.has(entryId)) || (entryAyat && matchedIds.has(entryAyat))) {
        score += 12;
        reasons.add("alias");
      }

      for (const at of aliasTokens) {
        if (tags.includes(at)) score += 3;
        else if (hay.includes(at)) score += 2;
      }

      const isWave = entryId.startsWith("wave-");
      const exactTagHit = Boolean(q && tags.includes(q));
      const exactPhraseHit = Boolean(
        q && (
          situasi.includes(q) ||
          judul.includes(q) ||
          noteText.includes(q) ||
          rawTokens.some((t) => tags.includes(t))
        )
      );

      if (exactTagHit) {
        score += 120;
        reasons.add(`exact-tag:${q}`);
      } else if (exactPhraseHit) {
        score += 55;
        reasons.add(`exact-hit:${q}`);
      }

      const rawWave = getWavePriority(entry);
      const waveScore = isWave ? Math.min(3, Math.round(rawWave * 0.04)) : Math.min(5, Math.round(rawWave * 0.06));
      if (score > 0 && waveScore > 0) score += waveScore;

      const topicRank = exactTagHit ? 3 : (exactPhraseHit ? 2 : (isWave ? 0 : 1));
      const outEntry = options.includeReasons
        ? { ...entry, _matchReasons: Array.from(reasons).slice(0, 4) }
        : entry;

      return { entry: outEntry, score, topicRank, isWave, waveScore, idx };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) =>
      (b.topicRank - a.topicRank) ||
      (b.score - a.score) ||
      (Number(a.isWave) - Number(b.isWave)) ||
      (b.waveScore - a.waveScore) ||
      (a.idx - b.idx)
    );

  if (ranked.length > 0) {
    const exactPool = ranked.filter((x) => x.topicRank >= 2);
    const pool = exactPool.length > 0 ? exactPool : ranked;
    const diversified = diversifyBySurah(pool.map((x) => x.entry));
    const seen = new Set(diversified.map((e) => String(e?.id || "")));
    const filled = [...diversified];
    for (const item of pool) {
      if (filled.length >= limit) break;
      const id = String(item.entry?.id || "");
      if (!seen.has(id)) {
        seen.add(id);
        filled.push(item.entry);
      }
    }
    return filled.slice(0, limit);
  }

  return options.allowFallback === true ? buildFallbackCandidates(entries, limit) : [];
}



