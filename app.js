/* WorthMyTime: monta as ferramentas da página. Sem dependências.
   core/   a matemática e a formatação, em funções puras (testadas com `node --test`)
   state/  o estado salvo no localStorage, com versão e migração
   tools/  uma ferramenta por arquivo; cada uma exporta mount(store) e redesenha quando o estado muda */
import { createStore } from './state/store.js';
import * as profile from './tools/profile.js';
import * as quick from './tools/quick.js';
import * as compare from './tools/compare.js';
import * as financing from './tools/financing.js';
import * as noInterest from './tools/no-interest.js';
import * as subs from './tools/subs.js';
import * as wait from './tools/wait.js';
import * as car from './tools/car.js';

const DEFAULT_SUBS = [
  { name: 'Netflix', price: 55.90, on: true, icon: 'netflix' },
  { name: 'Spotify', price: 21.90, on: true, icon: 'spotify' },
  { name: 'Amazon Prime', price: 19.90, on: true },
  { name: 'Disney+', price: 33.90, on: true }
];

const store = createStore('worthmytime:v2', {
  salary: 3000, salaryType: 'net', commute: 0, scale: '5x2', hours: 8, unit: 'horas',
  subs: DEFAULT_SUBS, wait: [], saved: { hours: 0, money: 0, count: 0 }
});

// cada ferramenta só é montada se a sua seção estiver na página; uma que falhe não derruba as outras
const tools = [
  ['p-salary', profile], ['q-price', quick], ['c-product', compare], ['f-cash', financing],
  ['sj-cash', noInterest], ['subs-list', subs], ['w-list', wait], ['car-value', car]
];
for (const [id, tool] of tools) {
  if (!document.getElementById(id)) continue;
  try { tool.mount(store); } catch (err) { console.error(`WorthMyTime: a ferramenta de #${id} falhou`, err); }
}
store.persist();
