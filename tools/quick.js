/* Calculadora rápida: um preço em horas, dias e meses, a parte do salário e o card para os Stories. */
import { brl, num1, parse } from '../core/format.js';
import { netSalary } from '../core/tax.js';
import { hourly, fmtTime, inUnit, dayLength } from './time.js';
import { setupShare } from './share.js';

const $ = (id) => document.getElementById(id);

export function mount(store) {
  const price = $('q-price');
  const chips = [...document.querySelectorAll('.chip[data-price]')];
  price.addEventListener('input', () => render(store.get()));
  chips.forEach((c) => c.addEventListener('click', () => { price.value = c.dataset.price; render(store.get()); }));

  function render(s) {
    const p = parse(price), hw = hourly(s), salary = netSalary(s);
    $('q-share').disabled = !p || !hw;
    if (!p || !hw) {
      $('q-result').textContent = '—';
      $('q-line').textContent = hw ? 'Digite um preço para ver o custo em tempo.' : 'Preencha o salário no seu perfil.';
      ['q-h', 'q-d', 'q-m'].forEach((id) => { $(id).textContent = '—'; });
      $('q-pct').textContent = '—'; $('q-ring').setAttribute('stroke-dasharray', '0 100');
      return;
    }
    const h = p / hw, share = (p / salary) * 100;
    $('q-pct').textContent = share >= 1000 ? `${Math.round(share / 100)}×` : `${Math.round(share)}%`;
    $('q-ring').setAttribute('stroke-dasharray', `${Math.min(100, share)} 100`);
    $('q-result').textContent = fmtTime(s, h);
    $('q-line').textContent = `da sua vida trabalhando para pagar ${brl(p)}.`;
    $('q-h').textContent = num1(inUnit(s, h, 'horas'));
    $('q-d').textContent = num1(inUnit(s, h, 'dias'));
    $('q-m').textContent = num1(inUnit(s, h, 'meses'));
  }

  setupShare($('q-share'), () => {
    const s = store.get(), p = parse(price), hw = hourly(s);
    if (!p || !hw) return null;
    const chip = chips.find((c) => +c.dataset.price === p);
    const h = p / hw;
    return { item: chip ? chip.textContent : '', big: fmtTime(s, h), line: 'da minha vida trabalhando para pagar.', days: h / dayLength(s), price: brl(p) };
  });

  store.subscribe(render);
  render(store.get());
}
