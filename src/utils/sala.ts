import type { Sessao } from '../types/sala.ts'

export function codigoValido(codigo: unknown): codigo is string {
  return typeof codigo === 'string' && /^\d{4}$/.test(codigo)
}

export function novaSessao(): Sessao {
  const codigo = String(crypto.getRandomValues(new Uint32Array(1))[0] % 10_000).padStart(4, '0')
  // randomUUID só existe em HTTPS; assim também funciona pelo IP da rede local.
  const token = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('')
  return { codigo, token }
}
