/* WorthMyTime: o estado da página, salvo no localStorage. Um pub/sub pequeno: as ferramentas assinam
   e redesenham quando algo muda. A chave continua "worthmytime:v2" (a extensão lê o perfil dela);
   o campo `v` versiona o formato, e `migrate` leva um estado antigo ao atual. */
export const VERSION = 3;
export const PROFILE_KEYS = ['salary', 'salaryType', 'commute', 'scale', 'hours', 'unit'];

export function migrate(saved) {
  const s = { ...saved };
  if (!s.v || s.v < 3) {          // v2 → v3: tipo de salário, lista de espera, horas resgatadas
    s.salaryType ??= 'net';
    s.commute ??= 0;
    s.wait ??= [];
    s.saved ??= { hours: 0, money: 0, count: 0 };
    s.v = 3;
  }
  return s;
}

export function createStore(key, defaults) {
  let state = { ...defaults, v: VERSION };
  try {
    const saved = JSON.parse(localStorage.getItem(key) || 'null');
    if (saved && typeof saved === 'object') state = { ...state, ...migrate(saved) };
  } catch { /* sem armazenamento: segue com o padrão */ }

  const subs = new Set();
  const persist = () => { try { localStorage.setItem(key, JSON.stringify(state)); } catch { /* cheio ou bloqueado */ } };

  return {
    get: () => state,
    /** Muda o estado e avisa quem assina. Mudanças no perfil carimbam `updatedAt` (a extensão compara). */
    set(patch) {
      const keys = Object.keys(patch);
      state = { ...state, ...patch };
      if (keys.some((k) => PROFILE_KEYS.includes(k))) state.updatedAt = Date.now();
      persist();
      subs.forEach((fn) => fn(state, keys));
      if (keys.some((k) => PROFILE_KEYS.includes(k))) window.dispatchEvent(new Event('worthmytime:profile'));
    },
    subscribe(fn) { subs.add(fn); return () => subs.delete(fn); },
    persist
  };
}
