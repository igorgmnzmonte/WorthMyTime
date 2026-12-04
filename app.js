/* WorthMyTime: a interface das ferramentas. Sem dependências; a matemática fica em core/calc.js.
 O perfil (salário, trajeto, escala, horas por dia, unidade) vale para a página toda e fica salvo no localStorage,
 assim como a lista de assinaturas. */
import { monthlyHours as mh, hourly as hr, dayHours, price, sac, impliedRate, presentValue, yearly } from './core/calc.js';
import { setupShare } from './share.js';

const $ = (id) => document.getElementById(id);
const STORE = 'worthmytime:v2';

const brl = (v, cents = true) => 'R$ ' + v.toLocaleString('pt-BR', cents
  ? { minimumFractionDigits: 2, maximumFractionDigits: 2 }
  : { maximumFractionDigits: 0 });
const usd = (v) => 'US$ ' + v.toLocaleString('pt-BR', { maximumFractionDigits: 2 });
const num1 = (v) => v.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const parse = (el, fallback = 0) => {
  const v = parseFloat(String(el.value).replace(',', '.'));
  return Number.isFinite(v) ? v : fallback;
};

/* ------------------------------------------------------------ estado */
const DEFAULT_SUBS = [
  { name: 'Netflix', price: 55.90, on: true, icon: 'netflix' },
  { name: 'Spotify', price: 21.90, on: true, icon: 'spotify' },
  { name: 'Amazon Prime', price: 19.90, on: true },
  { name: 'Disney+', price: 33.90, on: true }
];

let state = { salary: 3000, commute: 0, scale: '5x2', hours: 8, unit: 'horas', subs: DEFAULT_SUBS };
try {
  const saved = JSON.parse(localStorage.getItem(STORE) || 'null');
  if (saved && typeof saved === 'object') state = { ...state, ...saved };
} catch { /* sem armazenamento: segue com o padrão */ }
const save = () => { try { localStorage.setItem(STORE, JSON.stringify(state)); } catch { /* ignora */ } };

/* ------------------------------------------------------------ perfil */
const monthlyHours = () => mh(state);
const hourly = () => hr(state);
const pct = (v) => `${v.toLocaleString('pt-BR', { minimumFractionDigits: v < 10 ? 2 : 1, maximumFractionDigits: v < 10 ? 2 : 1 })}%`;

const UNIT_WORD = { horas: ['hora', 'horas'], dias: ['dia', 'dias'], meses: ['mês', 'meses'] };
const inUnit = (hours, unit = state.unit) => {
  if (unit === 'meses') return hours / monthlyHours();
  if (unit === 'dias') return hours / dayHours(state);
  return hours;
};
const fmtTime = (hours, unit = state.unit) => {
  const v = inUnit(hours, unit);
  const [one, many] = UNIT_WORD[unit];
  return `${num1(v)} ${Math.abs(v - 1) < 0.05 ? one : many}`;
};

const pSalary = $('p-salary'), pCommute = $('p-commute'), pScale = $('p-scale'), pHours = $('p-hours');
const unitBtns = document.querySelectorAll('[data-unit]');

function syncProfileInputs() {
  pSalary.value = state.salary;
  pCommute.value = state.commute || 0;
  pScale.value = state.scale;
  pHours.value = state.hours;
  unitBtns.forEach((b) => b.setAttribute('aria-checked', String(b.dataset.unit === state.unit)));
}

function renderProfile() {
  const hw = hourly();
  $('profile-rate').textContent = hw ? `${brl(hw)} / hora` : 'Sem salário';
  $('c-rate').textContent = hw ? `Sua hora: ${brl(hw)}` : 'Sem salário';
  const work = monthlyHours() - (state.commute > 0 ? (monthlyHours() * (state.commute / 60)) / dayHours(state) : 0);
  $('profile-note').textContent = state.commute > 0
    ? `${Math.round(work)} horas de trabalho e ${Math.round(monthlyHours() - work)} de trajeto por mês na escala ${state.scale}. Sem o trajeto, a hora valeria ${brl(hr({ ...state, commute: 0 }))}.`
    : `${Math.round(work)} horas de trabalho por mês na escala ${state.scale}. Preencha o trajeto para ver a sua hora real.`;
}

