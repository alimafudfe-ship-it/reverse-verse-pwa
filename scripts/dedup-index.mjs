import fs from "node:fs";
import path from "node:path";

const filePath = path.join(process.cwd(), "data", "index-situasi.json");
const backupPath = `${filePath}.bak`;

fs.copyFileSync(filePath, backupPath);

const raw = JSON.parse(fs.readFileSync(filePath, "utf8").replace(/^\uFEFF/, ""));
const isArray = Array.isArray(raw);
const entries = isArray ? raw : (raw.entries || []);

const map = new Map();
for (const entry of entries) {
  const id = String(entry.id || "").trim();
  if (!id) continue;

  if (!map.has(id)) {
    map.set(id, entry);
  } else {
    const prev = map.get(id);
    const mergedTags = Array.from(new Set([...(prev.tags || []), ...(entry.tags || [])]));
    const note = (entry.note && entry.note.length > (prev.note || "").length) ? entry.note : prev.note;
    map.set(id, { ...prev, ...entry, tags: mergedTags, note });
  }
}

const deduped = Array.from(map.values());
const output = isArray ? deduped : { ...raw, entries: deduped };

fs.writeFileSync(filePath, JSON.stringify(output, null, 2) + "\n", "utf8");
console.log(`Backup: ${backupPath}`);
console.log(`Before: ${entries.length} | After: ${deduped.length} | Removed: ${entries.length - deduped.length}`);