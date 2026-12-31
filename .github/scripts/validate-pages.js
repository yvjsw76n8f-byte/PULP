const fs = require('fs');
const pages = ['index.html', 'flavours.html', 'story.html'];
const required = [
  'assets/css/site.css',
  'assets/js/site.js',
  'class="top"',
  'class="pour-out"',
  'assets/References/',
];
const refs = [
  'assets/References/IMG_0904.jpeg',
  'assets/References/IMG_0906.jpeg',
  'assets/References/IMG_0909.jpeg',
];

for (const page of pages) {
  const source = fs.readFileSync(page, 'utf8');
  if (!/^<!DOCTYPE html>/i.test(source)) throw new Error(`${page}: missing doctype`);
  for (const needle of required) {
    if (!source.includes(needle)) throw new Error(`${page}: missing ${needle}`);
  }
  if ((source.match(/<svg/g) || []).length < 3) throw new Error(`${page}: expected brand SVG support art`);
}

for (const asset of refs) {
  if (!fs.existsSync(asset)) throw new Error(`Missing reference asset: ${asset}`);
}

const css = fs.readFileSync('assets/css/site.css', 'utf8');
const js = fs.readFileSync('assets/js/site.js', 'utf8');
for (const needle of ['prefers-reduced-motion', '.top--light', '.juice-cursor', '.flavour-photo', '.fruit-photo']) {
  if (!css.includes(needle)) throw new Error(`CSS: missing ${needle}`);
}
for (const needle of ['pourOut', 'ScrollTrigger', 'sessionStorage']) {
  if (!js.includes(needle)) throw new Error(`JS: missing ${needle}`);
}
console.log(`Validated ${pages.length} pages, ${refs.length} reference assets, ${css.length} CSS characters and ${js.length} JS characters.`);
