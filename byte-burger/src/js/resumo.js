function atualizarResumo() {
  const cartoes = document.querySelectorAll('.card-pedido');
  let total = 0;
  cartoes.forEach(function (cartao) {
    total += Number(cartao.dataset.subtotal);
  });
  document.getElementById('contador').textContent = cartoes.length === 0
    ? 'Nenhum pedido registrado'
    : cartoes.length + (cartoes.length === 1 ? ' pedido registrado' : ' pedidos registrados');
  document.getElementById('total-geral').textContent = 'Total geral: ' + formatarMoeda(total);
  document.getElementById('estado-vazio').hidden = cartoes.length > 0;
}

function atualizarSubtotalEmTempoReal() {
  const pedido = lerFormulario();
  const subtotal = calcularSubtotal(pedido.precoLanche, pedido.precoTamanho, pedido.adicionais.soma, pedido.quantidade);
  document.getElementById('subtotal-tempo-real').textContent = formatarMoeda(subtotal);
}
