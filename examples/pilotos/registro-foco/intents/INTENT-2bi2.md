---
id: INTENT-2bi2
title: Build a local focus session log
status: done
story_points: 1
retry_count: 1
branch: intent/2bi2-build-a-local-focus-session-log
---

# Description

Como estudante, quero registrar o nome de uma atividade e os minutos de foco para acompanhar o que pratiquei. O MVP precisa listar sessões, somar o tempo e recuperar os dados no mesmo navegador. Usar HTML, CSS e JavaScript sem dependências ou backend.

Plano técnico do Planner

1. Criar uma página em português com formulário rotulado, lista de sessões, total de minutos e mensagem para o estado vazio. Usar HTML semântico e CSS responsivo.
2. Manter regras de validação e totalização em funções que possam ser exercitadas sem o navegador. Adotar nome com espaços externos removidos e limite de 100 caracteres, duração inteira de 1 a 1440 minutos e ordem cronológica.
3. Persistir cada nova sessão em um registro próprio do armazenamento local e recuperar o conteúdo ao carregar. Continuar lendo o histórico legado, validar os dados antes de usá-los e informar falhas de leitura ou gravação na interface.
4. Validar cadastro, rejeição de entradas inválidas, totalização, recuperação dos dados e operação pela interface, incluindo recarga da página.

Os limites de nome e duração são decisões reversíveis para este piloto. O armazenamento pertence ao navegador e à origem usados. Conteúdo inválido e indisponibilidade de localStorage são os principais riscos técnicos e precisam de comportamento verificável.

# Acceptance Criteria

- [x] A página apresenta campos rotulados para atividade e minutos, ação de registrar, lista de sessões e total de minutos. Uma instalação sem dados mostra lista vazia e total zero.
- [x] Registrar uma atividade com nome de 1 a 100 caracteres após remover espaços externos e duração inteira entre 1 e 1440 minutos acrescenta uma sessão e limpa o formulário.
- [x] Nome vazio ou acima do limite e duração vazia, fracionária, não numérica ou fora do intervalo são recusados com mensagem identificável, preservando as sessões e o total existentes.
- [x] Cada sessão mostra o nome e a duração em ordem de cadastro. O total corresponde à soma dos minutos de todas as sessões, inclusive quando há nomes repetidos.
- [x] Recarregar a página na mesma origem e navegador recupera as sessões gravadas e recalcula o mesmo total.
- [x] Conteúdo armazenado malformado ou com sessões inválidas permite abrir a página com estado vazio e aviso. Falha de leitura ou gravação apresenta aviso e mantém a interface utilizável, com as sessões da execução atual disponíveis em memória.
- [x] O formulário pode ser preenchido e enviado por teclado, o conteúdo permanece utilizável em tela estreita, e as validações configuradas passam com evidência registrada no intent.

# Related Files

- `index.html` — formulário acessível para atividade e minutos, lista de sessões e total.
- `app.js` — validação, renderização e leitura e gravação no armazenamento local, incluindo sessões em chaves próprias e suporte de leitura ao histórico legado.
- `styles.css` — estilos responsivos para a página.
- `app.test.js` — cobertura de regras, fluxo do formulário, persistência, falhas e gravações concorrentes.
- `README.md` — instruções de execução, uso e validação do piloto.
- Não há dependências externas. O aplicativo usa HTML, CSS, JavaScript e armazenamento do navegador.
- `.aidlc/config.yaml` — governança, validação e agentes do projeto.
- `.aidlc/workflow.md` e `AGENTS.md` — instruções do fluxo AI-DLC.

# Implementation Notes

