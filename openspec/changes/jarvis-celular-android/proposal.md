# Proposal

## Why

A Andreia quer conversar com o Jarvis e mandar comandos ao Mac pelo celular Android, de dentro ou de fora de casa, por voz e por texto. A Tailscale já dá a rede privada entre os aparelhos; falta o aplicativo e o serviço no Mac que o atende.

## What Changes

- Novo PWA instalável no Chrome do Android: conversa por voz e por texto, botões de comando rápido e avisos do Mac.
- Novo serviço no Mac (ponte), sempre ativo e sem microfone, exposto só pela Tailscale com HTTPS. Ele entrega token temporário ao celular, executa as ferramentas pedidas (terminal, notificações, operador) e confere a trava "confirma".
- O celular conversa direto com o Gemini Live; as ferramentas rodam no Mac.
- Pareamento próprio do celular, revogável, além da rede privada.
- Acordar o Mac: o PWA mostra o estado do Mac e tenta acordá-lo quando estiver dormindo.
- A trava "confirma" passa a ser conferida também no Mac.

## Capabilities

### New Capabilities
- `controle-remoto-celular`: o PWA, o pareamento e a conversa por voz e texto pelo celular.
- `ponte-do-mac`: o serviço do Mac que atende o celular pela Tailscale, executa as ferramentas e confere a confirmação.

### Modified Capabilities

(nenhuma: as specs das changes `jarvis-notificacoes-operador` e `jarvis-abrir-por-voz` ainda não foram arquivadas. A trava de `confirmacao-de-acoes` é reaproveitada por esta change.)

## Impact

- Código: novo módulo do serviço (reaproveita `terminal.ts`, `notificacoes.ts`, `mascara.ts`), novo app web (reaproveita `voz.ts` com um adaptador no lugar de `window.jarvis`).
- Sistema: Tailscale Serve com HTTPS, LaunchAgent do serviço, ajuste de suspensão do Mac.
- Permissões do macOS: o serviço, se for um processo à parte, precisa de Automação e Acessibilidade próprias.
- Segurança: passa a existir uma porta que controla o Mac. Dependência forte do pareamento e da revogação.
- Fora de escopo: app nativo (APK), push com o app fechado, acordar o Mac por outro aparelho da rede (só como alternativa documentada), controle de mais de um Mac.
