# Proposal

## Why

A Andreia quer abrir o Jarvis falando, sem deixar o microfone escutando o tempo todo, e já começar a conversar. Hoje o app abre pelo `/Applications/Jarvis.app` e a conversa só liga com clique na esfera ou Ctrl+Option+J.

## What Changes

- Abrir pelo lançador (`/Applications/Jarvis.app`) passa a ligar a conversa sozinho e cumprimentar.
- O app reinicia a cada abertura pelo lançador, como já faz hoje; a conversa recomeça do zero.
- Chamada por voz usa a Siri ("Ei Siri, abrir Jarvis"), sem código novo para ouvir. Se a Siri não entender o nome, usa-se um Atalho com um nome mais fácil de falar.
- Nenhuma palavra de ativação e nenhum microfone aberto antes do pedido.

## Capabilities

### New Capabilities
- `abertura-por-voz`: abrir o Jarvis por um pedido falado ao sistema e começar a conversa na hora.

### Modified Capabilities

(nenhuma: o projeto ainda não tem specs arquivadas.)

## Impact

- Código: `src/main/index.ts` (argumento de abertura), `src/renderer/src/App.tsx` (ligar a conversa ao receber o sinal) e o AppleScript do `/Applications/Jarvis.app`.
- Sistema: Siri e, se preciso, um Atalho no app Atalhos.
- Fora de escopo: palavra de ativação local, microfone sempre ligado, abertura no login.
