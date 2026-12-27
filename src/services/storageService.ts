import type { Placar, Time } from '../types/placar.ts'
import type { Sessao } from '../types/sala.ts'
import { PLACAR_INICIAL, PONTOS_VITORIA } from '../utils/placar.ts'
import { codigoValido } from '../utils/sala.ts'

const CHAVE = 'truco:placar'
const CHAVE_SESSAO = 'truco:sessao'

function timeValido(time: Time | undefined): boolean {
  return (
    typeof time?.nome === 'string' &&
    Number.isInteger(time.pontos) && time.pontos >= 0 && time.pontos <= PONTOS_VITORIA &&
    Number.isInteger(time.vitorias) && time.vitorias >= 0 &&
    (time.foto === undefined || (typeof time.foto === 'string' && time.foto.startsWith('data:image/')))
  )
}

export function placarValido(valor: unknown): valor is Placar {
  const placar = valor as Placar | null
  return timeValido(placar?.nos) && timeValido(placar?.eles)
}

export function carregarPlacar(): Placar {
  try {
    const placar = JSON.parse(localStorage.getItem(CHAVE) ?? 'null')
    if (placarValido(placar)) return placar
  } catch (erro) {
    console.warn('Não foi possível ler o placar salvo.', erro)
  }
  return PLACAR_INICIAL
}

export function salvarPlacar(placar: Placar) {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(placar))
  } catch (erro) {
    // Com o armazenamento bloqueado ou cheio, o placar segue valendo até recarregar.
    console.warn('Não foi possível salvar o placar.', erro)
  }
}

export function carregarSessao(): Sessao | null {
  try {
    const sessao = JSON.parse(localStorage.getItem(CHAVE_SESSAO) ?? 'null') as Sessao | null
    if (codigoValido(sessao?.codigo) && typeof sessao.token === 'string') return sessao
  } catch (erro) {
    console.warn('Não foi possível ler a sala salva.', erro)
  }
  return null
}

export function salvarSessao(sessao: Sessao | null) {
  try {
    if (sessao) localStorage.setItem(CHAVE_SESSAO, JSON.stringify(sessao))
    else localStorage.removeItem(CHAVE_SESSAO)
  } catch (erro) {
    console.warn('Não foi possível salvar a sala.', erro)
  }
}
