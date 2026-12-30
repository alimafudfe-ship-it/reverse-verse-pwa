import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const dataDir = path.join(root, "data");
const surahDir = path.join(dataDir, "surah");

function readJson(filePath) {
  const raw = fs.readFileSync(filePath, "utf8").replace(/^\uFEFF/, "");
  return JSON.parse(raw);
}

function loadSurahAyahSet(issues) {
  const keys = new Set();
  if (!fs.existsSync(surahDir)) return keys;

  const files = fs.readdirSync(surahDir).filter((f) => f.endsWith(".json"));
  for (const file of files) {
    const filePath = path.join(surahDir, file);
    let data;
    try {
      data = readJson(filePath);
    } catch (err) {
      issues.push(`[data/surah/${file}] JSON tidak valid: ${err.message}`);
      continue;
    }

    const surahNum = Number(
      (data && typeof data === "object" && (data.surah ?? data.surah_number ?? data.chapter)) ||
      file.replace(/\.json$/i, "")
    );
    if (!surahNum) continue;

    const verses = data && typeof data === "object" ? data.verses : null;
    if (Array.isArray(verses)) {
      verses.forEach((v, i) => {
        if (v && typeof v === "object") {
          const ayahNum = Number(v.ayah ?? v.ayah_number ?? v.verse ?? v.number ?? (i + 1));
          if (ayahNum > 0) keys.add(`${surahNum}:${ayahNum}`);
          if (v.id) keys.add(String(v.id));
        } else {
          keys.add(`${surahNum}:${i + 1}`);
        }
      });
    } else if (verses && typeof verses === "object") {
      for (const [ayahKey, v] of Object.entries(verses)) {
        const ayahNum = Number(
          (v && typeof v === "object" && (v.ayah ?? v.ayah_number ?? v.verse ?? v.number)) || ayahKey
        );
        if (ayahNum > 0) keys.add(`${surahNum}:${ayahNum}`);
        if (v && typeof v === "object" && v.id) keys.add(String(v.id));
      }
    }
  }
  return keys;
}

const indexSituasi = readJson(path.join(dataDir, "index-situasi.json"));
const aliasIndex = readJson(path.join(dataDir, "alias_index.json"));
const surahMeta = fs.existsSync(path.join(dataDir, "surah-meta.json"))
  ? readJson(path.join(dataDir, "surah-meta.json"))
  : null;

const entries = Array.isArray(indexSituasi)
  ? indexSituasi
  : (indexSituasi.entries || []);

const issues = [];
const surahAyahSet = loadSurahAyahSet(issues);
const seenIds = new Set();

for (const [idx, entry] of entries.entries()) {
  const id = String(entry.id || "").trim();
  if (!id) {
    issues.push(`[entries#${idx}] ID kosong`);
  } else if (seenIds.has(id)) {
    issues.push(`[${id}] ID duplikat di index-situasi.json`);
  } else {
    seenIds.add(id);
  }

  if (!Array.isArray(entry.tags) || entry.tags.length === 0) {
    issues.push(`[${id || idx}] tags kosong atau bukan array`);
  }

  if (!entry.audio_key || !/^\d{6}$/.test(String(entry.audio_key))) {
    issues.push(`[${id || idx}] audio_key tidak valid (${entry.audio_key})`);
  }

  if (surahAyahSet.size > 0 && id && !surahAyahSet.has(id)) {
    issues.push(`[${id}] tidak ditemukan di chunk data/surah/`);
  }
}

const allTags = new Set(
  entries.flatMap((e) => (Array.isArray(e.tags) ? e.tags.map((t) => String(t).toLowerCase()) : []))
);

const aliasObj = aliasIndex && typeof aliasIndex === "object" ? aliasIndex : {};
const aliasTopics = new Set();
for (const [alias, ids] of Object.entries(aliasObj)) {
  if (!String(alias).trim()) issues.push("[alias_index] ada key kosong");
  if (!Array.isArray(ids) || ids.length === 0) {
    issues.push(`[alias_index] "${alias}" tidak punya daftar topik`);
  } else {
    ids.forEach((id) => aliasTopics.add(String(id)));
  }
}

const uncoveredTopics = [];
for (const topic of aliasTopics) {
  const normalized = topic.replace(/^sinonim_(\d+_)?/i, "").replace(/_/g, " ");
  const hasTagMatch = Array.from(allTags).some(
    (tag) => normalized.includes(tag) || tag.includes(normalized)
  );
  if (!hasTagMatch) uncoveredTopics.push(topic);
}

console.log(`Total entries: ${entries.length}`);
console.log(`Surah ayah keys loaded: ${surahAyahSet.size}`);
console.log(`Total alias keys: ${Object.keys(aliasObj).length}`);
console.log(`Total unique alias topics: ${aliasTopics.size}`);
console.log(`Issues found: ${issues.length}`);
if (issues.length) console.log(issues.join("\n"));
console.log("Uncovered alias topics (sample 20):", uncoveredTopics.slice(0, 20));
if (surahMeta) console.log("surah-meta.json loaded OK");