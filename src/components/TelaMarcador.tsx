import { useEffect, useState } from 'react'
import { enviarPlacar, proximaVersao } from '../services/salaService.ts'
import { carregarPlacar, salvarPlacar } from '../services/storageService.ts'
import type { Conexao, Sessao } from '../types/sala.ts'
import { LADOS, mudarFoto, NOME_PADRAO, nomeDoTime, pontuar, renomear, resultado, vencedor, zerarPartida, zerarTudo } from '../utils/placar.ts'
import { CartaoTime } from './CartaoTime.tsx'
import { ModalVitoria } from './ModalVitoria.tsx'
import { Pagina } from './Pagina.tsx'
import { Situacao } from './Situacao.tsx'

const BOTAO_RODAPE = 'min-h-12 flex-1 rounded-full border border-white/25 bg-black/25 font-semibold transition active:scale-95 active:bg-black/40'
const BOTAO_TOPO = 'min-h-11 rounded-full border border-white/25 bg-black/25 px-3 text-sm font-medium transition active:scale-95'

interface TelaMarcadorProps {
  sessao: Sessao
  aoCodigoOcupado: () => void
  aoSair: () => void
}

export function TelaMarcador({ sessao, aoCodigoOcupado, aoSair }: TelaMarcadorProps) {
  const [placar, setPlacar] = useState(carregarPlacar)
  const [conexao, setConexao] = useState<Conexao>('conectando')
  // O código só aparece depois que o servidor confirma a sala; senão ninguém conseguiria entrar.
  const [confirmada, setConfirmada] = useState(false)
  const [copiado, setCopiado] = useState('')
  const ganhou = vencedor(placar)

  useEffect(() => salvarPlacar(placar), [placar])

  useEffect(() => {
    let ativo = true
    let espera: ReturnType<typeof setTimeout>
    const versao = proximaVersao()

    async function enviar() {
      const situacao = await enviarPlacar(sessao, versao, placar)
      if (!ativo) return
      if (situacao === 'ocupada') {
        setConfirmada(false)
        setConexao('conectando')
        return aoCodigoOcupado()
      }
      setConexao(situacao)
      if (situacao === 'ao-vivo') setConfirmada(true)
      if (situacao === 'local') setConfirmada(false)
      if (situacao === 'offline') espera = setTimeout(enviar, 2000)
    }
    void enviar()
    return () => {
      ativo = false
      clearTimeout(espera)
    }
  }, [placar, sessao, aoCodigoOcupado])

  async function copiar(rotulo: string, texto: string) {
    try {
      await navigator.clipboard.writeText(texto)
      setCopiado(rotulo)
      setTimeout(() => setCopiado(''), 2000)
    } catch {
      window.prompt('Copie:', texto)
    }
  }

  function confirmarZerarTudo() {
    if (window.confirm('Zerar os pontos e as vitórias dos dois times?')) setPlacar(zerarTudo)
  }

  function confirmarSaida() {
    if (window.confirm('Sair da sala? O placar fica neste aparelho, mas quem acompanha deixa de receber as mudanças.')) aoSair()
  }

  const opcoesDeCopia = [
    { rotulo: 'Copiar código', texto: sessao.codigo },
    { rotulo: 'Copiar link', texto: `${window.location.origin}/?sala=${sessao.codigo}` },
  ]

  return (
    <Pagina
      topo={
        <>
          {confirmada && <p className="text-5xl font-extrabold tracking-widest text-atencao tabular-nums" aria-label={`Código da sala: ${sessao.codigo}`}>
            {sessao.codigo}
          </p>}
          <Situacao conexao={conexao} />
          <div className="mt-2 flex flex-wrap justify-center gap-2">
            {confirmada && opcoesDeCopia.map(({ rotulo, texto }) => (
              <button key={rotulo} type="button" onClick={() => copiar(rotulo, texto)} className={BOTAO_TOPO}>
                {copiado === rotulo ? 'Copiado!' : rotulo}
              </button>
            ))}
            <button type="button" onClick={confirmarSaida} className={BOTAO_TOPO}>Sair</button>
          </div>
        </>
      }
      rodape={
        <div className="mx-auto flex max-w-4xl gap-3">
          <button type="button" onClick={() => setPlacar(zerarPartida)} className={BOTAO_RODAPE}>Zerar Partida</button>
          <button type="button" onClick={confirmarZerarTudo} className={`${BOTAO_RODAPE} text-red-200`}>Zerar Tudo</button>
        </div>
      }
    >
      <div className="mx-auto grid max-w-4xl grid-cols-2 gap-3 md:gap-4">
        {LADOS.map((lado) => (
          <CartaoTime
            key={lado}
            lado={lado}
            time={placar[lado]}
            nomePadrao={NOME_PADRAO[lado]}
            acoes={{
              aoPontuar: (delta) => setPlacar((atual) => pontuar(atual, lado, delta)),
              aoRenomear: (nome) => setPlacar((atual) => renomear(atual, lado, nome)),
              aoMudarFoto: (foto) => setPlacar((atual) => mudarFoto(atual, lado, foto)),
            }}
          />
        ))}
      </div>
      {ganhou && (
        <ModalVitoria
          nome={nomeDoTime(placar, ganhou)}
          resultado={resultado(placar)}
          acoes={{
            aoIniciarNova: () => setPlacar(zerarPartida),
            aoCorrigir: () => setPlacar((atual) => pontuar(atual, ganhou, -1)),
          }}
        />
      )}
    </Pagina>
  )
}
