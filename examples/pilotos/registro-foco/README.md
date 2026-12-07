# Registro de foco

Aplicação de uma página para registrar atividades, acompanhar a duração de cada sessão e ver o total de minutos. As sessões ficam no armazenamento local do navegador e são recuperadas na mesma origem. O aplicativo não usa backend nem dependências externas.

## Executar

Com Bun instalado, execute o comando abaixo na pasta do projeto para iniciar o servidor dos dois pilotos.

```sh
bun ../serve-pilots.js
```

Abra `http://127.0.0.1:4173/registro-foco/`. Para usar outra porta, passe o número ao comando, por exemplo `bun ../serve-pilots.js 4300`, e abra `http://127.0.0.1:4300/registro-foco/`. Os dados pertencem à origem e ao perfil do navegador, então mantenha o mesmo endereço para recuperá-los.

Informe o nome da atividade e um número inteiro de minutos entre 1 e 1440. A aplicação remove espaços no início e no fim do nome e aceita até 100 caracteres. Se o armazenamento local não estiver disponível, a página informa o problema e mantém as sessões da execução atual em memória.

O formato anterior de histórico continua sendo lido. Sessões novas são gravadas em registros independentes para preservar envios feitos por abas abertas ao mesmo tempo.

## Validar

Execute os comandos abaixo na pasta do projeto.

```sh
bun test
```

Para verificar a instalação do fluxo, execute `aidlc doctor` com o CLI local do AI-DLC 0.7.0 disponível no PATH.

## Arquivos principais

- `index.html` contém o formulário rotulado, a lista e o total.
- `app.js` valida sessões e conecta a página ao armazenamento local.
- `styles.css` adapta a página a telas estreitas.
- `app.test.js` cobre validação, persistência, falhas de armazenamento e gravações concorrentes.
