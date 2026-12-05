/* WorthMyTime: a lista de espera de 72 horas. Funções puras; o tempo entra como parâmetro. */
export const WAIT_MS = 72 * 60 * 60 * 1000;

/** Quanto falta para decidir. `ready`: as 72 horas passaram. */
export function waitStatus(item, now = Date.now()) {
  const left = Math.max(0, item.at + WAIT_MS - now);
  return { left, ready: left === 0, progress: Math.min(1, (now - item.at) / WAIT_MS) };
}

/** "2 dias e 5 h", "5 h", "40 min" */
export function leftText(ms) {
  const min = Math.ceil(ms / 60000);
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60), d = Math.floor(h / 24), rh = h % 24;
  if (!d) return `${h} h`;
  return rh ? `${d} ${d === 1 ? 'dia' : 'dias'} e ${rh} h` : `${d} ${d === 1 ? 'dia' : 'dias'}`;
}
