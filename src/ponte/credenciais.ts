import { chmodSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createHash, randomBytes, randomInt, timingSafeEqual } from 'node:crypto'
import { join } from 'node:path'

// Pareamento e credenciais do celular. No Mac só ficam hashes, em arquivos com permissão 600.

export interface Credencial {
  id: string
  nome: string
  hash: string
  criado: string
  ultimoUso?: string
}

const sha = (s: string): string => createHash('sha256').update(s).digest('hex')
const igual = (a: string, b: string): boolean => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b))

const arqCred = (pasta: string): string => join(pasta, 'ponte', 'credenciais.json')
const arqCodigo = (pasta: string): string => join(pasta, 'ponte', 'codigo.json')

function gravar(arq: string, dados: unknown): void {
  mkdirSync(join(arq, '..'), { recursive: true })
  writeFileSync(arq, JSON.stringify(dados, null, 2), { mode: 0o600 })
  chmodSync(arq, 0o600)
}

function ler<T>(arq: string, padrao: T): T {
  try {
    return existsSync(arq) ? (JSON.parse(readFileSync(arq, 'utf8')) as T) : padrao
  } catch {
    return padrao
  }
}

export const VALIDADE_CODIGO_MS = 5 * 60_000

/** Código de 6 dígitos mostrado no Mac. Uso único, vale 5 minutos. */
export function gerarCodigo(pasta: string, agora = Date.now()): string {
  const codigo = String(randomInt(0, 1_000_000)).padStart(6, '0')
  gravar(arqCodigo(pasta), { hash: sha(codigo), expira: agora + VALIDADE_CODIGO_MS })
  return codigo
}

/** Consome o código (uso único): errado, usado ou vencido devolve false. */
export function usarCodigo(pasta: string, codigo: string, agora = Date.now()): boolean {
  const d = ler<{ hash: string; expira: number } | null>(arqCodigo(pasta), null)
  if (!d) return false
  if (agora > d.expira) {
    gravar(arqCodigo(pasta), null)
    return false
  }
  if (!igual(sha(String(codigo).trim()), d.hash)) return false
  gravar(arqCodigo(pasta), null) // uso único
  return true
}

export function criarCredencial(pasta: string, nome: string): { id: string; token: string } {
  const token = randomBytes(32).toString('base64url')
  const id = randomBytes(4).toString('hex')
  const lista = ler<Credencial[]>(arqCred(pasta), [])
  lista.push({ id, nome: nome.slice(0, 40) || 'Android', hash: sha(token), criado: new Date().toISOString() })
  gravar(arqCred(pasta), lista)
  return { id, token }
}

export function validar(pasta: string, token: string): Credencial | null {
  if (!token) return null
  const h = sha(token)
  const lista = ler<Credencial[]>(arqCred(pasta), [])
  return lista.find((c) => igual(c.hash, h)) ?? null
}

export function listar(pasta: string): Credencial[] {
  return ler<Credencial[]>(arqCred(pasta), [])
}

export function revogar(pasta: string, id: string): boolean {
  const lista = ler<Credencial[]>(arqCred(pasta), [])
  const nova = lista.filter((c) => c.id !== id)
  if (nova.length === lista.length) return false
  gravar(arqCred(pasta), nova)
  return true
}

// ---------- limite de tentativas: 5 falhas em 1 min bloqueiam por 15 min ----------
export function criarLimitador(maxFalhas = 5, janelaMs = 60_000, bloqueioMs = 15 * 60_000) {
  const falhas = new Map<string, number[]>()
  const bloqueado = new Map<string, number>()
  return {
    liberado(chave: string, agora = Date.now()): boolean {
      const ate = bloqueado.get(chave)
      if (ate && agora < ate) return false
      if (ate) bloqueado.delete(chave)
      return true
    },
    falhou(chave: string, agora = Date.now()): void {
      const lista = (falhas.get(chave) ?? []).filter((t) => agora - t < janelaMs)
      lista.push(agora)
      falhas.set(chave, lista)
      if (lista.length >= maxFalhas) {
        bloqueado.set(chave, agora + bloqueioMs)
        falhas.delete(chave)
      }
    }
  }
}
