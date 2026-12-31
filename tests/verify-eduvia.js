'use strict';

const fs = require('fs');
const path = require('path');
const assert = require('assert');

const ROOT = path.resolve(__dirname, '..');
const WEB_DIR = path.join(ROOT, 'eduvia');
const ANDROID_WWW = path.join(ROOT, 'android', 'app', 'src', 'main', 'assets', 'www');
const APK_PATH = path.join(ROOT, 'apk', 'eduvia-release.apk');

let passed = 0;
function check(name, fn) {
  fn();
  passed += 1;
  console.log(`PASS: ${name}`);
}

const html = fs.readFileSync(path.join(WEB_DIR, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(WEB_DIR, 'styles.css'), 'utf8');
const js = fs.readFileSync(path.join(WEB_DIR, 'app.js'), 'utf8');
const dataJs = fs.readFileSync(path.join(WEB_DIR, 'data.js'), 'utf8');
const dbJs = fs.readFileSync(path.join(WEB_DIR, 'db.js'), 'utf8');

check('All 10 views exist in index.html', () => {
  const expected = ['home', 'dashboard', 'discover', 'eligibility', 'tracker', 'guides', 'login', 'register', 'saved', 'activities'];
  const actual = [...html.matchAll(/id="view-([^"]+)"/g)].map((m) => m[1]);
  for (const v of expected) {
    assert(actual.includes(v), `Missing view: ${v}`);
  }
});

check('Every data-nav target maps to an existing view', () => {
  const views = [...html.matchAll(/id="view-([^"]+)"/g)].map((m) => m[1]);
  const navs = [...html.matchAll(/data-nav="([^"]+)"/g)].map((m) => m[1]);
  const missing = [...new Set(navs.filter((n) => n && !views.includes(n)))];
  assert.strictEqual(missing.length, 0, `Missing views: ${missing.join(', ')}`);
});

check('Every getElementById reference in app.js exists', () => {
  const ids = [...js.matchAll(/getElementById\('([^']+)'\)/g)].map((m) => m[1]);
  const missing = [...new Set(ids.filter((id) => !html.includes(`id="${id}"`) && !js.includes(`id="${id}"`)))];
  assert.strictEqual(missing.length, 0, `Missing IDs: ${missing.join(', ')}`);
});

check('No duplicate IDs in index.html', () => {
  const ids = [...html.matchAll(/id="([^"]+)"/g)].map((m) => m[1]);
  const seen = new Set();
  const dupes = [];
  for (const id of ids) {
    if (seen.has(id)) dupes.push(id);
    seen.add(id);
  }
  assert.strictEqual(dupes.length, 0, `Duplicate IDs: ${dupes.join(', ')}`);
});

check('CSS braces are balanced', () => {
  const open = (css.match(/\{/g) || []).length;
  const close = (css.match(/\}/g) || []).length;
  assert.strictEqual(open, close, `Unbalanced braces: ${open} open vs ${close} close`);
});

check('PWA manifest.json is valid JSON with name & icon', () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(WEB_DIR, 'manifest.json'), 'utf8'));
  assert(manifest.name && manifest.short_name && Array.isArray(manifest.icons) && manifest.icons.length > 0);
});

check('Datasets and DB API are defined', () => {
  assert(dataJs.includes('EDUVIA_BENEFITS') && dataJs.includes('EDUVIA_DOCUMENTS') && dataJs.includes('EDUVIA_QUIZ'));
  assert(dbJs.includes('window.EduviaDB') && dbJs.includes('eduvia_database'));
});

check('Android assets/www matches eduvia web files', () => {
  for (const file of ['index.html', 'styles.css', 'data.js', 'db.js', 'app.js', 'manifest.json', 'icon.svg']) {
    assert(fs.existsSync(path.join(ANDROID_WWW, file)), `Missing Android asset: ${file}`);
    const a = fs.readFileSync(path.join(WEB_DIR, file));
    const b = fs.readFileSync(path.join(ANDROID_WWW, file));
    assert(a.equals(b), `Out-of-sync Android asset: ${file}`);
  }
});

check('Signed release APK exists and contains required entries', () => {
  assert(fs.existsSync(APK_PATH), 'APK file missing');
  const buf = fs.readFileSync(APK_PATH);
  assert(buf.length > 40000, `APK unexpectedly small: ${buf.length} bytes`);
  assert.strictEqual(buf[0], 0x50, 'Not a ZIP/APK header (P)');
  assert.strictEqual(buf[1], 0x4b, 'Not a ZIP/APK header (K)');
  const text = buf.toString('latin1');
  assert(text.includes('AndroidManifest.xml'), 'APK missing AndroidManifest.xml');
  assert(text.includes('classes.dex'), 'APK missing classes.dex');
  assert(text.includes('assets/www/index.html'), 'APK missing bundled web app index.html');
});

console.log(`\nALL ${passed} CHECKS PASSED.`);
