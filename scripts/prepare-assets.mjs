// Optimizes source images into /public. Run with: npm run assets
// Usage: node scripts/prepare-assets.mjs [screenshotsDir]
//   - Portrait comes from the high-res source in ./profile-pic (falls back to profile.jpg)
//   - Project screenshots (farm2shop.png, pulsecare.png, moviehub.png) are read from screenshotsDir
import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const out = (p) => path.join(root, "public", p);
const shotsDir = process.argv[2] ?? path.join(root, "scripts", "source-shots");

fs.mkdirSync(out("images/projects"), { recursive: true });

// ---------- Portrait ----------
const hiRes = path.join(root, "profile-pic", "profile-hires.png");
const portraitSrc = fs.existsSync(hiRes) ? hiRes : path.join(root, "profile-pic", "profile.jpg");
// Crop to a 4:5 head-and-shoulders frame
const meta = await sharp(portraitSrc).metadata();
const w = meta.width, h = meta.height;
const cropW = Math.round(w * 0.86);
const cropH = Math.min(h, Math.round(cropW * 1.25));
const left = Math.round((w - cropW) / 2) + Math.round(w * 0.04);
const portrait = sharp(portraitSrc).extract({ left: Math.min(left, w - cropW), top: Math.round(h * 0.06), width: cropW, height: Math.min(cropH, h - Math.round(h * 0.06)) });
await portrait.clone().resize(720).webp({ quality: 82 }).toFile(out("images/kamrul-hasan.webp"));
await sharp(portraitSrc).extract({ left: Math.round(w * 0.3), top: Math.round(h * 0.1), width: Math.round(w * 0.42), height: Math.round(w * 0.42) })
  .resize(256).webp({ quality: 80 }).toFile(out("images/kamrul-hasan-avatar.webp"));
console.log("portrait ok");

// ---------- Project screenshots ----------
const masks = {
  // hide a transient backend error toast captured in the PulseCare screenshot
  pulsecare: [{ left: 1090, top: 8, width: 350, height: 92 }],
};
for (const id of ["farm2shop", "pulsecare", "moviehub"]) {
  const src = path.join(shotsDir, `${id}.png`);
  if (!fs.existsSync(src)) { console.warn("missing", src); continue; }
  const overlays = (masks[id] ?? []).map((m) => ({
    input: { create: { width: m.width, height: m.height, channels: 3, background: "#ffffff" } },
    left: m.left, top: m.top,
  }));
  const base = await sharp(src).extract({ left: 0, top: 0, width: 1440, height: 900 }).composite(overlays).toBuffer();
  await sharp(base).resize(1280, 800).webp({ quality: 78 }).toFile(out(`images/projects/${id}.webp`));
  console.log(id, "ok");
}

// ---------- Open Graph image (1200x630) ----------
const avatar = await sharp(portraitSrc)
  .extract({ left: Math.round(w * 0.23), top: Math.round(h * 0.06), width: Math.round(w * 0.56), height: Math.round(w * 0.56) })
  .resize(340, 340)
  .composite([{ input: Buffer.from(`<svg width="340" height="340"><circle cx="170" cy="170" r="170" fill="#fff"/></svg>`), blend: "dest-in" }])
  .png().toBuffer();
const ogSvg = `
<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="g1" cx="80%" cy="20%" r="60%"><stop offset="0" stop-color="#22d3ee" stop-opacity=".35"/><stop offset="1" stop-color="#22d3ee" stop-opacity="0"/></radialGradient>
    <radialGradient id="g2" cx="10%" cy="90%" r="60%"><stop offset="0" stop-color="#8b5cf6" stop-opacity=".35"/><stop offset="1" stop-color="#8b5cf6" stop-opacity="0"/></radialGradient>
    <linearGradient id="t" x1="0" x2="1"><stop offset="0" stop-color="#67e8f9"/><stop offset="1" stop-color="#a78bfa"/></linearGradient>
  </defs>
  <rect width="1200" height="630" fill="#05060f"/>
  <rect width="1200" height="630" fill="url(#g1)"/><rect width="1200" height="630" fill="url(#g2)"/>
  <circle cx="940" cy="315" r="182" fill="none" stroke="url(#t)" stroke-width="4"/>
  <text x="80" y="250" font-family="Segoe UI, Arial, sans-serif" font-size="30" fill="#94a3b8" letter-spacing="6">PORTFOLIO</text>
  <text x="80" y="330" font-family="Segoe UI, Arial, sans-serif" font-weight="700" font-size="76" fill="#f8fafc">Kamrul Hasan</text>
  <text x="80" y="395" font-family="Segoe UI, Arial, sans-serif" font-weight="600" font-size="36" fill="url(#t)">Software Developer · Full-Stack (MERN)</text>
  <text x="80" y="470" font-family="Consolas, monospace" font-size="24" fill="#64748b">React · Node.js · Express · MongoDB · C++</text>
</svg>`;
await sharp(Buffer.from(ogSvg)).composite([{ input: avatar, left: 770, top: 145 }]).png({ compressionLevel: 9 }).toFile(out("og-image.png"));
console.log("og ok");
