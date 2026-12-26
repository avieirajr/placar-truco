import type { Time } from '../types/placar.ts'
import { PONTOS_VITORIA } from '../utils/placar.ts'

const JOGADAS = [
  { rotulo: 'Truco', pontos: 3 },
  { rotulo: 'Seis', pontos: 6 },
  { rotulo: 'Nove', pontos: 9 },
  { rotulo: 'Doze', pontos: 12 },
]

interface CartaoTimeProps {
  time: Time
  nomePadrao: string
  aoPontuar: (delta: number) => void
  aoRenomear: (nome: string) => void
}

export function CartaoTime({ time, nomePadrao, aoPontuar, aoRenomear }: CartaoTimeProps) {
  const maoDeOnze = time.pontos === PONTOS_VITORIA - 1
  const nome = time.nome.trim() || nomePadrao

  return (
    <section
      aria-label={nome}
      className={`min-w-0 rounded-2xl p-3 text-center shadow-sm transition-colors sm:p-5 ${maoDeOnze ? 'bg-amber-50 ring-4 ring-atencao' : 'bg-white'}`}
    >
      <input
        value={time.nome}
        onChange={(e) => aoRenomear(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
        placeholder={nomePadrao}
        aria-label={`Nome do time ${nomePadrao}`}
        maxLength={16}
        autoComplete="off"
        enterKeyHint="done"
        className="min-h-11 w-full rounded-lg border border-dashed border-slate-300 bg-transparent px-1 text-center text-lg font-semibold text-ellipsis placeholder:text-slate-500"
      />
      <p className="mt-2 text-sm text-slate-600">
        Vitórias: <strong className="text-slate-900">{time.vitorias}</strong>
      </p>

      <output className="block text-8xl leading-tight font-semibold tabular-nums sm:text-9xl" aria-label={`${time.pontos} pontos`}>
        {time.pontos}
      </output>
      <p role="status" className="mb-3 flex h-7 items-center justify-center">
        {maoDeOnze && <strong className="rounded-full bg-atencao px-3 py-1 text-sm">Mão de 11</strong>}
      </p>

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => aoPontuar(1)}
          className="col-span-2 min-h-14 rounded-full bg-primaria text-xl font-semibold text-white active:scale-[0.98]"
        >
          +1
        </button>
        {JOGADAS.map(({ rotulo, pontos }) => (
          <button
            key={rotulo}
            type="button"
            onClick={() => aoPontuar(pontos)}
            className="min-h-14 rounded-2xl bg-slate-100 leading-tight font-semibold text-primaria hover:bg-slate-200 active:scale-[0.98]"
          >
            {rotulo} <span className="block text-xs font-medium text-slate-600">+{pontos}</span>
          </button>
        ))}
        <button
          type="button"
          onClick={() => aoPontuar(-1)}
          disabled={time.pontos === 0}
          aria-label="Corrigir, tirar 1 ponto"
          className="col-span-2 min-h-11 rounded-full border border-slate-300 font-semibold text-slate-700 active:scale-[0.98] disabled:opacity-40"
        >
          −1
        </button>
      </div>
    </section>
  )
}
