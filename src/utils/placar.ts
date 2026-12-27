import type { Lado, Placar } from '../types/placar.ts'

export const PONTOS_VITORIA = 12
export const LADOS: Lado[] = ['nos', 'eles']
export const NOME_PADRAO: Record<Lado, string> = { nos: 'Nós', eles: 'Eles' }

export const PLACAR_INICIAL: Placar = {
  nos: { nome: NOME_PADRAO.nos, pontos: 0, vitorias: 0 },
  eles: { nome: NOME_PADRAO.eles, pontos: 0, vitorias: 0 },
}

export function nomeDoTime(placar: Placar, lado: Lado): string {
  return placar[lado].nome.trim() || NOME_PADRAO[lado]
}

export function resultado(placar: Placar): string {
  return `${nomeDoTime(placar, 'nos')} ${placar.nos.pontos} x ${placar.eles.pontos} ${nomeDoTime(placar, 'eles')}`
}

export function vencedor(placar: Placar): Lado | null {
  if (placar.nos.pontos >= PONTOS_VITORIA) return 'nos'
  if (placar.eles.pontos >= PONTOS_VITORIA) return 'eles'
  return null
}

/** A vitória é contada ao chegar a 12 e descontada se a correção tirar o time dos 12. */
export function pontuar(placar: Placar, lado: Lado, delta: number): Placar {
  // Um toque a mais depois do fim não pode contar outra vitória.
  if (delta > 0 && vencedor(placar)) return placar
  const time = placar[lado]
  const pontos = Math.min(PONTOS_VITORIA, Math.max(0, time.pontos + delta))
  const vitorias = time.vitorias + Number(pontos === PONTOS_VITORIA) - Number(time.pontos === PONTOS_VITORIA)
  return { ...placar, [lado]: { ...time, pontos, vitorias } }
}

export function renomear(placar: Placar, lado: Lado, nome: string): Placar {
  return { ...placar, [lado]: { ...placar[lado], nome } }
}

export function mudarFoto(placar: Placar, lado: Lado, foto?: string): Placar {
  return { ...placar, [lado]: { ...placar[lado], foto } }
}

export function zerarPartida({ nos, eles }: Placar): Placar {
  return { nos: { ...nos, pontos: 0 }, eles: { ...eles, pontos: 0 } }
}

/** Mantém só os nomes e as fotos. */
export function zerarTudo({ nos, eles }: Placar): Placar {
  return { nos: { ...nos, pontos: 0, vitorias: 0 }, eles: { ...eles, pontos: 0, vitorias: 0 } }
}
