# Design

## Context

Ver proposal.md (Why). Estado atual: o Jarvis é um app Electron; as ferramentas (`terminal.ts`, `notificacoes.ts`, `mascara.ts`) são Node puro; a conversa é a classe `Jarvis` em `voz.ts`, que fala com o renderer por `window.jarvis`. Há um tailnet com ao menos um nome HTTPS em uso (`SEU-MAC.SUA-TAILNET.ts.net`).

| Item | Escolha | Estado |
|---|---|---|
| Voz e texto no celular, dentro e fora de casa | sim | Decidido (Andreia, 14/12/2026) |
| App | PWA | Decidido |
| Mac: "abrir o Mac" | o celular acorda o Mac e sobe o serviço, sem o Jarvis aberto antes | Inferido (leitura da resposta "não, abrir o mac") |
| Quem fala com o Gemini | o celular, com token efêmero | Inferido |
| Onde rodam as ferramentas | serviço (ponte) separado do app Electron | Inferido |
| Trava "confirma" também no Mac | sim | Inferido |
| Pareamento por código + credencial por celular | sim | Inferido |
| HTTPS da Tailscale ativo no tailnet | ativo | Verificado em 14/12/2026: `tailscale status --json` lista CertDomains SEU-MAC.SUA-TAILNET.ts.net e MagicDNS ligado; falta testar o microfone no Chrome do Android |
| Como acordar o Mac | testar | Em aberto |
| Permissões do processo da ponte | testar | Em aberto |
| Operar apps com o Mac bloqueado | provavelmente impossível | Em aberto |

## Goals / Non-Goals

**Goals:**
- Conversa por voz e texto no celular com as mesmas ferramentas do Mac.
- Reaproveitar o máximo de `voz.ts`, `terminal.ts`, `notificacoes.ts`, `mascara.ts`.
- Controle remoto seguro: pareamento, revogação, confirmação conferida no Mac.

**Non-Goals:**
- APK nativo, push com o app fechado, vários Macs, acesso pela internet pública.

## Decisions

1. **PWA estático servido pela própria ponte.** A ponte (Node) serve o app web e a API sob o mesmo nome HTTPS. `tailscale serve` publica a porta local no nome da máquina, com certificado automático. Alternativa descartada: Funnel, que expõe à internet pública.
2. **A ponte escuta só em 127.0.0.1**, e o `tailscale serve` faz a ponte para a rede privada. Assim a porta nunca fica aberta na rede local. A identidade do chamador pode ser conferida pelos cabeçalhos do Tailscale Serve como camada extra.
3. **Adaptador no lugar de `window.jarvis`.** `voz.ts` passa a receber uma interface (`ferramenta`, `pedirToken`, `pedirMicrofone`, `onAvisoVigia`, `onNotificacao`, `vigia`, `registrarUso`). No Electron o adaptador usa IPC; no PWA usa `fetch` e SSE para a ponte. Alternativa descartada: reescrever a conversa para o celular.
4. **Avisos por SSE.** O vigia e o leitor de notificações rodam na ponte quando há um celular com conversa ligada e empurram os eventos por Server-Sent Events (mais simples que WebSocket e atravessa o Tailscale Serve).
5. **Confirmação em dois níveis.** O PWA pergunta e ouve "confirma" como o Mac. Para liberar a ação, a ponte exige um registro de confirmação criado depois do preparo, com validade de 2 minutos e uso único. O celular só cria esse registro depois da transcrição da fala; a ponte guarda hora e aparelho. Limite honesto: a ponte não ouve a Andreia, então ela confia na transcrição que o celular pareado envia. A proteção contra o conteúdo lido (notificação, terminal) é que esse texto nunca entra na transcrição.
6. **Pareamento.** A ponte mostra um código de 6 dígitos no Mac (janela do Jarvis ou terminal) com validade de 5 minutos e uso único; a troca devolve uma credencial longa guardada no celular e, no Mac, só o hash, em arquivo com permissão 600. Revogar apaga o hash. Limite de tentativas por aparelho.
7. **Acordar o Mac.** Ordem de preferência: (a) deixar o Mac sem suspender na tomada, com a tela podendo apagar, de modo que a ponte esteja sempre ao alcance; (b) um segundo aparelho sempre ligado na rede de casa que envie o sinal de acordar (Wake on LAN), só funciona dentro de casa; (c) nenhum caminho remoto garantido. O botão "Acordar" do app só funciona nos casos (a) e (b). A decisão final depende do teste.
8. **Processo da ponte.** LaunchAgent do usuário rodando Node, sem janela e sem microfone. As permissões de Automação e Acessibilidade são concedidas ao binário do Node usado; alternativa: embutir a ponte no app Electron já com permissões e abrir o app no login sem janela e sem conversa. Decidir no spike.

## Risks / Trade-offs

- [Celular perdido ou credencial roubada vira acesso ao Mac] → credencial por aparelho, revogação imediata, ações irreversíveis sempre com confirmação e registro; recomendar bloqueio de tela no celular.
- [A ponte confia na transcrição que o celular manda] → aceito e documentado; o limite é que só um celular pareado pode criar a confirmação.
- [HTTPS da Tailscale pode não estar ativo no tailnet] → verificar antes de começar; sem HTTPS o microfone do navegador não funciona.
- [Mac dormindo derruba a ponte] → configuração de energia documentada; mostrar o estado no app.
- [Permissões do macOS para o processo da ponte] → spike; fallback embutir no Electron.
- [Conteúdo sensível vai ao Google e aparece no celular] → mesma máscara do Mac; nada de captura de tela inteira.
- [Latência de ferramentas via Tailscale em 4G] → ferramentas devolvem pouco texto; medir no teste.
- [Porta com poder sobre o Mac] → escuta só em 127.0.0.1, sem Funnel, credencial por pedido, limite de tentativas.

## Migration Plan

Mudança local e aditiva: o Jarvis do Mac continua funcionando sem a ponte. Reversão: descarregar o LaunchAgent, desligar o `tailscale serve` e apagar o arquivo de credenciais. Antes de refatorar `voz.ts` para o adaptador, backup `voz.ts.bak-celular`.
