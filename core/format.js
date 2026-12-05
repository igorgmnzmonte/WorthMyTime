/* WorthMyTime: números e textos em pt-BR. Sem DOM, a não ser `parse`, que lê um campo. */
export const brl = (v, cents = true) => 'R$ ' + v.toLocaleString('pt-BR', cents
  ? { minimumFractionDigits: 2, maximumFractionDigits: 2 }
  : { maximumFractionDigits: 0 });
export const usd = (v) => 'US$ ' + v.toLocaleString('pt-BR', { maximumFractionDigits: 2 });
export const num1 = (v) => v.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
/** Porcentagem com duas casas abaixo de 10% e uma acima: "1,96%", "26,3%". */
export const pct = (v) => {
  const d = Math.abs(v) < 10 ? 2 : 1;
  return `${v.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d })}%`;
};
/** Lê um número de um campo, aceitando vírgula. */
export const parse = (el, fallback = 0) => {
  const v = parseFloat(String(el.value).replace(',', '.'));
  return Number.isFinite(v) ? v : fallback;
};
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
