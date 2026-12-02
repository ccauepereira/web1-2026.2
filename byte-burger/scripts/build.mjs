import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const ler = (caminho) => readFile(resolve(raiz, caminho), 'utf8');
const fragmentos = ['cabecalho', 'formulario', 'pedidos', 'resumo'];
const estilos = [
  'base/tokens', 'base/reset', 'base/tipografia',
  'componentes/marca', 'componentes/botoes', 'componentes/campos',
  'componentes/seletores', 'componentes/comandas', 'componentes/mensagens', 'componentes/resumo',
  'layout/cabecalho', 'layout/principal', 'layout/responsividade'
];
const scripts = ['utilitarios', 'calculos', 'formulario', 'validacao', 'pedidos', 'resumo', 'principal'];

let html = await ler('src/html/index.html');
for (const fragmento of fragmentos) {
  html = html.replaceAll('{{' + fragmento + '}}', (await ler('src/html/componentes/' + fragmento + '.html')).trimEnd());
}
if (/\{\{|\}\}/.test(html)) throw new Error('Existem marcadores HTML não resolvidos.');

async function combinar(nomes, pasta, extensao) {
  const partes = [];
  for (const nome of nomes) {
    partes.push('/* ' + nome + '.' + extensao + ' */\n' + (await ler(pasta + '/' + nome + '.' + extensao)).trimEnd());
  }
  return partes.join('\n\n') + '\n';
}

const css = await combinar(estilos, 'src/css', 'css');
const javascript = await combinar(scripts, 'src/js', 'js');
const comentario = '// Funcionalidade criativa: subtotal em tempo real, reutilizando o cálculo do registro de pedidos.\n';
const script = comentario + '(function () {\n\'use strict\';\n\n' + javascript + '\n})();\n';
await mkdir(resolve(raiz, 'dist'), { recursive: true });
await writeFile(resolve(raiz, 'dist/index.html'), html);
await writeFile(resolve(raiz, 'dist/style.css'), css);
await writeFile(resolve(raiz, 'dist/script.js'), script);
console.log('Build concluído: dist/index.html, dist/style.css e dist/script.js.');
