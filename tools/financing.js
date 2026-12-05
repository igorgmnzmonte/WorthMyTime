/* Financiamento: Tabela Price ou SAC, o tempo que paga o bem e o que fica com o banco. */
import { brl, parse } from '../core/format.js';
import { price, sac } from '../core/calc.js';
import { hourly, fmtTime } from './time.js';

const $ = (id) => document.getElementById(id);

export function mount(store) {
  const cashEl = $('f-cash'), downEl = $('f-down'), nEl = $('f-n'), rateEl = $('f-rate'), sysEl = $('f-sys');
  [cashEl, downEl, nEl, rateEl].forEach((el) => el.addEventListener('input', () => render(store.get())));
  sysEl.addEventListener('change', () => render(store.get()));

  function render(s) {
    const hw = hourly(s);
    const cash = parse(cashEl), down = Math.min(parse(downEl), cash);
    const n = Math.min(480, Math.max(1, Math.round(parse(nEl, 1)))), r = Math.max(0, parse(rateEl) / 100);
    const principal = Math.max(0, cash - down);
    const isSac = sysEl.value === 'sac';
    const pr = price(principal, r, n), sc = sac(principal, r, n);
    const plan = isSac ? sc : pr;
    const total = plan.total + down, interest = Math.max(0, total - cash);

    $('f-pmt').textContent = plan.first ? brl(plan.first) : '—';
    $('f-m-cash').textContent = brl(cash);
    $('f-m-total').textContent = brl(total);
    $('f-m-int').textContent = brl(interest);
    const share = total > 0 ? (interest / total) * 1000 : 0;
    $('f-bar-bad').setAttribute('x', String(1000 - share));
    $('f-bar-bad').setAttribute('width', String(share));
    // as primeiras parcelas: juros do mês sobre o saldo, o resto abate a dívida
    $('f-sched').innerHTML = plan.rows.slice(0, 3).map((row) =>
      `<tr><th scope="row">${row.k} de ${n}</th><td>${brl(row.interest)}</td><td>${brl(row.amort)}</td><td>${brl(row.balance)}</td><td>${hw ? fmtTime(s, row.interest / hw, 'horas') : '—'}</td></tr>`).join('');

    const diff = pr.interest - sc.interest, v = $('f-verdict');
    if (!principal || diff < 0.5) v.textContent = 'Sem juros ou numa parcela só, Price e SAC dão o mesmo valor.';
    else if (isSac) v.innerHTML = `No SAC a parcela começa em ${brl(sc.first)} e cai até ${brl(sc.last)}. Pela Price, os juros seriam <b>${brl(diff)} maiores</b>${hw ? `: ${fmtTime(s, diff / hw)} a mais da sua vida` : ''}.`;
    else v.innerHTML = `No SAC, os juros caem para ${brl(sc.interest)}: <b>${hw ? `${fmtTime(s, diff / hw)} a menos` : `${brl(diff)} a menos`}</b> da sua vida. A primeira parcela sobe para ${brl(sc.first)}.`;

    if (!hw || !cash) { ['f-t-cash', 'f-t-total', 'f-t-int'].forEach((id) => { $(id).textContent = '—'; }); return; }
    $('f-t-cash').textContent = fmtTime(s, cash / hw);
    $('f-t-total').textContent = fmtTime(s, total / hw);
    $('f-t-int').textContent = fmtTime(s, interest / hw);
  }
  store.subscribe(render);
  render(store.get());
}
