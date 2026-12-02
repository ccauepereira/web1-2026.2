# Byte Burger

Registro de pedidos de balcão com identidade **Digital Diner**, comandas digitais e subtotal em tempo real. Trabalho 06 de Programação Web I — IFCE Campus Maracanaú, professor Daniel Ferreira, semestre 2026.2.

![Byte Burger em execução no Firefox](docs/evidencias/desktop-selecionado.png)

[Captura real no celular de 390 px](docs/evidencias/mobile-390.png) · [Evidências de execução](docs/evidencias/resultado-navegador.json)

## Executar offline
Abra **[dist/index.html](dist/index.html)** diretamente no navegador. A entrega contém somente index.html, style.css e script.js na mesma pasta. Não precisa de servidor, instalação ou internet. Os pedidos existem apenas enquanto a página está aberta; recarregar limpa a sessão.

## Build e testes
Na pasta byte-burger:

```bash
node scripts/build.mjs
node --test testes/*.test.mjs
# Opcional, com Firefox e geckodriver já disponíveis:
python3 testes/navegador.py
```

Node.js 18 ou superior, sem dependências npm. Verificação adicional em Firefox: `python3 testes/navegador.py` (requer Firefox e geckodriver disponíveis; usa somente biblioteca padrão Python e WebDriver). As capturas são da aplicação real, sem mockups. Resultados e limitações em [Testes](docs/TESTES.md). A verificação final executou 34 testes Node e 49 verificações de navegador, com 13 capturas reais de estados e resoluções.

## Estrutura
- src/html: página e quatro fragmentos semânticos.
- src/css: base, componentes e layout.
- src/js: funções procedurais separadas por responsabilidade.
- scripts/build.mjs: combinação explícita e determinística.
- testes: lógica real, build e fluxos no navegador.
- dist: os três arquivos finais versionados; não editar manualmente.
- docs: requisitos, arquitetura, design, UX e evidências.

## Documentação
[Requisitos e rastreabilidade](docs/REQUISITOS.md) · [Design system](docs/DESIGN_SYSTEM.md) · [UI/UX](docs/UI_UX.md) · [Arquitetura](docs/ARQUITETURA.md) · [Testes](docs/TESTES.md) · [Instruções permanentes](AGENTS.md).

## Para a apresentação
O formulário é a entrada. JavaScript lê os elementos e seus atributos data-preco, valida os dados e chama uma função pura de cálculo. Um pedido válido vira um article criado elemento por elemento; textos entram por textContent. O próprio DOM guarda os pedidos: o resumo consulta .card-pedido, conta os elementos e soma data-subtotal. Remover retira um article e recalcula o resumo. O subtotal em montagem reutiliza a mesma função de cálculo. Não há array global, servidor ou armazenamento.
