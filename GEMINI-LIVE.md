# Gemini Live API: guia rápido em português (lido na documentação oficial em 03/12/2026)

Lido em **03/12/2026**, só em fontes oficiais do Google (documentação da Gemini API, referência da API, repositórios `googleapis/js-genai` e `google-gemini/gemini-live-api-examples`). Nada de blog ou YouTube.

Aviso de endereço: `ai.google.dev/gemini-api/docs/...` agora redireciona (301) para `aistudio.google.com/docs/...`. Cada página tem versão em markdown: basta acrescentar `.md` ao endereço. Índice: https://aistudio.google.com/llms.txt

Resumo em cinco linhas:

- Modelo: `gemini-4-live` (estável, lançado em 02/12/2026, um dia antes desta pesquisa).
- Autenticação no navegador: token efêmero criado numa rota do Next.js, com `apiVersion: "v1beta"`.
- Tem camada gratuita ("Free of charge"), com limite de 65.000 tokens por minuto.
- Com tela compartilhada a sessão dura só 2 minutos se a compressão de contexto não for ligada. Ligar `contextWindowCompression` é obrigatório para o Jarvis.
- Para mexer em qualquer programa do Windows: Computer Use com `gemini-4-hydrogen` fora da Live, chamado por uma função (seção 11.2).

---

## 1. Modelos que funcionam na Live API

Fontes: https://aistudio.google.com/docs/live-api/capabilities.md (tabela "Model comparison"), https://aistudio.google.com/docs/deprecations.md (seção "Live API models"), https://aistudio.google.com/docs/models/gemini-4-live.md. Lidas em 03/12/2026.

| ID exato | Situação | Observação |
| --- | --- | --- |
| `gemini-4-live` | **Estável** ("Stable: `gemini-4-live`"), lançado em 02/12/2026, sem data de desligamento | **Recomendado.** A documentação chama de "Our latest model". Áudio nativo, mais de 2.000 vozes, Proactive Video, troca de instrução e ferramentas no meio da sessão |
| `gemini-3.8-live` | Na tabela de estáveis, lançado em 15/09/2026, sem data de desligamento | A documentação trata como "legacy"; substituto indicado: `gemini-4-live` |
| `gemini-3.8-live-extended-thinking` | Idem, 15/09/2026 | Substituto indicado: `gemini-4-live` com `thinkingLevel` `LOW`/`MEDIUM`/`HIGH` |
| `gemini-3.1-flash-live-preview` | **Preview**, 11/03/2026, sem data de desligamento | Só chamada de função síncrona; sem proactive audio |
| `gemini-2.5-flash-native-audio-preview-12-2025` | **Preview**, desligamento a partir de **31/03/2027** | Único com affective dialog |
| `gemini-4-live-translate` | Estável, 02/12/2026 | Só tradução de voz, não serve para assistente |
| `gemini-3.5-live-translate-preview` | Preview | Tradução |
| `gemini-3.5-transcribe-live` | Estável, agosto de 2026 | Só transcrição |

Já desligados (não usar): `gemini-live-2.5-flash-preview` e `gemini-2.0-flash-live-001`, ambos desligados em 09/12/2025.

Página do AI Studio para testar sem código: https://aistudio.google.com/live?model=gemini-4-live (a página de capacidades diz: "To use the Live API in Google AI Studio, select **Stream**").

Limites de tokens do `gemini-4-live` (página do modelo): entrada 131.072, saída 65.536. Entradas: texto, imagens, áudio, vídeo. Saída: texto e áudio.

---

## 2. Uso em JavaScript com `@google/genai` no navegador

