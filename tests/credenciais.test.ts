import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { criarCredencial, criarLimitador, gerarCodigo, listar, revogar, usarCodigo, validar, VALIDADE_CODIGO_MS } from '../src/ponte/credenciais.ts'

const pasta = (): string => mkdtempSync(join(tmpdir(), 'ponte-teste-'))

test('código certo funciona uma vez só', () => {
  const p = pasta()
  const c = gerarCodigo(p)
  assert.equal(usarCodigo(p, '000000x'), false)
  assert.equal(usarCodigo(p, c), true)
  assert.equal(usarCodigo(p, c), false)
})
test('código vencido (5 min) é recusado', () => {
  const p = pasta()
  const t0 = Date.now()
  const c = gerarCodigo(p, t0)
  assert.equal(usarCodigo(p, c, t0 + VALIDADE_CODIGO_MS + 1), false)
})
test('credencial valida, e revogada deixa de valer', () => {
  const p = pasta()
  const { id, token } = criarCredencial(p, 'Pixel')
  assert.equal(validar(p, token)?.nome, 'Pixel')
  assert.equal(validar(p, token + 'x'), null)
  assert.equal(validar(p, ''), null)
  assert.equal(revogar(p, id), true)
  assert.equal(validar(p, token), null)
  assert.equal(listar(p).length, 0)
})
test('arquivos com permissão 600 e sem o token em claro', () => {
  const p = pasta()
  const { token } = criarCredencial(p, 'x')
  const arq = join(p, 'ponte', 'credenciais.json')
  assert.equal(statSync(arq).mode & 0o777, 0o600)
  assert.equal(JSON.stringify(listar(p)).includes(token), false)
})
test('5 falhas em 1 minuto bloqueiam por 15 minutos', () => {
  const l = criarLimitador()
  const t = 1_000_000
  for (let i = 0; i < 5; i++) l.falhou('a', t + i)
  assert.equal(l.liberado('a', t + 10), false)
  assert.equal(l.liberado('b', t + 10), true)
  assert.equal(l.liberado('a', t + 15 * 60_000 + 100), true)
})
