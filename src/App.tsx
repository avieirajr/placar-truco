import { useEffect, useState } from 'react'
import { CartaoTime } from './components/CartaoTime.tsx'
import { ModalVitoria } from './components/ModalVitoria.tsx'
import { carregarPlacar, salvarPlacar } from './services/storageService.ts'
import type { Lado } from './types/placar.ts'
import { mudarFoto, NOME_PADRAO, nomeDoTime, pontuar, renomear, vencedor, zerarPartida, zerarTudo } from './utils/placar.ts'

const LADOS: Lado[] = ['nos', 'eles']
const BOTAO_RODAPE = 'min-h-12 flex-1 rounded-full border border-white/25 bg-black/25 font-semibold transition active:scale-95 active:bg-black/40'

export default function App() {
  const [placar, setPlacar] = useState(carregarPlacar)
  const ganhou = vencedor(placar)

  useEffect(() => salvarPlacar(placar), [placar])

  function confirmarZerarTudo() {
    if (window.confirm('Zerar os pontos e as vitórias dos dois times?')) setPlacar(zerarTudo)
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="px-4 pt-[calc(1rem+env(safe-area-inset-top))] pb-4 text-center text-white md:px-8">
        <div className="mx-auto max-w-4xl">
          <h1 className="text-2xl font-semibold">Placar de Truco</h1>
          <p className="text-white/80">Toque no nome do time para editar</p>
        </div>
      </header>

      <main className="px-4 md:px-8">
        <div className="mx-auto grid max-w-4xl grid-cols-2 gap-3 md:gap-4">
          {LADOS.map((lado) => (
            <CartaoTime
              key={lado}
              lado={lado}
              time={placar[lado]}
              nomePadrao={NOME_PADRAO[lado]}
              aoPontuar={(delta) => setPlacar((atual) => pontuar(atual, lado, delta))}
              aoRenomear={(nome) => setPlacar((atual) => renomear(atual, lado, nome))}
              aoMudarFoto={(foto) => setPlacar((atual) => mudarFoto(atual, lado, foto))}
            />
          ))}
        </div>
      </main>

      <footer className="mt-auto px-4 pt-4 pb-[calc(1rem+env(safe-area-inset-bottom))] md:px-8">
        <div className="mx-auto flex max-w-4xl gap-3">
          <button type="button" onClick={() => setPlacar(zerarPartida)} className={`${BOTAO_RODAPE} text-white`}>
            Zerar Partida
          </button>
          <button type="button" onClick={confirmarZerarTudo} className={`${BOTAO_RODAPE} text-red-200`}>
            Zerar Tudo
          </button>
        </div>
        <p className="mt-4 text-center text-xs text-white/70">Desenvolvido por Alcides Vieira Junior</p>
      </footer>

      {ganhou && (
        <ModalVitoria
          nome={nomeDoTime(placar, ganhou)}
          resultado={`${nomeDoTime(placar, 'nos')} ${placar.nos.pontos} x ${placar.eles.pontos} ${nomeDoTime(placar, 'eles')}`}
          aoIniciarNova={() => setPlacar(zerarPartida)}
          aoCorrigir={() => setPlacar((atual) => pontuar(atual, ganhou, -1))}
        />
      )}
    </div>
  )
}
