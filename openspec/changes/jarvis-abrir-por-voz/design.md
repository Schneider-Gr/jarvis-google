# Design

## Context

Ver proposal.md (Why). O `/Applications/Jarvis.app` é um AppleScript que mata o Jarvis anterior e roda `npm run jarvis` (log em /tmp/jarvis.log). A conversa liga por clique na esfera ou Ctrl+Option+J (evento `jarvis:alternar`), que chama `Jarvis.alternar()`.

| Item | Escolha | Estado |
|---|---|---|
| Chamar por voz | Siri ("abrir Jarvis") | Decidido (Andreia, 11/12/2026) |
| Microfone antes do pedido | fechado | Decidido (Andreia) |
| Ao abrir | liga a conversa e cumprimenta | Decidido (Andreia) |
| Reiniciar se já aberto | sim, comportamento atual do lançador | Inferido; se ela preferir manter a conversa, o lançador só liga a conversa |
| Sinal de "ligar ao abrir" | argumento de linha de comando | Inferido (ver Decisões) |
| Siri entende "Jarvis" | testar | Em aberto até o teste de voz |
| Siri com o Mac bloqueado | não depende do app | Em aberto; limite do macOS |

## Goals / Non-Goals

**Goals:**
- Um pedido à Siri abre o app e a conversa já começa.
- Nada escuta antes do pedido.

**Non-Goals:**
- Palavra de ativação local, abertura no login, controle por voz do macOS.

## Decisions

1. **Sinal por argumento.** O lançador passa `--conversar` ao `npm run jarvis -- --conversar` (ou variável `JARVIS_CONVERSAR=1`). O main lê o argumento e, quando a janela estiver pronta, manda o evento já existente `jarvis:alternar`. Alternativa descartada: ligar sempre ao abrir, que faria o Jarvis falar quando aberto por outro caminho (por exemplo `npm run dev`).
2. **Esperar a janela pronta.** O envio acontece depois de `ready-to-show` e de um pequeno atraso para o renderer registrar o listener; se o evento chegar antes, o renderer consulta o sinal por IPC ao montar (mais robusto). Decisão: IPC `jarvis:abriu-para-conversar` consultado na montagem do App.
3. **Reuso do fluxo atual.** A conversa liga pelo mesmo `Jarvis.ligar()` do clique, com saudação, sem caminho novo de áudio.
4. **Siri.** A Siri abre apps instalados pelo nome. Se errar "Jarvis", cria-se um Atalho (app Atalhos) com um nome falado mais fácil que roda `open -a Jarvis`. A Siri não exige código no app.

## Risks / Trade-offs

- [Siri não entende "Jarvis"] → Atalho com nome alternativo; testar por voz antes de fechar.
- [Siri não abre apps com o Mac bloqueado] → limite do macOS; documentar.
- [Conversa começa sem ninguém por perto e gasta tokens] → pequeno; a conversa já desliga ao fechar o app, e o log `logs/uso.jsonl` (change jarvis-notificacoes-operador) mede o gasto.
- [Reiniciar perde o contexto da conversa em andamento] → comportamento atual do lançador, aceito.
- [Primeira abertura pede permissão de microfone no meio do cumprimento] → mensagem clara; só acontece uma vez.
