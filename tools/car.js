/* A velocidade real do carro (Ivan Illich): quilômetros ÷ (horas dirigindo + horas trabalhando para pagá-lo). */
import { brl, num1, parse } from '../core/format.js';
import { carCost, realSpeed } from '../core/calc.js';
import { hourly, fmtTime } from './time.js';

const $ = (id) => document.getElementById(id);
const MAX = 60;                     // o mostrador vai de 0 a 60 km/h
const CX = 160, CY = 160, R = 130;
const point = (v, r = R) => {
  const a = Math.PI - (Math.min(MAX, Math.max(0, v)) / MAX) * Math.PI;
  return [CX + r * Math.cos(a), CY - r * Math.sin(a)];
};

export function mount(store) {
  const ids = ['car-value', 'car-km', 'car-kml', 'car-fuel', 'car-fixed', 'car-monthly', 'car-depr', 'car-speed'];
  const els = Object.fromEntries(ids.map((id) => [id, $(id)]));
  ids.forEach((id) => els[id].addEventListener('input', () => render(store.get())));

  function render(s) {
    const hw = hourly(s);
    const c = carCost({
      value: parse(els['car-value']), kmMonth: parse(els['car-km']), kmPerL: parse(els['car-kml']), fuel: parse(els['car-fuel']),
      fixedYear: parse(els['car-fixed']), monthly: parse(els['car-monthly']), depreciation: parse(els['car-depr']) / 100
    });
    const kmYear = parse(els['car-km']) * 12, traffic = parse(els['car-speed']);
    const drive = traffic > 0 ? kmYear / traffic : 0, work = hw ? c.total / hw : 0;
    const v = hw ? realSpeed(kmYear, drive, work) : 0;

    $('car-real').textContent = hw && kmYear ? `${num1(v)} km/h` : '—';
    $('car-line').textContent = hw && kmYear
      ? `contando ${num1(drive)} horas dirigindo e ${num1(work)} horas trabalhando por ano para pagar o carro.`
      : 'Preencha o salário no perfil e os quilômetros por mês.';
    $('car-total').textContent = brl(c.total, false);
    $('car-work').textContent = hw ? fmtTime(s, work) : '—';
    $('car-drive').textContent = `${num1(drive)} h`;

    // a composição do custo, numa barra empilhada
    const parts = [['fuel', c.fuel], ['depr', c.depreciation], ['fixed', c.fixed], ['monthly', c.monthly]];
    let x = 0;
    parts.forEach(([k, val]) => {
      const w = c.total ? (val / c.total) * 1000 : 0;
      const r = $(`car-bar-${k}`); r.setAttribute('x', x.toFixed(1)); r.setAttribute('width', w.toFixed(1)); x += w;
      $(`car-m-${k}`).textContent = brl(val, false);
    });

    // o ponteiro do mostrador
    const [nx, ny] = point(v, R - 26);
    const needle = $('car-needle');
    needle.setAttribute('x2', nx.toFixed(1)); needle.setAttribute('y2', ny.toFixed(1));
    const [tx, ty] = point(traffic, R);
    $('car-traffic').setAttribute('cx', tx.toFixed(1)); $('car-traffic').setAttribute('cy', ty.toFixed(1));
    $('car-gauge').setAttribute('aria-label', `Velocidade real de ${num1(v)} km/h, contra ${num1(traffic)} km/h no trânsito; a pé são 5 km/h e de bicicleta 15 km/h`);
  }
  store.subscribe(render);
  render(store.get());
}
