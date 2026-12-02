function validarPedido(pedido) {
  const problemas = [];
  if (!pedido.nome.trim()) problemas.push({ campo: 'nome', mensagem: 'Informe o nome do cliente.' });
  if (!pedido.lanche) problemas.push({ campo: 'lanche', mensagem: 'Selecione um lanche.' });
  if (!pedido.tamanho) problemas.push({ campo: 'tamanho', mensagem: 'Selecione o tamanho do burger.' });
  if (!Number.isInteger(pedido.quantidade) || pedido.quantidade < 1 || pedido.quantidade > 10) {
    problemas.push({ campo: 'quantidade', mensagem: 'Informe uma quantidade inteira de 1 a 10.' });
  }
  if (!pedido.entrega) problemas.push({ campo: 'entrega', mensagem: 'Selecione a modalidade de entrega.' });
  if (!pedido.horario) problemas.push({ campo: 'horario', mensagem: 'Informe o horário de entrega ou retirada.' });
  return problemas;
}

function limparErros() {
  const mensagens = document.getElementById('mensagens');
  mensagens.replaceChildren();
  mensagens.hidden = true;
  document.querySelectorAll('.erro').forEach(function (campo) {
    campo.classList.remove('erro');
    campo.removeAttribute('aria-invalid');
    campo.removeAttribute('aria-describedby');
  });
}

function obterCamposDoProblema(nome) {
  if (nome === 'tamanho' || nome === 'entrega') {
    return document.querySelectorAll('input[name="' + nome + '"]');
  }
  return [document.getElementById(nome)];
}

function exibirErros(problemas) {
  const mensagens = document.getElementById('mensagens');
  mensagens.hidden = false;
  problemas.forEach(function (problema) {
    const mensagem = criarElemento('p', problema.mensagem);
    mensagem.id = 'erro-' + problema.campo;
    mensagens.appendChild(mensagem);
    obterCamposDoProblema(problema.campo).forEach(function (campo) {
      campo.classList.add('erro');
      campo.setAttribute('aria-invalid', 'true');
      campo.setAttribute('aria-describedby', mensagem.id);
    });
  });
  obterCamposDoProblema(problemas[0].campo)[0].focus();
}
