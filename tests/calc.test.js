// Testes da matemática do WorthMyTime. Rodar com: node --test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { monthlyHours, hourly, price, sac, impliedRate, presentValue } from '../core/calc.js';

const near = (a, b, tol = 0.01) => assert.ok(Math.abs(a - b) <= tol, `${a} ≉ ${b}`);

test('horas por mês nas três escalas', () => {
  near(monthlyHours({ scale: '5x2', hours: 8 }), 171.43);
  near(monthlyHours({ scale: '6x1', hours: 8 }), 205.71);
  near(monthlyHours({ scale: '12x36', hours: 12 }), 180);
});

test('o trajeto entra no tempo do mês e baixa o valor da hora', () => {
  const base = { salary: 3000, scale: '5x2', hours: 8 };
  near(hourly(base), 17.5);
  // 80 minutos por dia: 21,43 dias × 1,333 h = 28,57 h a mais no mês
  near(monthlyHours({ ...base, commute: 80 }), 200);
  near(hourly({ ...base, commute: 80 }), 15);
});

test('Tabela Price: o carro do README', () => {
  const r = price(50000, 0.015, 48);
  near(r.first, 1468.75, 0.05);
  near(r.last, 1468.75, 0.05);
  near(r.interest, 20500, 1);
  near(r.rows[0].interest, 750);
});

test('SAC: amortização constante e menos juros', () => {
  const r = sac(50000, 0.015, 48);
  near(r.first, 1791.67);
  near(r.interest, 18375, 0.5);
  near(r.rows.at(-1).balance, 0);
  assert.ok(r.last < r.first);
});

test('juros zero divide o valor igualmente nos dois sistemas', () => {
  near(price(1200, 0, 12).first, 100);
  near(sac(1200, 0, 12).interest, 0);
});

test('taxa implícita do "sem juros"', () => {
  // R$ 1.799 à vista ou 10× de R$ 199,90: cerca de 1,96% ao mês
  near(impliedRate(1799, 199.9, 10), 0.0196, 0.0003);
  // com a primeira parcela paga na compra, a taxa sobe
  assert.ok(impliedRate(1799, 199.9, 10, true) > impliedRate(1799, 199.9, 10));
  // sem desconto à vista, não há juros
  assert.equal(impliedRate(1999, 199.9, 10), 0);
  assert.equal(impliedRate(2500, 199.9, 10), 0);
});

test('valor presente das parcelas na taxa implícita volta ao preço à vista', () => {
  const i = impliedRate(1799, 199.9, 10);
  near(presentValue(199.9, i, 10), 1799, 0.01);
  near(presentValue(100, 0, 12), 1200);
});
