# Portfolio di Ilaria Ferrari

Sito pubblico in italiano + area riservata `/admin`. Next.js (App Router, TypeScript) su Vercel Hobby, Supabase Free (Postgres, Auth, Storage), Web3Forms Free per il modulo contatti. Costo obbligatorio: 0 €.

## Sviluppo

```powershell
npm install
copy .env.example .env.local   # poi compila (vedi docs/DEPLOY.md); con DEMO_DATA=true il sito mostra dati di prova [DEMO] senza Supabase
npm run dev
```

| Comando | Cosa fa |
|---|---|
| `npm run lint` / `npm run typecheck` / `npm test` / `npm run build` | verifiche automatiche |
| `npm run smoke -- <url>` | smoke test di un sito in esecuzione |
| `npm run export` / `npm run restore -- backup/<cartella>` | backup e ripristino (docs/BACKUP.md) |

## Struttura

- `src/app/(site)` pagine pubbliche; `src/app/admin` area riservata e Server Actions (`actions.ts`)
- `src/app/media`, `src/app/files` Route Handler che servono immagini/PDF solo se il contenuto è pubblico e autorizzato
- `src/lib` accesso ai dati, validazione, upload, modulo contatti; `src/proxy.ts` protezione `/admin`
- `supabase/migrations` schema ripetibile (0001 schema, 0002 immagine hero, 0003 interruttore progetti); `scripts/` backup, ripristino, smoke test
- `import/covers-da-caricare` copertine fornite (NON pubblicate: vanno caricate dall'Admin collegandole agli articoli reali)

## Documentazione

- [docs/DEPLOY.md](docs/DEPLOY.md) configurazione servizi e deploy
- [docs/PASSAGGIO_CONSEGNA.md](docs/PASSAGGIO_CONSEGNA.md) cambio credenziali e passaggio degli account a Ilaria
- [docs/GUIDA_ILARIA.md](docs/GUIDA_ILARIA.md) guida all'area riservata
- [docs/BACKUP.md](docs/BACKUP.md) esportazione, backup, ripristino
- [docs/QUOTE.md](docs/QUOTE.md) quote, limiti e comportamento al limite
- [docs/VERIFICHE.md](docs/VERIFICHE.md) stato dei criteri T01–T05
