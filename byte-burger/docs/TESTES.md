# Testes e evidências

## Execução final
Executado em 02/12/2026, Linux, Node.js 18.19.1, Python 3.12 e Firefox 147.0.3 headless com geckodriver 0.36.0. A aplicação foi aberta diretamente por **file://**, usando os três arquivos reais de dist. Não foram instaladas dependências npm ou bibliotecas de teste.

| Verificação | Comando | Resultado observado | Status |
|---|---|---|---|
| Build | `node scripts/build.mjs` | index.html, style.css e script.js gerados | Confirmado, saída 0 |
| Lógica, validação, contraste e build | `node --test testes/*.test.mjs` | 34 testes, 34 aprovados, 0 falhas | Confirmado, saída 0 |
| Fluxos reais no Firefox | `python3 testes/navegador.py` | 49 verificações e 13 capturas, 0 erros de console/JavaScript | Confirmado, saída 0 |
| Sintaxe do gerado | `node --check dist/script.js` | Nenhum erro de sintaxe | Confirmado, saída 0 |
| Revisão de espaços do diff | `git diff --check` | Nenhum erro | Confirmado, saída 0 |

Saída real do Node em [resultado-node.tap](evidencias/resultado-node.tap). Resultados individuais, resoluções efetivas e nomes das capturas em [resultado-navegador.json](evidencias/resultado-navegador.json). Os testes não substituem a revisão visual: as imagens foram abertas e inspecionadas.

