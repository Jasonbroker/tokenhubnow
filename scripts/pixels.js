'use strict';

(() => {
  const { $, $$, copy, announce, t } = site;
  const studio = $('#lab');
  const grid = $('#grid');
  const canvas = $('#pixels');
  const undo = $('#undo-pixels');
  const clear = $('#clear-pixels');
  const hero = $('.hero');
  const mark = $('.ai-mark');
  // Show the pun without changing the studio's pixels, undo stack or share URL.
  let heartTimer;
  mark.disabled = false;
  mark.setAttribute('aria-description', t('把 AI 读成「爱」，送托奇一颗像素心', 'Send Toki a pixel heart'));
  mark.addEventListener('click', () => {
    clearTimeout(heartTimer);
    hero.classList.add('love');
    heartTimer = setTimeout(() => hero.classList.remove('love'), 1700);
  });
  const palettes = ['#ff681d', '#4cdbc3', '#69b7ff', '#ff8eb9'];
  const width = 16, height = 12;
  // Each 16-bit row is read left to right, most significant bit first.
  const presets = {
    smile: [0,0x0c30,0x0c30,0x0c30,0x0c30,0,0,0x4002,0x2004,0x1818,0x07e0,0],
    wink:  [0,0x0c00,0x0c00,0x0c38,0x0c44,0,0,0x4002,0x2004,0x1818,0x07e0,0],
    heart: [0x0000,0x1c38,0x3e7c,0x7ffe,0x7ffe,0x7ffe,0x3ffc,0x1ff8,0x0ff0,0x07e0,0x03c0,0],
    cat:   [0,0x2004,0x300c,0x3c3c,0x23c4,0x4002,0x4812,0xc182,0x4242,0xca52,0x2424,0x1ff8],
  };
  let rows = presets.smile.slice();
  let color = 0;
  let stroke;
  let activeCell = 0;
  let heroCanvas;
  const history = [];
  const cells = [];
  const cellMask = x => 1 << (width - 1 - x);
  const isOn = (x, y) => Boolean(rows[y] & cellMask(x));
  const hex = (n, places) => n.toString(16).padStart(places, '0');
  const encode = () => color + rows.map(row => hex(row, 4)).join('');
  // Carry the in-progress drawing across a language switch in this tab only.
  // Putting it into a public URL is reserved for the explicit Share action.
  const transferKey = 'tokenparty:language-drawing';
  let initial = new URL(location.href).searchParams.get('face');
  try {
    const draft = JSON.parse(sessionStorage.getItem(transferKey));
    sessionStorage.removeItem(transferKey);
    if (draft?.url === location.href) initial = draft.face;
  } catch { /* The editor also works with storage disabled. */ }
  $('#language').addEventListener('click', event => {
    if (!heroCanvas || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    try {
      sessionStorage.setItem(transferKey, JSON.stringify({url:event.currentTarget.href,face:encode()}));
    } catch { /* Allow navigation even if browser storage is unavailable. */ }
  });
  const shared = /^[0-3][0-9a-f]{48}$/i.test(initial ?? '');
  if (shared) {
    color = Number(initial[0]);
    rows = initial.slice(1).match(/.{4}/g).map(part => parseInt(part,16));
  }

  function saveStep() {
    history.push({rows:rows.slice(), color});
    if (history.length > 80) history.shift();
  }

  function paint(ctx, size, gutter) {
    ctx.clearRect(0,0,width * size,height * size);
    ctx.fillStyle = palettes[color];
    for (let y = 0; y < height; ++y) {
      for (let x = 0; x < width; ++x) {
        if (isOn(x,y)) ctx.fillRect(x * size,y * size,size - gutter,size - gutter);
      }
    }
  }

  function preview(onHero) {
    paint(canvas.getContext('2d'), 20, 2);
    if (onHero && !heroCanvas) {
      const cover = $('.preview-device .preview-face').cloneNode(false);
      heroCanvas = document.createElement('canvas');
      heroCanvas.width = canvas.width;
      heroCanvas.height = canvas.height;
      cover.setAttribute('aria-hidden', 'true');
      cover.append(heroCanvas);
      $('.hero-device').append(cover);
    }
    if (heroCanvas) paint(heroCanvas.getContext('2d'), 20, 2);
  }

  const swatches = $$('.colors button');
  const templates = $$('.presets button');
  function render(onHero = true) {
    studio.style.setProperty('--paint', palettes[color]);
    $('.hero-device').style.setProperty('--paint', palettes[color]);
    cells.forEach((button, i) => {
      const selected = String(isOn(i % width, Math.floor(i / width)));
      if (button.getAttribute('aria-selected') !== selected) button.setAttribute('aria-selected', selected);
    });
    templates.forEach(b => b.setAttribute('aria-pressed', String(presets[b.dataset.preset].every((r,i) => r === rows[i]))));
    swatches.forEach((b,i) => b.setAttribute('aria-pressed', String(i === color)));
    undo.disabled = history.length === 0;
    const empty = rows.every(r => r === 0);
    clear.disabled = empty;
    $('#save-png').disabled = empty;
    $('#save-c').disabled = empty;
    $('#share-pixels').disabled = empty;
    preview(onHero);
  }

  function focusCell(i) {
    cells[activeCell].tabIndex = -1;
    cells[i].tabIndex = 0;
    activeCell = i;
    cells[i].focus({preventScroll:true});
  }

  for (let y = 0; y < height; ++y) {
    const row = document.createElement('div');
    row.setAttribute('role', 'row');
    for (let x = 0; x < width; ++x) {
      const cell = document.createElement('button');
      cell.setAttribute('role','gridcell');
      cell.setAttribute('aria-label',t(`第 ${y+1} 行，第 ${x+1} 列`,`Row ${y+1}, column ${x+1}`));
      cell.tabIndex = cells.length ? -1 : 0;
      cell.addEventListener('click', e => {
        // Pointer strokes are applied on pointerdown. Native keyboard and
        // assistive technology clicks arrive without a pointer click count.
        if (e.detail) return;
        saveStep();
        rows[y] ^= cellMask(x);
        render();
      });
      cells.push(cell);
      row.append(cell);
    }
    grid.append(row);
  }

  grid.addEventListener('keydown', e => {
    const x = activeCell % width;
    const y = Math.floor(activeCell / width);
    const moves = {
      ArrowUp:y ? -width : 0, ArrowDown:y < height-1 ? width : 0,
      ArrowLeft:x ? -1 : 0, ArrowRight:x < width-1 ? 1 : 0,
      Home:-x, End:width-1-x,
    };
    if (Object.hasOwn(moves,e.key)) {
      e.preventDefault();
      focusCell(activeCell + moves[e.key]);
    }
  });

  function pointerCell(e) {
    const start = cells[0].getBoundingClientRect();
    const end = cells.at(-1).getBoundingClientRect();
    const x = Math.floor((e.clientX-start.left)/(end.right-start.left) * width);
    const y = Math.floor((e.clientY-start.top)/(end.bottom-start.top) * height);
    if (x >= 0 && x < width && y >= 0 && y < height) return {x,y};
  }

  function extend(next) {
    const {x,y,on} = stroke;
    const dx = next.x-x, dy = next.y-y;
    // Fast drags can step across several cells in a single pointer event.
    const steps = Math.max(1,Math.abs(dx),Math.abs(dy));
    for (let step = 1; step <= steps; step++) {
      const mask = cellMask(x + Math.round(dx*step/steps));
      const line = y + Math.round(dy*step/steps);
      rows[line] = on ? rows[line] | mask : rows[line] & ~mask;
    }
    Object.assign(stroke,next);
    render();
  }
  grid.addEventListener('pointerdown', e => {
    if (e.button !== 0 || stroke) return;
    const next = pointerCell(e);
    if (!next) return;
    e.preventDefault();
    focusCell(next.y * width + next.x);
    grid.setPointerCapture(e.pointerId);
    saveStep();
    stroke = {...next, id:e.pointerId, on:!isOn(next.x,next.y)};
    extend(next);
  });
  grid.addEventListener('pointermove', e => {
    if (stroke?.id !== e.pointerId) return;
    const next = pointerCell(e);
    if (next && (next.x !== stroke.x || next.y !== stroke.y)) extend(next);
  });
  for (const type of ['lostpointercapture', 'pointerup', 'pointercancel']) {
    grid.addEventListener(type,e => {if (e.pointerId === stroke?.id) stroke = undefined});
  }
  grid.addEventListener('contextmenu', e => e.preventDefault());

  templates.forEach(b => b.addEventListener('click', () => {
    if (b.getAttribute('aria-pressed') === 'true') return;
    saveStep();
    rows = presets[b.dataset.preset].slice();
    render();
  }));
  swatches.forEach((b,i) => {
    b.style.setProperty('--swatch', palettes[i]);
    b.addEventListener('click', () => {
      if (i === color) return;
      saveStep();
      color = i;
      render();
    });
  });
  undo.addEventListener('click', () => {
    if (!history.length) return;
    ({rows,color} = history.pop());
    render();
  });
  clear.addEventListener('click', () => {
    saveStep();
    rows.fill(0);
    render();
  });

  function download(blob, name) {
    if (!blob) {
      announce(t('未能生成文件，请再试一次。', 'Could not create the file. Please try again.'));
      return;
    }
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = name;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 10000);
  }
  $('#save-png').addEventListener('click', () => {
    const png = document.createElement('canvas');
    png.width = width * 64;
    png.height = height * 64;
    paint(png.getContext('2d'),64,0);
    png.toBlob(blob => download(blob,'toki-face.png'), 'image/png');
  });
  $('#save-c').addEventListener('click', () => {
    const data = rows.map(row => '  { 0x' + hex(row >> 8,2) + ', 0x' + hex(row & 255,2) + ' }').join(',\n');
    const rgb = parseInt(palettes[color].slice(1),16);
    const rgb565 = ((rgb >> 8) & 0xf800) | ((rgb >> 5) & 0x7e0) | ((rgb >> 3) & 0x1f);
    const header = `// TokenParty Pixel Studio | 1 bit per pixel, rows top down, MSB first.
#ifndef TOKI_FACE_H
#define TOKI_FACE_H
#include <stdint.h>

#define TOKI_WIDTH 16
#define TOKI_HEIGHT 12
#define TOKI_COLOR_RGB565 0x${hex(rgb565,4)}u

static const uint8_t toki_face[TOKI_HEIGHT][2] = {
${data}
};

static inline int toki_pixel(unsigned x, unsigned y) {
  return x < TOKI_WIDTH && y < TOKI_HEIGHT &&
    (toki_face[y][x / 8u] & (0x80u >> (x % 8u)));
}
#endif
`;
    download(new Blob([header],{type:'text/plain;charset=utf-8'}),'toki-face.h');
  });
  $('#share-pixels').addEventListener('click', () => {
    const url = new URL(location.href);
    url.searchParams.set('face',encode());
    url.hash = 'lab';
    copy(url.href,t('表情链接已复制，打开就能接着画。','Design link copied. Open it to keep drawing.'));
  });
  render(shared);
})();
