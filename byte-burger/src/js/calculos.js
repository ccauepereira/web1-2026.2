// Os preços chegam do HTML. Não há tabela de cardápio no JavaScript.
function calcularSubtotal(precoLanche, precoTamanho, somaAdicionais, quantidade) {
  const valores = [precoLanche, precoTamanho, somaAdicionais, quantidade];
  if (!valores.every(Number.isFinite)) return 0;
  if (precoLanche <= 0 || precoTamanho < 0 || somaAdicionais < 0) return 0;
  if (!Number.isInteger(quantidade) || quantidade < 1 || quantidade > 10) return 0;

  const subtotal = (precoLanche + precoTamanho + somaAdicionais) * quantidade;
  const subtotalArredondado = Math.round(subtotal * 100) / 100;
  return Number.isFinite(subtotalArredondado) ? subtotalArredondado : 0;
}
