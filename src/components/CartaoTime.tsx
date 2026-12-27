import type { Lado, Time } from '../types/placar.ts'
import { PONTOS_VITORIA } from '../utils/placar.ts'
import { FotoTime } from './FotoTime.tsx'

const JOGADAS = [
  { rotulo: 'Truco', pontos: 3 },
  { rotulo: 'Seis', pontos: 6 },
  { rotulo: 'Nove', pontos: 9 },
  { rotulo: 'Doze', pontos: 12 },
]

// O \uFE0E impede que o iOS troque o naipe por emoji.
const NAIPES: Record<Lado, { simbolos: [string, string]; texto: string; fundo: string }> = {
  nos: { simbolos: ['♥\uFE0E', '♦\uFE0E'], texto: 'text-naipe-vermelho', fundo: 'bg-naipe-vermelho' },
  eles: { simbolos: ['♣\uFE0E', '♠\uFE0E'], texto: 'text-naipe-preto', fundo: 'bg-naipe-preto' },
}
const TOQUE = 'shadow-md transition active:scale-95 active:shadow-none'

interface AcoesDoTime {
  aoPontuar: (delta: number) => void
  aoRenomear: (nome: string) => void
  aoMudarFoto: (foto?: string) => void
}

interface CartaoTimeProps {
  lado: Lado
  time: Time
  nomePadrao: string
  /** Sem ações, o cartão é somente leitura. */
  acoes?: AcoesDoTime
}

export function CartaoTime({ lado, time, nomePadrao, acoes }: CartaoTimeProps) {
  const maoDeOnze = time.pontos === PONTOS_VITORIA - 1
  const nome = time.nome.trim() || nomePadrao
  const naipe = NAIPES[lado]

  return (
    <section
      aria-label={nome}
      className={`relative min-w-0 rounded-2xl border-2 bg-carta p-3 text-center text-naipe-preto shadow-xl sm:p-5 ${maoDeOnze ? 'animate-mao-de-onze border-atencao ring-4 ring-atencao motion-reduce:animate-none' : 'border-stone-300'}`}
    >
      <span aria-hidden="true" className={`absolute top-2 left-3 text-3xl leading-none ${naipe.texto}`}>{naipe.simbolos[0]}</span>
      <span aria-hidden="true" className={`absolute top-2 right-3 rotate-180 text-3xl leading-none ${naipe.texto}`}>{naipe.simbolos[1]}</span>
      <FotoTime foto={time.foto} nome={nome} aoMudar={acoes?.aoMudarFoto} />
      {acoes ? <input
        value={time.nome}
        onChange={(e) => acoes.aoRenomear(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
        placeholder={nomePadrao}
        aria-label={`Nome do time ${nomePadrao}`}
        maxLength={16}
        autoComplete="off"
        enterKeyHint="done"
        className="mt-2 min-h-11 w-full rounded-lg border border-dashed border-stone-400 bg-transparent px-1 text-center text-lg font-semibold text-ellipsis placeholder:text-stone-500"
      /> : <h2 className="mt-2 text-lg leading-11 font-semibold break-words">{nome}</h2>}
      <p className="mt-2 text-sm text-stone-600">
        Vitórias: <strong className="text-naipe-preto">{time.vitorias}</strong>
      </p>

      <output className={`block text-8xl leading-tight font-extrabold tabular-nums sm:text-9xl ${naipe.texto}`} aria-label={`${time.pontos} pontos`}>
        {time.pontos}
      </output>
      <p role="status" className="mb-3 flex h-7 items-center justify-center">
        {maoDeOnze && <strong className="rounded-full bg-atencao px-3 py-1 text-sm">Mão de 11</strong>}
      </p>

      {acoes && <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => acoes.aoPontuar(1)}
          className={`col-span-2 min-h-14 rounded-full text-xl font-semibold text-white ${naipe.fundo} ${TOQUE}`}
        >
          +1
        </button>
        {JOGADAS.map(({ rotulo, pontos }) => (
          <button
            key={rotulo}
            type="button"
            onClick={() => acoes.aoPontuar(pontos)}
            className={`min-h-14 rounded-2xl bg-atencao leading-tight font-bold hover:bg-amber-400 ${TOQUE}`}
          >
            {rotulo} <span className="block text-xs font-medium">+{pontos}</span>
          </button>
        ))}
        <button
          type="button"
          onClick={() => acoes.aoPontuar(-1)}
          disabled={time.pontos === 0}
          aria-label="Corrigir, tirar 1 ponto"
          className="col-span-2 min-h-11 rounded-full border border-stone-400 font-semibold text-stone-700 transition active:scale-95 disabled:opacity-40"
        >
          −1
        </button>
      </div>}
    </section>
  )
}