pSalary.addEventListener('input', () => { state.salary = parse(pSalary); update(); });
pCommute.addEventListener('input', () => { state.commute = Math.max(0, parse(pCommute)); update(); });
pScale.addEventListener('change', () => { state.scale = pScale.value; update(); });
pHours.addEventListener('input', () => { state.hours = parse(pHours, 8); update(); });
unitBtns.forEach((b) => b.addEventListener('click', () => { state.unit = b.dataset.unit; update(); }));
// setas do teclado dentro do grupo de unidades
document.querySelector('.seg')?.addEventListener('keydown', (e) => {
  if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
  const list = [...unitBtns];
  const i = list.findIndex((b) => b.dataset.unit === state.unit);
  const next = list[(i + (e.key === 'ArrowRight' ? 1 : list.length - 1)) % list.length];
  state.unit = next.dataset.unit; update(); next.focus(); e.preventDefault();
});

/* ------------------------------------------------------------ 1. calculadora rápida */
const qPrice = $('q-price');
qPrice.addEventListener('input', renderQuick);
document.querySelectorAll('.chip[data-price]').forEach((c) => c.addEventListener('click', () => {
  qPrice.value = c.dataset.price; renderQuick();
}));

function renderQuick() {
  const price = parse(qPrice), hw = hourly();
  $('q-share').disabled = !price || !hw;
  if (!price || !hw) {
    $('q-result').textContent = '—';
    $('q-line').textContent = hw ? 'Digite um preço para ver o custo em tempo.' : 'Preencha o salário no seu perfil.';
    ['q-h', 'q-d', 'q-m'].forEach((id) => { $(id).textContent = '—'; });
    $('q-pct').textContent = '—'; $('q-ring').setAttribute('stroke-dasharray', '0 100');
    return;
  }
  const h = price / hw;
  const share = (price / state.salary) * 100;
  $('q-pct').textContent = share >= 1000 ? `${Math.round(share / 100)}×` : `${Math.round(share)}%`;
  $('q-ring').setAttribute('stroke-dasharray', `${Math.min(100, share)} 100`);
  $('q-result').textContent = fmtTime(h);
  $('q-line').textContent = `da sua vida trabalhando para pagar ${brl(price)}.`;
  $('q-h').textContent = num1(inUnit(h, 'horas'));
  $('q-d').textContent = num1(inUnit(h, 'dias'));
  $('q-m').textContent = num1(inUnit(h, 'meses'));
}

/* ------------------------------------------------------------ 2. comparação com os EUA */
const PRODUCTS = {
  iphone: { br: 7299, us: 999 },
  ps5: { br: 3900, us: 499 },
  nike: { br: 800, us: 115 },
  bigmac: { br: 35, us: 9 }
};
const cProduct = $('c-product'), cWage = $('c-wage'), cBr = $('c-br'), cUs = $('c-us');
const customFields = document.querySelectorAll('[data-custom]');
cProduct.addEventListener('change', () => {
  customFields.forEach((f) => { f.hidden = cProduct.value !== 'custom'; });
  renderCompare();
});
[cWage, cBr, cUs].forEach((el) => el.addEventListener('input', renderCompare));

function renderCompare() {
  const hw = hourly();
  const custom = cProduct.value === 'custom';
  const pBr = custom ? parse(cBr) : PRODUCTS[cProduct.value].br;
  const pUs = custom ? parse(cUs) : PRODUCTS[cProduct.value].us;
  const wage = parse(cWage, 15) || 15;
  $('c-br-price').textContent = pBr ? brl(pBr, false) : 'R$ —';
  $('c-us-price').textContent = pUs ? usd(pUs) : 'US$ —';
  if (!hw || !pBr || !pUs) {
    $('c-br-time').textContent = '—'; $('c-us-time').textContent = '—';
    $('c-br-bar').style.width = '0%'; $('c-us-bar').style.width = '0%';
    $('c-verdict').textContent = hw ? 'Digite os dois preços para comparar.' : 'Preencha o salário no seu perfil.';
    return;
  }
  const brH = pBr / hw, usH = pUs / wage, max = Math.max(brH, usH);
  $('c-br-time').textContent = fmtTime(brH);
  $('c-us-time').textContent = fmtTime(usH);
  $('c-br-bar').style.width = `${Math.max(2, (brH / max) * 100)}%`;
  $('c-us-bar').style.width = `${Math.max(2, (usH / max) * 100)}%`;
  const mult = brH / usH;
  const v = $('c-verdict');
  if (mult > 1.05) v.innerHTML = `Você trabalha <b>${num1(mult)} vezes mais</b> que um americano pelo mesmo item.`;
  else if (mult < 0.95) v.innerHTML = `Aqui você trabalha <b>menos</b> que um americano: ${num1(1 / mult)} vezes menos.`;
  else v.innerHTML = 'O esforço é <b>praticamente o mesmo</b> nos dois países.';
}

