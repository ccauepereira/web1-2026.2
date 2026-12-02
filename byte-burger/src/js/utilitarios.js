function formatarMoeda(valor) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valor);
}

function criarElemento(tag, texto, classe = '') {
  const elemento = document.createElement(tag);
  elemento.textContent = texto;
  if (classe) elemento.classList.add(classe);
  return elemento;
}
