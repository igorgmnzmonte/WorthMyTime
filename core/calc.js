/* WorthMyTime: a matemática, em funções puras (sem DOM). Usada pela página e testada com `node --test`.
   Valores em reais, taxas em fração ao mês (1,5% = 0.015), tempo em horas. */

/** Dias de trabalho num mês de 30 dias, por escala. */
export const workDays = (scale) => {
  if (scale === '12x36') return 15;
  if (scale === '6x1') return (30 / 7) * 6;
  return (30 / 7) * 5;
};

/** Horas de um dia de trabalho, contando o trajeto de ida e volta (em minutos). */
export const dayHours = ({ hours, commute = 0 }) => (hours > 0 ? hours : 8) + Math.max(0, commute) / 60;

/** Horas do mês dadas ao trabalho: jornada mais trajeto. */
export const monthlyHours = (p) => workDays(p.scale) * dayHours(p);

/** Quanto vale uma hora da sua vida dada ao trabalho. */
export const hourly = (p) => (p.salary > 0 ? p.salary / monthlyHours(p) : 0);

/** Tabela Price: parcelas iguais. Devolve a primeira e a última parcela, os juros totais e a tabela inteira. */
export function price(principal, rate, n) {
  const pmt = principal <= 0 ? 0
    : rate > 0 ? principal * (rate * (1 + rate) ** n) / ((1 + rate) ** n - 1) : principal / n;
  const rows = [];
  let balance = principal;
  for (let k = 1; k <= n && pmt; k++) {
    const interest = balance * rate, amort = pmt - interest;
    balance = Math.max(0, balance - amort);
    rows.push({ k, pmt, interest, amort, balance });
  }
  return { first: pmt, last: pmt, total: pmt * n, interest: Math.max(0, pmt * n - principal), rows };
}

/** SAC: amortização constante, juros sobre o saldo. A parcela começa maior e cai todo mês. */
export function sac(principal, rate, n) {
  const amort = principal > 0 ? principal / n : 0;
  const rows = [];
  let balance = principal, total = 0;
  for (let k = 1; k <= n && amort; k++) {
    const interest = balance * rate, pmt = amort + interest;
    balance = Math.max(0, balance - amort);
    total += pmt;
    rows.push({ k, pmt, interest, amort, balance });
  }
  return { first: rows[0]?.pmt || 0, last: rows.at(-1)?.pmt || 0, total, interest: Math.max(0, total - principal), rows };
}

/** Valor presente de n parcelas iguais à taxa i; `upfront`: a primeira é paga no ato da compra. */
export const presentValue = (pmt, i, n, upfront = false) => {
  const a = i > 0 ? (1 - (1 + i) ** -n) / i : n;
  return pmt * a * (upfront ? 1 + i : 1);
};

/** A taxa ao mês escondida num "parcelado sem juros" quando a loja dá desconto à vista. Zero se não há desconto. */
export function impliedRate(cash, pmt, n, upfront = false) {
  if (!(cash > 0 && pmt > 0 && n >= 1) || pmt * n <= cash) return 0;
  if (upfront && n === 1) return 0;
  let lo = 0, hi = 1;
  for (let k = 0; k < 100; k++) {
    const mid = (lo + hi) / 2;
    if (presentValue(pmt, mid, n, upfront) > cash) lo = mid; else hi = mid;
  }
  return (lo + hi) / 2;
}

/** Taxa ao mês para taxa ao ano. */
export const yearly = (monthly) => (1 + monthly) ** 12 - 1;

/** Custo anual de um carro: combustível, depreciação, custos fixos do ano (IPVA, seguro) e mensais (manutenção, estacionamento). */
export function carCost({ value = 0, kmMonth = 0, kmPerL = 0, fuel = 0, fixedYear = 0, monthly = 0, depreciation = 0 }) {
  const fuelYear = kmPerL > 0 ? ((kmMonth * 12) / kmPerL) * fuel : 0;
  const deprYear = value * depreciation;
  const parts = { fuel: fuelYear, depreciation: deprYear, fixed: fixedYear, monthly: monthly * 12 };
  return { ...parts, total: parts.fuel + parts.depreciation + parts.fixed + parts.monthly };
}

/** A velocidade real (Ivan Illich): km rodados ÷ (horas dirigindo + horas trabalhando para pagar o carro). */
export const realSpeed = (kmYear, driveHours, workHours) => {
  const t = driveHours + workHours;
  return t > 0 ? kmYear / t : 0;
};
