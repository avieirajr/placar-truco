import assert from 'node:assert/strict'
import { beforeEach, test } from 'node:test'
import { GET, PUT } from '../api/sala/[codigo].ts'
import { buscarPlacar, criarSala, enviarPlacar, proximaVersao } from '../src/services/salaService.ts'
import { PLACAR_INICIAL } from '../src/utils/placar.ts'
import { codigoValido, novaSessao } from '../src/utils/sala.ts'

const TOKEN = 'a'.repeat(32)
let resultados: unknown[] = []
let comandos: string[][] = []

beforeEach(() => {
  process.env.KV_REST_API_URL = 'https://redis.teste'
  process.env.KV_REST_API_TOKEN = 'segredo'
  comandos = []
  globalThis.fetch = async (_url, opcoes) => {
    comandos.push(JSON.parse(String(opcoes?.body)))
    return Response.json({ result: resultados.shift() ?? null })
  }
})

function put(corpo: string, token = TOKEN, codigo = '4821') {
  return PUT(new Request(`https://x/api/sala/${codigo}`, { method: 'PUT', body: corpo, headers: { Authorization: `Bearer ${token}` } }))
}
const corpo = JSON.stringify({ versao: 1, placar: PLACAR_INICIAL })

test('API avisa quando o Redis não está configurado', async () => {
  delete process.env.KV_REST_API_URL
  delete process.env.UPSTASH_REDIS_REST_URL
  const resposta = await put(corpo)
  assert.equal(resposta.status, 503)
  assert.deepEqual(await resposta.json(), { erro: 'nao-configurado', faltando: ['KV_REST_API_URL'] })
})

test('API recusa código, token e corpo inválidos sem tocar no Redis', async () => {
  assert.equal((await put(corpo, TOKEN, '48a1')).status, 400)
  assert.equal((await put(corpo, '')).status, 401)
  for (const ruim of ['{quebrado', 'null', '{"versao":"1","placar":{}}', '{"versao":1}']) assert.equal((await put(ruim)).status, 400)
  assert.equal((await put('x'.repeat(300_001))).status, 413)
  assert.equal(comandos.length, 0)
})

test('API grava com o token e recusa sala de outro marcador', async () => {
  resultados = [1, 0]
  assert.equal((await put(corpo)).status, 200)
  assert.deepEqual(comandos[0].slice(2, 6), ['1', 'truco:sala:4821', TOKEN, '1'])
  assert.equal((await put(corpo)).status, 409)
})

test('API só devolve o placar quando a versão mudou e nunca expõe o token', async () => {
  const ler = (v = '') => GET(new Request(`https://x/api/sala/4821?v=${v}`))
  resultados = ['7']
  assert.equal((await ler('7')).status, 204)
  resultados = ['7', ['7', JSON.stringify(PLACAR_INICIAL)]]
  assert.deepEqual(await (await ler('6')).json(), { versao: 7, placar: PLACAR_INICIAL })
  resultados = [null, [null, null]]
  assert.equal((await ler()).status, 404)
})

test('cliente distingue falta de configuração, sala ocupada e queda do servidor', async () => {
  const sessao = { codigo: '4821', token: TOKEN }
  const casos: [Response, string][] = [
    [Response.json({ erro: 'nao-configurado' }, { status: 503 }), 'local'],
    [new Response('<html>', { status: 200, headers: { 'Content-Type': 'text/html' } }), 'local'],
    [Response.json({ erro: 'ocupada' }, { status: 409 }), 'ocupada'],
    [new Response('erro', { status: 502 }), 'offline'],
    [Response.json({ ok: true }), 'ao-vivo'],
  ]
  for (const [resposta, esperado] of casos) {
    globalThis.fetch = async () => resposta
    assert.equal(await enviarPlacar(sessao, 1, PLACAR_INICIAL), esperado)
  }
  globalThis.fetch = async () => Response.json({ versao: 1, placar: { nos: 'x' } })
  assert.deepEqual(await buscarPlacar('4821'), { estado: 'offline' })
})

test('sala só é criada com a confirmação do servidor e troca código ocupado', async () => {
  const respostas = [Response.json({ erro: 'ocupada' }, { status: 409 }), Response.json({ ok: true })]
  const urls: string[] = []
  globalThis.fetch = async (url) => {
    urls.push(String(url))
    return respostas.shift()!
  }
  const sala = await criarSala(PLACAR_INICIAL)
  assert.ok(typeof sala === 'object')
  assert.equal(urls.length, 2)
  assert.equal(urls[1], `/api/sala/${sala.codigo}`)

  globalThis.fetch = async () => Response.json({ erro: 'nao-configurado' }, { status: 503 })
  assert.equal(await criarSala(PLACAR_INICIAL), 'local')
  assert.deepEqual(await buscarPlacar('4821'), { estado: 'local' })
  globalThis.fetch = async () => Promise.reject(new TypeError('sem rede'))
  assert.equal(await criarSala(PLACAR_INICIAL), 'offline')
})

test('sessão nova tem código de 4 dígitos e versões sempre crescem', () => {
  const { codigo, token } = novaSessao()
  assert.ok(codigoValido(codigo))
  assert.match(token, /^[0-9a-f]{32}$/)
  assert.ok(proximaVersao() < proximaVersao())
})
