import { useCallback, useEffect, useState } from 'react'
import { TelaEntrada } from './components/TelaEntrada.tsx'
import { TelaEspectador } from './components/TelaEspectador.tsx'
import { TelaMarcador } from './components/TelaMarcador.tsx'
import { carregarSessao, salvarSessao } from './services/storageService.ts'
import type { Sessao } from './types/sala.ts'
import { codigoValido, novaSessao } from './utils/sala.ts'

function salaDaUrl(): string | null {
  const codigo = new URLSearchParams(window.location.search).get('sala')?.trim()
  return codigoValido(codigo) ? codigo : null
}

/** Quem acompanha é definido pela URL; quem marca, pela sessão salva no aparelho. */
export default function App() {
  const [sala, setSala] = useState(salaDaUrl)
  const [sessao, setSessao] = useState(carregarSessao)

  useEffect(() => {
    const aoNavegar = () => setSala(salaDaUrl())
    window.addEventListener('popstate', aoNavegar)
    return () => window.removeEventListener('popstate', aoNavegar)
  }, [])

  const mudarSessao = useCallback((nova: Sessao | null) => {
    salvarSessao(nova)
    setSessao(nova)
  }, [])
  const trocarCodigo = useCallback(() => mudarSessao(novaSessao()), [mudarSessao])

  function irPara(codigo: string | null) {
    window.history.pushState(null, '', codigo ? `/?sala=${codigo}` : '/')
    setSala(codigo)
  }

  if (sala) return <TelaEspectador key={sala} codigo={sala} aoSair={() => irPara(null)} />
  if (sessao) return <TelaMarcador sessao={sessao} aoCodigoOcupado={trocarCodigo} aoSair={() => mudarSessao(null)} />
  return <TelaEntrada aoMarcar={mudarSessao} aoAcompanhar={irPara} />
}
