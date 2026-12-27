const VALIDADE_SEGUNDOS = 24 * 60 * 60
// Duas fotos de 300x300 em JPEG cabem com folga.
const TAMANHO_MAXIMO = 300_000

// Cria ou atualiza a sala. Só o dono do token escreve, e um envio atrasado não sobrescreve um mais novo.
const GRAVAR = `
local token = redis.call('HGET', KEYS[1], 'token')
if token and token ~= ARGV[1] then return 0 end
if tonumber(ARGV[2]) > tonumber(redis.call('HGET', KEYS[1], 'versao') or 0) then
  redis.call('HSET', KEYS[1], 'token', ARGV[1], 'versao', ARGV[2], 'placar', ARGV[3])
end
redis.call('EXPIRE', KEYS[1], ARGV[4])
return 1`

function responder(corpo: unknown, status = 200): Response {
  return Response.json(corpo, { status, headers: { 'Cache-Control': 'no-store' } })
}

/** A integração da Vercel cria KV_REST_API_*; o painel da Upstash usa UPSTASH_REDIS_REST_*. */
function configuracao() {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN
  return url && token ? { url, token } : null
}

/** Só os nomes, para o diagnóstico; os valores nunca saem do servidor. */
function variaveisFaltando(): string[] {
  const { env } = process
  return [
    ...(env.KV_REST_API_URL || env.UPSTASH_REDIS_REST_URL ? [] : ['KV_REST_API_URL']),
    ...(env.KV_REST_API_TOKEN || env.UPSTASH_REDIS_REST_TOKEN ? [] : ['KV_REST_API_TOKEN']),
  ]
}

async function redis(...comando: string[]): Promise<unknown> {
  const config = configuracao()
  if (!config) throw new Error('Redis não configurado.')
  const resposta = await fetch(config.url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${config.token}` },
    body: JSON.stringify(comando),
    signal: AbortSignal.timeout(5000),
  })
  const { result, error } = (await resposta.json()) as { result?: unknown; error?: string }
  if (!resposta.ok || error) throw new Error(error ?? `Redis respondeu ${resposta.status}`)
  return result
}

async function atender(request: Request, acao: (chave: string, url: URL) => Promise<Response>): Promise<Response> {
  if (!configuracao()) return responder({ erro: 'nao-configurado', faltando: variaveisFaltando() }, 503)
  const url = new URL(request.url)
  const codigo = url.pathname.split('/').pop() ?? ''
  if (!/^\d{4}$/.test(codigo)) return responder({ erro: 'codigo-invalido' }, 400)
  try {
    return await acao(`truco:sala:${codigo}`, url)
  } catch (erro) {
    console.error('Falha ao acessar a sala.', erro)
    return responder({ erro: 'indisponivel' }, 502)
  }
}

export function GET(request: Request): Promise<Response> {
  return atender(request, async (chave, url) => {
    // Lê só a versão primeiro: as fotos não trafegam a cada consulta.
    const atual = await redis('HGET', chave, 'versao')
    if (atual !== null && String(atual) === url.searchParams.get('v')) {
      return new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } })
    }
    const [versao, placar] = (await redis('HMGET', chave, 'versao', 'placar')) as (string | null)[]
    if (versao === null || placar === null) return responder({ erro: 'nao-encontrada' }, 404)
    return responder({ versao: Number(versao), placar: JSON.parse(placar) })
  })
}

export function PUT(request: Request): Promise<Response> {
  return atender(request, async (chave) => {
    const token = request.headers.get('authorization')?.replace('Bearer ', '') ?? ''
    if (!/^[0-9a-f]{32}$/.test(token)) return responder({ erro: 'sem-token' }, 401)
    const texto = await request.text()
    if (texto.length > TAMANHO_MAXIMO) return responder({ erro: 'grande-demais' }, 413)

    let corpo: { versao?: unknown; placar?: unknown } | null
    try {
      corpo = JSON.parse(texto)
    } catch {
      corpo = null
    }
    // O conteúdo do placar é validado por quem lê; aqui basta ser um objeto dentro do limite.
    if (!Number.isSafeInteger(corpo?.versao) || typeof corpo?.placar !== 'object' || corpo.placar === null) {
      return responder({ erro: 'corpo-invalido' }, 400)
    }
    const gravou = await redis(
      'EVAL', GRAVAR, '1', chave, token, String(corpo.versao), JSON.stringify(corpo.placar), String(VALIDADE_SEGUNDOS),
    )
    return gravou ? responder({ ok: true }) : responder({ erro: 'ocupada' }, 409)
  })
}
