/* WorthMyTime: o card para os Stories, desenhado no navegador com a API de Canvas (1080 × 1920).
   Nada sai do aparelho: a imagem vai para o menu de compartilhar do sistema ou é baixada. Por padrão o card
   não mostra o preço, porque preço e horas juntos revelam quanto vale a hora (e o salário) de quem compartilha. */

const C = { bg: '#06525c', ink: '#f7f9f8', muted: '#c1d0d2', soft: '#205d66', bad: '#ffb4a8' };
const FONTS = ['400 120px Gabarito', '400 40px Figtree', '500 40px Figtree', '400 40px "DM Mono"'];

function wrap(ctx, text, maxWidth) {
  const lines = []; let line = '';
  for (const word of text.split(/\s+/)) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) { lines.push(line); line = word; } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

/** Desenha o card. `d`: { item, big, line, days, price } (price só quando a pessoa escolhe mostrar). */
export async function drawCard(canvas, d) {
  try { await Promise.all(FONTS.map((f) => document.fonts.load(f))); } catch { /* segue com a fonte do sistema */ }
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height, X = 96, MAX = W - X * 2;
  ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
  ctx.textBaseline = 'alphabetic';

  // marca
  ctx.fillStyle = C.ink; ctx.fillRect(X, 140, 72, 72);
  ctx.fillStyle = C.bg; ctx.font = '500 48px Gabarito'; ctx.textAlign = 'center'; ctx.fillText('W', X + 36, 194);
  ctx.textAlign = 'left'; ctx.fillStyle = C.ink; ctx.font = '500 44px Figtree'; ctx.fillText('WorthMyTime', X + 100, 192);

  // o que se compra
  let y = 470;
  ctx.fillStyle = C.muted; ctx.font = '400 48px Figtree';
  ctx.fillText('Quanto custa, em vida:', X, y);
  ctx.fillStyle = C.ink; ctx.font = '400 92px Gabarito';
  for (const l of wrap(ctx, d.item, MAX).slice(0, 2)) { y += 112; ctx.fillText(l, X, y); }
  if (d.price) { y += 84; ctx.fillStyle = C.muted; ctx.font = '400 56px "DM Mono"'; ctx.fillText(d.price, X, y); }

  // o número grande, encolhido até caber na largura
  y += 300;
  let size = 260;
  ctx.font = `400 ${size}px Gabarito`;
  while (ctx.measureText(d.big).width > MAX && size > 80) { size -= 8; ctx.font = `400 ${size}px Gabarito`; }
  ctx.fillStyle = C.bad; ctx.fillText(d.big, X - size * 0.04, y);
  ctx.fillStyle = C.ink; ctx.font = '400 52px Figtree';
  for (const l of wrap(ctx, d.line, MAX)) { y += 76; ctx.fillText(l, X, y); }

  // um ponto por dia de jornada, até 60
  y += 110;
  const days = Math.max(0, d.days), shown = Math.min(60, Math.ceil(days)), per = 12, gap = 74, r = 22;
  for (let k = 0; k < 60; k++) {
    const cx = X + r + (k % per) * gap, cy = y + Math.floor(k / per) * gap;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = k < shown ? C.ink : C.soft; ctx.fill();
  }
  y += 4 * gap + r + 72;
  ctx.fillStyle = C.muted; ctx.font = '400 40px Figtree';
  const dayWord = days >= 1.95 || days < 0.95 ? 'dias' : 'dia';
  const daysTxt = `${days.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} ${dayWord} de jornada${days > 60 ? ' (60 no quadro)' : ''}`;
  ctx.fillText(daysTxt, X, y);

  // rodapé
  ctx.fillStyle = C.ink; ctx.font = '500 44px Figtree'; ctx.fillText('Calcule as suas horas em', X, H - 200);
  const url = siteUrl();
  let us = 44; ctx.font = `400 ${us}px "DM Mono"`;
  while (ctx.measureText(url).width > MAX && us > 24) { us -= 2; ctx.font = `400 ${us}px "DM Mono"`; }
  ctx.fillStyle = C.muted; ctx.fillText(url, X, H - 136);
}

function siteUrl() {
  const local = !/^https?:$/.test(location.protocol) || /^(localhost|127\.|0\.0\.0\.0|\[::1\])/.test(location.hostname);
  return local ? 'github.com/igorgmnzmonte/WorthMyTime' : (location.host + location.pathname).replace(/\/(index\.html)?$/, '');
}

const toFile = (canvas) => new Promise((ok) => canvas.toBlob((b) => ok(new File([b], 'worthmytime-stories.png', { type: 'image/png' })), 'image/png'));

/** Liga o diálogo. `getData()` devolve { item, big, line, days, price } do resultado atual. */
export function setupShare(openBtn, getData) {
  const dlg = document.getElementById('share');
  const canvas = document.getElementById('share-canvas');
  const item = document.getElementById('share-item');
  const showPrice = document.getElementById('share-price');
  const send = document.getElementById('share-send');
  const saveBtn = document.getElementById('share-save');
  if (!dlg || !canvas || typeof dlg.showModal !== 'function') { openBtn.hidden = true; return; }

  let data = null;
  const redraw = () => drawCard(canvas, {
    ...data,
    item: item.value.trim() || item.placeholder,
    price: showPrice.checked ? data.price : ''
  });

  openBtn.addEventListener('click', () => {
    data = getData();
    if (!data) return;
    item.value = data.item || '';
    showPrice.checked = false;
    redraw();
    dlg.showModal();
  });
  item.addEventListener('input', redraw);
  item.addEventListener('keydown', (e) => { if (e.key === 'Enter') e.preventDefault(); });
  showPrice.addEventListener('change', redraw);

  // o menu de compartilhar do sistema, onde o navegador aceita arquivos (celulares, Safari, Edge)
  const probe = new File([new Blob()], 'x.png', { type: 'image/png' });
  send.hidden = !(navigator.canShare && navigator.canShare({ files: [probe] }));
  if (send.hidden) saveBtn.classList.replace('btn--secondary', 'btn--primary');
  send.addEventListener('click', async () => {
    const file = await toFile(canvas);
    try { await navigator.share({ files: [file], title: 'WorthMyTime' }); } catch { /* cancelado */ }
  });
  saveBtn.addEventListener('click', async () => {
    const file = await toFile(canvas);
    const url = URL.createObjectURL(file);
    const a = Object.assign(document.createElement('a'), { href: url, download: file.name });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
}
