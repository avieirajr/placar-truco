import type { Placar } from '../types/placar.ts'
import type { Sessao } from '../types/sala.ts'
import { novaSessao } from '../utils/sala.ts'
import { placarValido } from './storageService.ts'

export type Leitura =
  | { estado: 'ao-vivo'; versao?: number; placar?: Placar }
  | { estado: 'nao-encontrada' | 'offline' | 'local' }

let ultimaVersao = 0

/** Sempre crescente, inclusive depois de recarregar a página. */
export function proximaVersao(): number {
  ultimaVersao = Math.max(ultimaVersao + 1, Date.now())
  return ultimaVersao
}

async function chamar(caminho: string, opcoes?: RequestInit) {
  const resposta = await fetch(`/api/sala/${caminho}`, { ...opcoes, signal: AbortSignal.timeout(8000) })
  const json = resposta.headers.get('content-type')?.includes('application/json')
  const corpo = json ? await resposta.json() : null
  // O servidor do Vite não tem a API e responde 404 ou o próprio index.html.
  const semApi = !json && (resposta.status === 200 || resposta.status === 404)
  const local = semApi || corpo?.erro === 'nao-configurado'
  if (local) console.warn('Sincronização na nuvem desativada.', corpo?.faltando ?? 'Este servidor não tem a API.')
  return { status: resposta.status, corpo, local }
}

export async function enviarPlacar(
  { codigo, token }: Sessao,
  versao: number,
  placar: Placar,
): Promise<'ao-vivo' | 'local' | 'offline' | 'ocupada'> {
  try {
    const { status, local } = await chamar(codigo, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ versao, placar }),
    })
    if (local) return 'local'
    if (status === 409) return 'ocupada'
    return status === 200 ? 'ao-vivo' : 'offline'
  } catch {
    return 'offline'
  }
}

/** Só devolve a sessão depois que o servidor confirma ter gravado a sala. */
export async function criarSala(placar: Placar): Promise<Sessao | 'local' | 'offline'> {
  for (let tentativa = 0; tentativa < 10; tentativa++) {
    const sessao = novaSessao()
    const situacao = await enviarPlacar(sessao, proximaVersao(), placar)
    if (situacao === 'ao-vivo') return sessao
    if (situacao !== 'ocupada') return situacao
  }
  return 'offline'
}

export async function buscarPlacar(codigo: string, versao?: number): Promise<Leitura> {
  try {
    const { status, corpo, local } = await chamar(`${codigo}?v=${versao ?? ''}`)
    if (local) return { estado: 'local' }
    if (status === 204) return { estado: 'ao-vivo' }
    if (status === 404) return { estado: 'nao-encontrada' }
    if (status === 200 && placarValido(corpo?.placar)) {
      return { estado: 'ao-vivo', versao: corpo.versao, placar: corpo.placar }
    }
  } catch {
    // Sem rede: quem chamou tenta de novo.
  }
  return { estado: 'offline' }
}