SDK: `npm install @google/genai`. No `main` do repositório a versão é **3.7.0** e exige **Node.js 22 ou mais novo** (https://github.com/googleapis/js-genai, `package.json` e README, lidos em 03/12/2026). O README confirma que o navegador é suportado com chave de API, com o alerta "Avoid exposing API keys in client-side code".

### 2.1 Abrir a sessão

Fonte: https://aistudio.google.com/docs/live-api/capabilities.md ("Establishing a connection") e https://aistudio.google.com/docs/live-api/get-started-sdk.md. Lidas em 03/12/2026.

```javascript
import { GoogleGenAI, Modality } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: "YOUR_API_KEY", httpOptions: { apiVersion: "v1beta" } });
const model = 'gemini-4-live';
const config = { responseModalities: [Modality.AUDIO] };

const session = await ai.live.connect({
  model: model,
  callbacks: {
    onopen: function () {},
    onmessage: function (message) {},
    onerror: function (e) { console.debug('Error:', e.message); },
    onclose: function (e) { console.debug('Close:', e.reason); },
  },
  config: config,
});
```

`ai.live.connect` recebe `{ model, callbacks, config }`. `onmessage` é o único callback obrigatório (tipo `LiveCallbacks` em `src/types.ts`).

Campos de `config` (`LiveConnectConfig`, conferidos em https://github.com/googleapis/js-genai/blob/main/src/types.ts em 03/12/2026): `responseModalities`, `speechConfig`, `thinkingConfig`, `systemInstruction`, `tools`, `sessionResumption`, `inputAudioTranscription`, `outputAudioTranscription`, `realtimeInputConfig`, `contextWindowCompression`, `proactivity`, `mediaResolution`, `enableAffectiveDialog`, `explicitVadSignal`, `safetySettings`, `translationConfig`, `avatarConfig`, `labels`, além de `temperature`, `topP`, `topK`, `maxOutputTokens`, `seed`. O README avisa que `LiveConnectConfig.generation_config` será removido: colocar os campos direto no `config`.

Métodos da sessão (em `src/live.ts`): `sendClientContent`, `sendRealtimeInput`, `sendToolResponse`, `sendContextUpdate`, `close`.

Modalidade de resposta: "The native audio models only support `AUDIO` response modality". Para ter texto, usar a transcrição da saída.

### 2.2 Enviar o áudio do microfone

Fonte: capabilities.md ("Sending audio", "Audio formats") e https://aistudio.google.com/docs/live-api/best-practices.md. Lidas em 03/12/2026.

- Formato: PCM cru, 16 bits, little-endian, **16 kHz**. MIME: `audio/pcm;rate=16000`.
- "Input audio is natively 16kHz, but the Multimodal Live API will resample if needed so any sample rate can be sent." Mesmo assim a página de boas práticas manda reamostrar de 44,1/48 kHz para 16 kHz antes de enviar.
- Tamanho do pedaço: "Send audio in chunks of 20ms to 40ms"; não acumular 1 segundo antes de enviar (20 a 100 ms).
- Dado em base64.

```javascript
session.sendRealtimeInput({
  audio: {
    data: chunk.toString('base64'),
    mimeType: 'audio/pcm;rate=16000'
  }
});
```

Se o microfone for desligado por mais de um segundo: `session.sendRealtimeInput({ audioStreamEnd: true })`.

Texto pelo mesmo canal: `session.sendRealtimeInput({ text: 'Hello, how are you?' })`.

### 2.3 Receber e tocar o áudio

Fonte: capabilities.md ("Receiving audio", "Audio formats"). Lida em 03/12/2026.

- Saída: PCM cru, 16 bits, little-endian, **sempre 24 kHz** ("Audio output always uses a sample rate of 24kHz"). No protocolo o MIME aparece como `audio/pcm;rate=24000`.
- Chega em base64 dentro de `serverContent.modelTurn.parts[].inlineData.data`.
- Um mesmo evento pode trazer várias partes (áudio e transcrição juntos): percorrer todas.

```javascript
// Inside the onmessage callback
const content = response.serverContent;
if (content?.modelTurn?.parts) {
  for (const part of content.modelTurn.parts) {
    if (part.inlineData) {
      const audioData = part.inlineData.data;
      // Process or play audioData (base64 encoded string)
    }
  }
}
```

A documentação não traz o código de tocar no navegador; remete ao exemplo oficial, que usa `AudioContext` em 24 kHz com `AudioWorklet` (https://github.com/google-gemini/gemini-live-api-examples/blob/main/gemini-live-ephemeral-tokens-websocket/frontend/mediaUtils.js, lido em 03/12/2026).

### 2.4 Enviar a tela ou vídeo

Fonte: capabilities.md ("Sending video"), https://aistudio.google.com/docs/live-api.md (tabela técnica). Lidas em 03/12/2026.

- Quadros soltos em **JPEG ou PNG**, no **máximo 1 quadro por segundo** ("max 1 frame per second"; a tabela técnica diz "images (JPEG <= 1FPS)").
- O exemplo oficial de tela usa `getDisplayMedia`, 1280x720, JPEG com qualidade 0.7, 1 fps.

```javascript
session.sendRealtimeInput({
  video: {
    data: frame.toString('base64'),
    mimeType: 'image/jpeg'
  }
});
```

`mediaResolution: MediaResolution.MEDIA_RESOLUTION_LOW` no `config` reduz os tokens por quadro.

Proactive Video (só `gemini-4-live`, desligado por padrão): `proactivity: { proactiveAudio: true, proactiveVideo: true }`. O modelo fala sozinho quando a tela muda. Aumenta o consumo de tokens.

### 2.5 Interrupção (barge-in)

Fonte: capabilities.md ("Voice Activity Detection"), referência https://aistudio.google.com/api-reference/live.md (`BidiGenerateContentServerContent`), best-practices.md. Lidas em 03/12/2026.

- Sinal: **`serverContent.interrupted === true`**.
- O que o cliente faz: parar o áudio e esvaziar a fila. Texto da referência: "this is a good signal to stop and empty the current playback queue". Boas práticas: "You must immediately discard your client-side audio buffer".
- O servidor também cancela chamadas de função pendentes e avisa com `toolCallCancellation.ids`.
- A detecção de voz é automática por padrão. Ajuste em `realtimeInputConfig.automaticActivityDetection` (`disabled`, `startOfSpeechSensitivity`, `endOfSpeechSensitivity`, `prefixPaddingMs`, `silenceDurationMs`). Recomendado para `silenceDurationMs`: 500 a 800 ms (o padrão interno é cerca de 800 ms).

```javascript
if (turn.serverContent && turn.serverContent.interrupted) {
  // stop playing audio and clear queued playback here.
}
```

Outros sinais úteis: `serverContent.turnComplete`, `serverContent.generationComplete`, `goAway.timeLeft`, `usageMetadata.totalTokenCount`.

### 2.6 Transcrições

Fonte: capabilities.md ("Audio transcriptions"), get-started-sdk.md. Lidas em 03/12/2026.

```javascript
const config = {
  responseModalities: [Modality.AUDIO],
  inputAudioTranscription: {},
  outputAudioTranscription: {}
};

// Inside the onmessage callback
if (content?.inputTranscription) console.log('User:', content.inputTranscription.text);
if (content?.outputTranscription) console.log('Gemini:', content.outputTranscription.text);
```

- A transcrição chega sem ordem garantida em relação às outras mensagens.
- Termos próprios: `inputAudioTranscription: { customVocabulary: ['Gemini', 'Kubernetes'] }` (até 1.000 termos, melhor com até 100).
- A referência lista também `languageCodes` (dica de idioma em BCP-47) em `AudioTranscriptionConfig`.
- Custo: transcrição ligada cobra os tokens de texto gerados pela tarifa de saída de texto, além do áudio (best-practices.md, "Transcription surcharge").

### 2.7 Voz e idioma

Fonte: capabilities.md ("Change voice and language", "Supported languages"), https://aistudio.google.com/docs/speech-generation.md ("Prebuilt voices"). Lidas em 03/12/2026.

```javascript
const config = {
  responseModalities: [Modality.AUDIO],
  speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: "Kore" } } }
};
```

- `gemini-4-live`: "over 2,000 preset voices". Listar por código com `ai.voices.list({ type: ["prebuilt"] })` (`GET /v1beta/voices?type=prebuilt`) ou ouvir no AI Studio. Os outros modelos têm 30 vozes.
- Nomes que aparecem nos exemplos da própria Live API: `Kore` e `Puck`.
- Lista das 30 vozes "prebuilt" (tirada da página de **síntese de voz**, não da página da Live; ver "Não confirmado"): Zephyr, Puck, Charon, Kore, Fenrir, Leda, Orus, Aoede, Callirrhoe, Autonoe, Enceladus, Iapetus, Umbriel, Algieba, Despina, Erinome, Algenib, Rasalgethi, Laomedeia, Achernar, Alnilam, Schedar, Gacrux, Pulcherrima, Achird, Zubenelgenubi, Vindemiatrix, Sadachbia, Sadaltager, Sulafat.
- **pt-BR é suportado**: a tabela de idiomas traz "Portuguese (Brazil) | `pt-BR`" (e `pt-PT`).
- Idioma: "Set `speech_config.language_code` alongside a voice on `gemini-4-live` and `gemini-3.8-live`". No SDK JS o campo é `speechConfig.languageCode` (existe no tipo `SpeechConfig`). Os modelos 2.5 escolhem o idioma sozinhos.
- Reforço recomendado na instrução de sistema (best-practices.md): `RESPOND IN {OUTPUT_LANGUAGE}. YOU MUST RESPOND UNMISTAKABLY IN {OUTPUT_LANGUAGE}.`

### 2.8 Instrução de sistema

Fonte: `src/types.ts` (`systemInstruction?: ContentUnion`), get-started-websocket.md, session-management.md, best-practices.md. Lidas em 03/12/2026.

- No SDK: campo `systemInstruction` dentro de `config`. No protocolo cru o formato é `systemInstruction: { parts: [{ text: 'You are a helpful assistant.' }] }`.
- Troca no meio da sessão (só `gemini-4-live`): `session.sendContextUpdate({ systemInstruction: 'You are a concise VIP concierge.' })`. Trocar ferramentas: `session.sendContextUpdate({ tools: { tools: [bookingTools] } })`.
- Ordem recomendada do texto: persona, regras da conversa, quando chamar cada ferramenta, limites.
- A Live API espera a pessoa falar primeiro. Para o Jarvis cumprimentar, pedir isso na instrução ou enviar um texto inicial.

### 2.9 Raciocínio (thinking)

Fonte: https://aistudio.google.com/docs/live-api/thinking.md. Lida em 03/12/2026.

- Padrão do `gemini-4-live`: sem `thinkingLevel` (ou `MINIMAL`), menor latência; `turnComplete: true` indica que voltou a ouvir. Bom para o Jarvis.
- `thinkingConfig: { thinkingLevel: 'LOW' | 'MEDIUM' | 'HIGH' }`: raciocina em segundo plano e fala avisos enquanto isso. Aí o estado vem em `message.serverContent?.interactionStatus` (`'IN_PROGRESS'` ou `'IDLE'`) e só funções `NON_BLOCKING` são aceitas. `thinkingBudget` e `XHIGH` não são aceitos.

---

## 3. Ferramentas na Live API

Fonte: https://aistudio.google.com/docs/live-api/tools.md. Lida em 03/12/2026.

Tabela de suporte no `gemini-4-live`: **Search: Supported**. **Function calling: Supported**. Google Maps, Code execution e URL context: **Not supported**.

### 3.1 Chamada de função

"Unlike the `generateContent` API, the Live API doesn't support automatic tool response handling. You must handle tool responses manually in your client code."

```javascript
const turn_on_the_lights = { name: "turn_on_the_lights" } // , description: '...', parameters: { ... }
const tools = [{ functionDeclarations: [turn_on_the_lights, turn_off_the_lights] }]
const config = { responseModalities: [Modality.AUDIO], tools: tools }

// Inside the onmessage callback
if (response.toolCall) {
  const functionResponses = [];
  for (const fc of response.toolCall.functionCalls) {
    const result = myToolFunction(fc.args);
    functionResponses.push({
      name: fc.name,
      id: fc.id,
      response: { result }
    });
  }
  session.sendToolResponse({ functionResponses });
}
```

- Mensagem do servidor: `message.toolCall.functionCalls[]`, cada item com `id`, `name`, `args`.
- Resposta do cliente: `session.sendToolResponse({ functionResponses: [{ id, name, response }] })`.
- Cancelamento (após interrupção): `message.toolCallCancellation.ids`.
- Formato de parâmetros usado nos exemplos: `parameters: { type: 'OBJECT', properties: { destination: { type: 'STRING' } }, required: ['destination'] }`.
- Dica oficial: descrever na `description` a condição exata de quando chamar; "The model performs best on tasks with single function calls".

### 3.2 Chamada assíncrona

- Em `gemini-4-live` e `gemini-3.8-live` a função roda **assíncrona (`NON_BLOCKING`) por padrão**: a conversa continua enquanto a função executa.
- Para travar a conversa até a resposta: `behavior: Behavior.BLOCKING` (aceito no modo padrão/`MINIMAL`).
- Com `thinkingLevel` `LOW`/`MEDIUM`/`HIGH`: só `NON_BLOCKING`, e o agendamento da resposta não é aceito.
- Agendamento da resposta: `INTERRUPT` (fala já), `WHEN_IDLE` (espera terminar o que está fazendo), `SILENT` (guarda e usa depois).

```javascript
import { GoogleGenAI, Modality, Behavior, FunctionResponseScheduling } from '@google/genai';

const turn_on_the_lights = { name: "turn_on_the_lights", behavior: Behavior.NON_BLOCKING };

const functionResponse = {
  id: fc.id,
  name: fc.name,
  response: {
    result: "ok",
    scheduling: FunctionResponseScheduling.INTERRUPT // Can also be WHEN_IDLE or SILENT
  }
}
```

(Posição do `scheduling`: ver "Não confirmado".)

### 3.3 Busca do Google

Funciona na Live: `const tools = [{ googleSearch: {} }]`. Pode combinar com funções:

```javascript
const tools = [
  { googleSearch: {} },
  { functionDeclarations: [turn_on_the_lights, turn_off_the_lights] }
]
```

Os metadados da busca vêm em `serverContent.groundingMetadata`.

---

## 4. Autenticação num app de navegador

Fontes: https://aistudio.google.com/docs/live-api/ephemeral-tokens.md, https://aistudio.google.com/api-reference/generate-content/create-token.md, https://aistudio.google.com/docs/live-api.md, README do js-genai. Lidas em 03/12/2026.

**O que o Google recomenda:** conexão direta do navegador (melhor desempenho, sem proxy), mas "for production environments, in order to mitigate security risks, we recommend using ephemeral tokens instead of standard API keys". A chave direta no navegador funciona (o SDK aceita), porém fica exposta.

Como criar o token no servidor:

```javascript
import { GoogleGenAI } from "@google/genai";

const client = new GoogleGenAI({ httpOptions: { apiVersion: "v1beta" } });
const expireTime = new Date(Date.now() + 30 * 60 * 1000).toISOString();

const token = await client.authTokens.create({
    config: {
      uses: 1, // The default
      expireTime: expireTime, // Default is 30 mins
      newSessionExpireTime: new Date(Date.now() + (1 * 60 * 1000)), // Default 1 minute in the future
    },
  });
// You'll need to pass the value under token.name back to your client to use it
```

Como usar no navegador:

```javascript
const ai = new GoogleGenAI({
  httpOptions: { apiVersion: "v1beta" },
  apiKey: token.name
});
```

Regras e limites:

- Versão da API: "it only works for the live API, and only with the `v1beta` version of the API".
- `newSessionExpireTime`: padrão **60 segundos** para abrir a sessão. `expireTime`: padrão **30 minutos** para trocar mensagens. Ambos, se informados, precisam ser **menores que 20 horas** no futuro.
- `uses`: padrão 1; zero significa sem limite; "Resuming a Live API session does not count as a use".
- Dentro do `expireTime`, é preciso `sessionResumption` para reconectar a cada 10 minutos (com o mesmo token).
- Dá para travar o token num modelo e numa configuração com `liveConnectConstraints: { model: 'gemini-4-live', config: { sessionResumption: {}, responseModalities: ['AUDIO'] } }`, o que permite guardar a instrução de sistema no servidor. Existe também `lockAdditionalFields`.
- Sem SDK: token no parâmetro `access_token` da URL `wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContentConstrained?access_token={short-lived-token}` ou no cabeçalho `Authorization` com prefixo `Token`.
- Endpoint REST de criação: `POST https://generativelanguage.googleapis.com/v1beta/auth_tokens`.
- O token só é tão seguro quanto a autenticação da própria rota que o entrega.

---

## 5. Limites de sessão

Fontes: https://aistudio.google.com/docs/live-api/session-management.md, capabilities.md ("Limitations"), api-reference/live.md. Lidas em 03/12/2026.

- **Sem compressão: só áudio = 15 minutos; áudio + vídeo = 2 minutos.** Passou disso, a sessão cai.
- Com compressão de contexto a sessão pode durar tempo ilimitado: `contextWindowCompression: { slidingWindow: {} }`. Campos: `triggerTokens` (padrão 80% do limite de contexto) e `slidingWindow.targetTokens` (padrão metade do gatilho). A instrução de sistema é preservada.
- **Cada conexão dura cerca de 10 minutos.** Para manter a sessão entre conexões: `sessionResumption`.
  - Configurar `sessionResumption: { handle: previousSessionHandle }` (ou `{}` na primeira vez).
  - Guardar `message.sessionResumptionUpdate.newHandle` quando `resumable` for verdadeiro.
  - "Resumption tokens are valid for 2 hr after the last sessions termination."
- Aviso antes de cair: `message.goAway.timeLeft`.
- Janela de contexto: "128k tokens for native audio output models; 32k tokens for other". A página do modelo dá 131.072 de entrada.
- Áudio acumula cerca de 25 tokens por segundo.

---

## 6. Custo

Fontes: https://aistudio.google.com/docs/pricing.md (seção "Gemini 4 Live"), https://aistudio.google.com/docs/rate-limits.md, best-practices.md ("Pricing and billing"). Lidas em 03/12/2026.

**Camada gratuita: sim.** Tabela do `gemini-4-live`, transcrita:

| Feature | Free Tier | Paid Tier, per 1M tokens in USD |
| --- | --- | --- |
| Input price | Free of charge | $0.75 (text); $3.00 or $0.005/min (audio); $1.00 or $0.002/min (image/video) |
| Output price (including thinking tokens) | Free of charge | $4.50 (text); $12.00 or $0.018/min (audio) |
| Grounding with Google Search | Supported | 5,000 free search requests per month (shared across all Gemini 3 and newer models), then $14 per 1,000 requests (subject to a daily cap of 1,500 requests per day) |
| Used to improve our products | Yes | No |

Os mesmos preços valem para `gemini-3.8-live`, `gemini-3.8-live-extended-thinking` e `gemini-3.1-flash-live-preview`.

Limites do `gemini-4-live` por camada (rate-limits.md):

| Usage tier | RPM | TPM | RPD |
| --- | --- | --- | --- |
| Free | Not set | 65,000 | Not set |
| Tier 1 | Not set | 250,000 | Not set |
| Tier 2 | Not set | 600,000 | Not set |
| Tier 3 | Not set | 15,000,000 | Not set |

- Número de sessões simultâneas na camada gratuita: **não encontrado** na página.
- Na camada gratuita o conteúdo é usado para melhorar os produtos do Google ("Used to improve our products: Yes").
- Como a conta cresce: a cada turno são cobrados todos os tokens da janela de contexto, incluindo o histórico ("Past tokens are re-processed and accounted for in each new turn"). Sessão longa encarece; a compressão de contexto limita isso.
- Proactive audio (sempre ligado no `gemini-4-live`): "input tokens are charged the entire time the Live API is listening".
- Voz clonada (voice replication) só para projetos Tier 3.

---

## 7. Esboço mínimo de código (TypeScript)

Montado só com a API documentada acima. Não foi executado. Trechos sem confirmação na documentação estão marcados com `NÃO VERIFICADO`.

### `app/api/live-token/route.ts` (servidor)

```ts
import { GoogleGenAI } from '@google/genai';
import { NextResponse } from 'next/server';

export async function POST() {
  // Documentado: authTokens.create só existe na Gemini Developer API e exige v1beta.
  const client = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: { apiVersion: 'v1beta' },
  });

  const token = await client.authTokens.create({
    config: {
      uses: 1, // padrão; retomar sessão não conta como uso
      // TESTADO em 03/12/2026: NÃO mandar expireTime nem newSessionExpireTime.
      // O padrão do servidor (30 min e 60 s) usa o relógio do Google. Com o relógio
      // do PC 3 minutos atrasado, "agora + 60 s" foi recusado com
      // "new_session_expire_time must be in the future" (erro 400).
      // Opcional (documentado): travar modelo e configuração no servidor.
      // liveConnectConstraints: { model: 'gemini-4-live', config: { sessionResumption: {}, responseModalities: ['AUDIO'] } },
    },
  });

  // Em produção: proteger esta rota com o login do próprio app.
  return NextResponse.json({ token: token.name });
}
```

### `app/jarvis.ts` (navegador; chamar `iniciarJarvis()` a partir de um clique)

```ts
'use client';
import { GoogleGenAI, Modality, type LiveServerMessage, type Session } from '@google/genai';

const MODEL = 'gemini-4-live';

// ---------- reprodução (24 kHz) ----------
// NÃO VERIFICADO: a documentação não traz o código de tocar no navegador.
// Esta fila com AudioBufferSourceNode é implementação própria; o exemplo oficial usa AudioWorklet.
let outCtx: AudioContext;
let proximoInicio = 0;
const fontes = new Set<AudioBufferSourceNode>();

function tocarPcm24k(base64: string) {
  const bin = atob(base64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  const pcm = new Int16Array(bytes.buffer, 0, Math.floor(bytes.length / 2));
  const f32 = new Float32Array(pcm.length);
  for (let i = 0; i < pcm.length; i++) f32[i] = pcm[i] / 32768;

  const buffer = outCtx.createBuffer(1, f32.length, 24000); // saída documentada: PCM 16 bits, 24 kHz
  buffer.copyToChannel(f32, 0);
  const src = outCtx.createBufferSource();
  src.buffer = buffer;
  src.connect(outCtx.destination);
  proximoInicio = Math.max(proximoInicio, outCtx.currentTime);
  src.start(proximoInicio);
  proximoInicio += buffer.duration;
  fontes.add(src);
  src.onended = () => fontes.delete(src);
}

function esvaziarFila() {
  // Documentado: ao receber interrupted, parar e esvaziar a fila de reprodução.
  for (const s of fontes) { try { s.stop(); } catch {} }
  fontes.clear();
  proximoInicio = 0;
}

// ---------- utilidades ----------
function paraBase64(buf: ArrayBuffer) {
  const bytes = new Uint8Array(buf);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
}

// Ferramenta de exemplo (formato de parâmetros igual ao dos exemplos oficiais).
const abrirSite = {
  name: 'abrir_site',
  description: 'Abre um site em uma nova aba. Chame somente quando o usuário pedir para abrir um site.',
  parameters: {
    type: 'OBJECT',
    properties: { url: { type: 'STRING' } },
    required: ['url'],
  },
};

function executarFerramenta(nome: string, args: Record<string, unknown>) {
  if (nome === 'abrir_site') { window.open(String(args.url), '_blank'); return { result: 'ok' }; }
  return { error: 'ferramenta desconhecida' };
}

// ---------- sessão ----------
let handleAnterior: string | undefined;

export async function iniciarJarvis(onTexto: (quem: 'voce' | 'jarvis', texto: string) => void) {
  outCtx = new AudioContext({ sampleRate: 24000 });
  await outCtx.resume(); // precisa de gesto do usuário (política de autoplay)

  const { token } = await (await fetch('/api/live-token', { method: 'POST' })).json();

  // Documentado: o token entra no lugar da chave, com v1beta.
  const ai = new GoogleGenAI({ apiKey: token, httpOptions: { apiVersion: 'v1beta' } });

  const session: Session = await ai.live.connect({
    model: MODEL,
    config: {
      responseModalities: [Modality.AUDIO],
      // Campo existe no tipo do SDK (ContentUnion). NÃO VERIFICADO em exemplo oficial de connect() com string;
      // alternativa segura: { parts: [{ text: '...' }] }.
      systemInstruction:
        'Você é o Jarvis, um assistente de voz. RESPOND IN PORTUGUESE (BRAZIL). YOU MUST RESPOND UNMISTAKABLY IN PORTUGUESE (BRAZIL).',
      speechConfig: {
        voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } },
        languageCode: 'pt-BR', // documentado como speech_config.language_code; em JS só confirmado pelo tipo do SDK
      },
      inputAudioTranscription: {},
      outputAudioTranscription: {},
      contextWindowCompression: { slidingWindow: {} }, // sem isto, áudio + tela cai em 2 minutos
      sessionResumption: handleAnterior ? { handle: handleAnterior } : {},
      tools: [{ googleSearch: {} }, { functionDeclarations: [abrirSite] }],
    },
    callbacks: {
      onopen: () => console.debug('aberta'),
      onerror: (e) => console.debug('erro', e.message),
      onclose: (e) => console.debug('fechada', e.reason),
      onmessage: (message: LiveServerMessage) => {
        const sc = message.serverContent;

        if (sc?.interrupted) esvaziarFila();

        for (const part of sc?.modelTurn?.parts ?? []) {
          if (part.inlineData?.data) tocarPcm24k(part.inlineData.data);
        }
        if (sc?.inputTranscription?.text) onTexto('voce', sc.inputTranscription.text);
        if (sc?.outputTranscription?.text) onTexto('jarvis', sc.outputTranscription.text);

        if (message.toolCall?.functionCalls) {
          const functionResponses = message.toolCall.functionCalls.map((fc) => ({
            id: fc.id,
            name: fc.name,
            response: executarFerramenta(fc.name ?? '', (fc.args ?? {}) as Record<string, unknown>),
          }));
          session.sendToolResponse({ functionResponses });
        }

        const upd = message.sessionResumptionUpdate;
        if (upd?.resumable && upd.newHandle) handleAnterior = upd.newHandle;

        if (message.goAway) console.debug('conexão vai cair em', message.goAway.timeLeft);
        // Ao receber goAway ou onclose: pedir novo token se preciso e reconectar com handleAnterior.
      },
    },
  });

  return session;
}

// ---------- microfone (16 kHz, PCM 16 bits) ----------
export async function ligarMicrofone(session: Session) {
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
  });
  const ctx = new AudioContext({ sampleRate: 16000 });

  // Worklet em linha: junta ~40 ms (640 amostras a 16 kHz) e devolve para a página.
  const codigo = `
    class Captura extends AudioWorkletProcessor {
      constructor() { super(); this.buf = new Float32Array(640); this.n = 0; }
      process(inputs) {
        const ch = inputs[0][0];
        if (ch) for (let i = 0; i < ch.length; i++) {
          this.buf[this.n++] = ch[i];
          if (this.n === this.buf.length) { this.port.postMessage(this.buf.slice(0)); this.n = 0; }
        }
        return true;
      }
    }
    registerProcessor('captura', Captura);`;
  await ctx.audioWorklet.addModule(URL.createObjectURL(new Blob([codigo], { type: 'application/javascript' })));

  const node = new AudioWorkletNode(ctx, 'captura');
  node.port.onmessage = (ev: MessageEvent<Float32Array>) => {
    const f32 = ev.data;
    const pcm = new Int16Array(f32.length);
    for (let i = 0; i < f32.length; i++) pcm[i] = Math.max(-1, Math.min(1, f32[i])) * 0x7fff;
    session.sendRealtimeInput({
      audio: { data: paraBase64(pcm.buffer), mimeType: 'audio/pcm;rate=16000' },
    });
  };
  ctx.createMediaStreamSource(stream).connect(node);

  return () => {
    stream.getTracks().forEach((t) => t.stop());
    ctx.close();
    session.sendRealtimeInput({ audioStreamEnd: true }); // documentado para pausa do microfone
  };
}

// ---------- tela (JPEG, 1 quadro por segundo) ----------
export async function compartilharTela(session: Session) {
  const stream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: false }); // exige gesto do usuário
  const video = document.createElement('video');
  video.srcObject = stream;
  video.muted = true;
  await video.play();

  const canvas = document.createElement('canvas');
  canvas.width = 1280;
  canvas.height = 720;
  const c2d = canvas.getContext('2d')!;

  const timer = setInterval(() => {
    c2d.drawImage(video, 0, 0, canvas.width, canvas.height);
    const base64 = canvas.toDataURL('image/jpeg', 0.7).split(',')[1];
    session.sendRealtimeInput({ video: { data: base64, mimeType: 'image/jpeg' } });
  }, 1000); // máximo documentado: 1 quadro por segundo

  const parar = () => { clearInterval(timer); stream.getTracks().forEach((t) => t.stop()); };
  stream.getVideoTracks()[0].onended = parar; // usuário clicou em "parar de compartilhar"
  return parar;
}
```

---

## 8. Armadilhas conhecidas

Com fonte oficial do Google (lidas em 03/12/2026):

- **2 minutos com tela.** Sem `contextWindowCompression`, áudio + vídeo cai em 2 minutos (session-management.md).
- **Conexão cai a cada ~10 minutos.** Tratar `goAway` e reconectar com `sessionResumption` (session-management.md).
- **Esvaziar a fila ao ser interrompido.** Sem isso o Jarvis continua falando por cima (best-practices.md).
- **AudioWorklet.** O exemplo oficial usa `AudioWorklet` na captura e na reprodução, com `AudioContext` em 16 kHz para o microfone e 24 kHz para a saída (mediaUtils.js do repositório `gemini-live-api-examples`).
- **Eco.** O exemplo oficial pede `echoCancellation: true`, `noiseSuppression: true`, `autoGainControl: true` no `getUserMedia`. Sem fone, o som do alto-falante pode voltar pelo microfone e disparar interrupção.
- **Autoplay.** O exemplo oficial chama `audioContext.resume()` quando o estado é `"suspended"` e comenta que precisa estar num gesto do usuário. Criar e retomar o `AudioContext` no clique do botão.
- **Pedaços pequenos.** 20 a 40 ms por envio; não segurar 1 segundo de áudio (best-practices.md).
- **`silenceDurationMs` baixo demais** (100 a 200 ms) corta a fala em pedaços e piora a resposta; usar 500 a 800 ms (capabilities.md).
- **Só áudio na saída.** `responseModalities: [Modality.AUDIO]`; texto só via transcrição (capabilities.md).
- **Vários itens por evento.** Percorrer todas as `parts` de cada mensagem (capabilities.md, tabela de comparação).
- **O modelo não começa a conversa sozinho.** Precisa de uma entrada ou de instrução pedindo o cumprimento (best-practices.md).
- **Proactive audio é fixo no `gemini-4-live`.** Mandar `proactiveAudio: false` devolve erro; `enableAffectiveDialog` foi removido, não enviar (capabilities.md).
- **Token efêmero: 60 segundos para abrir a sessão.** Buscar o token logo antes de conectar (ephemeral-tokens.md).
- **Relógio do PC atrasado derruba o token (testado em 03/12/2026).** Com o relógio do Windows 188 s atrás do Google, `newSessionExpireTime: agora + 60 s` voltou com erro 400 "new_session_expire_time must be in the future". Não mandar `expireTime` nem `newSessionExpireTime`: o padrão do servidor já é 30 minutos e 60 segundos, contados pelo relógio do Google.
- **Créditos pré-pagos zerados fecham a sessão na abertura (testado em 03/12/2026).** O token é criado normalmente, mas o WebSocket fecha antes do `setupComplete` com código 1011 e o motivo "Your prepayment credits are depleted". A chave pertence a um projeto pago com crédito pré-pago, e a camada gratuita não entra no lugar. Conferir o saldo em https://ai.studio/projects antes de gravar.
- **O SDK avisa no console** ao usar token efêmero (ver "Não confirmado").
- **Parou de compartilhar.** Tratar `onended` da trilha de vídeo (exemplo oficial).

Conhecimento geral da plataforma web, **não relido nesta pesquisa** (conferir na MDN se for citar no vídeo):

- `getUserMedia`, `getDisplayMedia` e `AudioWorklet` só funcionam em contexto seguro: HTTPS ou `localhost`.
- `getDisplayMedia` precisa ser chamado a partir de um gesto do usuário (clique).

---

## 9. "Computer use" junto com a Live

Fonte: https://aistudio.google.com/docs/computer-use.md e a tabela de ferramentas de https://aistudio.google.com/docs/live-api/tools.md. Lidas em 03/12/2026.

O Google tem uma ferramenta oficial de controle de computador ("Computer Use", ferramenta `computer_use`, com ambientes de navegador como `ENVIRONMENT_BROWSER`, celular e desktop). Ela funciona como chamada de função: o modelo recebe uma captura de tela e devolve ações (click, type, drag_and_drop etc., com coordenadas de 0 a 999), e **o seu código** executa essas ações (os exemplos usam Playwright) e devolve nova captura. Modelos listados: `gemini-4-carbon`, `gemini-4-argon`, `gemini-4-neon`, `gemini-4-hydrogen`, `gemini-3.8-flash`, `gemini-3.5-flash-lite` e `gemini-3-flash-preview` (este último em preview); o antigo `gemini-2.5-computer-use-preview-10-2025` aparece com desligamento em 28/07/2026. **Nenhum modelo Live está nessa lista**, e a tabela de ferramentas da Live só marca como suportadas Search e Function calling; Computer Use nem aparece nela. Ou seja: não há, na documentação, controle de navegador nativo dentro da sessão Live. O caminho compatível com o que está documentado é o Jarvis expor funções próprias pela chamada de função da Live (por exemplo, "abrir site") e, se quiser controle de tela de verdade, essa função disparar à parte um modelo com Computer Use (essa combinação é dedução minha, não está descrita na documentação). O Google recomenda rodar Computer Use em ambiente isolado e supervisionado.

---

## Não confirmado

1. **Versão da API para token efêmero: documentação e SDK discordam.** A documentação diz "only with the `v1beta` version". O código do SDK (`src/live.ts`, `main`, v3.7.0) ainda emite no console: "Warning: The SDK's ephemeral token support is in v1alpha only" quando a versão não é `v1alpha`. É só um aviso (a conexão segue). Segui a documentação (`v1beta`); testar antes de gravar.
2. **Posição do `scheduling` na resposta de função.** O exemplo da documentação coloca dentro de `response: { result, scheduling }`. O tipo `FunctionResponse` do SDK tem `scheduling` como campo próprio, ao lado de `response`. Não testei qual vale.
3. **`newSessionExpireTime`:** resolvido no teste de 03/12/2026: não mandar (ver armadilha do relógio na seção 8).
4. **Lista das 30 vozes:** veio da página de síntese de voz. A página da Live avisa que o conjunto de vozes do `generateContent` é "slightly different". Confirmar com `ai.voices.list({ type: ["prebuilt"] })` ou no AI Studio. Só `Kore` e `Puck` aparecem em exemplos da Live.
5. **`languageCode: 'pt-BR'` em JS:** a documentação cita `speech_config.language_code` em texto, sem exemplo em JavaScript. O campo `languageCode` existe no tipo `SpeechConfig` do SDK. Não vi exemplo executado.
6. **`systemInstruction` como texto simples no `connect()`:** o tipo aceita (`ContentUnion`) e o `sendContextUpdate` oficial usa texto, mas não há exemplo de `connect()` com instrução na documentação em JS.
7. **Número de idiomas:** a visão geral fala em "70 supported languages"; a página de capacidades lista 99. pt-BR está na lista de 99.
8. **Janela de contexto:** capacidades diz "128k tokens"; a página do modelo diz 131.072 de entrada. Provavelmente o mesmo número arredondado.
9. **Preço por minuto do áudio de entrada:** a página dá "$3.00 or $0.005/min". Com 25 tokens por segundo (dado da própria documentação) a conta daria US$ 0,0045 por minuto. Vale o que está na página.
10. **Sessões simultâneas e limites diários na camada gratuita:** não encontrado (RPM e RPD aparecem como "Not set").
11. **Situação de `gemini-3.8-live` e `gemini-3.8-live-extended-thinking`:** aparecem na tabela de modelos estáveis, sem data de desligamento, mas a documentação os chama de "legacy". Não há a palavra "deprecated" para eles.
12. **Travar a configuração no token (`liveConnectConstraints`)**: a referência diz que, com a configuração presente e sem máscara de campos, a configuração do token substitui inteira a enviada pelo cliente. Não testei como isso se combina com `lockAdditionalFields` no SDK JS.
13. **Reprodução no navegador e o esboço inteiro da seção 7:** não executados. A fila de reprodução é implementação própria.
14. **HTTPS/localhost e gesto do usuário para `getDisplayMedia`:** não reli fonte nesta pesquisa.
15. **`gemini-4-live` tem um dia de vida.** Documentação e SDK podem mudar nos próximos dias; reconferir a página do modelo na véspera da gravação.

---

## 10. Jarvis como aplicativo de desktop (Electron)

O Jarvis deste projeto é um aplicativo de desktop, não uma página. Tudo o que as seções 2 a 7 dizem sobre "navegador" vale para a **janela** do Electron (o processo de renderização), que é um Chromium. O que as seções chamam de "servidor" ou "rota" passa a ser o **processo principal** do Electron, e a conversa entre os dois é por IPC (`ipcMain.handle` e `contextBridge` no preload), não por HTTP. Esta seção foi testada em 03/12/2026 (Electron 35, electron-vite 3, Windows 11): janela, atalhos, token, conversa por voz, interrupção, visão da tela por 3 minutos, busca, memória, desenho e as ferramentas do PC por voz funcionaram.

- **Chave:** a `GEMINI_API_KEY` é lida só no processo principal (arquivo `.env` na raiz do projeto ou variável de ambiente do Windows). A janela nunca recebe a chave: ela pede por IPC um token temporário (seção 4), criado no processo principal sem `expireTime` nem `newSessionExpireTime` (armadilha do relógio, seção 8).
- **Janela flutuante:** `new BrowserWindow({ transparent: true, frame: false, alwaysOnTop: true, skipTaskbar: true, resizable: false, hasShadow: false, webPreferences: { preload, contextIsolation: true, nodeIntegration: false } })` e `win.setAlwaysOnTop(true, 'screen-saver')` para ficar acima de programas em tela cheia sem borda. O fundo do HTML e do body tem que ser transparente. Crie a janela com `show: false` e `thickFrame: false` e mostre no `ready-to-show` (`win.once('ready-to-show', () => win.showInactive())`): mostrada antes da primeira pintura, a janela transparente fica com uma faixa branca no topo. Para arrastar, a área da esfera usa `-webkit-app-region: drag` (botões dentro dela usam `no-drag`).
- **Microfone:** `session.defaultSession.setPermissionRequestHandler` aprovando `media` para a própria janela; depois `navigator.mediaDevices.getUserMedia({ audio: true })` funciona como na seção 2.2.
- **Ver a tela inteira sem caixa de escolha:** `session.defaultSession.setDisplayMediaRequestHandler((request, callback) => desktopCapturer.getSources({ types: ['screen'] }).then((fontes) => callback({ video: fontes[0] })))`. Com isso o `getDisplayMedia` da seção 2.4 devolve o monitor principal direto. **Não use `win.setContentProtection(true)`:** no Windows ela tira a janela de qualquer captura, inclusive do OBS e de print, e a esfera some da gravação do vídeo (testado em 03/12). Em vez disso, a instrução de sistema avisa que a esfera, a legenda e o cartão na tela são o próprio Jarvis e devem ser ignorados.
- **Atalhos globais:** `globalShortcut.register('Control+Alt+J', ...)` depois do `app.whenReady()`, e `globalShortcut.unregisterAll()` no `will-quit`. O atalho avisa a janela por `webContents.send`.
- **Abrir programas, pastas e arquivos:** no processo principal, `shell.openPath(caminho)` para pasta e arquivo, `shell.openExternal(url)` para site no navegador padrão, e `child_process.spawn` para programa (`notepad.exe`, `calc.exe`, `explorer.exe`). Pastas conhecidas: `app.getPath('desktop')`, `app.getPath('downloads')`, `app.getPath('documents')`.
- **Navegador controlado pelo Jarvis:** o Chrome instalado, aberto pelo processo principal como Chrome normal e conectado pelo Playwright (`playwright-core`, sem baixar navegador), do jeito da seção 11.1. Não use `launchPersistentContext`: o Chrome aberto pelo Playwright leva a marca de automação, e sem `chromiumSandbox: true` ainda ganha `--no-sandbox` e uma faixa amarela de aviso no topo (testado em 03/12). Feche o Chrome do Jarvis no `will-quit` do app.
- **Dados do Jarvis (memória, notas, posição da janela):** arquivos na pasta `dados` do projeto (seção 11), lidos e gravados só pelo processo principal.
- **Freio no código, não só na instrução:** a transcrição da fala pode errar justo na resposta curta (no teste de 03/12, com voz sintética, "Não autorizo" virou "Sim, autorizo" e "Não, não envia" virou "Envia"). A ferramenta que clica ou envia recebe `confirmado_pelo_usuario`; o processo principal recusa ação sensível sem ele (devolve `needs_confirmation`), e a janela só repassa `confirmado_pelo_usuario: true` se a última fala transcrita do usuário tiver um sim claro (sim, pode, autorizo, confirmo) e nenhum não (não, cancela, para, espera). Se não tiver, devolve `needs_confirmation` e o modelo pergunta de novo.
- **Ferramentas da Live (seção 3):** a declaração das funções fica na janela, junto da sessão; quando o modelo chama uma função que mexe no PC, a janela repassa por IPC ao processo principal, espera o resultado e devolve com `sendToolResponse`.
- **Montagem:** `electron-vite` com React e TypeScript mantém processo principal, preload e janela no mesmo projeto, com um comando para rodar em desenvolvimento.


---

## 11. Recursos extras do Jarvis de desktop (testados em 03/12/2026)

Tudo aqui roda no processo principal do Electron, como a seção 10. Todos os dados do Jarvis ficam numa pasta `dados` na raiz do projeto (`dados\skills`, `dados\notas`, `dados\projetos`, `dados\chrome-perfil` e os JSON de memória, rotinas e ajustes), achada a partir de `app.getAppPath()`, e a pasta `dados` entra no `.gitignore`. Assim nada é gravado fora da pasta do projeto.

### 11.1 Chrome do Jarvis com os logins do usuário

- **Não use `launchPersistentContext` para isso.** O Chrome aberto pelo Playwright leva a marca de automação, e é nele que sites como o Google costumam recusar login. Em vez disso, o processo principal abre o **Chrome instalado como um Chrome normal**, com um perfil só do Jarvis e a porta de depuração ligada, e o Playwright só se conecta:
  - `spawn(caminhoDoChrome, ['--user-data-dir=' + perfil, '--remote-debugging-port=9334', '--no-first-run', '--no-default-browser-check', '--hide-crash-restore-bubble', '--window-size=1280,820'], { detached: true, stdio: 'ignore' })`
  - `chromium.connectOverCDP('http://127.0.0.1:9334')` (tentar de 250 em 250 ms por até 10 s), depois `browser.contexts()[0]` e a primeira página.
  - Caminho do Chrome: `C:\Program Files\Google\Chrome\Application\chrome.exe` ou `%LOCALAPPDATA%\Google\Chrome\Application\chrome.exe`.
  - Perfil fixo: `dados\chrome-perfil`. O usuário entra nas contas dele uma vez, nessa janela, e o login fica guardado. O Chrome não aceita porta de depuração no perfil padrão do usuário, só num perfil separado como este.
  - Testado em 03/12: conecta em ~1,2 s, janela limpa (sem faixa de aviso e sem "Restaurar páginas?"), `navigator.webdriver` falso, preencher campo funciona.
- Se a porta já responde (Chrome do Jarvis já aberto), só conecta. Se o usuário fechar a janela, a próxima ferramenta abre de novo.
- No painel, um botão "Abrir o Chrome do Jarvis" abre essa janela para o usuário entrar nas contas.
- O freio (seção 10) vale igual: enviar, publicar, responder, comprar ou apagar só com sim claro.

### 11.2 Operador: mexer em qualquer programa do Windows

Fonte: https://aistudio.google.com/docs/computer-use.md (lida em 03/12/2026). Computer Use não funciona dentro da sessão Live (seção 9). O caminho testado: a Live chama uma função `operar_programa({ programa, tarefa })`, e o processo principal roda à parte um laço de Computer Use com outro modelo.

- **API:** `ai.interactions.create(...)` do `@google/genai`, com o cliente criado com `apiVersion: 'v1beta'` (na `v1` a API recusa imagem na entrada: testado). Modelo `gemini-4-hydrogen`, `generation_config: { thinking_level: 'low' }`.
- **Ferramentas do operador:** `{ type: 'computer_use', environment: 'desktop' }` e uma função própria `pedir_confirmacao({ acao })`. A instrução do operador manda chamar `pedir_confirmacao` antes de qualquer ação irreversível (enviar, publicar, comprar, apagar, descartar sem salvar, sobrescrever). Sem essa função o modelo descartou um texto sem perguntar (testado). Quando ela é chamada, o laço para e devolve à Live "precisa de confirmação: ...". O Jarvis pergunta por voz e, com sim claro, chama de novo com `confirmado_pelo_usuario: true`, e a tarefa ganha a frase "O usuário já confirmou". Também tratar `safety_decision` com `require_confirmation` nos argumentos do mesmo jeito.
- **Laço:** primeira chamada com `input: [{ type: 'text', text: tarefa }, { type: 'image', data: capturaBase64, mime_type: 'image/png' }]` e `system_instruction`; as seguintes com `previous_interaction_id: anterior.id` e um `function_result` por chamada: `{ type: 'function_result', name, call_id, result: [{ type: 'text', text: '{}' }, { type: 'image', data, mime_type: 'image/png' }] }`. As ações vêm em `interaction.steps` com `type === 'function_call'` (`name`, `id`, `arguments`). Quando não vier mais `function_call`, o texto final está nos passos `type === 'model_output'`, em `content[]` com `type === 'text'`. Limite de 15 voltas.
- **Nomes exatos das ações (ambiente `desktop`, lidos em 03/12/2026).** Atenção: os nomes antigos do modelo de 2025 (`click_at`, `type_text_at`, `key_combination`, `scroll_document`, `wait_5_seconds`) **não existem mais**; um operador escrito com eles fica parado e diz que terminou (aconteceu no ensaio). Trate exatamente estes:
  - `click`, `double_click`, `triple_click`, `right_click`, `middle_click`, `move`, `mouse_down`, `mouse_up`: argumentos `x` e `y` (0 a 999).
  - `type`: `text`, `press_enter` (opcional) e, às vezes, `x` e `y` (clicar ali antes de digitar).
  - `press_key`: `key` (ex.: `enter`, `Super_L`). `key_down` e `key_up`: `key`. `hotkey`: `keys`, uma lista (ex.: `["Control_L", "w"]`).
  - `scroll`: `x`, `y`, `direction` (`up`, `down`, `left`, `right`) e `magnitude_in_pixels` (padrão 300).
  - `drag_and_drop`: `start_x`, `start_y`, `end_x`, `end_y`.
  - `wait`: `seconds` (padrão 1). `take_screenshot`: só devolver a captura nova.
  - Toda ação traz também `intent` (o porquê, em texto), bom para a linha de ações.
- **Antes do laço, preparar a janela:** abrir o programa (se pedido), achar a janela pelo título, restaurar, levar para o **monitor principal**, maximizar e trazer para frente. A captura é só do monitor principal. Com vários monitores, sem isso o programa abre em outra tela e o modelo se perde (testado: 3 monitores, falhou nas 8 voltas). A instrução do operador diz que o programa já está aberto e em primeiro plano, e que ele não use a tecla Windows nem a barra de tarefas.
- **Mão no Windows sem módulo nativo:** um processo do PowerShell que fica aberto e recebe um comando JSON por linha, com uma classe C# carregada por `Add-Type`: `SetProcessDPIAware`, `SetCursorPos`, `SendInput` (clique e teclado, texto digitado com `KEYEVENTF_UNICODE`), `EnumWindows`/`ShowWindow`/`SetWindowPos`/`SetForegroundWindow` para preparar a janela, `Graphics.CopyFromScreen` para a captura (reduzida para 1280 de largura). Ponha `[Console]::InputEncoding` em UTF-8, senão acento chega trocado (testado). Coordenadas do modelo vão de 0 a 999: `x = round(v / 1000 * larguraDoMonitor)`. Nomes de tecla vêm como `Super_L`, `Control_L`, `enter`: normalizar.
- **Freio de mão:** Ctrl+Alt+P marca "parar" e o laço confere antes de cada ação.
- **Tempo e custo medidos:** 6 a 8 s por volta. Escrever no Bloco de Notas: 2 a 4 voltas (25 a 40 s). Conta na Calculadora: 1 volta (13 a 15 s). Cerca de 10 mil tokens por volta (a captura pesa), na faixa de US$ 0,015 por volta com o preço de entrada do `gemini-4-hydrogen` (US$ 1,50 por milhão).
- **Bloco de Notas do Windows 11 reabre as abas antigas:** peça para o operador abrir uma aba nova, e antes de gravar feche abas com conteúdo pessoal.

### 11.3 Skills e notas

- **Skills:** arquivos `.md` em `dados\skills\`. A primeira linha é `# Nome da skill`, a segunda `Quando usar: ...`, o resto são as instruções. Ao abrir a sessão, a instrução de sistema recebe a lista (nome e "quando usar") e o Jarvis chama `ler_skill({ nome })` quando o assunto pede, e segue o que ela diz.
- **Notas:** arquivos `.md` em `dados\notas\`, com as funções `listar_notas`, `ler_nota({ titulo })` e `salvar_nota({ titulo, texto })` (salvar sobrescreve a nota de mesmo título só com sim claro).
- **Painel:** abas "Skills" e "Notas", com a lista, o conteúdo de cada uma e um botão "Abrir pasta" (`shell.openPath`). Reler as pastas a cada sessão nova.

### 11.4 Rotinas

- Guardadas em JSON: `{ id, quando: { hora: '09:00', dias: [0..6] }, tarefa, ativa, ultimaVez }`. Funções da Live: `criar_rotina({ hora, dias, tarefa })`, `listar_rotinas`, `pausar_rotina({ id })`, `apagar_rotina({ id })`. Apagar pede sim claro.
- O processo principal confere a cada 20 s; na hora certa (e se não rodou hoje), avisa a janela. A janela mostra a esfera, abre a sessão se estiver desligada e manda a tarefa como texto: `session.sendClientContent({ turns: [{ role: 'user', parts: [{ text: aviso }] }], turnComplete: true })`, em que `aviso` é `'Rotina agendada agora: ' + tarefa + '. Responda direto, em uma fala só, sem chamar ler_skill nem ler_nota. Compromissos: use só o que está nas notas abaixo, nunca invente.'` seguido de `Notas atuais:` e o conteúdo de cada nota da pasta (até 4.000 caracteres). **O app anexa as notas, não o modelo:** no ensaio de 04/12, mesmo mandado chamar `ler_nota` antes, ele falou primeiro, disse que a agenda estava vazia ou inventou compromissos, e só acertou na segunda fala. Com as notas no próprio aviso, acerta de primeira. No histórico e na legenda entra só "Rotina: <tarefa>", nunca o texto das notas e nunca como "Você".
- Só roda com o aplicativo aberto. No painel, aba "Rotinas" com pausar, retomar e apagar, e um botão "Testar agora".

### 11.5 Ajustes no painel

- **Voz:** lista de vozes prontas (seção 2.7), aplicada no `speechConfig.voiceConfig.prebuiltVoiceConfig.voiceName` da próxima conexão. Botão "Ouvir" opcional.
- **Aparência da esfera:** 4 ou 5 temas de cor e o tamanho (pequeno, médio, grande). Muda na hora, por IPC para a janela da esfera, e fica guardado.

### 11.6 O Jarvis manda no Claude Code

- Função da Live `pedir_ao_claude_code({ projeto, pedido })`, **assíncrona**: devolve na hora "comecei" e o Jarvis segue conversando. A pasta é `dados\projetos\<nome do projeto>` (nome limpo, sem `..` nem barra), nunca outra.
- Processo: `spawn('claude', ['-p', '--output-format', 'stream-json', '--verbose', '--permission-mode', 'acceptEdits', '--allowedTools', 'Read', 'Write', 'Edit', 'Glob', 'Grep', 'Bash(npm:*)', 'Bash(npx:*)', 'Bash(node:*)', 'PowerShell(npm:*)', 'PowerShell(npx:*)', 'PowerShell(node:*)', '--strict-mcp-config'], { cwd: pasta, windowsHide: true, env })`, com o pedido escrito no `stdin`. Tirar do `env` as variáveis `CLAUDECODE`, `GEMINI_API_KEY` e `NODE_ENV`: com o app em modo de desenvolvimento o `NODE_ENV=development` passa para o `npm run build`, o Vite gera o React de desenvolvimento (`jsxDEV`) e o site abre em branco (aconteceu no ensaio por voz). Sem modo sem proteção: as permissões ficam limitadas à pasta e a npm, npx e node. No Windows o Claude Code usa o PowerShell, por isso liberar também `PowerShell(...)`. O `--strict-mcp-config` deixa de fora os servidores MCP e plugins do usuário: sem ele, no teste, o Claude Code tentou abrir um navegador por um plugin.
- Ao pedido do usuário, o app acrescenta: "Faz em React com Vite e TypeScript, nesta pasta. Usa `base: './'` no vite.config. No fim roda npm install e npm run build e confere que a pasta dist foi gerada. Não sobe servidor."
- **Aviso falado:** o texto do aviso é do sistema, não do usuário: na legenda, mostre como "Jarvis" ou não mostre, nunca como "Você".
- **Andamento:** cada linha do `stdout` é um JSON. Mensagens `type: 'assistant'` com `tool_use` viram a linha de ações ("Claude Code: escrevendo src/App.tsx"). A mensagem `type: 'result'` encerra (`subtype`, `duration_ms`, `result`).
- **No fim:** abrir o site no Chrome do Jarvis **por http, nunca por `file://`**: o Chrome não roda o script de módulo do Vite a partir de arquivo e a página abre em branco (testado em 03/12). O processo principal sobe, uma vez, um servidor só de leitura com `http.createServer` em `127.0.0.1:4380` servindo a pasta `dados\projetos` (recusar caminho que saia dela, tipo certo para `.html`, `.js`, `.css`, `.svg`, `.png`) e abre `http://127.0.0.1:4380/<projeto>/dist/index.html`. Depois manda à sessão (se estiver ligada) `sendClientContent` com "Aviso do sistema: o Claude Code terminou o projeto X. Conte em uma frase."; se a sessão estiver desligada, abrir a sessão para avisar. Ctrl+Alt+P também encerra o Claude Code (matar a árvore: `taskkill /PID <pid> /T /F`).
- Testado em 03/12: um site de uma página em React e Vite ficou pronto em 1 min 46 s (18 voltas), com `npm install`, `npm run build` e `dist/index.html` usando `./assets/...`. Pelo app, com o andamento na linha de ações, levou 85 s.