const fs = require('fs');
const pages = ['index.html', 'flavours.html', 'story.html'];
const required = [
  'assets/css/site.css',
  'assets/js/site.js',
  'id="s-mark"',
  'id="s-can"',
  'id="s-bottle"',
  'class="top"',
  'class="pour-out"',
];

for (const page of pages) {
  const source = fs.readFileSync(page, 'utf8');
  if (!/^<!DOCTYPE html>/i.test(source)) throw new Error(`${page}: missing doctype`);
  for (const needle of required) {
    if (!source.includes(needle)) throw new Error(`${page}: missing ${needle}`);
  }
  if ((source.match(/<svg/g) || []).length < 5) throw new Error(`${page}: expected brand SVG art`);
}

const css = fs.readFileSync('assets/css/site.css', 'utf8');
const js = fs.readFileSync('assets/js/site.js', 'utf8');
for (const needle of ['prefers-reduced-motion', '.top--light', '.juice-cursor']) {
  if (!css.includes(needle)) throw new Error(`CSS: missing ${needle}`);
}
for (const needle of ['pourOut', 'ScrollTrigger', 'sessionStorage']) {
  if (!js.includes(needle)) throw new Error(`JS: missing ${needle}`);
}
console.log(`Validated ${pages.length} pages, ${css.length} CSS characters and ${js.length} JS characters.`);
