export type Lado = 'nos' | 'eles'

export interface Time {
  nome: string
  pontos: number
  vitorias: number
  /** Data URL JPEG já reduzida. */
  foto?: string
}

export type Placar = Record<Lado, Time>
