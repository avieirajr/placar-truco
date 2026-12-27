# Placar de Truco

Placar mobile-first de truco, Nós contra Eles, até 12 pontos. O marcador abre uma sala com código de 4 dígitos e os outros acompanham ao vivo por ele ou por `/?sala=4821`.

O placar fica no `localStorage` do marcador e, com o Redis configurado, também na sala online, que expira 24 h após a última mudança. Quem souber ou adivinhar o código vê nomes e fotos; só o aparelho do marcador altera.

```sh
npm install
npm run dev      # desenvolvimento
npm test         # testes das regras do placar
npm run lint     # oxlint
npm run build    # checagem de tipos e build em dist/
```

- `src/utils/placar.ts`: regras do placar, em funções puras testadas em `tests/`
- `src/services/storageService.ts`: única porta para o `localStorage`
- `api/sala/[codigo].ts`: função da Vercel que lê e grava a sala no Redis
- `src/services/salaService.ts`: cliente dessa API, consultada a cada 2 s
- `src/utils/foto.ts`: redução da foto via canvas
- `src/components/`: telas de entrada, marcador e espectador, e as peças delas

A Vercel detecta o Vite sozinha, por isso não há `vercel.json`.

## Sincronização

Conecte um banco Upstash Redis ao projeto na Vercel (Storage) e refaça o deploy. A API usa `KV_REST_API_URL` e `KV_REST_API_TOKEN`, ou `UPSTASH_REDIS_REST_URL` e `UPSTASH_REDIS_REST_TOKEN`. Sem elas, o app mostra o erro ao criar a sala e oferece marcar só no aparelho, sem código. Para diagnosticar, abra `/api/sala/0000`: `nao-configurado` lista as variáveis que faltam; `nao-encontrada` indica que o Redis está ativo. O `npm run dev` não serve a API, então sempre roda nesse modo.
