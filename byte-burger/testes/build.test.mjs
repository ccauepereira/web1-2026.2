import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir, mkdtemp, mkdir, cp, writeFile, rm } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = fileURLToPath(new URL('../', import.meta.url));
const arquivos = ['index.html', 'script.js', 'style.css'];
const lerDist = () => Promise.all(arquivos.map(nome => readFile(join(raiz, 'dist', nome), 'utf8')));

test('build é idempotente, independe do cwd e gera somente a entrega esperada', async () => {
  execFileSync(process.execPath, [join(raiz, 'scripts/build.mjs')], { cwd: tmpdir() });
  const primeira = await lerDist();
  execFileSync(process.execPath, [join(raiz, 'scripts/build.mjs')], { cwd: tmpdir() });
  assert.deepEqual(await lerDist(), primeira);
  assert.deepEqual((await readdir(join(raiz, 'dist'))).sort(), arquivos);
  const [html, js, css] = primeira;
  assert.doesNotMatch(html, /\{\{|\}\}/);
  assert.match(js, /^\/\/ Funcionalidade criativa: subtotal em tempo real/);
  assert.doesNotMatch(html, /(?:src|href)=["']https?:/);
  assert.doesNotMatch(css, /url\(["']?https?:|@import/);
  assert.doesNotMatch(js, /fetch\(|XMLHttpRequest/);
  assert.doesNotMatch(js, /innerHTML|\b(?:alert|prompt|confirm)\s*\(/);
  assert.doesNotMatch(html, /\son\w+=/);
  for (const id of ['nome', 'telefone', 'lanche', 'quantidade', 'pimenta', 'valor-pimenta', 'horario', 'observacoes', 'btn-adicionar', 'mensagens', 'contador', 'lista-pedidos', 'total-geral']) {
    assert.match(html, new RegExp('id="' + id + '"'));
  }
});

test('build rejeita marcador não resolvido sem sobrescrever a entrega', async () => {
  const temporario = await mkdtemp(join(tmpdir(), 'byte-burger-build-'));
  try {
    await cp(join(raiz, 'src'), join(temporario, 'src'), { recursive: true });
    await cp(join(raiz, 'scripts'), join(temporario, 'scripts'), { recursive: true });
    await mkdir(join(temporario, 'dist'));
    await writeFile(join(temporario, 'dist/index.html'), 'entrega anterior');
    const origem = join(temporario, 'src/html/index.html');
    await writeFile(origem, (await readFile(origem, 'utf8')) + '{{desconhecido}}');
    assert.throws(() => execFileSync(process.execPath, [join(temporario, 'scripts/build.mjs')], { stdio: 'pipe' }), /Command failed/);
    assert.equal(await readFile(join(temporario, 'dist/index.html'), 'utf8'), 'entrega anterior');
  } finally {
    await rm(temporario, { recursive: true, force: true });
  }
});
