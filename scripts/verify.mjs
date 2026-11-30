// Verifies a signed list with the public keys of keys/, as a server does.
//   node scripts/verify.mjs <file.jws> [<expected version>]
import { createPublicKey, verify } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";

const [file, expected] = process.argv.slice(2);
if (!file) { console.error("usage: verify.mjs <file.jws> [<version>]"); process.exit(2); }
const keys = new Map(
  readdirSync(new URL("../keys/", import.meta.url)).map((name) => {
    const jwk = JSON.parse(readFileSync(new URL(`../keys/${name}`, import.meta.url)));
    return [jwk.kid, createPublicKey({ key: jwk, format: "jwk" })];
  }),
);
const [h, p, s, extra] = readFileSync(file, "utf8").trim().split(".");
const header = JSON.parse(Buffer.from(h ?? "", "base64url"));
const fail = (why) => { console.error(`✗ ${why}`); process.exit(1); };
if (extra !== undefined || !s) fail("not a compact JWS");
if (header.alg !== "EdDSA" || header.typ !== "brigid-list+jws") fail("not a brig·id list");
const key = keys.get(header.kid);
if (!key) fail(`unknown key ${header.kid}`);
if (!verify(null, Buffer.from(`${h}.${p}`), key, Buffer.from(s, "base64url"))) fail("bad signature");
const payload = JSON.parse(Buffer.from(p, "base64url"));
if (payload.list !== "multi-identity") fail("not the multi-identity list");
if (expected && payload.version !== Number(expected)) fail(`version ${payload.version}, not ${expected}`);
console.log(`✓ ${file}: version ${payload.version}, ${payload.allow.length} allowed, ${payload.block.length} blocked, signed by ${header.kid}`);
