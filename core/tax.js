/* WorthMyTime: do salário bruto CLT ao líquido, com as tabelas de 2026. Funções puras.
   Fontes: INSS pela Portaria Interministerial MPS/MF nº 13/2026 (teto R$ 8.475,55);
   IRRF pela tabela progressiva mensal com a redução da Lei 15.270/2025 (isenção até R$ 5.000).
   As tabelas mudam todo ano: troque YEAR e os números abaixo, e rode `node --test`. */

export const YEAR = 2026;

/** INSS do empregado: alíquota progressiva por faixa, até o teto. [limite superior da faixa, alíquota] */
const INSS = [[1621.00, 0.075], [2902.84, 0.09], [4354.27, 0.12], [8475.55, 0.14]];

/** IRRF mensal: [limite superior da base, alíquota, parcela a deduzir] */
const IRRF = [[2428.80, 0, 0], [2826.65, 0.075, 182.16], [3751.05, 0.15, 394.16], [4664.68, 0.225, 675.49], [Infinity, 0.275, 908.73]];
const SIMPLIFIED = 607.20;              // desconto simplificado mensal
const RELIEF = { full: 5000, max: 312.89, end: 7350, a: 978.62, b: 0.133145 }; // Lei 15.270/2025

const round2 = (v) => Math.round(v * 100 + 1e-6) / 100; // centavos, meio para cima

export function inss(gross) {
  let tax = 0, floor = 0;
  for (const [top, rate] of INSS) {
    if (gross <= floor) break;
    tax += (Math.min(gross, top) - floor) * rate;
    floor = top;
  }
  return round2(tax);
}

export function irrf(gross, inssValue = inss(gross)) {
  const base = Math.max(0, gross - Math.max(inssValue, SIMPLIFIED));
  const [, rate, deduct] = IRRF.find(([top]) => base <= top);
  const tax = Math.max(0, base * rate - deduct);
  let relief = 0;
  if (gross <= RELIEF.full) relief = RELIEF.max;
  else if (gross <= RELIEF.end) relief = RELIEF.a - RELIEF.b * gross;
  return round2(Math.max(0, tax - Math.max(0, relief)));
}

/** Líquido de um salário bruto CLT. `vt`: desconta 6% de vale-transporte. */
export function takeHome(gross, vt = false) {
  if (!(gross > 0)) return { gross: 0, inss: 0, irrf: 0, vt: 0, net: 0 };
  const i = inss(gross), r = irrf(gross, i), v = vt ? round2(gross * 0.06) : 0;
  return { gross, inss: i, irrf: r, vt: v, net: round2(gross - i - r - v) };
}

/** O salário que paga as contas, segundo o tipo informado no perfil ('net', 'gross' ou 'gross-vt'). */
export const netSalary = ({ salary, salaryType = 'net' }) =>
  salaryType === 'net' ? salary : takeHome(salary, salaryType === 'gross-vt').net;
