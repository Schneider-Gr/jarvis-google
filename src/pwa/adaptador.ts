import type { JarvisApiWeb } from '../preload/index.d'

// Adaptador do celular: no lugar do IPC do Electron, fala com a ponte do Mac (fetch + SSE).
const CHAVE = 'jarvis-credencial'

export const credencial = (): string | null => localStorage.getItem(CHAVE)
export const guardarCredencial = (t: string): void => localStorage.setItem(CHAVE, t)
export const esquecerCredencial = (): void => localStorage.removeItem(CHAVE)

async function chamar<T>(rota: string, corpo?: unknown): Promise<T> {
  const r = await fetch(rota, {
    method: corpo === undefined ? 'GET' : 'POST',
    headers: { authorization: 'Bearer ' + (credencial() ?? ''), 'content-type': 'application/json' },
    body: corpo === undefined ? undefined : JSON.stringify(corpo)
  })
  if (r.status === 401) {
    esquecerCredencial()
    location.reload()
  }
  return (await r.json()) as T
}

export const estadoDoMac = (): Promise<{ mac: string; temChave: boolean; aparelho: string }> => chamar('/api/estado')

export async function parear(codigo: string, nome: string): Promise<boolean> {
  const r = await fetch('/api/parear', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ codigo, nome }) })
  if (!r.ok) return false
  const d = (await r.json()) as { token: string }
  guardarCredencial(d.token)
  return true
}

type Vigia = { aba: string; tipo: string; trecho: string }
type Notif = { texto: string; resumo?: boolean }

export function criarAdaptador(): JarvisApiWeb {
  const vigias = new Set<(e: Vigia) => void>()
  const notifs = new Set<(n: Notif) => void>()
  let aborta: AbortController | null = null

  async function ouvir(sinal: AbortSignal): Promise<void> {
    const r = await fetch('/api/eventos', { headers: { authorization: 'Bearer ' + (credencial() ?? '') }, signal: sinal })
    if (!r.body) return
    const leitor = r.body.getReader()
    const dec = new TextDecoder()
    let buf = ''
    for (;;) {
      const { value, done } = await leitor.read()
      if (done) break
      buf += dec.decode(value, { stream: true })
      let i: number
      while ((i = buf.indexOf('\n\n')) >= 0) {
        const bloco = buf.slice(0, i)
        buf = buf.slice(i + 2)
        const ev = /^event: (.*)$/m.exec(bloco)?.[1]
        const dados = /^data: (.*)$/m.exec(bloco)?.[1]
        if (!ev || !dados) continue
        try {
          const o = JSON.parse(dados)
          if (ev === 'vigia') vigias.forEach((f) => f(o as Vigia))
          if (ev === 'notificacao') notifs.forEach((f) => f(o as Notif))
        } catch {
          /* bloco quebrado */
        }
      }
    }
  }

  const vazio = (): void => undefined
  return {
    status: async () => ({ temChave: true }),
    abriuParaConversar: async () => false,
    pedirMicrofone: async () => true, // o Chrome pede no getUserMedia
    pedirToken: () => chamar('/api/token', {}),
    arrastarInicio: vazio,
    arrastarMover: vazio,
    arrastarFim: vazio,
    menu: vazio,
    sair: vazio,
    focar: vazio,
    ferramenta: (nome, args) => chamar('/api/ferramenta', { nome, args }),
    vigia: (ligar) => {
      aborta?.abort()
      aborta = null
      if (!ligar) return
      aborta = new AbortController()
      const sinal = aborta.signal
      void (async () => {
        // Reconecta enquanto a conversa estiver ligada.
        while (!sinal.aborted) {
          try {
            await ouvir(sinal)
          } catch {
            /* caiu: tenta de novo */
          }
          if (!sinal.aborted) await new Promise((ok) => setTimeout(ok, 3000))
        }
      })()
    },
    onAvisoVigia: (cb) => (vigias.add(cb), () => void vigias.delete(cb)),
    registrarUso: (uso) => void chamar('/api/uso', uso),
    onNotificacao: (cb) => (notifs.add(cb), () => void notifs.delete(cb)),
    onAlternar: () => vazio
  }
}
