/* WorthMyTime: a lógica das quatro ferramentas. Sem dependências.
   O perfil (salário, escala, horas por dia, unidade) vale para a página toda e fica salvo no localStorage,
   assim como a lista de assinaturas. */
(() => {
  'use strict';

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

  let state = { salary: 3000, scale: '5x2', hours: 8, unit: 'horas', subs: DEFAULT_SUBS };
  try {
    const saved = JSON.parse(localStorage.getItem(STORE) || 'null');
    if (saved && typeof saved === 'object') state = { ...state, ...saved };
  } catch { /* sem armazenamento: segue com o padrão */ }
  const save = () => { try { localStorage.setItem(STORE, JSON.stringify(state)); } catch { /* ignora */ } };

  /* ------------------------------------------------------------ perfil */
  const monthlyHours = () => {
    const h = state.hours > 0 ? state.hours : 8;
    if (state.scale === '12x36') return 15 * h;
    if (state.scale === '6x1') return (30 / 7) * 6 * h;
    return (30 / 7) * 5 * h;
  };
  const hourly = () => (state.salary > 0 ? state.salary / monthlyHours() : 0);

  const UNIT_WORD = { horas: ['hora', 'horas'], dias: ['dia', 'dias'], meses: ['mês', 'meses'] };
  const inUnit = (hours, unit = state.unit) => {
    if (unit === 'meses') return hours / monthlyHours();
    if (unit === 'dias') return hours / (state.hours > 0 ? state.hours : 8);
    return hours;
  };
  const fmtTime = (hours, unit = state.unit) => {
    const v = inUnit(hours, unit);
    const [one, many] = UNIT_WORD[unit];
    return `${num1(v)} ${Math.abs(v - 1) < 0.05 ? one : many}`;
  };

  const pSalary = $('p-salary'), pScale = $('p-scale'), pHours = $('p-hours');
  const unitBtns = document.querySelectorAll('[data-unit]');

  function syncProfileInputs() {
    pSalary.value = state.salary;
    pScale.value = state.scale;
    pHours.value = state.hours;
    unitBtns.forEach((b) => b.setAttribute('aria-checked', String(b.dataset.unit === state.unit)));
  }

  function renderProfile() {
    const hw = hourly();
    $('profile-rate').textContent = hw ? `${brl(hw)} / hora` : 'Sem salário';
    $('c-rate').textContent = hw ? `Sua hora: ${brl(hw)}` : 'Sem salário';
    $('profile-note').textContent = `${Math.round(monthlyHours())} horas de trabalho por mês na escala ${state.scale}.`;
  }

  pSalary.addEventListener('input', () => { state.salary = parse(pSalary); update(); });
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
    if (!price || !hw) {
      $('q-result').textContent = '—';
      $('q-line').textContent = hw ? 'Digite um preço para ver o custo em tempo.' : 'Preencha o salário no seu perfil.';
      ['q-h', 'q-d', 'q-m'].forEach((id) => { $(id).textContent = '—'; });
      $('q-pct').textContent = '—'; $('q-ring').setAttribute('stroke-dasharray', '0 100');
      return;
    }
    const h = price / hw;
    const pct = (price / state.salary) * 100;
    $('q-pct').textContent = pct >= 1000 ? `${Math.round(pct / 100)}×` : `${Math.round(pct)}%`;
    $('q-ring').setAttribute('stroke-dasharray', `${Math.min(100, pct)} 100`);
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

  /* ------------------------------------------------------------ 3. financiamento (Tabela Price) */
  const fCash = $('f-cash'), fDown = $('f-down'), fN = $('f-n'), fRate = $('f-rate');
  [fCash, fDown, fN, fRate].forEach((el) => el.addEventListener('input', renderFinancing));

  function renderFinancing() {
    const hw = hourly();
    const cash = parse(fCash), down = Math.min(parse(fDown), cash);
    const n = Math.max(1, Math.round(parse(fN, 1))), r = parse(fRate) / 100;
    const principal = Math.max(0, cash - down);
    let pmt = 0;
    if (principal > 0) pmt = r > 0 ? principal * (r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1) : principal / n;
    const total = pmt * n + down;
    const interest = Math.max(0, total - cash);

    $('f-pmt').textContent = pmt ? brl(pmt) : '—';
    $('f-m-cash').textContent = brl(cash);
    $('f-m-total').textContent = brl(total);
    $('f-m-int').textContent = brl(interest);
    const share = total > 0 ? (interest / total) * 1000 : 0;
    $('f-bar-bad').setAttribute('x', String(1000 - share));
    $('f-bar-bad').setAttribute('width', String(share));
    // as primeiras parcelas: juros do mês sobre o saldo, o resto abate a dívida
    let bal = principal, rows = '';
    for (let k = 1; k <= Math.min(3, n) && pmt; k++) {
      const j = bal * r, amort = pmt - j; bal = Math.max(0, bal - amort);
      rows += `<tr><th scope="row">${k} de ${n}</th><td>${brl(j)}</td><td>${brl(amort)}</td><td>${brl(bal)}</td><td>${hw ? fmtTime(j / hw, 'horas') : '—'}</td></tr>`;
    }
    $('f-sched').innerHTML = rows;
    if (!hw || !cash) {
      ['f-t-cash', 'f-t-total', 'f-t-int'].forEach((id) => { $(id).textContent = '—'; });
      return;
    }
    $('f-t-cash').textContent = fmtTime(cash / hw);
    $('f-t-total').textContent = fmtTime(total / hw);
    $('f-t-int').textContent = fmtTime(interest / hw);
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
    renderSubs();
    save();
  }

  syncProfileInputs();
  renderSubsList();
  update();
})();
