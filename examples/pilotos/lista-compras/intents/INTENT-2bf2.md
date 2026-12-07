---
id: INTENT-2bf2
title: Filter pending shopping items
status: done
story_points: 1
retry_count: 0
branch: intent/2bf2-filter-pending-shopping-items
---

# Description

Como comprador, quero alternar entre todos os itens e apenas os pendentes para encontrar rapidamente o que falta comprar. A lista existente já cadastra itens e permite marcar uma compra. Preservar o comportamento atual ao selecionar Todos.

Plano técnico do Planner

1. Acrescentar um controle rotulado para Todos e Pendentes, iniciando em Todos.
2. Derivar os itens visíveis da lista completa e do filtro ativo, mantendo os mesmos IDs, nomes, ordem e estado de compra. Reutilizar as operações existentes de cadastro e alternância.
3. Atualizar a renderização após cadastro, mudança de filtro e marcação de compra. Validar o domínio e o fluxo pela interface, incluindo lista vazia e ausência de pendências.

O filtro atua sobre o estado em memória desta sessão. O principal risco é perder itens comprados ao filtrar ou deixar uma linha comprada visível em Pendentes por falta de nova renderização.

# Acceptance Criteria

- [x] Ao abrir a página, Todos está selecionado e exibe todos os itens na ordem de cadastro, com os controles existentes de adicionar e marcar compra.
- [x] Ao selecionar Pendentes, a lista exibe somente itens com compra desmarcada. Voltar a Todos recupera todos os itens com seus nomes, IDs e estados preservados.
- [x] Marcar um item como comprado em Pendentes remove sua linha imediatamente. Desmarcá-lo em Todos permite que ele reapareça em Pendentes.
- [x] Adicionar um item válido enquanto Pendentes está ativo mantém o filtro selecionado e mostra o novo item como pendente. Nomes em branco continuam sem criar itens.
- [x] A interface apresenta uma mensagem de lista vazia quando não há itens e uma mensagem de ausência de pendências quando todos estão comprados e Pendentes está ativo.
- [x] O filtro tem rótulo e pode ser operado por teclado. Os testes existentes de cadastro e alternância continuam passando, e a validação cobre as mudanças de filtro e a preservação da lista completa.

# Related Files

- `index.html` — formulário e contêiner da lista. Ponto de entrada da interface atual.
- `app.js` — conecta cadastro, filtro Todos/Pendentes, alternância de compra e renderização.
- `shopping-list.js` — operações de domínio para adicionar e alternar itens.
- `shopping-list.test.js` — cobre cadastro, alternância, filtragem, preservação da lista completa e estados sem itens ou sem pendências.
- `README.md` — instruções para executar, usar e validar o piloto.
- `.aidlc/config.yaml` — governança, validação e agentes do projeto.
- `.aidlc/workflow.md` e `AGENTS.md` — instruções do fluxo AI-DLC.

# Implementation Notes

- 2026-12-04. O desenvolvedor aprovou a entrada em in_development no chat do piloto.

- Builder. Implementado controle nativo Mostrar com Todos como padrão e Pendentes, reutilizando a lista completa em memória.
- Builder. filterItems deriva os itens visíveis sem alterar IDs, ordem, nomes ou estados. Cadastro preserva o filtro ativo, e marcar uma compra em Pendentes atualiza a lista imediatamente.
- Builder. Adicionadas mensagens de lista vazia e ausência de pendências. Ao remover a linha focada de Pendentes, o foco vai para o próximo controle disponível na lista ou para o filtro.
- Builder. Validação inicial em 2026-12-04 com node ../package/dist/aidlc.js doctor e bun test. Doctor passou com aviso esperado sobre observação manual. O teste de base passou com 1 pass e 0 fail. O Tester depois acrescentou cobertura específica, registrada em Test Notes.
- Documenter. Adicionado README em português com execução, controles, escopo de sessão e comandos de validação. Relacionadas as notas de arquivos ao código e testes concluídos.
# Test Notes

- 2026-12-04. Doctor via node ../package/dist/aidlc.js doctor passou. O Doctor reportou zero erros e o aviso esperado de que a atividade do Observer foi informada manualmente e não verifica hooks automáticos ou execução contínua.
- 2026-12-04. bun test passou com quatro testes e zero falhas. Cobertura: cadastro e alternância existentes; filtragem somente de pendentes sem mutação da lista completa; remoção e reaparecimento de item ao alternar compra; cadastro sob o filtro Pendentes; lista vazia e nenhuma pendência.
- Limite da suíte: os testes automatizados exercitam funções de domínio, sem montar o DOM nem dirigir um navegador. A verificação manual da interface segue com o Lead developer.

- Navegador integrado Codex: lista vazia inicial, cadastro por Enter, filtro pelo teclado, marcação com Espaço, atualização de pendências, retorno a Todos com ordem/estado preservados, desmarcação e rejeição de item em branco verificados.

# Review Notes

APPROVED.

- 2026-12-04. Revisão independente do agente review_list sobre o diff dos quatro arquivos em relação à base do índice Git. Os seis critérios foram conferidos contra código, testes de domínio e evidência de execução no navegador registrada pelo Lead developer.
- A seleção deriva os itens visíveis da coleção completa, preservando identidade, ordem e estado. O cadastro e a alternância existentes continuam em uso. O controle nativo rotulado, as mensagens de estado e a recuperação de foco atendem ao fluxo por teclado verificado.
- A renderização insere nomes como texto por append, preservando a segurança do conteúdo digitado. O escopo continua limitado ao filtro em memória, com lógica pequena e reutilização das funções existentes.
- Validação repetida pelo Reviewer. check-setup, branch, doctor e validate passaram. bun test passou com quatro testes e zero falhas. Doctor manteve apenas o aviso esperado de atividade manual do Observer.
- A suíte automatizada cobre o domínio. A evidência de teclado e renderização vem da execução do Lead developer no navegador integrado, registrada em Test Notes.
- 2026-12-07. O desenvolvedor aprovou no chat a conclusão do intent e autorizou commit, push e abertura de PR.

# Commits
