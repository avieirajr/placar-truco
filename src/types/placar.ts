export type Lado = 'nos' | 'eles'

export interface Time {
  nome: string
  pontos: number
  vitorias: number
}

export type Placar = Record<Lado, Time>
