import { useEffect, useRef } from 'react'

interface ModalVitoriaProps {
  nome: string
  resultado: string
  aoIniciarNova: () => void
  aoCorrigir: () => void
}

export function ModalVitoria({ nome, resultado, aoIniciarNova, aoCorrigir }: ModalVitoriaProps) {
  const dialogo = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    if (!dialogo.current?.open) dialogo.current?.showModal()
  }, [])

  return (
    <dialog
      ref={dialogo}
      aria-labelledby="titulo-vitoria"
      // Esc ou o botão voltar não decidem nada: é preciso escolher uma das ações.
      onClose={() => dialogo.current?.showModal()}
      className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-2xl bg-white p-6 text-center text-slate-900 shadow-sm backdrop:bg-black/50"
    >
      <p className="text-5xl" aria-hidden="true">🏆</p>
      <h2 id="titulo-vitoria" className="mt-3 text-2xl font-semibold break-words">Vitória: {nome}!</h2>
      <p className="mt-1 text-slate-600">{resultado}</p>
      <button
        type="button"
        onClick={aoIniciarNova}
        className="mt-6 min-h-12 w-full rounded-full bg-primaria font-semibold text-white active:scale-[0.99]"
      >
        Nova Partida
      </button>
      <button type="button" onClick={aoCorrigir} className="mt-2 min-h-11 w-full rounded-full font-medium text-slate-700 hover:bg-slate-100">
        Foi engano, corrigir (−1)
      </button>
    </dialog>
  )
}
