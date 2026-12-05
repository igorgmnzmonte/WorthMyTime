/* Lista de espera de 72 horas: anote a vontade de compra, espere três dias e decida.
   Cada desistência soma as horas de trabalho que a compra custaria nas "horas resgatadas". */
import { brl, parse, esc } from '../core/format.js';
import { waitStatus, leftText } from '../core/wait.js';
import { hourly, fmtTime } from './time.js';
import { REMOVE } from './subs.js';

const $ = (id) => document.getElementById(id);
const RING = 2 * Math.PI * 16;

export function mount(store) {
  const list = $('w-list'), nameEl = $('w-name'), priceEl = $('w-price'), err = $('w-err');

  function add() {
    const name = nameEl.value.trim(), price = parse(priceEl);
    if (!name || !(price > 0)) { err.hidden = false; (!name ? nameEl : priceEl).focus(); return; }
    err.hidden = true;
    const item = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), name: name.slice(0, 60), price, at: Date.now() };
    store.set({ wait: [...(store.get().wait || []), item] });
    nameEl.value = ''; priceEl.value = '';
    nameEl.focus();
  }
  $('w-add').addEventListener('click', add);
  [nameEl, priceEl].forEach((el) => el.addEventListener('keydown', (e) => { if (e.key === 'Enter') add(); }));

  list.addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const s = store.get(), item = s.wait.find((x) => x.id === b.dataset.id); if (!item) return;
    const rest = s.wait.filter((x) => x.id !== item.id);
    if (b.dataset.act === 'give-up') {
      const hw = hourly(s);
      const saved = s.saved || { hours: 0, money: 0, count: 0 };
      store.set({ wait: rest, saved: { hours: saved.hours + (hw ? item.price / hw : 0), money: saved.money + item.price, count: saved.count + 1 } });
    } else {
      store.set({ wait: rest });
    }
    (list.querySelector('[data-act]') || nameEl).focus();
  });

  function render(s) {
    const hw = hourly(s), now = Date.now(), items = s.wait || [];
    const ready = items.filter((x) => waitStatus(x, now).ready);
    $('w-count').textContent = `${items.length} na espera`;
    $('w-waiting').textContent = String(items.length - ready.length);
    $('w-ready').textContent = String(ready.length);
    const saved = s.saved || { hours: 0, money: 0, count: 0 };
    $('w-gaveup').textContent = String(saved.count);
    $('w-saved').textContent = saved.count ? fmtTime(s, saved.hours) : '0 horas';
    $('w-line').textContent = saved.count
      ? `resgatadas em ${saved.count} ${saved.count === 1 ? 'compra' : 'compras'} que você deixou de fazer, ${brl(saved.money)}.`
      : 'resgatadas até agora. Cada desistência soma aqui as horas que a compra custaria.';

    if (!items.length) {
      list.innerHTML = `<li class="wl-empty">
        <p><b>1.</b> Anote o que deu vontade de comprar e o preço.</p>
        <p><b>2.</b> Espere 72 horas. A vontade de impulso costuma passar.</p>
        <p><b>3.</b> Volte e decida: comprou, ou as horas voltam para você.</p></li>`;
      return;
    }
    list.innerHTML = items.map((x) => {
      const st = waitStatus(x, now), cost = hw ? fmtTime(s, x.price / hw) : brl(x.price);
      return `<li class="wl${st.ready ? ' is-ready' : ''}">
        <svg class="wl__ring" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="16"/><circle class="wl__val" cx="20" cy="20" r="16" stroke-dasharray="${(st.progress * RING).toFixed(1)} ${RING.toFixed(1)}" transform="rotate(-90 20 20)"/></svg>
        <div class="wl__main"><p class="wl__name">${esc(x.name)}</p>
          <p class="wl__meta">${brl(x.price)} · ${cost} · ${st.ready ? '<b>pronta para decidir</b>' : `faltam ${leftText(st.left)}`}</p></div>
        <div class="wl__acts">
          ${st.ready ? `<button type="button" class="wl__btn" data-act="bought" data-id="${x.id}">Comprei</button>` : ''}
          <button type="button" class="wl__btn wl__btn--good" data-act="give-up" data-id="${x.id}">Desisti</button>
          ${st.ready ? '' : `<button type="button" class="sub__remove" data-act="remove" data-id="${x.id}" aria-label="Tirar ${esc(x.name)} da lista">${REMOVE}</button>`}
        </div></li>`;
    }).join('');
  }
  store.subscribe(render);
  render(store.get());
  // o relógio da lista anda sozinho enquanto a página está aberta
  setInterval(() => { if (!document.hidden && (store.get().wait || []).length) render(store.get()); }, 60000);
}