- 2026-12-04. O desenvolvedor aprovou a entrada em in_development no chat do piloto.
- Documenter. README.md descreve execução, validação, dados vinculados à mesma origem, compatibilidade de leitura do histórico legado, registros independentes por sessão e aviso quando o armazenamento falha.
- Builder criou index.html, styles.css e app.js com formulário em português, mensagens anunciadas, foco no campo inválido e layout de uma coluna em telas estreitas.
- As funções exportadas createSession e totalMinutes concentram validação e soma. loadSessions e saveSessions recebem uma função de acesso ao storage para tratar tanto falhas no acesso quanto em getItem/setItem. A chave é registro-foco.sessions.v1 e cada sessão usa activity e minutes.
- Dados armazenados passam pela validação antes da renderização. Conteúdo inválido inicia uma lista vazia com aviso. Sessões novas permanecem em memória quando a gravação falha. Nomes são apresentados com textContent.
- Verificação do Builder em 2026-12-04 passou com node --check app.js, doctor e smoke de cadastro normalizado, soma, persistência, rejeição de entrada inválida, conteúdo malformado e armazenamento bloqueado. Testes completos e interação pelo navegador seguem para o Tester.
- Retrabalho do ciclo 1. Cada nova sessão é persistida em registro-foco.sessions.v1.entry.<id>, com ID estável durante falhas e tentativas repetidas. As abas gravam chaves independentes e o array legado em registro-foco.sessions.v1 é lido sem substituição. A memória mantém as sessões da execução quando leitura ou gravação falha.
- A ordenação mantém o histórico legado primeiro na ordem original, seguido de registros novos por instante de criação, com desempate por ID. Após cada cadastro, a interface mescla por ID os registros recuperados e as sessões locais. Nomes repetidos continuam representando sessões independentes.
- Identificadores usam crypto.randomUUID quando disponível. O fallback combina identificador aleatório por instância e contador local para manter a operação em origens que restringem a API. As assinaturas públicas permanecem síncronas. Os storages de teste precisam implementar length e key(index), além de getItem/setItem.
- Smoke do retrabalho passou para histórico legado, duas abas com cópias antigas, repetição da gravação sem duplicação e recuperação de gravação bloqueada. node --check app.js, doctor e validate passaram. Regressões completas do fluxo mountApp seguem para Tester.

# Test Notes

- 2026-12-04. `node ../package/dist/aidlc.js branch INTENT-2bi2` confirmou a branch do intent.
- 2026-12-04. `bun test` passou: 9 testes, 0 falhas. Cobertura de normalização, limites 1–100 caracteres e 1–1440 minutos, entradas inválidas, atividades repetidas, soma, persistência e recarga simulada, dados armazenados inválidos, falhas de leitura/gravação e preservação de estado com avisos.
- 2026-12-04. O teste de integração usou um DOM mínimo em memória para exercitar submissão, foco, mensagens, lista e total. A estrutura HTML foi verificada para rótulos e controles. O CSS contém regra responsiva até 32rem. Teste visual num navegador real não ficou disponível nesta etapa.
- 2026-12-04. `node --check app.js` e `node --check app.test.js` passaram. `bun build app.js --target browser --outdir $env:TEMP/registro-foco-build` passou.
- 2026-12-04. `node ../package/dist/aidlc.js doctor` e `node ../package/dist/aidlc.js validate` passaram. O Doctor manteve o aviso conhecido de que atividade do Observer é reportada manualmente e execução contínua não é verificada.
- Navegador integrado Codex: abertura com total zero, cadastro por Enter de duas sessões com nome repetido, erro identificável para duração fracionária com total preservado, recarga recuperando as duas sessões na mesma ordem e total de 40 minutos. Em viewport de 360 px, os campos ficaram dentro da área visível e não houve rolagem horizontal.
- 2026-12-04. Tester, ciclo 2 após a rejeição do Reviewer: `node ../package/dist/aidlc.js branch INTENT-2bi2` confirmou a branch. `bun test` passou com 13 testes e zero falhas.
- As quatro regressões de persistência exercitam `mountApp`: duas instâncias com estado inicial desatualizado preservam ambas as sessões e a ordem após recarga; uma falha temporária de leitura seguida de cadastro mantém o histórico legado; uma gravação parcial pode ser repetida sem duplicar a sessão; e sessões novas permanecem depois do histórico legado, que não é regravado.
- Cobertura anterior também passou: limites e entradas inválidas, nomes repetidos, soma, dados armazenados inválidos, falhas de leitura e gravação, estado e avisos, rótulos, layout estreito e fluxo do formulário por DOM mínimo. `node --check app.js`, `node --check app.test.js`, `bun build app.js --target browser --outfile $env:TEMP/registro-foco-pilot-browser.js`, `node ../package/dist/aidlc.js doctor` e `node ../package/dist/aidlc.js validate` passaram.
- O Doctor registrou zero erros e o aviso conhecido de que o Observer é informado manualmente. Nenhum comando lint está configurado. O Lead também confirmou no navegador integrado duas gravações em abas distintas, inclusive envios quase simultâneos, com as quatro sessões e 55 minutos presentes após recarga.

