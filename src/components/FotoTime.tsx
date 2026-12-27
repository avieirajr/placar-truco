import { useRef, useState, type ChangeEvent } from 'react'
import { reduzirFoto } from '../utils/foto.ts'

const OPCAO = 'flex min-h-12 w-full cursor-pointer items-center justify-center rounded-full font-semibold transition active:scale-95'

const MOLDURA =
  'mx-auto flex size-16 items-center justify-center overflow-hidden rounded-full border-2 border-atencao bg-stone-200 text-2xl shadow-md sm:size-24'

interface FotoTimeProps {
  foto?: string
  nome: string
  /** Sem ele, a foto é só exibida. */
  aoMudar?: (foto?: string) => void
}

export function FotoTime({ foto, nome, aoMudar }: FotoTimeProps) {
  const dialogo = useRef<HTMLDialogElement>(null)
  const [erro, setErro] = useState(false)

  if (!aoMudar) {
    return (
      <div className={MOLDURA}>
        {foto ? <img src={foto} alt={`Foto do time ${nome}`} className="size-full object-cover" /> : <span aria-hidden="true">👥</span>}
      </div>
    )
  }
  const mudar = aoMudar

  function abrir() {
    setErro(false)
    dialogo.current?.showModal()
  }

  async function escolher(evento: ChangeEvent<HTMLInputElement>) {
    const campo = evento.currentTarget
    const arquivo = campo.files?.[0]
    if (!arquivo) return
    try {
      mudar(await reduzirFoto(arquivo))
      dialogo.current?.close()
    } catch (falha) {
      console.warn('Não foi possível usar a foto.', falha)
      setErro(true)
    }
    // Permite escolher o mesmo arquivo de novo.
    campo.value = ''
  }

  function remover() {
    mudar(undefined)
    dialogo.current?.close()
  }

  return (
    <>
      <button
        type="button"
        onClick={abrir}
        aria-label={`${foto ? 'Trocar ou remover' : 'Adicionar'} foto do time ${nome}`}
        className={`${MOLDURA} transition active:scale-95`}
      >
        {foto ? <img src={foto} alt="" className="size-full object-cover" /> : <span aria-hidden="true">📷</span>}
      </button>

      <dialog
        ref={dialogo}
        aria-label={`Foto do time ${nome}`}
        className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-2xl bg-carta p-6 text-center text-naipe-preto shadow-xl backdrop:bg-black/60"
      >
        <h2 className="mb-4 text-xl font-semibold break-words">Foto: {nome}</h2>
        <div className="grid gap-2">
          <label className={`${OPCAO} bg-atencao focus-within:outline-2 focus-within:outline-offset-2`}>
            Tirar foto
            <input type="file" accept="image/*" capture="user" onChange={escolher} className="sr-only" />
          </label>
          <label className={`${OPCAO} bg-atencao focus-within:outline-2 focus-within:outline-offset-2`}>
            Escolher da galeria
            <input type="file" accept="image/*" onChange={escolher} className="sr-only" />
          </label>
          {foto && (
            <button type="button" onClick={remover} className={`${OPCAO} border border-red-700 text-red-700`}>
              Remover foto
            </button>
          )}
          <button type="button" onClick={() => dialogo.current?.close()} className={`${OPCAO} text-stone-700`}>
            Cancelar
          </button>
        </div>
        <p role="alert" className="text-sm text-red-700">
          {erro && 'Não foi possível abrir essa imagem. Tente outra, em JPG ou PNG.'}
        </p>
      </dialog>
    </>
  )
}
