# Placar de Truco

Placar mobile-first de truco, Nós contra Eles, até 12 pontos. Os dados ficam só no aparelho, no `localStorage`, inclusive as fotos dos times, reduzidas para até 300x300 px.

```sh
npm install
npm run dev      # desenvolvimento
npm test         # testes das regras do placar
npm run lint     # oxlint
npm run build    # checagem de tipos e build em dist/
```

- `src/utils/placar.ts`: regras do placar, em funções puras testadas em `tests/`
- `src/services/storageService.ts`: única porta para o `localStorage`
- `src/utils/foto.ts`: redução da foto via canvas
- `src/components/`: cartão do time, foto do time e modal de vitória

A Vercel detecta o Vite sozinha, por isso não há `vercel.json`.
