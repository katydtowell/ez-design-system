#!/usr/bin/env node
/**
 * build-demo.js
 * Copies the entire site to dist/ and injects a demo credit line into
 * every page's footer. Run with:  node scripts/build-demo.js
 */

const fs   = require('fs');
const path = require('path');

const SRC  = path.join(__dirname, '..');
const DIST = path.join(SRC, 'dist');

// Credit line injected before </footer> in every .m3-foot element
const CREDIT_LINE =
  '\n          <span class="m3-foot-demo">' +
  'This is a demo designed and built by ' +
  '<a href="https://www.katytowelldesign.com/" target="_blank" rel="noopener noreferrer">' +
  '<strong>Katy Towell</strong></a></span>';

// Paths to exclude from the copy
const SKIP = new Set(['dist', 'node_modules', '.git', 'scripts', '.vercel']);

// ── 1. Copy source → dist ────────────────────────────────────────────────────
function copyDir(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    if (SKIP.has(entry.name)) continue;
    const srcPath  = path.join(src,  entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDir(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

console.log('build-demo: copying site to dist/ …');
if (fs.existsSync(DIST)) fs.rmSync(DIST, { recursive: true, force: true });
copyDir(SRC, DIST);

// ── 2. Inject credit line into every HTML file ───────────────────────────────
function injectFooter(html) {
  // Appends the credit span inside <footer class="m3-foot"> … </footer>
  return html.replace(
    /(<footer class="m3-foot">[\s\S]*?)(<\/footer>)/,
    `$1${CREDIT_LINE}\n        $2`
  );
}

let patched = 0;
function walkHtml(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) { walkHtml(full); continue; }
    if (!entry.name.endsWith('.html')) continue;
    const src = fs.readFileSync(full, 'utf8');
    const out = injectFooter(src);
    if (out !== src) { fs.writeFileSync(full, out); patched++; }
  }
}

console.log('build-demo: injecting demo footer …');
walkHtml(DIST);
console.log(`build-demo: done — ${patched} pages updated.`);
console.log(`build-demo: output → ${DIST}`);
