import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';

const codigo = await readFile(new URL('../src/js/validacao.js', import.meta.url), 'utf8');
const validar = runInNewContext(codigo + '\nvalidarPedido;');
const pedido = { nome: 'João', lanche: 'Byte Bacon', tamanho: 'G', quantidade: 2, entrega: 'Delivery', horario: '19:30' };

test('pedido válido não exige telefone ou observações', () => assert.equal(validar(pedido).length, 0));
test('todos os campos vazios geram um problema por campo obrigatório', () => {
  const problemas = validar({ nome: '', lanche: '', tamanho: '', quantidade: 1, entrega: '', horario: '' });
  assert.equal(problemas.length, 5);
  assert.equal(new Set(problemas.map(p => p.campo)).size, 5);
});
for (const campo of ['nome', 'lanche', 'tamanho', 'entrega', 'horario']) {
  test('validação individual: ' + campo, () => {
    const problemas = validar({ ...pedido, [campo]: '' });
    assert.equal(problemas.length, 1);
    assert.equal(problemas[0].campo, campo);
  });
}
test('nome com espaços é inválido; quantidade precisa ser inteira e estar nos limites', () => {
  assert.equal(validar({ ...pedido, nome: '   ' })[0].campo, 'nome');
  for (const quantidade of [0, -1, 11, 1.5, NaN, Infinity]) {
    const problemas = validar({ ...pedido, quantidade });
    assert.equal(problemas.length, 1);
    assert.equal(problemas[0].campo, 'quantidade');
  }
  for (const quantidade of [1, 10]) assert.equal(validar({ ...pedido, quantidade }).length, 0);
});
