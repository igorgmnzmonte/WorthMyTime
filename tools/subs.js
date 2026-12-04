/* Assinaturas: as mensalidades marcadas, somadas em tempo de trabalho por ano. */
import { brl, num1, parse, esc } from '../core/format.js';
import { netSalary } from '../core/tax.js';
import { hourly, fmtTime, inUnit } from './time.js';

const $ = (id) => document.getElementById(id);
const GLYPH = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m17 2l4 4l-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14M7 22l-4-4l4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/></svg>';
export const REMOVE = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"/></svg>';

export function mount(store) {
  const list = $('subs-list'), nameEl = $('s-name'), priceEl = $('s-price'), err = $('s-err');

  function renderList(s) {
    list.innerHTML = s.subs.map((sub, i) => `
      <li class="sub">
        <input type="checkbox" id="sub-${i}" data-i="${i}" ${sub.on ? 'checked' : ''}>
        <span class="sub__tile">${sub.icon ? `<img src="assets/icons/${esc(sub.icon)}.svg" alt="" width="22" height="22" loading="lazy">` : GLYPH}</span>
        <label for="sub-${i}" class="sub__name">${esc(sub.name)}<span class="sub__time" data-sub-time="${i}"></span></label>
        <span class="sub__price">${brl(sub.price)}</span>
        <button type="button" class="sub__remove" data-rm="${i}" aria-label="Remover ${esc(sub.name)}">${REMOVE}</button>
      </li>`).join('');
  }

  const subs = () => store.get().subs.map((x) => ({ ...x }));
  list.addEventListener('change', (e) => {
    const i = e.target.dataset?.i; if (i == null) return;
    const next = subs(); next[i].on = e.target.checked; store.set({ subs: next });
  });
  list.addEventListener('click', (e) => {
    const b = e.target.closest('[data-rm]'); if (!b) return;
    const next = subs(); next.splice(+b.dataset.rm, 1); store.set({ subs: next });
  });

  function add() {
    const name = nameEl.value.trim(), price = parse(priceEl);
    if (!name || !(price > 0)) { err.hidden = false; (!name ? nameEl : priceEl).focus(); return; }
    err.hidden = true;
    store.set({ subs: [...subs(), { name: name.slice(0, 40), price, on: true }] });
    nameEl.value = ''; priceEl.value = '';
    nameEl.focus();
  }
  $('s-add').addEventListener('click', add);
  [nameEl, priceEl].forEach((el) => el.addEventListener('keydown', (e) => { if (e.key === 'Enter') add(); }));

  function render(s, keys) {
    // a lista só é refeita quando ela muda: assim o foco não se perde ao marcar uma caixa
    if (!keys || (keys.includes('subs') && list.children.length !== s.subs.length)) renderList(s);
    const hw = hourly(s), salary = netSalary(s);
    const on = s.subs.filter((x) => x.on);
    const monthly = on.reduce((t, x) => t + x.price, 0);
    $('s-count').textContent = `${on.length} ${on.length === 1 ? 'marcada' : 'marcadas'}`;
    list.querySelectorAll('[data-sub-time]').forEach((el) => {
      const sub = s.subs[el.dataset.subTime];
      el.textContent = hw && sub ? `${fmtTime(s, (sub.price * 12) / hw)} por ano` : '';
    });
    if (!hw) {
      $('s-time').textContent = '—'; $('s-line').textContent = 'Preencha o salário no seu perfil.';
      ['s-month', 's-days', 's-share'].forEach((id) => { $(id).textContent = '—'; });
      return;
    }
    const yearH = (monthly * 12) / hw;
    $('s-time').textContent = fmtTime(s, yearH);
    $('s-line').textContent = `por ano, ou ${brl(monthly * 12)} em mensalidades.`;
    $('s-month').textContent = `${num1(monthly / hw)} h`;
    $('s-days').textContent = num1(inUnit(s, yearH, 'dias'));
    $('s-share').textContent = `${num1((monthly / salary) * 100)}%`;
  }
  store.subscribe(render);
  render(store.get());
}
