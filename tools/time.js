/* WorthMyTime: o tempo de vida de um valor, segundo o perfil. */
import { monthlyHours as mh, hourly as hr, dayHours } from '../core/calc.js';
import { netSalary } from '../core/tax.js';
import { num1 } from '../core/format.js';

/** O perfil com o salário que de fato cai na conta. */
export const realProfile = (s) => ({ ...s, salary: netSalary(s) });
export const monthlyHours = (s) => mh(s);
export const hourly = (s) => hr(realProfile(s));
export const dayLength = (s) => dayHours(s);

const UNIT_WORD = { horas: ['hora', 'horas'], dias: ['dia', 'dias'], meses: ['mês', 'meses'] };
export const inUnit = (s, hours, unit = s.unit) => {
  if (unit === 'meses') return hours / mh(s);
  if (unit === 'dias') return hours / dayHours(s);
  return hours;
};
export const fmtTime = (s, hours, unit = s.unit) => {
  const v = inUnit(s, hours, unit);
  const [one, many] = UNIT_WORD[unit];
  return `${num1(v)} ${Math.abs(v - 1) < 0.05 ? one : many}`;
};
