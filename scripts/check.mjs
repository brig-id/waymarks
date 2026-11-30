// Checks multi-identity.json: well formed, sorted, no entry in both lists.
// No dependency: `node scripts/check.mjs`.
import { readFileSync } from "node:fs";

const FIELDS = ["client_id", "name", "reason", "contact", "since"];
const lists = JSON.parse(readFileSync(new URL("../multi-identity.json", import.meta.url)));
const errors = [];
if (Object.keys(lists).join() !== "allow,block") errors.push("the file holds `allow` and `block`, nothing else");
const seen = new Map();
for (const name of ["allow", "block"]) {
  const entries = lists[name];
  if (!Array.isArray(entries)) { errors.push(`${name} is not a list`); continue; }
  entries.forEach((entry, i) => {
    const where = `${name}[${i}]`;
    const keys = Object.keys(entry);
    if (keys.join() !== FIELDS.join()) errors.push(`${where}: fields must be ${FIELDS.join(", ")}, in that order`);
    for (const field of FIELDS) {
      if (typeof entry[field] !== "string" || !entry[field].trim()) errors.push(`${where}: ${field} is empty`);
    }
    let url;
    try { url = new URL(entry.client_id); } catch { errors.push(`${where}: client_id is not a URL`); }
    if (url && (url.protocol !== "https:" || url.pathname === "/" || url.search || url.hash || url.username)) {
      errors.push(`${where}: client_id must be an https URL with a path, no query, fragment or user`);
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(entry.since ?? "")) errors.push(`${where}: since is a date, YYYY-MM-DD`);
    if (seen.has(entry.client_id)) errors.push(`${where}: ${entry.client_id} is already in ${seen.get(entry.client_id)}`);
    seen.set(entry.client_id, name);
    if (i > 0 && entries[i - 1].client_id >= entry.client_id) errors.push(`${where}: entries are sorted by client_id`);
  });
}
if (errors.length) { console.error(errors.map((e) => `✗ ${e}`).join("\n")); process.exit(1); }
console.log(`✓ multi-identity.json: ${lists.allow.length} allowed, ${lists.block.length} blocked`);
