# Arquitetura

## Organização
```text
byte-burger/
├── AGENTS.md, README.md, .gitignore
├── docs/
│   ├── REQUISITOS.md, DESIGN_SYSTEM.md, ARQUITETURA.md, UI_UX.md, TESTES.md
│   └── evidencias/ (13 PNGs reais, resultado-navegador.json e resultado-node.tap)
├── src/
│   ├── html/ (index.html + componentes/cabecalho, formulario, pedidos, resumo)
│   ├── css/ (base/, componentes/, layout/)
│   └── js/ (principal, formulario, validacao, calculos, pedidos, resumo, utilitarios)
├── scripts/build.mjs
├── testes/ (calculos, validacao, build, acessibilidade e navegador)
└── dist/ (index.html, style.css, script.js)
```

Fontes HTML em src/html/index.html e quatro fragmentos: cabecalho, formulario, pedidos e resumo. Marcadores {{nome}} são resolvidos pelo build. CSS segue ordem explícita: base (tokens, reset, tipografia), componentes e layout. JavaScript procedural, sem import/export no navegador: arquivos são combinados em escopo fechado para evitar globais. Isso funciona por file:// sem servidor ou carregamento assíncrono.

| Módulo | Responsabilidade |
|---|---|
| utilitarios.js | Criação segura de elemento textual e formatação BRL |
| calculos.js | Função pura de subtotal; rejeita dados numéricos inválidos |
| formulario.js | Leitura do DOM, radio com querySelectorAll, adicionais, indicador e reset |
| validacao.js | Identificação pura dos problemas e renderização/limpeza acessível dos erros |
| pedidos.js | Criação literal da estrutura acadêmica e remoção pelo DOM |
| resumo.js | Contagem e total a partir dos cartões; subtotal em montagem |
| principal.js | Inicialização, submit, input, change e botão Limpar |

## Fluxos
1. Input/change no formulário → leitura dos preços de dataset.preco → cálculo puro → subtotal em montagem.
2. Submit → preventDefault → limpar erros anteriores → ler campos → validar. Se houver problemas: criar uma mensagem por problema e focar primeiro campo inválido. Caso válido: calcular → criar cartão com textContent → inserir na lista → atualizar resumo pelo DOM → reset → foco no nome.
3. Remover → localizar o próprio cartão via fechamento da função → remove → atualizar resumo; foco vai para próximo botão de remoção disponível ou nome.
4. Limpar → form.reset → remover erros → restaurar indicador e subtotal → focar nome; lista intacta.

## Decisões
Preços pertencem ao HTML. Não há array global de pedidos; dataset.subtotal de cada article contém o valor não formatado. Listas locais temporárias na leitura não são persistência de estado. Pimenta e entrega não alteram preço. Horário é campo time obrigatório; quantidade válida é inteira entre 1 e 10. Textos livres são inseridos com textContent. UI usa estados CSS de inputs nativos; não existe seleção paralela em JS. Não há rede, armazenamento ou credenciais.

## Build
Na pasta byte-burger, executar node scripts/build.mjs. Apenas fs/promises e url/path nativos. O diretório base é resolvido por import.meta.url; o comando pode ser chamado a partir de outro cwd. Fragmentos, CSS e JS possuem listas explícitas; arquivos são lidos, combinados e regravados (nunca anexados). Marcadores desconhecidos ou não resolvidos geram erro. Uma IIFE com use strict encapsula o JS, precedida do comentário de criatividade. Saída legível e sem data/hora: dist/index.html, dist/style.css, dist/script.js. Não editar os gerados.

## Verificação
node:test executa as funções puras reais via vm, sem cópia da implementação. Testes de build comparam bytes, validam saída e caminhos. A suíte de navegador usa o protocolo WebDriver nativo com biblioteca padrão Python e Firefox/geckodriver previamente disponíveis; não é dependência da aplicação. Evidências e limitações em TESTES.md.
