# Design

## Context

Ver proposal.md (Why). Reaproveita `terminal.ts` (abas, vigia, digitar), `confirmacao.ts`, `operador.ts` e `ferramentas.ts`.

Fatos verificados em 14/12/2026, por `--help` nesta máquina:
- `agy` 1.5.29: `-i/--prompt-interactive` (prompt inicial e continua interativo), `-p/--print` (não interativo), `--mode accept-edits|auto|plan`, `--project`, `--continue`, `--sandbox`, `--dangerously-skip-permissions` (aprova tudo), `--output-format json|stream-json`.
- `codex-cli` 0.172.0: `codex [PROMPT]` interativo, `codex exec` não interativo, `codex resume --last`, `codex review`, `codex app` (abre o Desktop ou o instalador; o app Desktop não está instalado).
- O Antigravity.app está instalado e é Electron. Não há Codex.app.

| Item | Escolha | Estado |
|---|---|---|
| Controlar = dar tarefa e operar a interface | os dois | Decidido (Andreia, 14/12/2026; leitura de "sim") |
| Caminho principal | CLI numa aba do Terminal | Decidido |
| Aprovar permissões só com "confirma" | sim | Decidido |
| Iniciar em modo interativo (`agy -i`, `codex`) | sim, para a aba mostrar e o vigia ler | Inferido |
| Textos de permissão, término e trabalho de cada CLI | descobrir testando | Em aberto |
| Teclas de aprovação e negação de cada CLI | descobrir testando | Em aberto |
| Acessibilidade do Antigravity | testar com `AXManualAccessibility` | Em aberto |
| Perfis em JSON na pasta `perfis/` | sim | Inferido |
| Negar sem confirmação | sim | Inferido |

## Goals / Non-Goals

**Goals:**
- Iniciar, acompanhar, resumir e aprovar tarefas de dois agentes, com perfis que permitam adicionar outros.
- Nenhuma tarefa nasce sem "confirma"; nenhuma proteção do agente é desligada.

**Non-Goals:**
- Codex Desktop, modo `--print`/`exec` com acompanhamento, vários agentes com prioridades, instalar ou logar as CLIs.

## Decisions

1. **Modo interativo numa aba nova.** O comando é `agy -i "<tarefa>"` e `codex "<tarefa>"`, na pasta pedida. Assim a Andreia vê o agente, o vigia lê a aba e as permissões passam pelo mesmo caminho que o Claude Code. Alternativa descartada: `-p`/`exec`, que não dá como acompanhar nem aprovar durante a tarefa.
2. **Aba nova pelo Terminal.** Novo `abrirAba(comando, pasta, titulo)` em `terminal.ts`: `do script` sem `in` cria a aba, define o título "Agente <nome> · <pasta>" e o Jarvis a acha pelo título. A tarefa vai como argumento do osascript e é escapada para o shell (aspas simples), nunca colada no script.
3. **Perfil em JSON.** Campos: `nome`, `apelidos`, `camada`, `comando` (executável e argumentos fixos), `modo_prompt` (como passar a tarefa), `padroes` (`permissao`, `terminou`, `trabalhando`, `erro`), `respostas` (`aprovar`, `negar`), `atalhos`, `proibidas` (opções que nunca entram). Validado ao carregar; perfil inválido é ignorado com aviso.
4. **Lista de opções proibidas, em duas camadas.** O perfil lista as proibidas conhecidas (`--dangerously-skip-permissions`), e o código também recusa qualquer argumento que contenha "dangerously", "bypass", "yolo" ou "skip-permissions" vindo da fala. A tarefa em si nunca vira opção: vai como texto de prompt entre aspas.
5. **Vigia por perfil.** O vigia deixa de procurar só `claude`: lê o conjunto de processos de cada aba, associa ao perfil pelo executável e aplica os padrões do perfil. Para o Claude Code existe um perfil embutido com os padrões atuais.
6. **Aprovar e negar.** `responder_permissao(agente, decisao)`: confere que há pedido de permissão visível (padrão `permissao`); aprovar vira ação irreversível (preparar e confirmar) e digita a resposta do perfil; negar digita direto.
7. **Pasta e git.** A pasta é resolvida e validada (existe, é diretório); `git rev-parse` decide o aviso. Sem projeto informado, o Jarvis pergunta; nunca assume a pasta atual.
8. **Interface do Antigravity.** Um teste liga `AXManualAccessibility` no processo e compara a leitura da janela antes e depois. O resultado vai para o perfil, junto com só atalhos verificados.

## Risks / Trade-offs

- [O agente age sozinho depois do "confirma"] → modo padrão com permissões, aprovações por "confirma", aviso de pasta sem git, nunca desligar proteções.
- [Padrões de texto mudam entre versões das CLIs] → ficam no perfil, com a versão verificada anotada, e são fáceis de ajustar.
- [Texto do agente com ordens escondidas] → é dado; a trava só vale com a fala da Andreia.
- [Custo de créditos por tarefa] → o Jarvis avisa o agente e a pasta; não há limite de gasto próprio nesta change.
- [Acessibilidade do Electron pode não funcionar] → o perfil cai para a tela e para atalhos de teclado.
- [Resumo a partir da aba perde o que passou da rolagem] → o resumo diz o que viu e que pode haver mais acima.

## Migration Plan

Aditiva: sem perfis e sem as novas ferramentas o Jarvis continua como antes. Reversão: apagar `perfis/` e as ferramentas novas. Backups `*.bak-agentes` antes de editar `terminal.ts` e `ferramentas.ts`.
