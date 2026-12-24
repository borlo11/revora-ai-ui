# revora-ai-ui

Copia standalone del frontend **Next.js 15 / React 19 / TypeScript strict / Tailwind CSS v4** di **Revora AI (Procurement AI)**, preparata per il redesign grafico su **Vercel v0** (branch dedicato `redesign/v0`).

## Contenuto e integrità

- **Origine:** ultima versione stabile del frontend (`v0.3.1`, condivisa da RC `0.3.1` e RC `0.3.2`).
- **Preservati integralmente:** tutte le pagine (`/` landing, `/demo`, `/dashboard`, `/compare`, `/comparisons`, `/comparisons/[id]`, `/suppliers`, `/reports`, `/settings`, `/pilot`), tutti i componenti UI, i tipi TypeScript (`src/lib/types/`), gli schemi Zod (`src/lib/schemas/api-schemas.ts`) e il client API v1 (`src/lib/api/client.ts`).
- **Esclusi intenzionalmente:** backend, database SQLite, credenziali, file `.env` / `.env.*`, chiavi crittografiche, documenti reali/riservati, corpus QA e checkpoint.

## Modalità Demo (dati esclusivamente sintetici)

L'applicazione è preconfigurata con `NEXT_PUBLIC_DEFAULT_MODE=demo` in `next.config.ts` (non è richiesto alcun file `.env`).
Tutti i dati mostrati in modalità Demo provengono esclusivamente dalle fixture sintetiche presenti in `src/lib/fixtures/` e sono etichettati nell'interfaccia come **"Dati dimostrativi"**.

## Comandi locali

```bash
npm ci
npm run dev        # http://127.0.0.1:3000 (modalità Demo attiva di default)
npm run typecheck  # tsc --noEmit
npm run lint       # eslint .
npm run build      # build di produzione Next.js
```

## Variabili d'ambiente opzionali (senza file `.env` nel repository)

- `NEXT_PUBLIC_DEFAULT_MODE`: `demo` (default) | `live` | `pilot`
- `NEXT_PUBLIC_API_BASE_URL`: URL del backend locale quando si collega una sorgente reale (default codice: `http://127.0.0.1:8000`)

## Linee guida per il redesign su Vercel v0

1. Lavorare sul branch **`redesign/v0`**.
2. Mantenere invariati gli schemi Zod (`src/lib/schemas/api-schemas.ts`), i tipi (`src/lib/types/`), il client API (`src/lib/api/client.ts`) e la separazione esplicita Demo / Live / Pilot.
3. Conservare i `data-testid` esistenti per non compromettere i test E2E Playwright (`tests/procurement-ai.spec.ts`).
4. Non rimuovere l'etichetta `"Dati dimostrativi"` dai dati sintetici e non presentare valori simulati come reali.
5. Non caricare file `.env`, documenti reali, chiavi o credenziali nel repository.
