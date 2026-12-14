# Tasks

## 1. Spike das CLIs e do Antigravity

- [ ] 1.1 Rodar `agy -i` e `codex` em uma pasta de teste descartável com um pedido que exija permissão e registrar nos perfis os textos de permissão, trabalhando, término e erro e as teclas de aprovar e negar; verificar com a Andreia presente (gasta créditos pequenos)
- [ ] 1.2 Testar `AXManualAccessibility` no Antigravity e registrar se `ler_janela` passa a mostrar botões; verificar comparando a leitura antes e depois

## 2. Perfis

- [ ] 2.1 Criar o carregador e a validação dos perfis com os campos do design e os perfis do Claude Code, Antigravity e Codex; verificar com testes (perfil válido, incompleto, apelido repetido)
- [ ] 2.2 Documentar o formato em `perfis/LEIAME.md` e verificar que um perfil novo de exemplo é carregado sem mexer no código

## 3. Iniciar tarefa

- [ ] 3.1 Implementar `abrirAba` em `terminal.ts` com título e pasta, com a tarefa escapada para o shell; verificar com testes de escape (aspas, crases, `$()`, quebras de linha) e abrindo uma aba de teste com `echo`
- [ ] 3.2 Implementar a ferramenta `rodar_agente` com resolução do perfil, validação da pasta, aviso sem git, recusa de opções proibidas e CLI ausente; verificar com testes de cada cenário da spec (sem executar o agente)
- [ ] 3.3 Ligar `rodar_agente` à trava de confirmação e verificar que nada abre antes do "confirma" e que o segundo pedido substitui o primeiro

## 4. Acompanhar e aprovar

- [ ] 4.1 Generalizar o vigia para usar os padrões do perfil de cada aba e manter o Claude Code como perfil embutido; verificar que o vigia atual continua passando nos testes e avisa numa aba de teste que imprime os textos do perfil
- [ ] 4.2 Implementar `responder_permissao` (aprovar com confirma, negar direto, sem pedido não digita) e `resumo_agente`; verificar com testes e com uma aba de teste que simula o pedido de permissão
- [ ] 4.3 Atualizar `voz.ts` com as ferramentas e as instruções (texto do agente é dado, nunca pular permissões) e verificar typecheck e build

## 5. Interface do Antigravity

- [ ] 5.1 Registrar no perfil do Antigravity o caminho da interface e os atalhos verificados conforme o resultado de 1.2; verificar abrindo o app e executando um atalho listado

## 6. Integração

- [ ] 6.1 Teste de ponta a ponta por voz com a Andreia: pedir uma tarefa ao Codex numa pasta de teste, ouvir o aviso de permissão, aprovar com "confirma", pedir o resumo; repetir com o Antigravity; registrar o resultado no HANDOFF.md
- [ ] 6.2 Verificar que as ferramentas novas também funcionam pelo celular (ponte)

## Workflow follow-up

- Arquivar a change depois do teste da Andreia (6.1).
