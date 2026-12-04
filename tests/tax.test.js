// Testes do líquido CLT com as tabelas de 2026. Rodar com: node --test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { inss, irrf, takeHome, netSalary } from '../core/tax.js';
import { carCost, realSpeed } from '../core/calc.js';
import { waitStatus, leftText, WAIT_MS } from '../core/wait.js';

test('INSS progressivo e teto', () => {
  assert.equal(inss(1621), 121.58);
  assert.equal(inss(3000), 248.6);
  assert.equal(inss(8475.55), 988.09);
  assert.equal(inss(20000), 988.09);
});

test('IRRF com a isenção até R$ 5.000 e a redução até R$ 7.350', () => {
  assert.equal(irrf(3000), 0);
  assert.equal(irrf(5000), 0);
  assert.equal(irrf(6000), 385.1);   // tabela 564,85 menos a redução de 179,75
  assert.equal(irrf(10000), 1569.55); // sem redução
});

test('líquido, com e sem vale-transporte', () => {
  assert.equal(takeHome(3000).net, 2751.4);
  assert.equal(takeHome(3000, true).net, 2571.4);
  assert.equal(takeHome(0).net, 0);
  assert.equal(netSalary({ salary: 3000, salaryType: 'net' }), 3000);
  assert.equal(netSalary({ salary: 3000, salaryType: 'gross' }), 2751.4);
});

test('custo do carro e a velocidade real', () => {
  const c = carCost({ value: 60000, kmMonth: 1000, kmPerL: 11, fuel: 6.2, fixedYear: 5400, monthly: 300, depreciation: 0.1 });
  assert.ok(Math.abs(c.fuel - 6763.64) < 0.01);
  assert.ok(Math.abs(c.total - 21763.64) < 0.01);
  // 12.000 km, 480 h dirigindo, 1.243,6 h trabalhando: menos de 7 km/h
  assert.ok(Math.abs(realSpeed(12000, 480, c.total / 17.5) - 6.96) < 0.01);
  assert.equal(realSpeed(0, 0, 0), 0);
});

test('lista de espera de 72 horas', () => {
  const at = 1_000_000;
  assert.equal(waitStatus({ at }, at).ready, false);
  assert.equal(waitStatus({ at }, at + WAIT_MS).ready, true);
  assert.equal(leftText(40 * 60000), '40 min');
  assert.equal(leftText(5 * 3600000), '5 h');
  assert.equal(leftText(53 * 3600000), '2 dias e 5 h');
  assert.equal(leftText(24 * 3600000), '1 dia');
});
