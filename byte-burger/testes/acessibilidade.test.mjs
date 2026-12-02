import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const css = await readFile(new URL('../src/css/base/tokens.css', import.meta.url), 'utf8');
const cores = Object.fromEntries(Array.from(css.matchAll(/--([a-z-]+):\s*(#[0-9a-f]{6})/gi), m => [m[1], m[2]]));
cores['borda-controle'] ??= cores.borda;
function luminancia(hexadecimal) {
  const canais = hexadecimal.slice(1).match(/../g).map(canal => parseInt(canal, 16) / 255)
    .map(canal => canal <= 0.04045 ? canal / 12.92 : ((canal + 0.055) / 1.055) ** 2.4);
  return canais[0] * 0.2126 + canais[1] * 0.7152 + canais[2] * 0.0722;
}
function contraste(frente, fundo) {
  const a = luminancia(cores[frente]);
  const b = luminancia(cores[fundo]);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}
for (const [frente, fundo] of [
  ['carvao', 'papel'], ['carvao', 'creme'], ['carvao', 'mostarda'],
  ['secundario', 'papel'], ['secundario', 'creme'], ['secundario', 'fundo-selecionado'],
  ['papel', 'ketchup'], ['creme', 'ketchup'], ['papel', 'ketchup-escuro'],
  ['ketchup-escuro', 'fundo-selecionado'], ['ketchup-escuro', 'creme'],
  ['erro', 'fundo-erro'], ['creme', 'carvao'], ['mostarda', 'carvao']
]) {
  test('contraste de texto ' + frente + ' / ' + fundo + ' >= 4,5:1', () => {
    const razao = contraste(frente, fundo);
    assert.ok(razao >= 4.5, 'Razão observada: ' + razao.toFixed(2));
  });
}
test('bordas dos campos e seletores têm contraste mínimo de 3:1', () => {
  assert.ok(contraste('borda-controle', 'papel') >= 3);
});
