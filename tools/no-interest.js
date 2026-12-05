/* Os juros do "sem juros": a taxa embutida quando a loja dá desconto à vista, e se compensa parcelar. */
import { brl, num1, pct, parse } from '../core/format.js';
import { impliedRate, presentValue, yearly } from '../core/calc.js';
import { hourly, fmtTime } from './time.js';

const $ = (id) => document.getElementById(id);

export function mount(store) {
  const cashEl = $('sj-cash'), nEl = $('sj-n'), pmtEl = $('sj-pmt'), yieldEl = $('sj-yield'), upEl = $('sj-up');
  [cashEl, nEl, pmtEl, yieldEl].forEach((el) => el.addEventListener('input', () => render(store.get())));
  upEl.addEventListener('change', () => render(store.get()));

  function render(s) {
    const hw = hourly(s);
    const cash = parse(cashEl), n = Math.min(48, Math.max(1, Math.round(parse(nEl, 1)))), pmt = parse(pmtEl);
    const total = pmt * n, extra = total - cash, y = Math.max(0, parse(yieldEl) / 100);
    const pv = presentValue(pmt, y, n, upEl.checked), gain = pv - cash;
    const yieldTxt = `Rendendo ${pct(y * 100)} ao mês, as ${n} parcelas valem hoje ${brl(pv)}`;
    const chip = $('sj-chip'), verdict = $('sj-verdict');
    $('sj-cash-m').textContent = cash ? brl(cash) : 'R$ —';
    $('sj-total-m').textContent = total ? brl(total) : 'R$ —';
    const max = Math.max(cash, total) || 1;
    $('sj-cash-bar').style.width = `${Math.max(2, (cash / max) * 100)}%`;
    $('sj-total-bar').style.width = `${Math.max(2, (total / max) * 100)}%`;
    $('sj-cash-t').textContent = hw && cash ? fmtTime(s, cash / hw) : '—';
    $('sj-total-t').textContent = hw && total ? fmtTime(s, total / hw) : '—';

    if (!cash || !pmt) {
      chip.textContent = 'Faltam preços'; chip.className = 'w-chip w-chip--mid';
      $('sj-rate').textContent = '—'; $('sj-line').textContent = 'Digite o preço à vista e o valor de cada parcela.';
      ['sj-extra', 'sj-hours', 'sj-year'].forEach((id) => { $(id).textContent = '—'; });
      verdict.textContent = 'Pergunte sempre o preço à vista: é ele que mostra os juros.';
      return;
    }
    if (extra <= 0.005) {
      chip.textContent = 'Sem juros de verdade'; chip.className = 'w-chip';
      $('sj-rate').textContent = '0% ao mês';
      $('sj-line').textContent = extra < -0.005 ? `O parcelado sai ${brl(-extra)} mais barato que o à vista.` : 'O parcelado custa o mesmo que o à vista.';
      $('sj-extra').textContent = brl(0, false); $('sj-hours').textContent = '0 h'; $('sj-year').textContent = '0%';
      verdict.innerHTML = '<b class="good">Parcele.</b> Sem desconto à vista, o dinheiro rende enquanto as parcelas não vencem.';
      return;
    }
    const rate = impliedRate(cash, pmt, n, upEl.checked);
    chip.textContent = 'Juros escondidos'; chip.className = 'w-chip w-chip--bad';
    $('sj-rate').textContent = `${pct(rate * 100)} ao mês`;
    $('sj-line').textContent = `embutidos nas ${n} parcelas de ${brl(pmt)}.`;
    $('sj-extra').textContent = brl(extra, extra < 100);
    $('sj-hours').textContent = hw ? `${num1(extra / hw)} h` : '—';
    $('sj-year').textContent = pct(yearly(rate) * 100);
    verdict.innerHTML = gain > 0.005
      ? `<b>Pague à vista.</b> ${yieldTxt}: ${brl(gain)} a mais que o preço à vista.`
      : `<b class="good">Parcele.</b> ${yieldTxt}, ${brl(-gain)} a menos que o preço à vista.`;
  }
  store.subscribe(render);
  render(store.get());
}
