import type { Conexao } from '../types/sala.ts'

const SITUACOES: Record<Conexao, { texto: string; cor: string }> = {
  conectando: { texto: 'Conectando…', cor: 'bg-white/60' },
  'ao-vivo': { texto: 'Ao vivo · nuvem ativa', cor: 'bg-green-400 animate-pulse motion-reduce:animate-none' },
  offline: { texto: 'Sem conexão, tentando de novo…', cor: 'bg-red-400' },
  local: { texto: 'Só neste aparelho · nuvem desativada', cor: 'bg-atencao' },
}

export function Situacao({ conexao }: { conexao: Conexao }) {
  const { texto, cor } = SITUACOES[conexao]
  return (
    <p role="status" className="flex items-center justify-center gap-2 text-sm text-white/80">
      <span aria-hidden="true" className={`size-2 rounded-full ${cor}`} />
      {texto}
    </p>
  )
}
