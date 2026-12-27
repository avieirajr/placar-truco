import type { Placar, Time } from '../types/placar.ts'
import { PLACAR_INICIAL, PONTOS_VITORIA } from '../utils/placar.ts'

const CHAVE = 'truco:placar'

function timeValido(time: Time | undefined): boolean {
  return (
    typeof time?.nome === 'string' &&
    Number.isInteger(time.pontos) && time.pontos >= 0 && time.pontos <= PONTOS_VITORIA &&
    Number.isInteger(time.vitorias) && time.vitorias >= 0 &&
    (time.foto === undefined || (typeof time.foto === 'string' && time.foto.startsWith('data:image/')))
  )
}

export function carregarPlacar(): Placar {
  try {
    const placar = JSON.parse(localStorage.getItem(CHAVE) ?? 'null') as Placar | null
    if (placar && timeValido(placar.nos) && timeValido(placar.eles)) return placar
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
