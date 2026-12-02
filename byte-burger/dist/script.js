// Funcionalidade criativa: subtotal em tempo real, reutilizando o cálculo do registro de pedidos.
(function () {
'use strict';

/* utilitarios.js */
function formatarMoeda(valor) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valor);
}

function criarElemento(tag, texto, classe = '') {
  const elemento = document.createElement(tag);
  elemento.textContent = texto;
  if (classe) elemento.classList.add(classe);
  return elemento;
}

/* calculos.js */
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

/* formulario.js */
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

/* validacao.js */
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

/* pedidos.js */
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

/* resumo.js */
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

/* principal.js */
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

})();
