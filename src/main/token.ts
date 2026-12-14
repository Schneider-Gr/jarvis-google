import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { GoogleGenAI } from '@google/genai'

// Chave só aqui (Mac). Ao celular vai apenas um token temporário de uso único.
export function lerChave(pasta: string): string | null {
  const candidatos = [join(pasta, '.env'), join(process.cwd(), '.env')]
  for (const arq of candidatos) {
    if (!existsSync(arq)) continue
    try {
      for (const linha of readFileSync(arq, 'utf8').split(/\r?\n/)) {
        const m = linha.match(/^\s*(?:export\s+)?GEMINI_API_KEY\s*=\s*(.*)\s*$/)
        if (m) {
          const v = m[1].trim().replace(/^['"]|['"]$/g, '')
          if (v) return v
        }
      }
    } catch {
      /* arquivo ilegível: segue para a próxima fonte */
    }
  }
  const env = process.env.GEMINI_API_KEY?.trim()
  return env ? env : null
}

export type RespostaToken = { ok: true; token: string } | { ok: false; erro: string }

function classificarErro(e: unknown): string {
  const anyE = e as { status?: number; message?: string }
  const msg = String(anyE?.message ?? '').toLowerCase()
  const status = anyE?.status
  if (msg.includes('prepayment') || msg.includes('credit') || msg.includes('billing')) return 'sem_credito'
  if (status === 429 || msg.includes('quota') || msg.includes('resource_exhausted')) return 'sem_credito'
  if (msg.includes('api key') || msg.includes('api_key') || status === 400 || status === 401 || status === 403) return 'chave_recusada'
  if (msg.includes('fetch failed') || msg.includes('enotfound') || msg.includes('network') || msg.includes('etimedout')) return 'sem_internet'
  return 'falha_token'
}

export async function criarToken(pasta: string): Promise<RespostaToken> {
  const chave = lerChave(pasta)
  if (!chave) return { ok: false, erro: 'sem_chave' }
  try {
    const client = new GoogleGenAI({ apiKey: chave, httpOptions: { apiVersion: 'v1beta' } })
    // Sem expireTime e sem newSessionExpireTime: o padrão do Google usa o relógio do Google
    // (armadilha do relógio atrasado, GEMINI-LIVE.md seção 8).
    const token = await client.authTokens.create({ config: { uses: 1 } })
    if (!token.name) return { ok: false, erro: 'falha_token' }
    return { ok: true, token: token.name }
  } catch (e) {
    return { ok: false, erro: classificarErro(e) }
  }
}