# Review Notes

REJECTED

- 2026-12-04. Ciclo 1, revisão independente por review_focus. Branch conferida. Doctor, validate e os nove testes passaram. Evidências de navegador do Lead cobrem cadastro por teclado, validação, recarga simples e viewport de 360 px.
- P2. app.js, mountApp e saveSessions. Cada instância mantém uma cópia de sessions carregada apenas ao abrir e regrava o array inteiro em cada cadastro. Duas abas na mesma origem podem perder sessões já confirmadas.
- Reprodução executada sem editar a implementação. Reutilizei createDocument de app.test.js, montei duas instâncias sobre o mesmo storage e cadastrei A com 25 minutos na primeira e B com 15 minutos na segunda. Depois da primeira gravação havia [{"activity":"A","minutes":25}]. Depois da segunda restou [{"activity":"B","minutes":15}]. As duas instâncias mostraram Sessão registrada.
- A mesma causa afeta recuperação de falha de leitura. Com Existing de 20 minutos salvo, getStorage falhou somente no carregamento inicial. Após restabelecer o acesso e cadastrar New de 10 minutos, o storage passou a conter apenas New.
- Corrigir a persistência para que uma gravação de estado antigo ou de uma instância que falhou ao ler preserve sessões já salvas. Cobrir os dois cenários com regressão pelo fluxo mountApp, incluindo recarga e total. Preservar dados já existentes no formato atual.
- O critério de recuperação após recarga permanece pendente por essa perda de dados. Os outros critérios foram conferidos com código, testes e evidências de navegador. A documentação ainda requer a etapa Documenter.

APPROVED

- 2026-12-04. Ciclo 2, revisão independente por review_focus. A correção resolve o P2 do ciclo anterior. Novas sessões usam chaves próprias e identidades estáveis, enquanto o histórico legado continua legível. Escritas de outra aba preservam os registros existentes.
- Branch verificada. Doctor, validate e bun test passaram, com 13 testes e zero falhas. Código, cobertura e evidências do navegador do Lead sustentam os critérios marcados.
- Repeti o cenário original de duas instâncias iniciadas vazias. Após A de 25 minutos e B de 15 minutos, a recarga recuperou ambas e total de 40 minutos.
- Repeti a falha transitória de leitura com Existing de 20 minutos. Após recuperar o acesso e adicionar New de 10 minutos, ambos permaneceram disponíveis e o JSON legado foi preservado.
- Verificação adicional pelo mountApp cobriu uma gravação realmente parcial. Duas sessões ficaram pendentes com o storage bloqueado. Ao cadastrar a terceira, a primeira gravação passou e a segunda falhou. Após recuperar e cadastrar a quarta, a recarga mostrou quatro sessões únicas, na ordem prevista, com total de 10 minutos.
- Precisão da cobertura automatizada atual. Três das quatro regressões novas usam mountApp. A regressão de repetição chama saveSessions diretamente e simula falha antes da primeira escrita. O caso parcial com gravação já concluída foi verificado adicionalmente durante esta revisão.
- A documentação segue para Documenter. A aceitação final para done permanece com o desenvolvedor.

- Revisão complementar do ciclo 2. O Tester reforçou a regressão automatizada de gravação parcial com duas sessões, sucesso na primeira escrita, falha na segunda, repetição da operação e confirmação de dois registros únicos após recuperação. Revisei o teste e executei bun test novamente, com 13 testes e zero falhas. A aprovação permanece válida.

- 2026-12-07. O desenvolvedor aprovou no chat a conclusão do intent e autorizou commit, push e abertura de PR.

# Commits
