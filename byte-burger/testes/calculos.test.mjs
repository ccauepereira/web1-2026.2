import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';

const codigo = await readFile(new URL('../src/js/calculos.js', import.meta.url), 'utf8');
const calcular = runInNewContext(codigo + '\ncalcularSubtotal;');

test('exemplo acadêmico: Bacon, G, bacon e ovo, duas unidades = 72', () => {
  assert.equal(calcular(24, 6, 6, 2), 72);
});
for (const [tamanho, acrescimo, esperado] of [['P', 0, 18], ['M', 3, 21], ['G', 6, 24]]) {
  test('tamanho ' + tamanho + ' sem adicionais', () => assert.equal(calcular(18, acrescimo, 0, 1), esperado));
}
test('quantidades mínima e máxima, com todos os adicionais', () => {
  assert.equal(calcular(29, 6, 16, 1), 51);
  assert.equal(calcular(29, 6, 16, 10), 510);
});
test('todos os lanches têm seus preços recebidos da entrada', () => {
  for (const preco of [18, 24, 29, 21]) assert.equal(calcular(preco, 0, 0, 1), preco);
});
test('entradas incompletas ou inválidas nunca produzem NaN ou Infinity', () => {
  for (const quantidade of [0, -1, 11, 1.5, NaN, Infinity, '', '2', undefined]) {
    assert.equal(calcular(24, 6, 6, quantidade), 0);
  }
  for (const preco of [0, -1, NaN, Infinity, undefined]) assert.equal(calcular(preco, 0, 0, 1), 0);
  assert.equal(calcular(24, -1, 0, 1), 0);
  assert.equal(calcular(24, 0, -1, 1), 0);
  assert.equal(calcular(24, NaN, 0, 1), 0);
  assert.equal(calcular(24, 0, Infinity, 1), 0);
});
test('arredonda centavos sem alterar preços recebidos', () => {
  assert.equal(calcular(0.1, 0.2, 0, 1), 0.3);
});

test('overflow no subtotal ou no arredondamento não aparece na interface', () => {
  assert.equal(calcular(Number.MAX_VALUE, Number.MAX_VALUE, 0, 1), 0);
  assert.equal(calcular(Number.MAX_VALUE, 0, 0, 1), 0);
});
