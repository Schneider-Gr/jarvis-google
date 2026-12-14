import { appendFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'

// Trava única de confirmação: toda ação irreversível fica pendente até a Andreia dizer "confirma".
// Uma pendente por vez, validade de 2 minutos, uso único. A fala vem da transcrição dela (renderer ou celular).

export const PALAVRA_CONFIRMA = /\bconfirm(a|o|ado)\b/i
export const VALIDADE_MS = 120_000

export interface Pendente {
  app: string
  descricao: string
  executar: () => Promise<Record<string, unknown>>
}

let pend: (Pendente & { criado: number }) | null = null

export function preparar(p: Pendente): { substituiu: string | null } {
  const antes = pend?.descricao ?? null
  pend = { ...p, criado: Date.now() }
  return { substituiu: antes }
}

export function cancelar(): boolean {
  const tinha = !!pend
  pend = null
  return tinha
}

export function temPendente(): boolean {
  return !!pend && Date.now() - pend.criado <= VALIDADE_MS
}

export async function confirmar(falas: string, pastaLog: string, agora = Date.now()): Promise<Record<string, unknown>> {
  const p = pend
  if (!p) return { erro: 'Não há nada preparado.' }
  if (agora - p.criado > VALIDADE_MS) {
    pend = null
    return { erro: 'O preparo expirou. Prepare de novo e peça confirmação.' }
  }
  if (!PALAVRA_CONFIRMA.test(falas)) return { erro: 'A Andreia ainda não disse "confirma". Não executei.' }
  pend = null
  const r = await p.executar()
  registrarAcao(pastaLog, p.app, p.descricao, r.erro ? 'falhou' : 'ok')
  return { ...r, executado: !r.erro, descricao: p.descricao }
}

export function registrarAcao(pasta: string, app: string, descricao: string, resultado: string): void {
  try {
    const arq = join(pasta, 'logs', 'acoes.log')
    mkdirSync(dirname(arq), { recursive: true })
    appendFileSync(arq, `${new Date().toISOString()} | ${app} | ${descricao.replace(/\s+/g, ' ').slice(0, 200)} | ${resultado}\n`)
  } catch {
    /* sem log não derruba o app */
  }
}
