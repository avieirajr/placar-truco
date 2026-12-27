import type { ReactNode } from 'react'

interface PaginaProps {
  topo?: ReactNode
  rodape?: ReactNode
  children: ReactNode
}

export function Pagina({ topo, rodape, children }: PaginaProps) {
  return (
    <div className="flex min-h-dvh flex-col text-white">
      <header className="px-4 pt-[calc(1rem+env(safe-area-inset-top))] pb-4 text-center md:px-8">
        <h1 className="text-xl font-semibold">Placar de Truco</h1>
        {topo}
      </header>
      <main className="px-4 md:px-8">{children}</main>
      <footer className="mt-auto px-4 pt-4 pb-[calc(1rem+env(safe-area-inset-bottom))] md:px-8">
        {rodape}
        <p className="mt-4 text-center text-xs text-white/70">Desenvolvido por Alcides Vieira Junior</p>
      </footer>
    </div>
  )
}
