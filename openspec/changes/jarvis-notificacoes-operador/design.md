# Design

## Context

Ver proposal.md (Why). Estado atual: Electron (main + renderer) com Gemini Live; `src/main/terminal.ts` lê e digita no Terminal por AppleScript; `src/renderer/src/voz.ts` declara as ferramentas do modelo; a trava "confirma" fica no código, não no prompt. Máquina: macOS 26 (Darwin 25.6).

Estados das premissas (protocolo do brainstorm):

| Item | Escolha | Estado |
|---|---|---|
| Ler tudo em voz alta, agrupando rajadas e esperando a fala dela | adotado | Inferido (a Andreia não respondeu; se ela quiser tudo literal, remover o agrupamento) |
| Só ações irreversíveis exigem "confirma" | adotado | Inferido (se ela quiser trava em tudo, classificar tudo como irreversível) |
| Prioridade: notificações antes de operar | adotado | Inferido (ordem das tarefas) |
| Como ler notificações no macOS 26 | Acessibilidade (banners do NotificationCenter) | Verificado em 11/12/2026 (macOS 26.6.2): banner de teste lido com título, subtítulo e corpo, sem Acesso Total ao Disco; o banco do usernoted deu "Operation not permitted" sem esse acesso |
| Acessibilidade primeiro, tela como reserva | adotado | Decidido na proposta da Andreia ("Acessibilidade + tela") |

## Goals / Non-Goals

**Goals:**
- Ler notificações com segurança e sem atrapalhar.
- Operar apps pela Acessibilidade, com a tela como reserva, e confirmar o efeito de cada ação.
- Uma única trava de confirmação para tudo.

**Non-Goals:**
- Visão contínua da tela, memória, busca, rotinas, painel.
- Operar com o Mac bloqueado ou em outro usuário.
- Responder notificações por voz (só ler e, a pedido, abrir o app de origem).

## Decisions

1. **Fonte das notificações, decidida por spike.** Duas rotas candidatas: (a) ler o banco do Centro de Notificações (`~/Library/Group Containers/group.com.apple.usernoted/db2/db`), que exige Acesso Total ao Disco e pode mudar de formato entre versões do macOS; (b) observar os banners via Acessibilidade no processo NotificationCenter, que perde notificações que não chegam a aparecer. **Resultado do spike (11/12/2026, macOS 26.6.2): escolhida a (b).** A (a) falha com "Operation not permitted" sem Acesso Total ao Disco; a (b) leu título, subtítulo e corpo de um banner de teste via System Events, sem permissão extra além de Acessibilidade. Limitação: só vê notificações enquanto o banner está na tela, então o leitor consulta a cada ~1 s; notificações que não viram banner (Foco ativo, apps silenciados) não são vistas. Limitações medidas no teste: o app de origem não aparece na árvore (só título, subtítulo e corpo), e três notificações em 0,6 s resultaram em uma só lida, porque o banner seguinte substitui o anterior entre duas leituras. O banco (a) pode ser reavaliado depois se a Andreia conceder Acesso Total ao Disco. Alternativa descartada: `log stream`, instável e pouco informativo.
2. **Um módulo por responsabilidade em `src/main/`:** `notificacoes.ts`, `operador.ts`, `confirmacao.ts` (a trava hoje embutida em `terminal.ts` migra para cá, sem mudar o comportamento) e `mascara.ts` (hoje a máscara está no terminal.ts, extrair para reuso). Motivo: três ferramentas diferentes usam a mesma máscara e a mesma trava.
3. **Operação por Acessibilidade via helper nativo.** AppleScript/System Events lê a árvore de elementos, mas é lento e frágil. Opção: pequeno binário Swift (AXUIElement) chamado pelo main com JSON na saída. Alternativa: só System Events, mais simples e suficiente para o MVP. Decisão: começar com System Events; migrar para o helper Swift só se a latência passar de ~1 s por ação.
4. **Operação por tela como reserva.** Captura só da janela em foco (`screencapture -l`), enviada como imagem ao Gemini, que devolve o alvo; o clique usa coordenadas (via `cliclick` ou CGEvent). Nunca captura a tela inteira. Custo de tokens cresce, por isso só quando a Acessibilidade não acha o elemento.
5. **Confirmação centralizada.** Cada ferramenta declara `irreversivel: boolean`. As irreversíveis passam por `preparar` e `confirmar`, que só libera se a transcrição da fala da Andreia posterior ao preparo contiver "confirma" (trava no código, expiração de 2 min, uma pendente por vez). Conteúdo lido de notificação, tela ou terminal nunca entra nessa transcrição.
6. **Prompt injection.** Todo texto vindo de fora entra no contexto do modelo dentro de um bloco marcado como "dado não confiável", e o prompt de sistema diz que ordens ali dentro não valem. A defesa de verdade é a trava de código, não o prompt.
7. **Entrega da leitura.** As notificações entram na sessão Live como texto de sistema (`sendRealtimeInput({text})`), com fila e espera enquanto a Andreia fala. O agrupamento é feito antes, no main.
8. **Tokens.** Registrar `usageMetadata` de cada mensagem do servidor e somar por conversa em `~/Developer/jarvis/logs/uso.jsonl`.

## Risks / Trade-offs

- [Banco de notificações muda de formato ou fica bloqueado no macOS 26] → spike antes de implementar; reserva pela Acessibilidade.
- [Acesso Total ao Disco dá ao Electron acesso amplo] → conceder só ao app do Jarvis e documentar; não ler nada além do banco de notificações.
- [Conteúdo sensível indo ao Google] → máscara, lista de apps bloqueados, nada enviado com a conversa desligada. Risco residual: máscara por regex não pega tudo.
- ["confirma" ouvido de vídeo ou de conversa ao lado] → a trava só vale logo depois de uma pergunta do Jarvis e expira em 2 min; risco residual aceito, como hoje.
- [Cliques errados por coordenada] → verificar o efeito depois, no máximo uma repetição, e ação irreversível sempre confirma antes.
- [Custo de tokens com captura de tela e leitura contínua] → tela só como reserva, agrupamento de notificações, registro de uso para medir.
- [Permissões do macOS (Automação, Acessibilidade, Gravação de Tela) pedidas uma a uma] → checagem no início com orientação por voz.

## Migration Plan

Mudança só local, sem produção. Backup dos arquivos tocados (`*.bak-operador`, padrão já usado no projeto) antes de editar. Reversão: restaurar os backups e remover os novos módulos. A trava do Terminal só migra para `confirmacao.ts` depois de um teste que prove o mesmo comportamento.
