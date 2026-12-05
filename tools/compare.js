/* Comparação com os EUA: o mesmo produto em horas de trabalho aqui e lá. */
import { brl, usd, num1, parse } from '../core/format.js';
import { hourly, fmtTime } from './time.js';

const $ = (id) => document.getElementById(id);
const PRODUCTS = {
  iphone: { br: 7299, us: 999 },
  ps5: { br: 3900, us: 499 },
  nike: { br: 800, us: 115 },
  bigmac: { br: 35, us: 9 }
};

export function mount(store) {
  const product = $('c-product'), wage = $('c-wage'), cBr = $('c-br'), cUs = $('c-us');
  const custom = document.querySelectorAll('[data-custom]');
  product.addEventListener('change', () => {
    custom.forEach((f) => { f.hidden = product.value !== 'custom'; });
    render(store.get());
  });
  [wage, cBr, cUs].forEach((el) => el.addEventListener('input', () => render(store.get())));

  function render(s) {
    const hw = hourly(s);
    $('c-rate').textContent = hw ? `Sua hora: ${brl(hw)}` : 'Sem salário';
    const isCustom = product.value === 'custom';
    const pBr = isCustom ? parse(cBr) : PRODUCTS[product.value].br;
    const pUs = isCustom ? parse(cUs) : PRODUCTS[product.value].us;
    const w = parse(wage, 15) || 15;
    $('c-br-price').textContent = pBr ? brl(pBr, false) : 'R$ —';
    $('c-us-price').textContent = pUs ? usd(pUs) : 'US$ —';
    if (!hw || !pBr || !pUs) {
      $('c-br-time').textContent = '—'; $('c-us-time').textContent = '—';
      $('c-br-bar').style.width = '0%'; $('c-us-bar').style.width = '0%';
      $('c-verdict').textContent = hw ? 'Digite os dois preços para comparar.' : 'Preencha o salário no seu perfil.';
      return;
    }
    // do lado americano, a unidade "dias" e "meses" usa a mesma jornada do seu perfil
    const brH = pBr / hw, usH = pUs / w, max = Math.max(brH, usH);
    $('c-br-time').textContent = fmtTime(s, brH);
    $('c-us-time').textContent = fmtTime(s, usH);
    $('c-br-bar').style.width = `${Math.max(2, (brH / max) * 100)}%`;
    $('c-us-bar').style.width = `${Math.max(2, (usH / max) * 100)}%`;
    const mult = brH / usH, v = $('c-verdict');
    if (mult > 1.05) v.innerHTML = `Você trabalha <b>${num1(mult)} vezes mais</b> que um americano pelo mesmo item.`;
    else if (mult < 0.95) v.innerHTML = `Aqui você trabalha <b>menos</b> que um americano: ${num1(1 / mult)} vezes menos.`;
    else v.innerHTML = 'O esforço é <b>praticamente o mesmo</b> nos dois países.';
  }
  store.subscribe(render);
  render(store.get());
}
