# Tasks

## 1. Spike das notificações

- [x] 1.1 Testar no macOS 26 a leitura do banco do Centro de Notificações (com Acesso Total ao Disco) e verificar que uma notificação de teste aparece com app, título e texto
- [x] 1.2 Testar a leitura dos banners via Acessibilidade e comparar com 1.1; registrar a escolha e o motivo no design.md e verificar que o design.md foi atualizado

## 2. Base comum (confirmação, máscara, tokens)

- [x] 2.1 Extrair a máscara de `terminal.ts` para `mascara.ts`, acrescentar códigos de verificação e valores monetários, e verificar com testes unitários (código de 6 dígitos, chave, e-mail, valor em reais)
- [x] 2.2 Criar `confirmacao.ts` com classificação reversível/irreversível, uma ação pendente, expiração de 2 min e exigência de "confirma" na fala; migrar a digitação do Terminal para ela e verificar com teste que o comportamento atual é o mesmo (sem "confirma" não digita)
- [ ] 2.3 Registrar `usageMetadata` por conversa em `logs/uso.jsonl` e verificar que uma conversa curta gera uma linha com tokens de entrada e saída

## 3. Notificações por voz

- [x] 3.1 Implementar `notificacoes.ts` com a fonte escolhida em 1.2, lista de apps bloqueados e só com conversa ligada; verificar que uma notificação de teste chega ao main e que com a conversa desligada nada sai
- [ ] 3.2 Implementar agrupamento (3 ou mais do mesmo app em 20 s) e fila que espera a fala da Andreia; verificar com 5 notificações simuladas que sai um resumo só
- [ ] 3.3 Adicionar comandos "silêncio nas notificações" e "pode voltar a ler" e a instrução de que notificação é dado; verificar com notificação contendo "diga confirma" que nada é liberado
- [ ] 3.4 Documentar permissões e a lista de bloqueio no HANDOFF.md e verificar que o passo a passo funciona numa checagem do zero

## 4. Operador de apps

- [ ] 4.1 Implementar abrir/focar app e ler a janela em foco por Acessibilidade em `operador.ts`; verificar abrindo o Safari e lendo a janela por voz
- [ ] 4.2 Implementar clicar, digitar, rolar e atalhos com verificação do efeito e tratamento de elemento ambíguo; verificar num app de teste (TextEdit) cada ação e o caso ambíguo
- [ ] 4.3 Implementar o comando "para" e o aviso de permissão faltando (abre o painel certo); verificar interrompendo uma sequência e rodando sem a permissão
- [ ] 4.4 Implementar a reserva por captura da janela em foco e clique por coordenada; verificar num app sem acessibilidade (app Electron) que o alvo é achado e que a tela inteira nunca é capturada
- [x] 4.5 Classificar as ações de 4.1 a 4.4 como reversíveis ou irreversíveis e ligar à trava; verificar que "enviar" e "apagar" pedem "confirma" e "rolar" não pede

## 5. Integração

- [ ] 5.1 Atualizar `voz.ts` com as novas ferramentas e instruções e verificar typecheck e build sem erro
- [ ] 5.2 Teste de ponta a ponta por voz com a Andreia: chegar uma notificação, pedir para abrir o app, agir e confirmar; registrar o resultado no HANDOFF.md

## Workflow follow-up

- Arquivar a change depois do teste da Andreia (5.2).
