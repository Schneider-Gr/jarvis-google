import { createServer, type IncomingMessage, type ServerResponse } from 'node:http'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { extname, join, normalize, resolve } from 'node:path'
import { criarCredencial, criarLimitador, gerarCodigo, listar, revogar, usarCodigo, validar, type Credencial } from './credenciais'
import { executarFerramenta } from '../main/ferramentas'
import { criarToken, lerChave } from '../main/token'
import { criarVigia } from '../main/terminal'
import { criarLeitorNotificacoes, registrarUso } from '../main/notificacoes'
import { registrarAcao } from '../main/confirmacao'

// Ponte do Mac: atende o celular pareado (pela Tailscale) e executa as ferramentas no Mac.
// Escuta SÓ em 127.0.0.1; o `tailscale serve` publica na rede privada com HTTPS. Não usa microfone.

const PASTA = process.env['JARVIS_DIR'] ?? resolve(__dirname, '../../..')
const PORTA = Number(process.env['JARVIS_PORTA'] ?? 47800)
const WEB = join(PASTA, 'out', 'pwa')
const limitador = criarLimitador()

const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
}

const json = (res: ServerResponse, status: number, corpo: unknown): void => {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' })
  res.end(JSON.stringify(corpo))
}

function corpoJson(req: IncomingMessage): Promise<Record<string, unknown>> {
  return new Promise((ok, falha) => {
    let tam = 0
    const partes: Buffer[] = []
    req.on('data', (c: Buffer) => {
      tam += c.length
      if (tam > 200_000) {
        falha(new Error('grande'))
        req.destroy()
        return
      }
      partes.push(c)
    })
    req.on('end', () => {
      try {
        ok(partes.length ? (JSON.parse(Buffer.concat(partes).toString('utf8')) as Record<string, unknown>) : {})
      } catch {
        falha(new Error('json'))
      }
    })
  })
}

/** Quem está chamando, para o limite de tentativas (o Tailscale Serve informa o usuário). */
const quem = (req: IncomingMessage): string => String(req.headers['tailscale-user-login'] ?? req.headers['x-forwarded-for'] ?? 'local')

// ---------- avisos (SSE): vigia e notificações só rodam com celular conectado ----------
const clientes = new Set<ServerResponse>()
let vigia: { parar(): void } | null = null
let leitor: { parar(): void } | null = null

function emitir(evento: string, dados: unknown): void {
  const msg = `event: ${evento}\ndata: ${JSON.stringify(dados)}\n\n`
  for (const c of clientes) c.write(msg)
}

function ligarAvisos(): void {
  if (vigia || leitor) return
  vigia = criarVigia((e) => emitir('vigia', e))
  leitor = criarLeitorNotificacoes(PASTA, (n) => emitir('notificacao', n))
}
function desligarAvisos(): void {
  vigia?.parar()
  leitor?.parar()
  vigia = null
  leitor = null
}

