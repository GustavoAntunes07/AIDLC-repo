# Lista de compras

Aplicação de uma página para cadastrar itens, marcá-los como comprados e alternar entre a lista completa e as pendências. O filtro atua na sessão atual do navegador. Os dados não são persistidos após recarregar a página.

## Executar

Com Bun instalado, execute o comando abaixo na pasta do projeto para iniciar o servidor dos dois pilotos.

```sh
bun ../serve-pilots.js
```

Abra `http://127.0.0.1:4173/lista-compras/`. Para escolher outra porta, informe-a ao comando, por exemplo `bun ../serve-pilots.js 4300`, e use a mesma porta no endereço.

## Usar

Digite um item e pressione Enter ou selecione **Adicionar**. O controle **Mostrar** alterna entre **Todos** e **Pendentes**. Marque a caixa ao lado de um item para registrar a compra. Em Pendentes, o item marcado sai da lista visível, mas continua disponível em Todos. Uma mensagem informa quando a lista está vazia ou não há pendências.

## Validar

```sh
bun test
```

Os testes automatizados cobrem cadastro e filtro no domínio. A verificação de teclado e renderização também foi feita no navegador integrado do Codex.

Para verificar a instalação do fluxo, execute `aidlc doctor` com o CLI local do AI-DLC 0.7.0 disponível no PATH.

## Arquivos principais

- `index.html` contém o formulário, o filtro e a lista.
- `app.js` conecta os controles e renderiza o estado atual.
- `shopping-list.js` contém cadastro, alternância de compra e filtragem.
- `shopping-list.test.js` cobre essas operações.
