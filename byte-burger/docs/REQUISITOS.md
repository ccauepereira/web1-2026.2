# Requisitos e rastreabilidade

## Fonte de verdade e limites
Trabalho06.pdf, cinco páginas, IFCE Campus Maracanaú, Daniel Ferreira, Programação Web I, Trabalho 6, 02/12/2026, 2026.2. Lido integralmente no ambiente local; não distribuído no repositório. O briefing detalha o visual e fixa cardápio, quantidade inteira e a única criatividade escolhida. O PDF permite alterar lanches/preços. Exemplos ilustrativos do PDF não substituem a fórmula.

## Campos e contrato
| Campo | Elemento / identificador | Regra |
|---|---|---|
| Nome | text #nome | Obrigatório, remover espaços nas extremidades; só espaços é inválido |
| Telefone | tel #telefone | Opcional; não impor máscara ou validação adicional |
| Lanche | select #lanche | Obrigatório; primeira opção Selecione... com value vazio |
| Tamanho | radio name=tamanho | P, M ou G; obrigatório, sem seleção inicial |
| Quantidade | number #quantidade | Inteiro 1–10, inicial 1 |
| Adicionais | checkbox name=adicional | Opcionais; cada input tem data-preco |
| Pimenta | range #pimenta | 0–5, inicial 0; indicador #valor-pimenta |
| Entrega | radio name=entrega | Retirada no balcão ou Delivery; obrigatório, sem seleção inicial |
| Horário | time #horario | Obrigatório, sem restrição de horário comercial |
| Observações | textarea #observacoes | Opcional; texto seguro, sem HTML interpretado |

Controles e saída: #btn-adicionar; botão Limpar; #mensagens; parágrafo #contador; contêiner #lista-pedidos; parágrafo #total-geral. Todos os campos possuem label. Grupos possuem fieldset e legend. Formulário usa novalidate para permitir todas as mensagens personalizadas.

## Cardápio
| Categoria | Item | Valor por unidade |
|---|---|---:|
| Lanche | Byte Classic | R$ 18,00 |
| Lanche | Byte Bacon | R$ 24,00 |
| Lanche | Byte Double | R$ 29,00 |
| Lanche | Byte Veggie | R$ 21,00 |
| Tamanho | P / M / G | + R$ 0,00 / 3,00 / 6,00 |
| Adicional | Bacon / Queijo extra / Ovo / Cheddar / Cebola caramelizada | + R$ 4,00 / 3,00 / 2,00 / 4,00 / 3,00 |

Preços são atributos data-preco no HTML, sem tabela duplicada no JavaScript. Subtotal = (lanche + tamanho + adicionais) × quantidade. Valores exibidos em reais; sem taxas. Exemplo de aceitação: (24 + 6 + 4 + 2) × 2 = 72.

## Matriz de rastreabilidade
| Requisito | Critério de aceitação | Implementação | Evidência executada (detalhes em TESTES.md) |
|---|---|---|---|
| RF01 | Indicador acompanha input de pimenta entre 0 e 5 | principal.js, formulario.js | Navegador: range e reset |
| RF02 | Ler todos os campos, grupos com querySelectorAll, sem recarga | formulario.js, principal.js | Navegador: cartão e leitura |
| RF03 | Uma mensagem por problema, classe erro, remover erros anteriores, impedir cartão inválido | validacao.js | Testes puros + navegador: vazio, espaços, limites |
| RF04 | Cálculo puro a partir de dataset.preco e formatação BRL | calculos.js, formulario.js, utilitarios.js | node:test + exemplo de R$ 72 no navegador |
| RF05 | article.card-pedido[data-subtotal], h3, metadados, pimenta, ul e observações condicionais, subtotal e botão | pedidos.js | Navegador: estrutura e texto seguro |
| RF06 | Remover apenas cartão correspondente e atualizar resumo | pedidos.js | Navegador: remoção com vários cartões |
| RF07 | querySelectorAll de cartões, quantidade e total pelo DOM, estado vazio | resumo.js | Navegador: adicionar, remover e alterar data-subtotal |
| RF08 | Reset dos campos, pimenta, erros, subtotal e foco no nome; Limpar preserva pedidos | formulario.js, principal.js | Navegador: reset e foco |
| Criatividade única | Subtotal em tempo real usa mesmo cálculo; nunca NaN/Infinity | resumo.js, calculos.js | Testes puros + navegador: input/change |
| Entrega | Apenas index.html, style.css e script.js, abre por file:// | scripts/build.mjs, dist | Build repetido + navegador offline |

## Restrições e aceite transversal
Sem bibliotecas, frameworks, npm, CDNs, eventos inline, alert/prompt/confirm ou innerHTML para mensagens/cartões. Sem backend, persistência ou funcionalidades extras. Operação por teclado, foco visível, labels e feedback acessível. Layout lateral no desktop e vertical no celular, sem rolagem horizontal. Cartão preserva a ordem acadêmica; telefone é lido, mas não acrescenta outro elemento ao cartão exigido. O relatório de execução e status de cada verificação fica em TESTES.md.

## Resultado de implementação
RF01–RF08 e a única criatividade foram exercitados na entrega real pelo Firefox. Foram aprovadas 49 verificações de navegador e 34 testes Node (cálculo, validação, build e contraste), com limites de acessibilidade e compatibilidade registrados em TESTES.md. Os arquivos acadêmicos finais permanecem em dist, gerados a partir de src.
