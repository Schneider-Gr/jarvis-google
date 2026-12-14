# Tasks

## 1. Spike

- [ ] 1.1 Verificar se o HTTPS do Tailscale Serve está ativo no tailnet e se o Chrome do Android abre uma página de teste com microfone liberado; registrar no design.md
- [ ] 1.2 Testar o que acontece com o Mac dormindo (sai da Tailscale? responde?) com a configuração de energia na tomada; registrar qual opção de acordar vale
- [ ] 1.3 Testar se um processo Node em LaunchAgent consegue ler o Terminal e a Acessibilidade depois de receber as permissões; decidir entre serviço separado e embutido no Electron e registrar no design.md

## 2. Ponte do Mac

- [x] 2.1 Criar o servidor local (127.0.0.1) com rota de estado, token efêmero e execução de ferramentas, reaproveitando `terminal.ts`, `notificacoes.ts` e `mascara.ts`; verificar com testes de rota (ferramenta conhecida, desconhecida, sem credencial)
- [x] 2.2 Implementar pareamento (código de 6 dígitos, 5 min, uso único), credencial por aparelho com hash em arquivo 600, revogação e bloqueio após 5 falhas; verificar com testes de cada cenário da spec
- [x] 2.3 Implementar o registro de confirmação com validade de 2 minutos e uso único e a recusa de ações irreversíveis sem ele; verificar com testes (sem confirmação, vencida, uso repetido)
- [ ] 2.4 Implementar o canal SSE de avisos (vigia e notificações) ligado só com conversa ativa; verificar recebendo um aviso de teste
- [ ] 2.5 Criar o LaunchAgent e publicar com `tailscale serve`; verificar que a porta não responde fora da Tailscale e que o serviço sobe no login sem janela nem microfone

## 3. Adaptador e conversa

- [ ] 3.1 Extrair a interface `window.jarvis` de `voz.ts` e fazer o Electron usar o adaptador de IPC; verificar typecheck, build e que o Mac continua funcionando como antes
- [ ] 3.2 Criar o adaptador web (fetch e SSE) e o build do PWA; verificar a conversa por voz no navegador do Mac apontando para a ponte

## 4. PWA no Android

- [ ] 4.1 Criar a interface do PWA (esfera, campo de texto, botões de comando rápido, estado do Mac, tela de pareamento) com manifesto e ícone; verificar a instalação na tela inicial do Android
- [ ] 4.2 Implementar o botão "Acordar" conforme a opção escolhida em 1.2; verificar com o Mac dormindo
- [ ] 4.3 Documentar no HANDOFF.md o pareamento, a revogação, a energia do Mac e as permissões; verificar seguindo o passo a passo do zero

## 5. Integração

- [ ] 5.1 Teste de ponta a ponta com a Andreia: parear, conversar por voz em casa e no 4G, pedir a última resposta do Claude, digitar com "confirma", receber o aviso "Claude terminou"; registrar o resultado
- [ ] 5.2 Revogar o celular e verificar que ele perde o acesso na hora

## Workflow follow-up

- Arquivar a change depois do teste da Andreia (5.1 e 5.2).
