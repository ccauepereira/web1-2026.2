function criarCartaoPedido(pedido, subtotal) {
  const cartao = document.createElement('article');
  cartao.classList.add('card-pedido');
  cartao.dataset.subtotal = subtotal;
  cartao.appendChild(criarElemento('h3', pedido.nome + ' — ' + pedido.lanche + ' (' + pedido.tamanho + ')'));
  cartao.appendChild(criarElemento('p', 'Qtd: ' + pedido.quantidade + ' | ' + pedido.entrega + ' às ' + pedido.horario));
  cartao.appendChild(criarElemento('p', 'Pimenta: ' + pedido.pimenta + '/5'));

  if (pedido.adicionais.nomes.length > 0) {
    const lista = document.createElement('ul');
    pedido.adicionais.nomes.forEach(function (nome) {
      lista.appendChild(criarElemento('li', nome));
    });
    cartao.appendChild(lista);
  }
  if (pedido.observacoes) cartao.appendChild(criarElemento('p', 'Obs.: ' + pedido.observacoes));
  cartao.appendChild(criarElemento('p', 'Subtotal: ' + formatarMoeda(subtotal), 'subtotal'));

  const botaoRemover = criarElemento('button', 'Remover', 'btn-remover');
  botaoRemover.type = 'button';
  botaoRemover.setAttribute('aria-label', 'Remover pedido de ' + pedido.nome);
  botaoRemover.addEventListener('click', function () {
    const proximoBotao = cartao.nextElementSibling?.querySelector('.btn-remover');
    const anteriorBotao = cartao.previousElementSibling?.querySelector('.btn-remover');
    cartao.remove();
    atualizarResumo();
    (proximoBotao || anteriorBotao || document.getElementById('nome')).focus();
  });
  cartao.appendChild(botaoRemover);
  return cartao;
}

function adicionarPedido(pedido, subtotal) {
  document.getElementById('lista-pedidos').appendChild(criarCartaoPedido(pedido, subtotal));
  atualizarResumo();
}
