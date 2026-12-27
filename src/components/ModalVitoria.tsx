import { useEffect, useRef } from 'react'

interface ModalVitoriaProps {
  nome: string
  resultado: string
  /** Sem ações, é só um aviso que pode ser fechado. */
  acoes?: { aoIniciarNova: () => void; aoCorrigir: () => void }
}

export function ModalVitoria({ nome, resultado, acoes }: ModalVitoriaProps) {
  const dialogo = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    if (!dialogo.current?.open) dialogo.current?.showModal()
  }, [])

  return (
    <dialog
      ref={dialogo}
      aria-labelledby="titulo-vitoria"
      // Para o marcador, Esc ou o botão voltar não decidem nada: é preciso escolher uma das ações.
      onClose={() => acoes && dialogo.current?.showModal()}
      className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-2xl border-2 border-atencao bg-carta p-6 text-center text-naipe-preto shadow-xl backdrop:bg-black/60"
    >
      <p className="text-5xl" aria-hidden="true">🏆</p>
      <h2 id="titulo-vitoria" className="mt-3 text-2xl font-semibold break-words">Vitória: {nome}!</h2>
      <p className="mt-1 text-stone-600">{resultado}</p>
      {acoes ? (
        <>
          <button
            type="button"
            onClick={acoes.aoIniciarNova}
            className="mt-6 min-h-12 w-full rounded-full bg-atencao font-semibold shadow-md transition active:scale-95 active:shadow-none"
          >
            Nova Partida
          </button>
          <button type="button" onClick={acoes.aoCorrigir} className="mt-2 min-h-11 w-full rounded-full font-medium text-stone-700 hover:bg-stone-200">
            Foi engano, corrigir (−1)
          </button>
        </>
      ) : (
        <>
          <p className="mt-4 text-sm text-stone-600">Aguardando o marcador iniciar a próxima partida.</p>
          <button type="button" onClick={() => dialogo.current?.close()} className="mt-4 min-h-12 w-full rounded-full bg-atencao font-semibold shadow-md transition active:scale-95 active:shadow-none">
            Fechar
          </button>
        </>
      )}
    </dialog>
  )
}
