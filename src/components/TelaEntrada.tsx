import { useState, type FormEvent } from 'react'
import { Pagina } from './Pagina.tsx'

const BOTAO = 'min-h-14 w-full rounded-full px-4 text-lg font-semibold transition active:scale-95'

interface TelaEntradaProps {
  aoMarcar: () => void
  aoAcompanhar: (codigo: string) => void
}

export function TelaEntrada({ aoMarcar, aoAcompanhar }: TelaEntradaProps) {
  const [acompanhar, setAcompanhar] = useState(false)
  const [codigo, setCodigo] = useState('')

  function entrar(evento: FormEvent) {
    evento.preventDefault()
    aoAcompanhar(codigo)
  }

  return (
    <Pagina>
      <section className="mx-auto mt-6 max-w-sm rounded-2xl border-2 border-stone-300 bg-carta p-6 text-center text-naipe-preto shadow-xl">
        <p aria-hidden="true" className="mb-4 text-4xl">
          <span className="text-naipe-vermelho">{'♥\uFE0E ♦\uFE0E'}</span> {'♣\uFE0E ♠\uFE0E'}
        </p>
        {acompanhar ? (
          <form onSubmit={entrar} className="grid gap-3">
            <label htmlFor="codigo" className="text-xl font-semibold">Código da sala</label>
            <input
              id="codigo"
              value={codigo}
              onChange={(e) => setCodigo(e.target.value.replace(/\D/g, '').slice(0, 4))}
              inputMode="numeric"
              autoComplete="off"
              autoFocus
              required
              pattern="[0-9]{4}"
              title="4 dígitos"
              placeholder="0000"
              className="min-h-16 w-full rounded-lg border border-stone-400 bg-white text-center text-4xl font-bold tracking-widest tabular-nums placeholder:text-stone-300"
            />
            <button type="submit" className={`${BOTAO} bg-atencao shadow-md active:shadow-none`}>Acompanhar</button>
            <button type="button" onClick={() => setAcompanhar(false)} className={`${BOTAO} text-stone-700`}>Voltar</button>
          </form>
        ) : (
          <div className="grid gap-3">
            <h2 className="mb-2 text-xl font-semibold">Você é o marcador de pontos?</h2>
            <button type="button" onClick={aoMarcar} className={`${BOTAO} bg-atencao shadow-md active:shadow-none`}>
              Sim, sou o marcador
            </button>
            <button type="button" onClick={() => setAcompanhar(true)} className={`${BOTAO} border border-stone-400`}>
              Não, quero acompanhar
            </button>
          </div>
        )}
      </section>
    </Pagina>
  )
}
