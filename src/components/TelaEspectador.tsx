import { useEffect, useState } from 'react'
import { buscarPlacar, type Leitura } from '../services/salaService.ts'
import type { Placar } from '../types/placar.ts'
import { LADOS, NOME_PADRAO, nomeDoTime, resultado, vencedor } from '../utils/placar.ts'
import { CartaoTime } from './CartaoTime.tsx'
import { ModalVitoria } from './ModalVitoria.tsx'
import { Pagina } from './Pagina.tsx'
import { Situacao } from './Situacao.tsx'

const INTERVALO = 2000

export function TelaEspectador({ codigo, aoSair }: { codigo: string; aoSair: () => void }) {
  const [placar, setPlacar] = useState<Placar | null>(null)
  const [estado, setEstado] = useState<Leitura['estado'] | 'conectando'>('conectando')
  const ganhou = placar && vencedor(placar)

  useEffect(() => {
    let ativo = true
    let espera: ReturnType<typeof setTimeout>
    let versao: number | undefined

    async function consultar() {
      // Com a tela apagada ou em outra aba, não gasta rede nem a cota do Redis.
      if (!document.hidden) {
        const leitura = await buscarPlacar(codigo, versao)
        if (!ativo) return
        setEstado(leitura.estado)
        if (leitura.estado === 'ao-vivo' && leitura.placar) {
          versao = leitura.versao
          setPlacar(leitura.placar)
        }
      }
      espera = setTimeout(consultar, INTERVALO)
    }
    void consultar()
    return () => {
      ativo = false
      clearTimeout(espera)
    }
  }, [codigo])

  return (
    <Pagina
      topo={
        <div className="mt-1 flex items-center justify-center gap-4">
          <div>
            <p className="text-sm text-white/80">
              Sala <strong className="text-lg text-atencao tabular-nums">{codigo}</strong>
            </p>
            {estado !== 'nao-encontrada' && estado !== 'local' && <Situacao conexao={estado} />}
          </div>
          <button type="button" onClick={aoSair} className="min-h-11 rounded-full border border-white/25 bg-black/25 px-4 text-sm font-medium transition active:scale-95">
            Sair
          </button>
        </div>
      }
    >
      {estado === 'local' && (
        <p role="alert" className="mx-auto mb-4 max-w-sm rounded-2xl bg-carta p-4 text-center text-naipe-preto">
          A sincronização na nuvem não está configurada neste site, por isso não dá para acompanhar salas.
        </p>
      )}
      {estado === 'nao-encontrada' && (
        <p role="alert" className="mx-auto mb-4 max-w-sm rounded-2xl bg-carta p-4 text-center text-naipe-preto">
          {placar ? 'Esta sala foi encerrada.' : 'Sala não encontrada. Confira o código com o marcador.'}
        </p>
      )}
      {placar && (
        <div className="mx-auto grid max-w-4xl grid-cols-2 gap-3 md:gap-4">
          {LADOS.map((lado) => (
            <CartaoTime key={lado} lado={lado} time={placar[lado]} nomePadrao={NOME_PADRAO[lado]} />
          ))}
        </div>
      )}
      {placar && ganhou && <ModalVitoria nome={nomeDoTime(placar, ganhou)} resultado={resultado(placar)} />}
    </Pagina>
  )
}
