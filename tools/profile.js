/* O perfil: salário (líquido ou bruto CLT), trajeto, escala, horas por dia e unidade. Vale para a página toda. */
import { brl, parse } from '../core/format.js';
import { takeHome, YEAR } from '../core/tax.js';
import { workDays } from '../core/calc.js';
import { hourly } from './time.js';

const $ = (id) => document.getElementById(id);

export function mount(store) {
  const salary = $('p-salary'), type = $('p-salary-type'), commute = $('p-commute'), scale = $('p-scale'), hours = $('p-hours');
  const unitBtns = [...document.querySelectorAll('[data-unit]')];

  const s0 = store.get();
  salary.value = s0.salary; type.value = s0.salaryType || 'net'; commute.value = s0.commute || 0;
  scale.value = s0.scale; hours.value = s0.hours;

  salary.addEventListener('input', () => store.set({ salary: parse(salary) }));
  type.addEventListener('change', () => store.set({ salaryType: type.value }));
  commute.addEventListener('input', () => store.set({ commute: Math.max(0, parse(commute)) }));
  scale.addEventListener('change', () => store.set({ scale: scale.value }));
  hours.addEventListener('input', () => store.set({ hours: parse(hours, 8) }));
  unitBtns.forEach((b) => b.addEventListener('click', () => store.set({ unit: b.dataset.unit })));
  // setas do teclado dentro do grupo de unidades
  document.querySelector('.seg')?.addEventListener('keydown', (e) => {
    if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    const i = unitBtns.findIndex((b) => b.dataset.unit === store.get().unit);
    const next = unitBtns[(i + (e.key === 'ArrowRight' ? 1 : unitBtns.length - 1)) % unitBtns.length];
    store.set({ unit: next.dataset.unit }); next.focus(); e.preventDefault();
  });

  function render(s) {
    unitBtns.forEach((b) => {
      const on = b.dataset.unit === s.unit;
      b.setAttribute('aria-checked', String(on));
      b.tabIndex = on ? 0 : -1;
    });
    const hw = hourly(s);
    $('profile-rate').textContent = hw ? `${brl(hw)} / hora` : 'Sem salário';
    const days = workDays(s.scale), h = s.hours > 0 ? s.hours : 8;
    const work = Math.round(days * h), trip = Math.round((days * (s.commute || 0)) / 60);
    const parts = [];
    if (s.salaryType !== 'net' && s.salary > 0) {
      const t = takeHome(s.salary, s.salaryType === 'gross-vt');
      parts.push(`Líquido estimado: ${brl(t.net)} (INSS ${brl(t.inss)}, IR ${brl(t.irrf)}${t.vt ? `, vale-transporte ${brl(t.vt)}` : ''}; tabelas de ${YEAR}).`);
    }
    parts.push(trip
      ? `${work} horas de trabalho e ${trip} de trajeto por mês na ${s.scale}. Sem o trajeto, a hora valeria ${brl(hourly({ ...s, commute: 0 }))}.`
      : `${work} horas de trabalho por mês na ${s.scale}. Preencha o trajeto para ver a sua hora real.`);
    $('profile-note').textContent = parts.join(' ');
  }
  store.subscribe(render);
  render(store.get());
}
