# Proposal

## Why

O Jarvis hoje conversa por voz e enxerga só o Terminal (ler abas, digitar com "confirma", vigia). A Andreia quer que ele leia em voz alta as notificações do Mac e opere a sessão por comando de voz em todos os aplicativos, não só no Terminal. Sem isso ele não serve como assistente de uso real nem para o reel.

## What Changes

- Novo leitor de notificações do macOS: captura cada notificação, mascara dados sensíveis e fala um aviso curto (ou resumo agrupado por app).
- Novo operador de aplicativos por voz: abrir app, focar janela, ler o que está na tela, clicar, digitar, rolar e usar atalhos, via API de Acessibilidade e, quando ela falhar, via captura de tela.
- Trava de confirmação generalizada: ações irreversíveis (enviar, apagar, pagar, publicar) exigem a palavra "confirma"; ações reversíveis passam direto. A trava atual da digitação no Terminal passa a ser um caso desta regra.
- Conteúdo de notificação e de tela é tratado como dado, nunca como instrução.
- Registro do uso de tokens por conversa (`usageMetadata`), hoje inexistente.
- Sem mudança incompatível: digitar no Terminal continua exigindo "confirma" sempre. Só as novas ações de operação seguem a distinção reversível/irreversível.

## Capabilities

### New Capabilities
- `notificacoes-por-voz`: captura, filtro, mascaramento e leitura em voz alta das notificações do Mac.
- `operador-de-apps`: operar qualquer aplicativo do Mac por comando de voz (Acessibilidade e tela).
- `confirmacao-de-acoes`: classificação de ações em reversíveis e irreversíveis e a trava da palavra "confirma".

### Modified Capabilities

(nenhuma: o projeto ainda não tem specs em `openspec/specs/`; o comportamento do Terminal está no código e é absorvido por `confirmacao-de-acoes`.)

## Impact

- Código: `src/main/` (novos módulos de notificações e de operação, junto de `terminal.ts`), `src/renderer/src/voz.ts` (novas ferramentas e instruções ao modelo), `src/main/index.ts` (IPC).
- Permissões do macOS: Acesso Total ao Disco e/ou Acessibilidade, Gravação de Tela e Automação.
- Privacidade: conteúdo de notificações e de telas vai ao Google (Gemini Live) depois de mascarado.
- Custo: captura de tela e leitura contínua aumentam o consumo de tokens do Gemini Live.
- Fora de escopo: visão contínua da tela inteira, memória, busca, rotinas e painel (Fases 2 e 3 do plano).
