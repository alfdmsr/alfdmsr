import test from "node:test";
import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { deriveActivity, languageShares, yearsOnGitHub } from "../src/stats/derive.mjs";
import { validateProfile } from "../src/stats/validate.mjs";
import { loadFonts } from "../src/render/fonts.mjs";
import { resetAnim, rollNumber, sqPath } from "../src/render/svg.mjs";
import { sanitizeIcon } from "../src/icons.mjs";
import { R } from "../src/render/theme.mjs";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const SIZE_BUDGET = 150 * 1024;

test("streaks: current and longest", () => {
  const mk = (counts) =>
    counts.map((c, i) => ({ date: `2026-01-${String(i + 1).padStart(2, "0")}`, contributionCount: c, weekday: i % 7 }));
  const a = deriveActivity(mk([1, 1, 0, 1, 1, 1, 0, 2]));
  assert.equal(a.longestStreak, 3);
  assert.equal(a.currentStreak, 1);

  const b = deriveActivity(mk([1, 1, 1, 0]));
  assert.equal(b.currentStreak, 3);
  assert.equal(b.activeDays, 3);
  assert.equal(b.biggestDay.count, 1);
});

test("largest-remainder language shares sum to 100", () => {
  const edges = (pairs) => pairs.map(([name, size]) => ({ size, node: { name } }));
  const shares = languageShares([
    { weight: 3, edges: edges([["Python", 700], ["C", 300]]) },
    { weight: 1, edges: edges([["Java", 500], ["Python", 500]]) },
  ]);
  assert.equal(shares.reduce((a, l) => a + l.pct, 0), 100);
  assert.equal(shares[0].name, "Python");
  assert.ok(shares.every((l) => Number.isInteger(l.pct)));
});

test("yearsOnGitHub computes whole years", () => {
  assert.equal(yearsOnGitHub("2021-05-27T00:00:00Z", new Date("2026-12-20T00:00:00Z")), 5);
});

test("profile.json validates cleanly", async () => {
  const p = JSON.parse(await readFile(path.join(ROOT, "data", "profile.json"), "utf8"));
  assert.ok(validateProfile(p));
});

test("validator rejects missing handle", () => {
  assert.throws(() => validateProfile({ name: "Alif" }), /handle/);
});

test("squircle radii are concentric and closed", () => {
  assert.equal(R.tile, R.card - R.pad);
  assert.equal(R.chip, R.tile - R.inset);
  const d = sqPath(0, 0, 100, 60, 16);
  assert.ok(d.startsWith("M20 0H80"));
  assert.ok(d.endsWith("Z"));
  assert.match(sqPath(0, 0, 100, 20, 10), /A10 10/);
});

test("sanitizeIcon strips scripts, images, handlers, external refs and namespaces IDs", () => {
  const raw = `<svg viewBox="0 0 24 24"><defs><linearGradient id="g1"><stop/></linearGradient></defs><script>alert(1)</script><image href="https://evil.test/x.png"/><path onclick="x()" fill="url(#g1)" d="M0 0h24v24H0z"/></svg>`;
  const out = sanitizeIcon(raw, "ns");
  assert.doesNotMatch(out.inner, /<script|<image|onclick|https?:/i);
  assert.match(out.inner, /id="ns_g1"/);
  assert.match(out.inner, /url\(#ns_g1\)/);
});

test("digit-roll renders 0-9 strip per digit with static commas", async () => {
  await loadFonts();
  resetAnim();
  const out = rollNumber(0, 100, "1,234", { size: 40, fill: "#000" });
  const strips = out.svg.match(/<g class="roll"/g) || [];
  assert.equal(strips.length, 4);
  assert.match(out.svg, />,</);
});

test("generated SVGs are safe, titled, balanced, and within size budget", async () => {
  const dir = path.join(ROOT, "dist", "cards");
  const files = (await readdir(dir)).filter((f) => f.endsWith(".svg"));
  assert.ok(files.length >= 10, "expected generated SVGs in dist/cards (run npm run generate first)");
  for (const f of files) {
    const svg = await readFile(path.join(dir, f), "utf8");
    assert.ok(Buffer.byteLength(svg) <= SIZE_BUDGET, `${f} over 150 KB size budget`);
    assert.match(svg, /^<svg [^>]*xmlns="http:\/\/www\.w3\.org\/2000\/svg"/, `${f} missing svg root`);
    assert.match(svg, /<title>[^<]+<\/title>/, `${f} missing <title>`);
    assert.doesNotMatch(svg, /<script|<foreignObject|<image/i, `${f} contains forbidden element`);
    const external = svg.replace(/xmlns="http:\/\/www\.w3\.org\/2000\/svg"/g, "").match(/https?:\/\//);
    assert.equal(external, null, `${f} contains external URL: ${external?.[0]}`);
    const opens = (svg.match(/<g[\s>]/g) || []).length;
    const closes = (svg.match(/<\/g>/g) || []).length;
    assert.equal(opens, closes, `${f} has unbalanced <g> tags (${opens} vs ${closes})`);
    assert.doesNotMatch(svg, /&(?!amp;|lt;|gt;|quot;|apos;|#)/, `${f} has unescaped ampersand`);
    assert.doesNotMatch(svg, /\d{4}-\d{2}-\d{2}T\d{2}:/, `${f} contains an ISO timestamp`);
  }
});

test("generated README references only existing SVG cards and has no target=", async () => {
  const readme = await readFile(path.join(ROOT, "..", "README.md"), "utf8");
  assert.doesNotMatch(readme, /\btarget=/i);
  const dir = path.join(ROOT, "dist", "cards");
  const files = new Set(await readdir(dir));
  const refs = [...readme.matchAll(/profile\/dist\/cards\/([a-z0-9._-]+\.svg)/gi)].map((m) => m[1]);
  assert.ok(refs.length >= 10, "expected card references in README.md");
  for (const r of refs) {
    assert.ok(files.has(r), `README.md references missing card: ${r}`);
  }
});
