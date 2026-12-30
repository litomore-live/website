import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { AudioLines, Blocks, BookOpen, CodeXml, Monitor, PenTool, ShieldCheck } from 'lucide-react';
import { mkdir, writeFile } from 'node:fs/promises';
import { createCanvas, GlobalFonts, loadImage } from '@napi-rs/canvas';
import registry from '../src/projects.json' with { type: 'json' };

const ink = '#30203e';
const mint = '#b6eddb';
const pink = '#ffb9d4';
const purple = '#c5a6ff';
const fonts = {
  Brand: 'cherry-bomb-one-latin-400',
  Heading: 'inter-latin-800',
  Han: 'noto-sans-sc-chinese-simplified-700',
};
for (const [name, file] of Object.entries(fonts)) {
  const family = file.split(/-(latin|chinese)/)[0];
  if (!GlobalFonts.registerFromPath('node_modules/@fontsource/' + family + '/files/' + file + '-normal.woff2', name)) {
    throw new Error('Could not load ' + file);
  }
}

function titleLines(ctx, title, size) {
  ctx.font = size + 'px Heading, Han';
  const lines = [];
  let line = '';
  for (const word of title.match(/[a-zA-Z0-9./+#_-]+|./gu) ?? []) {
    const next = line + word;
    if (ctx.measureText(next).width > 675 && line) {
      lines.push(line.trim());
      line = '';
    }
    line += word;
  }
  lines.push(line.trim());
  if (size > 32 && (lines.length * size * 1.23 > 330 || lines.some(line => ctx.measureText(line).width > 675))) {
    return titleLines(ctx, title, size - 2);
  }
  const height = size * 1.23;
  lines.forEach((line, i) => ctx.fillText(line, 64, 330 + (i - (lines.length - 1) / 2) * height, 675));
}

const icons = {
  'simple-icons': Blocks, singlepath: PenTool, 'blivechat-say': AudioLines,
  'agent-discord-presence': Monitor, shields: ShieldCheck, website: CodeXml, notes: BookOpen,
};
function draw(ctx, avatar, note, project, icon) {
  function rect(x, y, w, h, color = ink) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  }
  function label(text, x, y, font, width) {
    ctx.fillStyle = ink;
    ctx.font = font;
    ctx.fillText(text, x, y, width);
  }
  rect(0, 0, 1200, 630, '#f5efff');
  for (let x = 0; x < 1200; x += 36) rect(x, 0, 1, 630, '#e7def7');
  for (let y = 0; y < 630; y += 36) rect(0, y, 1200, 1, '#e7def7');
  ctx.textBaseline = 'middle';
  label('LitoMore.live', 62, 87, '54px Brand', 390);
  label(note.date, 498, 87, '31px Heading', 230);
  rect(64, 139, 662, 4);
  ctx.fillStyle = ink;
  titleLines(ctx, note.title, 66);
  rect(65, 521, 56, 56);
  rect(69, 525, 48, 48, pink);
  ctx.drawImage(icon, 75, 531);
  label(project, 138, 552, '30px Heading, Han', 586);
  rect(786, 119, 364, 412);
  rect(774, 107, 364, 412);
  rect(781, 114, 350, 43, purple);
  rect(781, 164, 350, 348, mint);
  [pink, '#ffe483', mint].forEach((color, i) => {
    rect(796 + i * 28, 127, 17, 17);
    rect(800 + i * 28, 131, 9, 9, color);
  });
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(avatar, 782, 164, 348, 348);
  const heart = ['01100110', '11111111', '11111111', '01111110', '00111100', '00011000'];
  heart.forEach((row, y) => [...row].forEach((bit, x) => {
    if (bit === '1') rect(1070 + x * 11, 65 + y * 11, 11, 11);
  }));
  rect(1092, 76, 44, 33, pink);
  rect(1081, 87, 66, 11, pink);
  rect(1103, 109, 22, 11, pink);
}

export async function renderCards(content) {
  const avatar = await loadImage('public/art/streamer.webp');
  const badges = {};
  for (const [key, icon] of Object.entries(icons)) {
    const svg = renderToStaticMarkup(createElement(icon, { size: 36, color: ink }));
    badges[key] = await loadImage(Buffer.from(svg));
  }
  const canvas = createCanvas(1200, 630);
  for (const [locale, { notes }] of Object.entries(content)) {
    const dir = 'dist/social/' + locale;
    await mkdir(dir, { recursive: true });
    for (const note of notes) {
      const project = registry[note.projects[0]]?.name ?? (locale === 'en' ? 'Stream notes' : '直播笔记');
      draw(canvas.getContext('2d'), avatar, note, project, badges[note.projects[0]] ?? badges.notes);
      await writeFile(dir + '/' + note.date + '.png', await canvas.encode('png'));
    }
  }
}