/* ------------------------------------------------------------ 3. financiamento (Price ou SAC) */
const fCash = $('f-cash'), fDown = $('f-down'), fN = $('f-n'), fRate = $('f-rate'), fSys = $('f-sys');
[fCash, fDown, fN, fRate].forEach((el) => el.addEventListener('input', renderFinancing));
fSys.addEventListener('change', renderFinancing);

function renderFinancing() {
  const hw = hourly();
  const cash = parse(fCash), down = Math.min(parse(fDown), cash);
  const n = Math.min(480, Math.max(1, Math.round(parse(fN, 1)))), r = Math.max(0, parse(fRate) / 100);
  const principal = Math.max(0, cash - down);
  const isSac = fSys.value === 'sac';
  const pr = price(principal, r, n), sc = sac(principal, r, n);
  const plan = isSac ? sc : pr;
  const total = plan.total + down;
  const interest = Math.max(0, total - cash);

  $('f-pmt').textContent = plan.first ? brl(plan.first) : '—';
  $('f-m-cash').textContent = brl(cash);
  $('f-m-total').textContent = brl(total);
  $('f-m-int').textContent = brl(interest);
  const share = total > 0 ? (interest / total) * 1000 : 0;
  $('f-bar-bad').setAttribute('x', String(1000 - share));
  $('f-bar-bad').setAttribute('width', String(share));
  // as primeiras parcelas: juros do mês sobre o saldo, o resto abate a dívida
  $('f-sched').innerHTML = plan.rows.slice(0, 3).map((row) =>
    `<tr><th scope="row">${row.k} de ${n}</th><td>${brl(row.interest)}</td><td>${brl(row.amort)}</td><td>${brl(row.balance)}</td><td>${hw ? fmtTime(row.interest / hw, 'horas') : '—'}</td></tr>`).join('');

  // a comparação entre os dois sistemas
  const diff = pr.interest - sc.interest;
  const v = $('f-verdict');
  if (!principal || diff < 0.5) v.textContent = 'Sem juros ou numa parcela só, Price e SAC dão o mesmo valor.';
  else if (isSac) v.innerHTML = `No SAC a parcela começa em ${brl(sc.first)} e cai até ${brl(sc.last)}. Pela Price, os juros seriam <b>${brl(diff)} maiores</b>${hw ? `: ${fmtTime(diff / hw)} a mais da sua vida` : ''}.`;
  else v.innerHTML = `No SAC, os juros caem para ${brl(sc.interest)}: <b>${hw ? `${fmtTime(diff / hw)} a menos` : `${brl(diff)} a menos`}</b> da sua vida. A primeira parcela sobe para ${brl(sc.first)}.`;

  if (!hw || !cash) {
    ['f-t-cash', 'f-t-total', 'f-t-int'].forEach((id) => { $(id).textContent = '—'; });
    return;
  }
  $('f-t-cash').textContent = fmtTime(cash / hw);
  $('f-t-total').textContent = fmtTime(total / hw);
  $('f-t-int').textContent = fmtTime(interest / hw);
}

/* ------------------------------------------------------------ 3b. os juros do "sem juros" */
const sjCash = $('sj-cash'), sjN = $('sj-n'), sjPmt = $('sj-pmt'), sjYield = $('sj-yield'), sjUp = $('sj-up');
[sjCash, sjN, sjPmt, sjYield].forEach((el) => el.addEventListener('input', renderNoInterest));
sjUp.addEventListener('change', renderNoInterest);

function renderNoInterest() {
  const hw = hourly();
  const cash = parse(sjCash), n = Math.min(48, Math.max(1, Math.round(parse(sjN, 1)))), pmt = parse(sjPmt);
  const total = pmt * n, extra = total - cash, y = Math.max(0, parse(sjYield) / 100);
  const pv = presentValue(pmt, y, n, sjUp.checked), gain = pv - cash;
  const yieldTxt = `Rendendo ${pct(y * 100)} ao mês, as ${n} parcelas valem hoje ${brl(pv)}`;
  const chip = $('sj-chip'), verdict = $('sj-verdict');
  $('sj-cash-m').textContent = cash ? brl(cash) : 'R$ —';
  $('sj-total-m').textContent = total ? brl(total) : 'R$ —';
  const max = Math.max(cash, total) || 1;
  $('sj-cash-bar').style.width = `${Math.max(2, (cash / max) * 100)}%`;
  $('sj-total-bar').style.width = `${Math.max(2, (total / max) * 100)}%`;
  $('sj-cash-t').textContent = hw && cash ? fmtTime(cash / hw) : '—';
  $('sj-total-t').textContent = hw && total ? fmtTime(total / hw) : '—';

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
    verdict.innerHTML = `<b class="good">Parcele.</b> Sem desconto à vista, o dinheiro rende enquanto as parcelas não vencem.`;
    return;
  }
  const rate = impliedRate(cash, pmt, n, sjUp.checked);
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

