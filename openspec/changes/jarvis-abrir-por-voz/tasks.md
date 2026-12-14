# Tasks

## 1. Sinal de abertura

- [x] 1.1 Fazer o main ler o argumento `--conversar` e expor o sinal por IPC (`jarvis:abriu-para-conversar`); verificar com typecheck e com `npm run jarvis -- --conversar` mostrando o sinal no log
- [x] 1.2 Fazer o App ligar a conversa na montagem quando o sinal for verdadeiro, usando o mesmo `ligar()` do clique; verificar abrindo com e sem o argumento (só com ele a conversa liga e o Jarvis cumprimenta)

## 2. Lançador

- [x] 2.1 Atualizar o AppleScript de `/Applications/Jarvis.app` para passar `--conversar`, mantendo o reinício do app anterior; verificar abrindo com o app já aberto (um único Jarvis, conversa nova) e fechado
- [x] 2.2 Rodar `codesign -s -` de novo no app e verificar que abre sem aviso do macOS

## 3. Siri

- [ ] 3.1 Teste por voz com a Andreia: "Ei Siri, abrir Jarvis"; registrar no HANDOFF.md se a Siri entendeu e se funciona com o Mac bloqueado
- [ ] 3.2 Se a Siri errar o nome, criar o Atalho com nome alternativo e verificar por voz que ele abre o Jarvis; documentar o nome no HANDOFF.md

## 4. Garantias

- [ ] 4.1 Verificar com o Jarvis fechado que nenhum processo usa o microfone (indicador do macOS apagado) e que não há item de login do Jarvis em Ajustes > Geral > Itens de Início

## Workflow follow-up

- Arquivar a change depois do teste por voz da Andreia.
