// Signs multi-identity.json into a JWS (EdDSA), for the version given.
//   LISTS_SIGNING_KEY=<PKCS#8 PEM> node scripts/sign.mjs <version> <out.jws>
// No dependency: Node's own Ed25519.
import { createPrivateKey, sign } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";

const [version, out] = process.argv.slice(2);
if (!/^[1-9]\d*$/.test(version ?? "") || !out) {
  console.error("usage: sign.mjs <version> <out.jws>");
  process.exit(2);
}
const pem = process.env.LISTS_SIGNING_KEY;
if (!pem) { console.error("LISTS_SIGNING_KEY is not set"); process.exit(2); }
const { kid } = JSON.parse(readFileSync(new URL("../keys/lists-2026-11.jwk.json", import.meta.url)));
const lists = JSON.parse(readFileSync(new URL("../multi-identity.json", import.meta.url)));
const b64 = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");
const header = b64({ alg: "EdDSA", typ: "brigid-list+jws", kid });
const payload = b64({
  list: "multi-identity",
  version: Number(version),
  issued_at: Math.floor(Date.now() / 1000),
  allow: lists.allow,
  block: lists.block,
});
const signature = sign(null, Buffer.from(`${header}.${payload}`), createPrivateKey(pem)).toString("base64url");
writeFileSync(out, `${header}.${payload}.${signature}\n`);
console.log(`✓ signed version ${version} into ${out}`);
