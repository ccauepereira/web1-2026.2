function obterRadioMarcado(nomeDoGrupo) {
  const opcoes = document.querySelectorAll('input[name="' + nomeDoGrupo + '"]');
  for (const opcao of opcoes) {
    if (opcao.checked) return opcao;
  }
  return null;
}

function obterAdicionais() {
  const marcados = document.querySelectorAll('input[name="adicional"]:checked');
  const nomes = [];
  let soma = 0;
  marcados.forEach(function (item) {
    nomes.push(item.value);
    soma += Number(item.dataset.preco);
  });
  return { nomes, soma };
}

function lerFormulario() {
  const lanche = document.getElementById('lanche');
  const opcaoEscolhida = lanche.options[lanche.selectedIndex];
  const tamanho = obterRadioMarcado('tamanho');
  const entrega = obterRadioMarcado('entrega');
  return {
    nome: document.getElementById('nome').value.trim(),
    telefone: document.getElementById('telefone').value.trim(),
    lanche: lanche.value,
    precoLanche: Number(opcaoEscolhida.dataset.preco || 0),
    tamanho: tamanho ? tamanho.value : '',
    precoTamanho: tamanho ? Number(tamanho.dataset.preco) : 0,
    quantidade: Number(document.getElementById('quantidade').value),
    adicionais: obterAdicionais(),
    pimenta: document.getElementById('pimenta').value,
    entrega: entrega ? entrega.value : '',
    horario: document.getElementById('horario').value,
    observacoes: document.getElementById('observacoes').value.trim()
  };
}

function atualizarPimenta() {
  document.getElementById('valor-pimenta').textContent = document.getElementById('pimenta').value;
}

function limparFormulario() {
  document.getElementById('formulario-pedido').reset();
  limparErros();
  atualizarPimenta();
  atualizarSubtotalEmTempoReal();
  document.getElementById('nome').focus();
}
