import { app, BrowserWindow, globalShortcut, ipcMain, Menu, screen, session, systemPreferences } from 'electron'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { criarToken as criarTokenArq, lerChave as lerChaveArq } from './token'
import { criarVigia } from './terminal'
import { executarFerramenta } from './ferramentas'
import { criarLeitorNotificacoes, registrarUso } from './notificacoes'

const LARGURA = 520
const ALTURA = 680
const MARGEM = 16

// A voz precisa tocar mesmo quando a conversa é ligada pelo atalho global (sem clique na janela).
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required')

let win: BrowserWindow | null = null
let vigia: { parar(): void } | null = null
let leitor: { parar(): void } | null = null

// ---------- chave: ver token.ts (só no processo principal; nunca vai para a janela nem para o log) ----------
const lerChave = (): string | null => lerChaveArq(app.getAppPath())
const criarToken = (): ReturnType<typeof criarTokenArq> => criarTokenArq(app.getAppPath())

// ---------- posição da janela ----------
const arquivoPosicao = (): string => join(app.getPath('userData'), 'janela.json')

function posicaoInicial(): { x: number; y: number } {
  try {
    const p = JSON.parse(readFileSync(arquivoPosicao(), 'utf8')) as { x: number; y: number }
    if (Number.isFinite(p.x) && Number.isFinite(p.y)) {
      const visivel = screen.getAllDisplays().some((d) => {
        const a = d.workArea
        return p.x + LARGURA / 2 >= a.x && p.x + LARGURA / 2 <= a.x + a.width && p.y + 40 >= a.y && p.y + 40 <= a.y + a.height
      })
      if (visivel) return { x: Math.round(p.x), y: Math.round(p.y) }
    }
  } catch {
    /* primeira vez: canto inferior direito */
  }
  const a = screen.getPrimaryDisplay().workArea
  return { x: a.x + a.width - LARGURA - MARGEM, y: a.y + a.height - ALTURA - MARGEM }
}

let timerSalvar: NodeJS.Timeout | null = null
function salvarPosicao(): void {
  if (!win) return
  if (timerSalvar) clearTimeout(timerSalvar)
  timerSalvar = setTimeout(() => {
    if (!win) return
    const [x, y] = win.getPosition()
    try {
      writeFileSync(arquivoPosicao(), JSON.stringify({ x, y }))
    } catch {
      /* sem permissão de escrita: só não lembra */
    }
  }, 300)
}

// ---------- janela ----------
function criarJanela(): void {
  const { x, y } = posicaoInicial()
  win = new BrowserWindow({
    x,
    y,
    width: LARGURA,
    height: ALTURA,
    show: false,
    frame: false,
    transparent: true,
    backgroundColor: '#00000000',
    hasShadow: false,
    resizable: false,
    movable: true,
    minimizable: false,
    maximizable: false,
    fullscreenable: false,
    skipTaskbar: true,
    alwaysOnTop: true,
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false
    }
  })
  win.setAlwaysOnTop(true, 'screen-saver')
  win.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true })
  win.once('ready-to-show', () => win?.showInactive())
  win.on('moved', salvarPosicao)
  win.on('closed', () => {
    win = null
  })

  if (process.env['ELECTRON_RENDERER_URL']) win.loadURL(process.env['ELECTRON_RENDERER_URL'])
  else win.loadFile(join(__dirname, '../renderer/index.html'))
}

// ---------- arrastar (manual, para o clique na esfera continuar funcionando) ----------
let arrasto: { cx: number; cy: number; wx: number; wy: number } | null = null

function registrarIpc(): void {
  // Aberto pelo lançador (Siri, Spotlight): liga a conversa sozinho. Outros caminhos (npm run dev) não.
  ipcMain.handle('jarvis:abriu-para-conversar', () => process.env['JARVIS_CONVERSAR'] === '1')
  ipcMain.handle('jarvis:status', () => ({ temChave: !!lerChave() }))
  ipcMain.handle('jarvis:token', () => criarToken())
  ipcMain.handle('jarvis:mic', async () => {
    if (process.platform !== 'darwin') return true
    const st = systemPreferences.getMediaAccessStatus('microphone')
    if (st === 'granted') return true
    if (st === 'denied' || st === 'restricted') return false
    try {
      return await systemPreferences.askForMediaAccess('microphone')
    } catch {
      return false
    }
  })
  // Todas as ferramentas (Terminal, operador de apps, confirmação) passam por ferramentas.ts.
  ipcMain.handle('jarvis:ferramenta', (_e, nome: string, args: Record<string, unknown>) => executarFerramenta(nome, args ?? {}, app.getAppPath()))
  ipcMain.on('jarvis:vigia', (_e, ligar: boolean) => {
    vigia?.parar()
    vigia = ligar ? criarVigia((ev) => win?.webContents.send('jarvis:aviso-vigia', ev)) : null
    // Notificações: só com a conversa ligada; com ela desligada nada é lido nem enviado.
    leitor?.parar()
    leitor = ligar ? criarLeitorNotificacoes(app.getAppPath(), (n) => win?.webContents.send('jarvis:notificacao', n)) : null
  })
  ipcMain.on('jarvis:uso', (_e, uso) => registrarUso(app.getAppPath(), uso))
  ipcMain.on('jarvis:drag-start', () => {
    if (!win) return
    const c = screen.getCursorScreenPoint()
    const [wx, wy] = win.getPosition()
    arrasto = { cx: c.x, cy: c.y, wx, wy }
  })
  ipcMain.on('jarvis:drag-move', () => {
    if (!win || !arrasto) return
    const c = screen.getCursorScreenPoint()
    win.setPosition(arrasto.wx + c.x - arrasto.cx, arrasto.wy + c.y - arrasto.cy)
  })
  ipcMain.on('jarvis:drag-end', () => {
    arrasto = null
    salvarPosicao()
  })
  ipcMain.on('jarvis:sair', () => app.quit())
  // Campo de digitar: a janela abre sem foco (showInactive), então pede o teclado.
  ipcMain.on('jarvis:focar', () => {
    if (!win) return
    if (process.platform === 'darwin') app.focus({ steal: true })
    win.focus()
  })
  ipcMain.on('jarvis:menu', () => {
    if (!win) return
    Menu.buildFromTemplate([{ label: 'Sair', click: () => app.quit() }]).popup({ window: win })
  })
}

function alternarVisibilidade(): void {
  if (!win) return
  if (win.isVisible()) win.hide()
  else {
    win.showInactive()
    win.setAlwaysOnTop(true, 'screen-saver')
  }
}

app.whenReady().then(() => {
  if (process.platform === 'darwin') app.dock?.hide()

  // Microfone liberado só para a própria janela.
  session.defaultSession.setPermissionRequestHandler((wc, permissao, callback) => {
    callback(permissao === 'media' && !!win && wc.id === win.webContents.id)
  })
  session.defaultSession.setPermissionCheckHandler((_wc, permissao) => permissao === 'media')

  registrarIpc()
  criarJanela()

  globalShortcut.register('Control+Alt+J', () => {
    if (win && !win.isVisible()) win.showInactive()
    win?.webContents.send('jarvis:alternar')
  })
  globalShortcut.register('Control+Alt+H', alternarVisibilidade)
})

app.on('will-quit', () => globalShortcut.unregisterAll())
app.on('window-all-closed', () => app.quit())
