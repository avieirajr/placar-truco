export interface Sessao {
  codigo: string
  /** Segredo que só o aparelho do marcador tem; sem ele ninguém altera a sala. */
  token: string
}

/** "local": a sincronização não está configurada e o placar vale só neste navegador. */
export type Conexao = 'conectando' | 'ao-vivo' | 'offline' | 'local'
