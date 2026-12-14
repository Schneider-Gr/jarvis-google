import { Jarvis, type Estado } from '../renderer/src/voz'
import { credencial, criarAdaptador, estadoDoMac, parear } from './adaptador'

const $ = <T extends HTMLElement>(id: string): T => document.getElementById(id) as T
const ROTULO: Record<Estado, string> = { parado: 'Pronto', conectando: 'Conectando…', ouvindo: 'Ouvindo…', falando: 'Jarvis falando' }

if ('serviceWorker' in navigator) void navigator.serviceWorker.register('/sw.js')

const BOTOES: [string, string][] = [
  ['O que o Claude respondeu?', 'O que o Claude Code respondeu por último?'],
  ['Listar abas', 'Quais abas estão abertas no Terminal?'],
  ['Ler a tela do Mac', 'Leia a janela que está em foco no Mac.'],
  ['Silêncio nas notificações', 'Silêncio nas notificações.'],
  ['Voltar a ler notificações', 'Pode voltar a ler as notificações.'],
  ['Parar', 'Para.']
]

async function verMac(): Promise<boolean> {
  const mac = $('mac')
  try {
    const e = await estadoDoMac()
    mac.className = 'on'
    mac.textContent = 'Mac ligado' + (e.aparelho ? ' · ' + e.aparelho : '')
    return true
  } catch {
    mac.className = 'off'
    mac.textContent = 'Mac não responde (dormindo ou fora da Tailscale)'
    return false
  }
}

async function iniciar(): Promise<void> {
  if (!credencial()) {
    $('mac').className = 'off'
    $('mac').textContent = 'celular não pareado'
    $('parear').style.display = 'flex'
    $('ok').onclick = async () => {
      const ok = await parear($<HTMLInputElement>('codigo').value.trim(), 'Android')
      if (ok) location.reload()
      else $('mac').textContent = 'Código errado, usado ou vencido. Gere outro no Mac.'
    }
    return
  }
  // Mac dormindo: tenta de novo por 60 s antes de desistir (o Mac precisa estar acordado; ver HANDOFF).
  let tentativas = 0
  while (!(await verMac()) && tentativas++ < 12) await new Promise((ok) => setTimeout(ok, 5000))
  if (tentativas >= 12) {
    $('mac').textContent = 'Mac sem resposta após 60 s. Acorde o Mac e recarregue.'
    return
  }
  $('app').style.display = 'flex'

  const api = criarAdaptador()
  const orb = $('orb')
  const fala = $('fala')
  let voce = ''
  let ele = ''
  const pintar = (): void => {
    fala.innerHTML = ''
    const v = document.createElement('div')
    v.className = 'v'
    v.textContent = voce
    const e = document.createElement('div')
    e.className = 'e'
    e.textContent = ele
    fala.append(v, e)
  }
  const jarvis = new Jarvis(
    {
      onEstado: (e) => {
        orb.className = e
        $('estado').textContent = ROTULO[e]
      },
      onAviso: (t) => {
        $('aviso').textContent = t ?? ''
      },
      onFala: (quem, texto, novo) => {
        if (quem === 'voce') {
          voce = (novo ? texto : voce + texto).replace(/\s+/g, ' ').trimStart()
          if (novo) ele = ''
        } else ele = (novo ? texto : ele + texto).replace(/\s+/g, ' ').trimStart()
        pintar()
      }
    },
    api
  )
  // Anima o brilho com o volume (mesmo laço da esfera do Mac, simplificado).
  setInterval(() => {
    if (jarvis.ativo) orb.style.filter = `brightness(${1 + Math.max(jarvis.nivelMic, jarvis.nivelSaida()) * 0.6})`
    else orb.style.filter = ''
  }, 100)
  orb.onclick = () => void jarvis.alternar()
  const enviar = (t: string): void => void jarvis.escrever(t)
  $('enviar').onclick = () => {
    const c = $<HTMLInputElement>('texto')
    const t = c.value.trim()
    if (t) enviar(t)
    c.value = ''
  }
  $<HTMLInputElement>('texto').onkeydown = (e) => {
    if (e.key === 'Enter') $('enviar').click()
  }
  for (const [rotulo, texto] of BOTOES) {
    const b = document.createElement('button')
    b.className = 'b'
    b.textContent = rotulo
    b.onclick = () => enviar(texto)
    $('botoes').append(b)
  }
  setInterval(() => void verMac(), 15000)
}

void iniciar()
