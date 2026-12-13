# Esportazione, backup e ripristino

Supabase Free **non include backup automatici**: i backup sono responsabilità nostra. Frequenza consigliata: dopo ogni sessione di lavoro importante e comunque ogni mese. Referente: _da indicare prima del lancio_.

## Esportare
Richiede Node.js e `.env.local` con URL e `SUPABASE_SERVICE_ROLE_KEY`.
```powershell
npm run export
```
Crea `backup/<data-ora>/` con `db/*.json` (profilo, articoli, podcast, progetti), `media/` (immagini e PDF, stessa struttura dello storage) e `manifest.json` (conteggi). Conserva la cartella fuori dal repository e fuori da Vercel (es. disco esterno o cloud personale). Contiene anche PDF/bozze non pubblici: non condividerla.

## Ripristinare
1. Crea (o svuota) un progetto Supabase e applica `supabase/migrations/0001_init.sql`.
2. Ricrea l'utente Admin (DEPLOY.md §1.4) e aggiorna le variabili d'ambiente se il progetto è nuovo.
3. `npm run restore -- backup/<cartella>`: carica prima i file, poi le righe (upsert, ripetibile).
4. Controlla il sito e `npm run smoke -- <url>`.

## Prova di ripristino (T05)
Da eseguire con i servizi reali: esporta → crea un secondo progetto Supabase Free (limite 2 progetti attivi) → ripristina → confronta conteggi del `manifest.json` con l'Admin e apri un PDF e un'immagine. _Stato: non ancora eseguita (richiede Supabase)._
