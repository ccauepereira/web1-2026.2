# UI/UX — operação de balcão

## Público e contexto
Atendente registra pedidos em uma sessão local, com consultas frequentes entre formulário e comandas. Prioridade: leitura rápida, seleção nativa e confirmação financeira antes do registro. O recarregamento apaga pedidos, conforme escopo acadêmico, informado discretamente no rodapé.

## Exploração e direção consolidada
A — Fast-food editorial: melhor identidade com tipografia forte, ketchup e creme; risco de excesso decorativo.
B — Artesanal: superfície quente e leitura calma; menos adequada como direção principal para uma operação rápida.
C — Terminal de balcão: agrupamento compacto, valores visíveis e alta utilidade; risco de aparência técnica impessoal.
Escolha: A + C, com textura visual de papel da B, sem imagens ou efeitos pesados. Marca pequena e formulário direto preservam a área útil em notebooks. Não foram implementadas três interfaces.

## Jornada e informação
Iniciar em Nome → escolher lanche/tamanho/quantidade → personalizar adicionais/pimenta → escolher entrega/horário e observação → conferir subtotal → Adicionar pedido → conferir comanda e total geral. Reset devolve foco ao nome para o próximo cliente. Remover é contextual e menos proeminente. Limpar restaura montagem sem afetar comandas.

## Wireframe textual
Cabeçalho compacto: [símbolo + BYTE BURGER] [REGISTRO DE PEDIDOS / Balcão]
Faixa principal: [Novo pedido / campos obrigatórios] | [Comandas / contador]
Esquerda: 01 Cliente (nome / telefone)
           02 Monte seu burger (lanche / quantidade, tamanho, adicionais, pimenta)
           03 Entrega (modalidade, horário / observação)
           erros, subtotal da montagem, Adicionar pedido / Limpar
Direita: estado vazio OU comandas em sequência; recibo de total geral
Rodapé: contexto acadêmico e aviso de sessão sem persistência

## Decisões de interação
Formulário único, sem etapas ocultas. As seções numeradas são marcadores visuais solicitados. Campos obrigatórios têm asterisco e legenda textual; telefone e observações indicam opcional. Radios iniciam sem seleção para que a intenção seja explícita. Preços ficam junto das opções. Quantidade tem limites nativos e validação JS; novalidate impede o navegador de bloquear mensagens personalizadas. Erros são agrupados, associados aos controles e o primeiro inválido recebe foco. Dados são texto, nunca HTML. Telefone é lido e mantido apenas durante a montagem, sem alteração da estrutura acadêmica do cartão.

## Estados
Vazio: comanda ilustrada, texto exigido e orientação. Parcial: subtotal considera apenas componentes válidos, zera se lanche ou quantidade forem inválidos. Selecionado: input marcado, contorno e superfície quente. Inválido: erro textual por problema, classe erro e atributos ARIA. Preenchido: comanda com cliente, lanche/tamanho, quantidade/entrega/horário, pimenta e apenas adicionais/observações presentes.

## Responsividade e hierarquia
Desktop lateral assimétrico; tablet e celular em fluxo vertical. Campos relacionados em pares onde há espaço. Marca e ação principal vermelhas; valor da montagem em faixa clara e total registrado em recibo escuro distinguem seus significados. Comandas trazem separadores pontilhados e títulos claros. Tipografia nativa permite uso offline e mantém leitura operacional. Não há navegação fictícia, status ou contagem inventada.

## Revisão de usabilidade
Foram realizadas duas rodadas de revisão no Firefox, com capturas reais dos estados inicial, parcial, inválido, selecionado, um pedido e vários pedidos, além de observações longas. A segunda rodada refinou o range, compactou separações e reorganizou campos/títulos/segmentos no celular. As bordas dos controles ganharam um token de contraste próprio. A orientação do vazio agora independe da posição lateral do formulário. Viewports de 1440, 1280, 1366, 768, 390 e 320px foram medidos efetivamente, sem overflow horizontal. Detalhes, evidências e limites em [TESTES.md](TESTES.md).

A matriz foi usada qualitativamente, sem pontuação inventada: identidade pela marca autoral e comandas; composição pela assimetria e resumos distintos; operação pelos inputs nativos e foco; consistência pelos tokens; responsividade pelo empilhamento; acessibilidade por labels/erros/teclado/contraste; acabamento por picotes discretos, separadores e áreas de interação. Em notebook, a rolagem vertical foi mantida para preservar a legibilidade e os alvos. Não houve pesquisa com atendentes reais; a revisão foi técnica e visual. Critérios: identidade (20%), composição (15%), operação (20%), consistência (15%), responsividade (10%), acessibilidade (10%), acabamento (10%). Não atribuir pontuações sem método ou apresentar a matriz na aplicação.