/* ------------------------------------------------------------ 4. assinaturas */
const GLYPH = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m17 2l4 4l-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14M7 22l-4-4l4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/></svg>';
const REMOVE = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"/></svg>';
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const list = $('subs-list');

function renderSubsList() {
  list.innerHTML = state.subs.map((s, i) => `
    <li class="sub">
      <input type="checkbox" id="sub-${i}" data-i="${i}" ${s.on ? 'checked' : ''}>
      <span class="sub__tile">${s.icon ? `<img src="assets/icons/${esc(s.icon)}.svg" alt="" width="22" height="22">` : GLYPH}</span>
      <label for="sub-${i}" class="sub__name">${esc(s.name)}<span class="sub__time" data-sub-time="${i}"></span></label>
      <span class="sub__price">${brl(s.price)}</span>
      <button type="button" class="sub__remove" data-rm="${i}" aria-label="Remover ${esc(s.name)}">${REMOVE}</button>
    </li>`).join('');
}

list.addEventListener('change', (e) => {
  const i = e.target.dataset?.i; if (i == null) return;
  state.subs[i].on = e.target.checked; renderSubs(); save();
});
list.addEventListener('click', (e) => {
  const b = e.target.closest('[data-rm]'); if (!b) return;
  state.subs.splice(+b.dataset.rm, 1); renderSubsList(); renderSubs(); save();
});

$('s-add').addEventListener('click', addSub);
[$('s-name'), $('s-price')].forEach((el) => el.addEventListener('keydown', (e) => { if (e.key === 'Enter') addSub(); }));
function addSub() {
  const name = $('s-name').value.trim(), price = parse($('s-price'));
  const err = $('s-err');
  if (!name || !(price > 0)) {
    err.hidden = false;
    (!name ? $('s-name') : $('s-price')).focus();
    return;
  }
  err.hidden = true;
  state.subs.push({ name: name.slice(0, 40), price, on: true });
  $('s-name').value = ''; $('s-price').value = '';
  renderSubsList(); renderSubs(); save();
  $('s-name').focus();
}

function renderSubs() {
  const hw = hourly();
  const on = state.subs.filter((s) => s.on);
  const monthly = on.reduce((t, s) => t + s.price, 0);
  $('s-count').textContent = `${on.length} ${on.length === 1 ? 'marcada' : 'marcadas'}`;
  document.querySelectorAll('[data-sub-time]').forEach((el) => {
    const s = state.subs[el.dataset.subTime];
    el.textContent = hw && s ? `${fmtTime((s.price * 12) / hw)} por ano` : '';
  });
  if (!hw) {
    $('s-time').textContent = '—'; $('s-line').textContent = 'Preencha o salário no seu perfil.';
    ['s-month', 's-days', 's-share'].forEach((id) => { $(id).textContent = '—'; });
    return;
  }
  const yearH = (monthly * 12) / hw;
  $('s-time').textContent = fmtTime(yearH);
  $('s-line').textContent = `por ano, ou ${brl(monthly * 12)} em mensalidades.`;
  $('s-month').textContent = `${num1(monthly / hw)} h`;
  $('s-days').textContent = num1(inUnit(yearH, 'dias'));
  $('s-share').textContent = `${num1((monthly / state.salary) * 100)}%`;
}

/* ------------------------------------------------------------ tudo junto */
function update() {
  unitBtns.forEach((b) => b.setAttribute('aria-checked', String(b.dataset.unit === state.unit)));
  renderProfile();
  renderQuick();
  renderCompare();
  renderFinancing();
  renderNoInterest();
  renderSubs();
  save();
}

/* ------------------------------------------------------------ card para os Stories */
setupShare($('q-share'), () => {
  const p = parse(qPrice), hw = hourly();
  if (!p || !hw) return null;
  const chip = [...document.querySelectorAll('.chip[data-price]')].find((c) => +c.dataset.price === p);
  const h = p / hw;
  return { item: chip ? chip.textContent : '', big: fmtTime(h), line: 'da minha vida trabalhando para pagar.', days: h / dayHours(state), price: brl(p) };
});

syncProfileInputs();
renderSubsList();
update();
