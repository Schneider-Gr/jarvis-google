import * as terminal from './terminal'
import * as op from './operador'
import * as conf from './confirmacao'

// Todas as ferramentas do Jarvis num lugar só: o app (IPC) e a ponte do celular chamam a mesma função.
type Json = Record<string, unknown>

const INSTRUCAO_PREPARO =
  'Diga em voz alta o que vai fazer e em qual app e pergunte "Posso fazer?". Só depois que a Andreia disser "confirma" chame confirmar_acao. Se ela disser outra coisa, chame cancelar_acao.'

function preparar(app: string, descricao: string, executar: () => Promise<Json>): Json {
  const { substituiu } = conf.preparar({ app, descricao, executar })
  return { preparado: true, descricao, substituiu, instrucao: INSTRUCAO_PREPARO }
}

const str = (v: unknown): string => (typeof v === 'string' ? v : '')
const num = (v: unknown): number => (typeof v === 'number' ? v : Number(v))

export async function executarFerramenta(nome: string, args: Json, pastaLog: string): Promise<Json> {
  try {
    const aba = str(args.aba) || undefined
    switch (nome) {
      // ---- Terminal e Claude Code ----
      case 'listar_abas':
        return { abas: (await terminal.listarAbas(false)).map((a) => a.titulo) }
      case 'ler_terminal': {
        const r = await terminal.lerAba(aba)
        if (r) return { ...r }
        return { erro: 'Não sei qual aba. Pergunte qual delas.', abas: (await terminal.listarAbas(false)).map((a) => a.titulo) }
      }
      case 'ultima_resposta_claude':
        return { ...(terminal.ultimaRespostaClaude() ?? { erro: 'Não achei resposta do Claude Code.' }) }
      case 'preparar_digitacao': {
        const texto = str(args.texto).trim()
        if (!texto) return { erro: 'Texto vazio.' }
        const a = await terminal.acharAba(aba)
        if (!a) return { erro: 'Não sei qual aba. Pergunte qual delas.', abas: (await terminal.listarAbas(false)).map((x) => x.titulo) }
        return preparar('Terminal', `digitar "${texto}" na aba "${a.titulo}" e dar Enter`, async () => {
          await terminal.digitar(a.janela, texto)
          return { ok: true, aba: a.titulo }
        })
      }

      // ---- confirmação (vale para tudo) ----
      case 'confirmar_acao':
      case 'confirmar_digitacao':
        return await conf.confirmar(str(args.falas), pastaLog)
      case 'cancelar_acao':
      case 'cancelar_digitacao':
        return { cancelado: conf.cancelar() }
      case 'parar_tudo':
        conf.cancelar()
        return { parado: true, instrucao: 'Pare qualquer sequência. Diga em uma frase onde parou.' }

      // ---- operador de apps ----
      case 'abrir_app':
        return await op.abrirApp(str(args.nome))
      case 'ler_janela':
        return await op.lerJanela()
      case 'ver_janela':
        return await op.capturarJanela()
      case 'clicar': {
        const alvo = str(args.alvo).trim()
        if (!alvo) return { erro: 'Clicar em quê?' }
        if (op.rotuloIrreversivel(alvo)) {
          const app = await op.appEmFoco()
          return preparar(app, `clicar em "${alvo}" no ${app}`, () => op.clicarPorNome(alvo))
        }
        return await op.clicarPorNome(alvo)
      }
      case 'digitar_no_app':
        return await op.digitarTexto(str(args.texto))
      case 'teclar': {
        const t = op.interpretarTecla(str(args.tecla))
        if (!t) return { erro: 'Tecla não reconhecida. Exemplos: enter, esc, tab, cmd+t, shift+tab, baixo.' }
        if (t.irreversivel) {
          const app = await op.appEmFoco()
          return preparar(app, `apertar ${t.texto} no ${app}`, () => op.teclar(t))
        }
        return await op.teclar(t)
      }
      case 'rolar':
        return await op.rolar(str(args.direcao) === 'cima' ? 'cima' : 'baixo', num(args.vezes) || 1)
      case 'clicar_posicao': {
        const p = op.pontoNaTela(num(args.x), num(args.y))
        if (!p) return { erro: 'Peça primeiro ver_janela e passe x e y de 0 a 1000 sobre a imagem.' }
        return preparar(p.app, `clicar numa posição da janela do ${p.app}`, () => op.clicarPonto(p.px, p.py, p.app))
      }
      default:
        return { erro: 'Ferramenta desconhecida.' }
    }
  } catch (e) {
    const msg = String((e as Error)?.message ?? e)
    if (msg.includes('-1743') || msg.toLowerCase().includes('not authorized'))
      return { erro: 'Sem permissão para controlar o app. Libere em Ajustes do Sistema > Privacidade e Segurança > Automação.' }
    return { erro: 'Falhou: ' + msg.slice(0, 120) }
  }
}
