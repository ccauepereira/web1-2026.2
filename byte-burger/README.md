# Byte Burger

Página de registro de pedidos de balcão, com identidade visual Digital Diner e comandas digitais.

Trabalho 06 de Programação Web I — IFCE Campus Maracanaú, professor Daniel Ferreira, semestre 2026.2.
Desenvolvido com apoio de inteligência artificial na implementação, refatoração e verificação.

## Funcionalidades

- Montagem do pedido com cliente, lanche, tamanho, quantidade, adicionais e pimenta.
- Escolha de retirada ou delivery, horário e observações opcionais.
- Validação dos campos, subtotal em tempo real, contador e total geral.
- Remoção de pedidos e limpeza do formulário, com navegação por teclado e layout responsivo.

## Tecnologias

HTML5, CSS3, JavaScript Vanilla e Git. Sem frameworks, bibliotecas externas ou backend.

## Estrutura

```text
byte-burger/
├── src/
│   ├── html/
│   ├── css/
│   └── js/
├── dist/
│   ├── index.html
│   ├── style.css
│   └── script.js
├── .gitignore
└── README.md
```

`src` contém o código-fonte modularizado. `dist` contém a versão pronta para execução e entrega.

## Como abrir

Abra [dist/index.html](dist/index.html) diretamente no navegador, mantendo `style.css` e `script.js`
na mesma pasta. Não é necessário instalar dependências, iniciar servidor ou acessar a internet.

Os pedidos são mantidos apenas na página aberta e são apagados ao recarregar.
