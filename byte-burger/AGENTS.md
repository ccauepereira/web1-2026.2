# Byte Burger — instruções permanentes

Leia README.md e docs/{REQUISITOS,ARQUITETURA,DESIGN_SYSTEM,UI_UX,TESTES}.md antes de alterar o projeto.

## Contexto e escopo
Trabalho 06, Programação Web I, IFCE Campus Maracanaú, professor Daniel Ferreira, 2026.2. Registro de pedidos no balcão. A fonte acadêmica é Trabalho06.pdf, consultado localmente; não publicar o PDF. Implementar RF01–RF08 e somente a criatividade de subtotal em tempo real. Preservar os identificadores e a estrutura de cartão exigidos. Não adicionar persistência, taxas, status, filtros, impressão ou funcionalidades fora do escopo.

## Stack e arquitetura
HTML5, CSS3 e JavaScript Vanilla procedural. Node.js nativo apenas para build e testes; nenhuma dependência npm, CDN, framework, backend ou arquivo .env. A aplicação deve abrir offline em dist/index.html. HTML em src/html e fragmentos em componentes; CSS separado em base, componentes e layout; JavaScript por responsabilidade em src/js. O build combina arquivos em ordem explícita em três arquivos de dist. Nunca editar dist manualmente: regenerar com node scripts/build.mjs após alterações.

## Padrões
Português brasileiro em nomes autorais e documentação. Preservar nomes técnicos e identificadores acadêmicos. const por padrão; let quando houver reatribuição. Funções pequenas com responsabilidade única; KISS, DRY, YAGNI e separação de responsabilidades. Sem classes, MVC ou camadas artificiais. Preços vêm exclusivamente de dataset.preco; cálculo puro reutilizado pelo subtotal e pelo registro. DOM é a fonte de verdade dos pedidos; não manter array global paralelo. Criar mensagens e cartões com createElement, textContent e appendChild. Usar querySelectorAll, addEventListener e classList. Proibidos innerHTML dinâmico, eventos inline, alert, prompt e confirm.

## Design e UX
Digital Diner: creme, ketchup, carvão e mostarda pontual. Tokens em tokens.css; consultar valores e exemplos no design system. Tipografia nativa, marca SVG autoral, grupos 01 Cliente / 02 Monte seu burger / 03 Entrega. Manter labels, fieldset e legend, inputs nativos, foco visível, estados selecionados e mensagens acessíveis. Formulário à esquerda, comandas à direita no desktop; empilhamento no mobile. Sem cards genéricos, hero grande ou decoração sem propósito. Reduzir movimento com prefers-reduced-motion.

## Build e testes
Na pasta byte-burger: node scripts/build.mjs e node --test testes/*.test.mjs. Testes devem executar código real de produção. Verificação opcional de navegador: python3 testes/navegador.py, com Firefox e geckodriver previamente disponíveis; apenas biblioteca padrão Python para dirigir o protocolo WebDriver, sem dependências da aplicação. Documentar evidências reais e limitações em docs/TESTES.md. Rever estados vazio, inválido, preenchido, múltiplos pedidos e telas de 1440, 1280, 768 e 390 px. Repetir build para provar determinismo.

## Git
Branch padrão obrigatória: main, conforme instrução do responsável pelo projeto. Não criar branches ou PRs, não reescrever histórico e não usar force push. Preservar trabalhos anteriores e alterações locais preexistentes. Conventional Commits coerentes com as etapas concluídas. Incluir dist no versionamento. Publicar com git push origin main apenas quando solicitado/autorizado pelo usuário (autorizado na implementação original). Não incluir credenciais, PDF do professor ou artefatos temporários.

## Definition of Done
RF01–RF08 e subtotal implementados; build legível, determinístico e offline em três arquivos; fontes modulares em português; identidade consistente e responsiva; verificações possíveis executadas e documentadas, incluindo revisão visual quando houver navegador; documentação atualizada; alterações revisadas, commits organizados e trabalhos anteriores preservados. Nunca declarar teste aprovado sem execução.
