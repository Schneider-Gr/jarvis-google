# HANDOFF Jarvis no Mac — 11/12/2026 (sessão "Retomar o Jarvis do Google")

## Estado
- App: ~/Developer/jarvis (Electron + gemini-4-live), sem git. Abre pelo /Applications/Jarvis.app (AppleScript que mata o Jarvis anterior e roda `npm run jarvis`; log em /tmp/jarvis.log). Ícone: icone/icone-1024.png e icone/Jarvis.icns. App assinado ad hoc (`codesign -s -`).
- Botão fechar (×) no canto superior direito: 40% de opacidade, acende ao passar o mouse, fica vermelho no hover; clique = sair do app (IPC jarvis:sair → app.quit()). 11/12.
- Botão de teclado ao lado da pílula "Pronto": abre campo de texto (Enter envia, Esc fecha). Texto vai por sendRealtimeInput({text}); se a conversa estiver desligada, liga sem a saudação. "confirma" digitado também libera a digitação pendente. Janela pede foco (IPC jarvis:focar). Backups *.bak-digitar. 11/12. Falta teste de clique/digitação pela dona.
- Ícone em Aplicativos: Jarvis.app mostrava o ícone padrão de script (Assets.car). 11/12: Assets.car removido (backup icone/Assets.car.bak), CFBundleIconName apagado e ícone personalizado aplicado com NSWorkspace setIcon. Lançador testado depois: abre normal.
- Esfera 408 px (+70%), janela 520×680. Backups: src/main/index.ts.bak-esfera, src/renderer/src/index.css.bak-esfera.
- NOVO (etapas 1–3 do brainstorm "Jarvis no terminal"): src/main/terminal.ts + ferramentas no src/renderer/src/voz.ts (backup voz.ts.bak-terminal).
  - listar_abas, ler_terminal(aba), ultima_resposta_claude (lê ~/.claude/projects/*/*.jsonl mais recente).
  - preparar_digitacao(texto, aba) → Jarvis fala e pergunta "Posso mandar?" → confirmar_digitacao só passa se a transcrição da Andreia depois do preparo tiver "confirma" (trava no código, expira em 2 min). Digita com `do script` (texto + Enter).
  - Vigia (só com conversa ligada, a cada 4 s): avisa pedido de permissão do Claude Code, "Claude terminou" e erro em aba que não é do Claude. Cooldown por aba.
  - Máscara de chaves, tokens, senhas e e-mails antes de mandar ao Google.
  - Aba = título da sessão no Terminal (ex.: "Retomar o Jarvis do Google"). Abas nativas não dizem qual está na frente: sem nome e com várias abas, ele lista e pergunta.
- Typecheck e build OK. Testado fora do app: ler aba, achar por nome, última resposta, digitar em aba com programa rodando, vigia 12 s sem falso alarme.

## Decisões do brainstorm (dona, 11/12)
Ler terminal: sim. Avisar sozinho: sim. Conversar com Claude Code: sim. Digitar: sim, só com "confirma". Responder permissões do Claude Code: sim, mesma regra. Aba: nomeada pelo título (inferido; dona respondeu "sim" às duas opções). Visão de tela inteira: depois.

## Change em andamento (11/12, tarde): jarvis-notificacoes-operador
- OpenSpec criado em openspec/ (proposta, 3 specs, design, tasks; `openspec validate --strict` OK).
- Feito: spike (notificações lidas pela Acessibilidade, sem Acesso Total ao Disco), mascara.ts (+ testes em tests/mascara.test.ts, rodar com `node --test tests/mascara.test.ts`), notificacoes.ts (leitor a cada 1,5 s, só com a conversa ligada, agrupamento 3+, bloqueio por palavras em bloqueio-notificacoes.txt na raiz, uma por linha), fila que espera a fala, ferramentas silenciar_notificacoes/voltar_notificacoes, log de tokens em logs/uso.jsonl. Backups *.bak-operador.
- Testado fora do app: leitura de banner, mascaramento de código. NÃO testado: conversa real com o Gemini, agrupamento, uso.jsonl, silêncio por voz.
- Limites: app de origem não aparece; rajada rápida perde banners intermediários.
- 14/12: feitos confirmacao.ts (trava única, testes em tests/confirmacao.test.ts), operador.ts (abrir app, ler janela, clicar por nome, digitar, teclar, rolar, ver_janela, clicar_posicao; teclado nunca vai ao Terminal), ferramentas.ts (todas as ferramentas num lugar; app e futura ponte do celular usam o mesmo). Ações irreversíveis (Enviar/Apagar/Pagar..., Enter, cmd+q/w, clique por posição) viram "preparado" e só rodam com "confirma". Log em logs/acoes.log.
- Testado fora do app: abrir app, captura da janela em foco, classificação, recusa de teclas no Terminal. NÃO testado por voz: nenhum fluxo com o Gemini, clique por nome e por posição, permissões do Electron (Acessibilidade e Gravação de Tela pedem na 1ª vez).
- Falta: teste por voz (5.2), 2.3/3.2/3.3/4.1–4.4 só com o Gemini ligado.
- Change jarvis-abrir-por-voz (14/12): lançador passa JARVIS_CONVERSAR=1; abrir /Applications/Jarvis.app liga a conversa ("Conectando…" visto na tela). O macOS pediu microfone para o "applet" na 1ª abertura (assinatura nova). Falta: teste da Siri por voz.

## Change jarvis-celular-android (14/12): ponte + PWA CONSTRUÍDOS, NÃO PUBLICADOS
- src/ponte/credenciais.ts (pareamento 6 dígitos/5 min/uso único, credencial por celular só com hash, limite 5 falhas/min → 15 min; 5 testes), src/ponte/servidor.ts (escuta só 127.0.0.1:47800; rotas /api/parear, estado, token, ferramenta, uso, eventos SSE; serve o PWA de out/pwa), src/pwa/ (adaptador + tela; reaproveita voz.ts, que agora aceita `api` injetada), src/main/ferramentas.ts (as mesmas ferramentas do app).
- Build: `npm run ponte:build`. Rodar: `npm run ponte`. Parear: `npm run ponte:codigo` (no Mac) e digitar no celular. Listar/revogar: `npm run ponte:listar`, `npm run ponte:revogar <id>`.
- Testado (localhost, 14/12): index, 401 sem/ com credencial falsa, código errado/reusado, pareamento, estado, token efêmero real, ferramenta, ferramenta desconhecida, SSE abre, revogar corta o acesso, 5 falhas → 429.
- NÃO feito de propósito (publica o controle do Mac na tailnet; precisa do seu OK): `/Applications/Tailscale.app/Contents/MacOS/Tailscale serve --bg --https=443 http://127.0.0.1:47800` e o LaunchAgent (modelo em ponte/com.jarvis.ponte.plist.modelo; copiar para ~/Library/LaunchAgents e `launchctl load`). Desfazer: `... Tailscale serve reset` e `launchctl unload`.
- HTTPS: tailnet já lista SEU-MAC.SUA-TAILNET.ts.net em CertDomains (endereço seria https://SEU-MAC.SUA-TAILNET.ts.net).
- Energia: pmset mostra "sleep prevented by caffeinate"; womp=1. Acordar Mac dormindo NÃO testado (não suspendi o Mac). O aparelho "ze" (linux, sempre ativo na tailnet) poderia mandar Wake on LAN: ideia, não verificada.
- Falta: testar PWA no Android (instalar, microfone, parear), permissões do node em LaunchAgent, eventos do vigia pelo SSE, botão Acordar de verdade.

## Próximo
1. Teste por voz da dona (Jarvis está aberto): "o que o Claude respondeu?", "lê a aba do Jarvis do Google", "digita echo oi na aba Terminal" + "confirma". Primeira vez o macOS pede Automação (Electron → Terminal).
2. Testar digitar numa aba com Claude Code (não testado) e aprovar permissão com "1".
3. Fase 2 original: visão de tela, memória, busca, reconexão. Fase 3: rotinas, painel.

## Riscos
- "confirma" ouvido de vídeo/conversa ao lado aprova a ação.
- Vigia lê todas as abas (só os avisos saem ao Google, mascarados).