## Cenários e resultados
| Cenário / requisito | Entrada | Esperado | Observado / evidência | Status |
|---|---|---|---|---|
| Inicial | Página nova | Nenhum pedido, quantidade 1, pimenta 0, subtotal e total zero | Valores corretos, sem cartões; desktop-vazio.png | Confirmado |
| RF01 | Input e setas no range; valores 0, 1, 3 e 5 | Indicador acompanha intensidade; preço não muda | Atualização imediata e retorno a 0 no reset | Confirmado |
| RF02 | Todos os campos; telefone opcional | Leitura completa, sem recarga, grupos por querySelectorAll | Telefone e adicionais conferidos pela função de produção; cartão correto | Confirmado |
| RF03 vazio | Nome, lanche, tamanho, entrega e horário ausentes | Cinco mensagens, classe erro e nenhum cartão | Cinco mensagens, aria-invalid e aria-describedby, foco no nome; desktop-invalido.png | Confirmado |
| RF03 tentativas | Submeter vazio duas vezes | Mensagens anteriores removidas | Continuam cinco mensagens, sem duplicação | Confirmado |
| RF03 espaços | Nome com três espaços e demais campos válidos | Um erro de nome, sem cartão | Exatamente um problema, foco e destaque | Confirmado |
| RF03 quantidade | Vazio, 0, -1, 11 e 1,5 | Erro, sem cartão; subtotal seguro | Todos bloqueados, subtotal R$ 0,00 | Confirmado |
| Campos obrigatórios individuais | Remover cada obrigatório da entrada válida | Um problema correspondente | Cinco casos puros da função real aprovados | Confirmado |
| RF04 fórmula | Byte Bacon, G, Bacon, Ovo, quantidade 2 | (24 + 6 + 4 + 2) × 2 = 72 | Subtotal em tempo real e cartão R$ 72,00 | Confirmado |
| RF04 tamanhos | Classic sem adicionais, P/M/G | 18 / 21 / 24 | Três testes puros corretos; P, M e G também exercitados em cartões | Confirmado |
| RF04 limites | Quantidade 1 e 10; Double + G + todos adicionais | 51 e 510 | Ambos os cálculos corretos; quantidade máxima também no navegador | Confirmado |
| RF04 preços no DOM | Alterar option.data-preco de Classic para 20 durante o teste | Subtotal e cartão passam a 20 | Ambos R$ 20,00, sem tabela de preços JS | Confirmado |
| Numéricos inválidos | NaN, Infinity, string, quantidade fracionária, preços negativos e overflow extremo | Retornar 0 sem NaN/Infinity | Todos os casos protegidos pela função pura real | Confirmado |
| Criatividade | Alterar lanche, tamanho, quantidade e adicionais | Atualizar subtotal reutilizando cálculo | Parcial 18; exemplo 72; mudança de dataset 20; inválidos zero | Confirmado |
| RF05 estrutura | Pedido completo | article[data-subtotal] e filhos na ordem exigida | H3,P,P,UL,P,P,BUTTON; nomes e valores corretos | Confirmado |
| Opcionais ausentes | Veggie M, quantidade 1, sem telefone/adicionais/observação | Sem ul e sem parágrafo Obs.; subtotal 24 | Estrutura condicional correta | Confirmado |
| Texto seguro | Nome com `<img>` e observação com `<script>` | Exibir literalmente; nenhum nó executável | Nenhum img/script criado; window.falha ausente | Confirmado |
| RF06 | Remover cartão do meio e último | Remover somente correspondente | Maria removida, demais preservados; foco mantido utilizável | Confirmado |
| RF07 | 72 + 24; depois + 290 | Contagem 2/3 e totais 96/386 | Contagens e somas corretas | Confirmado |
| RF07 fonte de verdade | Alterar data-subtotal do primeiro cartão para 80 e remover o de 24 | Somar DOM: 80 + 290 = 370 | Total R$ 370,00 | Confirmado |
| RF07 estado vazio | Remover todos os cartões | Texto obrigatório, total zero, ilustração visível | Estado restaurado e foco no nome | Confirmado |
| RF08 | Adicionar pedido válido | Reset completo e foco no nome | Campos/seleções restaurados, erros removidos, pimenta e subtotal zero | Confirmado |
| Limpar | Campos preenchidos com pedido já registrado | Limpar apenas montagem | Comanda preservada, seleções e subtotal restaurados | Confirmado |
| Recarregar | Página com pedido | Sem persistência | Lista vazia após refresh | Confirmado |
| Teclado | Tab, Enter e seta direita | Acesso e operação nativos | Link de salto, todos os campos/ações, range e submit alcançados sem prender foco | Confirmado |
| Labels | Inspecionar inputs/select/textarea | Todos associados e IDs únicos | labels.length > 0 para cada controle, sem ID duplicado | Confirmado |
| Contraste | 14 pares de texto e bordas de controles | Texto ≥ 4,5:1; borda ≥ 3:1 | 15 testes de contraste aprovados | Confirmado parcial de acessibilidade |
| Offline | file:// e recursos da aplicação | Sem servidor ou HTTP(S) | HTML/CSS/JS locais e SVG/data URI; nenhum recurso HTTP(S) | Confirmado pelo método descrito |
| Console | Eventos log.entryAdded via BiDi desde antes da navegação | Nenhum erro | Lista erros_console vazia durante todos os fluxos | Confirmado |
| Build repetido | Duas execuções com cwd externo | Mesmos bytes nos três arquivos | Igualdade exata; sem marcadores ou duplicações | Confirmado |
| Marcador inválido | Cópia temporária com {{desconhecido}} | Falhar antes de sobrescrever entrega | Processo falha e preserva entrega anterior | Confirmado |

## Responsividade e revisão visual
Larguras/alturas reais do viewport (não apenas tamanho solicitado da janela): **1440×1000, 1280×800, 1366×768, 768×1024, 390×844 e 320×720**. Em todas, scrollWidth foi igual a clientWidth e todos os controles ficaram dentro da tela. A barra de rolagem vertical ocupa 12px no Firefox testado; isso não é overflow horizontal. Desktop/notebook: duas colunas; tablet/celular: empilhamento. Em notebook, há rolagem vertical intencional para manter controles legíveis de pelo menos 44px. Observações extensas e palavras de 180 caracteres quebram linha sem expandir a comanda.

