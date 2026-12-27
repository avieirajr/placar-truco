import assert from 'node:assert/strict'
import { test } from 'node:test'
import { PLACAR_INICIAL, mudarFoto, nomeDoTime, pontuar, renomear, vencedor, zerarPartida, zerarTudo } from '../src/utils/placar.ts'

test('mantém os pontos entre 0 e 12', () => {
  assert.equal(pontuar(PLACAR_INICIAL, 'nos', -1).nos.pontos, 0)
  assert.equal(pontuar(pontuar(PLACAR_INICIAL, 'nos', 9), 'nos', 6).nos.pontos, 12)
})

test('conta uma única vitória ao chegar a 12', () => {
  const fim = pontuar(PLACAR_INICIAL, 'eles', 12)
  assert.equal(vencedor(fim), 'eles')
  assert.equal(fim.eles.vitorias, 1)
  assert.deepEqual(pontuar(fim, 'eles', 1), fim)
  assert.deepEqual(pontuar(fim, 'nos', 12), fim)
})

test('corrigir depois dos 12 desfaz a vitória', () => {
  const corrigido = pontuar(pontuar(PLACAR_INICIAL, 'nos', 12), 'nos', -1)
  assert.equal(vencedor(corrigido), null)
  assert.deepEqual([corrigido.nos.pontos, corrigido.nos.vitorias], [11, 0])
})

test('zerar partida mantém as vitórias; zerar tudo mantém só os nomes e as fotos', () => {
  const fim = pontuar(renomear(PLACAR_INICIAL, 'nos', 'Zé'), 'nos', 12)
  assert.deepEqual(zerarPartida(fim).nos, { nome: 'Zé', pontos: 0, vitorias: 1 })
  assert.deepEqual(zerarTudo(fim).nos, { nome: 'Zé', pontos: 0, vitorias: 0 })
  const comFoto = mudarFoto(fim, 'nos', 'data:image/jpeg;base64,AA')
  assert.equal(zerarPartida(comFoto).nos.foto, 'data:image/jpeg;base64,AA')
  assert.equal(zerarTudo(comFoto).nos.foto, 'data:image/jpeg;base64,AA')
})

test('nome em branco volta ao padrão na exibição', () => {
  assert.equal(nomeDoTime(renomear(PLACAR_INICIAL, 'eles', '  '), 'eles'), 'Eles')
})
