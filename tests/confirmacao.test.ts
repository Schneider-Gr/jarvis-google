import { test } from 'node:test'
import assert from 'node:assert/strict'
import { cancelar, confirmar, preparar, temPendente } from '../src/main/confirmacao.ts'

const log = '/tmp/jarvis-teste-log'

test('sem confirma não executa', async () => {
  let rodou = false
  preparar({ app: 't', descricao: 'x', executar: async () => ((rodou = true), {}) })
  const r = await confirmar('talvez', log)
  assert.ok(r.erro)
  assert.equal(rodou, false)
  assert.equal(temPendente(), true)
  cancelar()
})
test('com confirma executa uma vez só', async () => {
  let n = 0
  preparar({ app: 't', descricao: 'x', executar: async () => (n++, {}) })
  const r = await confirmar('pode ser, confirma', log)
  assert.equal(r.executado, true)
  const r2 = await confirmar('confirma', log)
  assert.ok(r2.erro)
  assert.equal(n, 1)
})
test('confirmação depois de 2 minutos é recusada', async () => {
  let rodou = false
  preparar({ app: 't', descricao: 'x', executar: async () => ((rodou = true), {}) })
  const r = await confirmar('confirma', log, Date.now() + 121_000)
  assert.ok(r.erro)
  assert.equal(rodou, false)
})
test('um pedido novo substitui o anterior', async () => {
  preparar({ app: 't', descricao: 'um', executar: async () => ({}) })
  const s = preparar({ app: 't', descricao: 'dois', executar: async () => ({}) })
  assert.equal(s.substituiu, 'um')
  cancelar()
})
test('cancelar descarta', async () => {
  preparar({ app: 't', descricao: 'x', executar: async () => ({}) })
  cancelar()
  assert.ok((await confirmar('confirma', log)).erro)
})
