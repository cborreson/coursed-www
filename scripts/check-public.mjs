// Everything in public/ is downloadable by anyone. This runs before every build and stops it if a file that
// doesn't belong on a marketing site is there (in Aug 2026 the app's whole server file was uploaded by mistake).
import fs from "node:fs";
import path from "node:path";

const root = process.argv[2] || "public";
const ALLOWED = /\.(html|css|webp|png|jpe?g|gif|avif|svg|ico|xml|txt|woff2?|webmanifest|pdf)$/i;
const ALLOWED_NAMES = new Set(["_redirects", "_headers"]);
const SERVER_CODE = /\benv\.[A-Z][A-Z0-9_]{3,}|process\.env\.|-----BEGIN [A-Z ]*PRIVATE KEY-----|\b(sk|rk)_live_|\bwhsec_|\bsk-ant-/;

const bad = [];
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const f = path.join(dir, e.name);
    if (e.isDirectory()) { walk(f); continue; }
    if (!ALLOWED.test(e.name) && !ALLOWED_NAMES.has(e.name)) bad.push(`${f}: this file type isn't expected on the public site`);
    else if (/\.(html|css|svg|xml|txt)$/i.test(e.name) && SERVER_CODE.test(fs.readFileSync(f, "utf8"))) bad.push(`${f}: contains server code or a key`);
  }
})(root);

if (bad.length) { console.error("Build stopped. Remove from public/:\n  " + bad.join("\n  ")); process.exit(1); }
console.log("public/ is clean");