async function api(req: IncomingMessage, res: ServerResponse, rota: string): Promise<void> {
  const chave = quem(req)

  if (rota === '/api/parear' && req.method === 'POST') {
    if (!limitador.liberado(chave)) return json(res, 429, { erro: 'bloqueado' })
    const b = await corpoJson(req)
    if (!usarCodigo(PASTA, String(b['codigo'] ?? ''))) {
      limitador.falhou(chave)
      return json(res, 401, { erro: 'codigo_invalido' })
    }
    const c = criarCredencial(PASTA, String(b['nome'] ?? 'Android'))
    registrarAcao(PASTA, 'ponte', `celular pareado: ${String(b['nome'] ?? 'Android').slice(0, 40)}`, 'ok')
    return json(res, 200, c)
  }

  // Tudo abaixo exige credencial de celular pareado.
  if (!limitador.liberado(chave)) return json(res, 429, { erro: 'bloqueado' })
  const auth = String(req.headers['authorization'] ?? '')
  const cred: Credencial | null = auth.startsWith('Bearer ') ? validar(PASTA, auth.slice(7)) : null
  if (!cred) {
    limitador.falhou(chave)
    return json(res, 401, { erro: 'nao_autorizado' })
  }

  if (rota === '/api/estado' && req.method === 'GET') return json(res, 200, { mac: 'ligado', temChave: !!lerChave(PASTA), aparelho: cred.nome })

  if (rota === '/api/token' && req.method === 'POST') return json(res, 200, await criarToken(PASTA))

  if (rota === '/api/ferramenta' && req.method === 'POST') {
    const b = await corpoJson(req)
    const nome = String(b['nome'] ?? '')
    const args = (typeof b['args'] === 'object' && b['args'] ? b['args'] : {}) as Record<string, unknown>
    const r = await executarFerramenta(nome, args, PASTA)
    if (nome === 'confirmar_acao' && r['executado']) registrarAcao(PASTA, 'celular:' + cred.nome, String(r['descricao'] ?? ''), 'ok')
    return json(res, 200, r)
  }

  if (rota === '/api/uso' && req.method === 'POST') {
    const b = await corpoJson(req)
    registrarUso(PASTA, { entrada: Number(b['entrada']) || 0, saida: Number(b['saida']) || 0, total: Number(b['total']) || 0, inicio: String(b['inicio'] ?? '') })
    return json(res, 200, { ok: true })
  }

  if (rota === '/api/eventos' && req.method === 'GET') {
    res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-store', connection: 'keep-alive', 'x-accel-buffering': 'no' })
    res.write(': conectado\n\n')
    clientes.add(res)
    ligarAvisos()
    const bat = setInterval(() => res.write(': ping\n\n'), 20_000)
    req.on('close', () => {
      clearInterval(bat)
      clientes.delete(res)
      if (!clientes.size) desligarAvisos()
    })
    return
  }

  json(res, 404, { erro: 'nao_existe' })
}

function estatico(req: IncomingMessage, res: ServerResponse): void {
  const url = new URL(req.url ?? '/', 'http://x')
  let rel = normalize(decodeURIComponent(url.pathname)).replace(/^([/\\]\.\.)+/, '')
  if (rel === '/' || rel === '') rel = '/index.html'
  let arq = join(WEB, rel)
  if (!arq.startsWith(WEB) || !existsSync(arq) || !statSync(arq).isFile()) arq = join(WEB, 'index.html')
  if (!existsSync(arq)) {
    res.writeHead(503, { 'content-type': 'text/plain; charset=utf-8' })
    return void res.end('PWA ainda não foi construído (npm run ponte:build).')
  }
  res.writeHead(200, { 'content-type': MIME[extname(arq)] ?? 'application/octet-stream', 'cache-control': arq.endsWith('sw.js') ? 'no-cache' : 'public, max-age=300' })
  res.end(readFileSync(arq))
}

export function iniciar(): void {
  const srv = createServer((req, res) => {
    const rota = new URL(req.url ?? '/', 'http://x').pathname
    if (rota.startsWith('/api/')) {
      api(req, res, rota).catch(() => {
        if (!res.headersSent) json(res, 400, { erro: 'pedido_invalido' })
      })
    } else estatico(req, res)
  })
  srv.listen(PORTA, '127.0.0.1', () => console.log(`Ponte do Jarvis em http://127.0.0.1:${PORTA} (só local; publique com tailscale serve)`))
}

// ---------- linha de comando: codigo | listar | revogar <id> | (sem argumento) sobe o servidor ----------
const [, , cmd, arg] = process.argv
if (cmd === 'codigo') {
  const c = gerarCodigo(PASTA)
  console.log(`Código de pareamento: ${c}  (vale 5 minutos, uso único)`)
} else if (cmd === 'listar') {
  for (const c of listar(PASTA)) console.log(`${c.id}  ${c.nome}  criado ${c.criado}${c.ultimoUso ? '  último uso ' + c.ultimoUso : ''}`)
} else if (cmd === 'revogar') {
  console.log(revogar(PASTA, arg ?? '') ? 'Revogado.' : 'Não achei esse id.')
} else {
  iniciar()
}
