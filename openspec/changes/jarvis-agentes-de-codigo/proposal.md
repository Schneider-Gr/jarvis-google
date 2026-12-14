# Proposal

## Why

A Andreia quer comandar por voz agentes de código como o Antigravity e o Codex: dar tarefas, acompanhar, aprovar permissões e, quando preciso, operar a interface deles. O Jarvis já lê e digita no Terminal e opera apps, mas não conhece o jeito de cada agente nem tem uma forma segura de iniciar uma tarefa neles.

## What Changes

- Novo fluxo "rodar agente": o Jarvis monta o comando da CLI do agente (`agy`, `codex`) numa aba nova do Terminal, na pasta do projeto, depois do "confirma".
- Perfis por aplicativo: um arquivo curto por app com apelidos, comandos, textos que indicam permissão, término e trabalho, teclas de resposta e atalhos. App novo = arquivo novo, sem mexer no código.
- O vigia passa a reconhecer qualquer agente que tenha perfil, não só o Claude Code.
- Aprovar ou negar pedidos de permissão do agente por voz: aprovar exige "confirma"; negar não.
- Resumo do que o agente fez, lido da aba e mascarado.
- Operar a interface do Antigravity (app Electron) pelo operador de apps, com um teste para ligar a Acessibilidade do Electron.
- Recusa fixa de opções que desligam aprovações ou o isolamento do agente.

## Capabilities

### New Capabilities
- `agentes-de-codigo`: iniciar, acompanhar, resumir e aprovar tarefas de agentes de código por voz.
- `perfis-de-app`: formato e carga dos perfis por aplicativo, com o caminho preferido (CLI, Acessibilidade ou tela) de cada um.

### Modified Capabilities

(nenhuma: as specs das changes anteriores ainda não foram arquivadas. Esta change reaproveita `confirmacao-de-acoes` e `operador-de-apps`.)

## Impact

- Código: `src/main/terminal.ts` (abrir aba com comando), `src/main/ferramentas.ts` (novas ferramentas), novo módulo de perfis, `perfis/*.json`, `src/renderer/src/voz.ts` (ferramentas e instruções). A ponte do celular herda as ferramentas.
- Custo e risco: um agente de código edita arquivos e roda comandos; cada tarefa gasta créditos da conta dele.
- Fora de escopo: Codex Desktop (`codex app` abre instalador; não está instalado), modo `--print`/`exec` sem acompanhamento, controle de mais de um agente em paralelo com prioridade.
