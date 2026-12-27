import assert from 'node:assert/strict'
import { beforeEach, test } from 'node:test'
import { carregarPlacar, salvarPlacar } from '../src/services/storageService.ts'
import { PLACAR_INICIAL, mudarFoto, pontuar } from '../src/utils/placar.ts'

const dados = new Map<string, string>()
Object.defineProperty(globalThis, 'localStorage', {
  value: {
    getItem: (chave: string) => dados.get(chave) ?? null,
    setItem: (chave: string, valor: string) => dados.set(chave, valor),
  },
})
beforeEach(() => dados.clear())

test('recupera o placar salvo', () => {
  const placar = pontuar(PLACAR_INICIAL, 'nos', 3)
  salvarPlacar(placar)
  assert.deepEqual(carregarPlacar(), placar)

  const comFoto = mudarFoto(placar, 'eles', 'data:image/jpeg;base64,AA')
  salvarPlacar(comFoto)
  assert.deepEqual(carregarPlacar(), comFoto)
})

test('começa do zero sem dados ou com dados inválidos', () => {
  assert.deepEqual(carregarPlacar(), PLACAR_INICIAL)
  for (const texto of ['{quebrado', '{}', '{"nos":{"nome":"A","pontos":99,"vitorias":0},"eles":null}']) {
    dados.set('truco:placar', texto)
    assert.deepEqual(carregarPlacar(), PLACAR_INICIAL)
  }
})
