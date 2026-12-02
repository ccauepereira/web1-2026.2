const formulario = document.getElementById('formulario-pedido');

formulario.addEventListener('submit', function (evento) {
  evento.preventDefault();
  limparErros();
  const pedido = lerFormulario();
  const problemas = validarPedido(pedido);
  if (problemas.length > 0) {
    exibirErros(problemas);
    return;
  }
  const subtotal = calcularSubtotal(pedido.precoLanche, pedido.precoTamanho, pedido.adicionais.soma, pedido.quantidade);
  adicionarPedido(pedido, subtotal);
  limparFormulario();
});

formulario.addEventListener('input', function () {
  atualizarPimenta();
  atualizarSubtotalEmTempoReal();
});
formulario.addEventListener('change', atualizarSubtotalEmTempoReal);
document.getElementById('btn-limpar').addEventListener('click', limparFormulario);

atualizarPimenta();
atualizarResumo();
atualizarSubtotalEmTempoReal();
