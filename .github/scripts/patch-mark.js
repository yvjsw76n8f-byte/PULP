const fs = require('fs');
const files = ['index.html', 'flavours.html', 'story.html'];
const regex = /  <symbol id="s-mark"[\s\S]*?  <\/symbol>\n\n  <symbol id="s-can"/;
const replacement = `  <symbol id="s-mark" viewBox="0 0 640 300">
    <g fill="none" stroke="var(--mk-1,#f1786f)" stroke-width="30" stroke-linecap="round" stroke-linejoin="round">
      <g transform="rotate(-2.4 110 150)">
        <path d="M52 48 L52 252"/><path d="M52 66 L104 66 C152 66 162 86 162 116 C162 146 142 160 104 160 L52 160"/>
      </g>
      <g transform="rotate(1.4 262 160)"><path d="M222 56 L222 224 C222 252 235 264 262 264 C289 264 302 252 302 224 L302 56"/></g>
      <g transform="rotate(-1.8 396 150)"><path d="M356 56 L356 250"/><path d="M356 250 L436 250"/></g>
      <g transform="rotate(2.6 545 150)"><path d="M490 48 L490 252"/><path d="M490 66 L542 66 C590 66 600 86 600 116 C600 146 580 160 542 160 L490 160"/></g>
    </g>
    <path d="M237 96 L287 76 L287 222 C287 244 276 251 262 251 C248 251 237 244 237 222 Z" fill="var(--mk-2,#c61d5c)"/>
    <path d="M247 112 L247 214" fill="none" stroke="#fff" stroke-opacity=".24" stroke-width="7" stroke-linecap="round"/>
    <path d="M302 54 C300 30 306 18 324 14" fill="none" stroke="var(--mk-3,#7c9a34)" stroke-width="8" stroke-linecap="round"/>
    <path d="M316 40 C318 16 340 2 368 6 C388 10 398 22 394 34 C376 46 342 48 316 40 Z" fill="var(--mk-3,#7c9a34)"/>
    <path d="M324 34 C344 20 366 14 388 18" fill="none" stroke="#e4f0a2" stroke-opacity=".55" stroke-width="4" stroke-linecap="round"/>
  </symbol>

  <symbol id="s-can"`;

for (const file of files) {
  const text = fs.readFileSync(file, 'utf8');
  const next = text.replace(regex, replacement);
  if (next === text) throw new Error(`No match in ${file}`);
  fs.writeFileSync(file, next);
}
console.log('Updated:', files.join(', '));
