# Design system — Digital Diner

## Conceito
Uma bancada digital com linguagem de embalagem e comanda: marca compacta, títulos fortes, números tabulares e papel quente. Símbolo SVG autoral combina duas chaves de código com camadas de hambúrguer. A composição editorial usa vermelho na faixa da marca e ação principal; creme no fundo e carvão na estrutura. Não há fotografias, fontes externas ou recursos de rede.

## Tokens e hierarquia
| Token CSS | Valor | Uso |
|---|---|---|
| --ketchup | #C52828 | Marca, seleção, botão principal |
| --ketchup-escuro | #941E1E | Hover e texto de destaque |
| --mostarda | #F4C542 | Detalhe da marca e marcador de seção |
| --creme | #FFF4DF | Fundo |
| --papel | #FFFCF7 | Formulário, campos, comandas |
| --carvao | #211A16 | Texto, bordas estruturais e total geral |
| --secundario | #695B50 | Texto auxiliar |
| --borda | #D8C9B5 | Divisórias decorativas |
| --borda-controle | #9B8878 | Limites de campos, seletores e trilho do range |
| --sucesso | #276749 | Disponível para feedback semântico |
| --erro | #B91C1C | Mensagens e controles inválidos |

Fontes nativas: Arial/Helvetica para operação; Arial Black/Impact para marca e títulos; ui-monospace para rótulos editoriais. Corpo 16px, labels 14px, metadados 13px; hierarquia de títulos e preços com clamp. Escala de espaço 4, 8, 12, 16, 24, 32, 48px. Raios 4px e 8px; bordas 1px e estrutura 2px. Sombra discreta de 3px deslocada, sem desfoque. Largura máxima 1280px. Transição 140ms, desativada quando há preferência por redução de movimento. Valores exatos centralizados em src/css/base/tokens.css.

## Componentes e estados
- Marca: símbolo SVG e nome empilhado, assinatura Registro de pedidos.
- Campo: label visível, papel, borda firme, foco contornado; .erro e aria-invalid indicam problema além de cor, com mensagem associada.
- Segmentos: radio nativo visível + tamanho/preço, seleção ketchup clara, foco por focus-within. Adicionais usam o mesmo vocabulário e checkbox nativo.
- Range: intensidade entre Suave e Intensa, output numérico ao lado, trilho de contraste reforçado e pegador ketchup; área de 44px e navegação nativa por setas.
- Botões: principal vermelho e texto branco; secundário contornado; Remover com texto sublinhado. Hover muda superfície/decoração, active desloca 1px, focus-visible tem contorno separado.
- Comanda: article em papel, topo espesso, divisória tracejada, pequeno picote CSS, título e subtotal distintos; observações quebram palavras longas.
- Resumo: subtotal em montagem em faixa creme no formulário; total registrado em recibo carvão, texto creme e números tabulares.
- Estado vazio: SVG de comanda, Nenhum pedido registrado e instrução curta; ocultado com hidden ao adicionar.

## Acessibilidade e responsividade
Labels e grupos semânticos preservados. Foco de teclado visível; áreas mínimas de 44px nos botões e opções. Erros individuais associados por aria-describedby; região role=alert. Contador e subtotal têm aria-live=polite. Nenhum resultado depende só da cor: input marcado, borda, texto e mensagens permanecem. Cores claras não são usadas como texto sobre branco. Testes calculam as razões WCAG de 14 pares de texto (mínimo 4,5:1) e borda de controle (mínimo 3:1); são verificações parciais de acessibilidade, não uma certificação. Não há declaração de conformidade integral WCAG; alcance da revisão em TESTES.md.

Grid desktop ~58% / 42%, coluna de pedidos com fundo creme e formulário em papel. Em até 900px as áreas empilham. Em até 540px nome/telefone, lanche/quantidade e linha de entrega empilham; tamanhos mantêm três segmentos, adicionais passam a uma coluna. Sem posicionamento fixo de resumos que cubra campos.

## Exemplos
Para uma ação principal: button.botao.botao-primario. Para agrupamento de opções: fieldset.grupo-opcoes com legend e label.opcao contendo input e span. Para valor financeiro: usar formatarMoeda e classe de números tabulares; nunca concatenar R$ manualmente. Novas cores ou medidas recorrentes devem reutilizar ou justificar tokens; não criar variantes sem uso.