As capturas foram inspecionadas nas duas rodadas. A primeira revelou oportunidade de reforçar trilho/pegador da pimenta, reduzir espaço entre seções, impedir títulos comprimidos e acomodar os preços dos tamanhos nas telas menores. A rodada final confirmou os refinamentos e o contraste maior nas bordas de campos/seletores. Foi preservada uma única interface, sem reduzir controles a dimensões difíceis de usar.

| Estado / tamanho | Captura real |
|---|---|
| Inicial sem pedidos | [desktop-vazio.png](evidencias/desktop-vazio.png) |
| Parcial | [desktop-parcial.png](evidencias/desktop-parcial.png) |
| Seleções | [desktop-selecionado.png](evidencias/desktop-selecionado.png) |
| Inválido | [desktop-invalido.png](evidencias/desktop-invalido.png) |
| Um pedido | [desktop-um-pedido.png](evidencias/desktop-um-pedido.png) |
| Vários pedidos / texto seguro | [desktop-varios-pedidos.png](evidencias/desktop-varios-pedidos.png) |
| Desktop 1440 | [layout-1440.png](evidencias/layout-1440.png) |
| Notebook 1280 e 1366 | [layout-1280.png](evidencias/layout-1280.png), [layout-1366.png](evidencias/layout-1366.png) |
| Tablet | [layout-768.png](evidencias/layout-768.png) |
| Celular, uma comanda | [mobile-390.png](evidencias/mobile-390.png) |
| Celular, observação extensa | [layout-390.png](evidencias/layout-390.png), [layout-320.png](evidencias/layout-320.png) |

## Problemas detectados e corrigidos
- O teste inicial de ausência de rede confundia o namespace SVG `http://www.w3.org/2000/svg` de uma data URI com uma requisição. A asserção passou a verificar URLs de recursos em src/href/url e APIs de rede. O namespace foi preservado corretamente.
- A janela do Firefox tem mínimo de 500px. A medição expôs que o primeiro pedido de 390/320 não correspondia ao viewport real. O executor foi corrigido para usar browsingContext.setViewport e afirmar innerWidth. As evidências finais são efetivamente de 390/320px.
- Firefox Snap precisa compartilhar o diretório de perfil com geckodriver. O executor usa profile-root acessível quando Snap está instalado e fecha a sessão ao terminar.
- Um teste extremo de arredondamento revelou Infinity com Number.MAX_VALUE. Foi reproduzido, corrigido e passou a integrar a regressão.
- As bordas decorativas originais não chegavam a 3:1 para identificar controles. Criado --borda-controle, preservando --borda para divisórias; teste de contraste reexecutado com aprovação.
- Em celular, lanche/quantidade foram empilhados para evitar truncamento do nome/preço. Preços dos tamanhos ganharam sua própria linha no segmento; a indicação de campos obrigatórios saiu da disputa com o título.
- O estado vazio passou a orientar ao formulário sem depender de ele estar ao lado. O range ganhou trilho/pegador autorais e área de 44px.

## Limitações verificáveis
Executado somente no Firefox instalado no Linux. Não foram testados Safari, Chromium, leitores de tela, aparelhos físicos ou acessibilidade assistiva completa. A revisão de teclado e os testes de contraste são parciais; não há alegação de conformidade integral WCAG. Preferência de redução de movimento possui regra CSS, mas não foi alternada no sistema. A validação de telefone foi deliberadamente omitida por ser opcional sem regra acadêmica. O telefone é lido, mas não acrescentado ao cartão para preservar a estrutura solicitada. Não há persistência, por decisão de escopo. O PDF foi lido localmente e não faz parte da entrega pública.

## Versionamento e publicação
As alterações foram registradas diretamente na branch main, com Conventional Commits, preservando os trabalhos anteriores. O README principal recebeu apenas um link para o projeto. A tentativa autorizada de `git push origin main` falhou com `fatal: could not read Username for 'https://github.com': No such device or address`. O ambiente não fornece autenticação HTTPS ao Git. Os commits permanecem locais, sem force push, reescrita ou tentativa de contornar a limitação. Após configurar autenticação na máquina, o responsável pode executar o mesmo comando para publicar.
