# Stato delle verifiche (T01–T05)

Legenda: ✅ verificato · 🟡 implementato, non verificato con il servizio reale · ⛔ bloccato da account/servizio.

## Automatiche (lint, typecheck, 45 test, build): ✅
Eseguite il 13/12/2026: `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`. Smoke locale (`npm run smoke`, dati DEMO): ✅.

| Criterio | Cosa è coperto | Stato |
|---|---|---|
| T01 Home | Ordine sezioni, ≤ 6 articoli, nessuna pagina «Altri progetti», nessuno scroll orizzontale a 360/768/1280 px (browser reale, dati DEMO), solo italiano | ✅ (con dati DEMO) |
| T01 | Selezione e riordino in Home da Admin (indice univoco 1–6 in DB) | ✅ verificato su Vercel + Supabase (13/12/2026, checklist manuale) |
| T02 Archivio | Ricerca, filtro testata, ordinamento, paginazione oltre la prima pagina (23 articoli DEMO, 9 per pagina) | ✅ test + browser |
| T02 Schede | Con/senza PDF: clic principale alla testata, link PDF separato e non annidato; paywall senza PDF; contenuto senza URL → pagina interna; PDF non autorizzato/non visibile → nessun pulsante | ✅ test |
| T02 | «URL senza metadati» (estrazione fallita → inserimento manuale) | ✅ parser testato; 🟡 fetch reale |
| T03 Admin | Accesso negato senza sessione (redirect 307, 404 su file) | ✅ locale |
| T03 | Login, persistenza bio/recapiti, pubblica/ritira/ripristina, podcast, progetti | ✅ verificato su Vercel + Supabase (13/12/2026) |
| T03 | Bozza/PDF privati e PDF ritirato non accessibili (anche con link precedente: il PDF è servito dal sito con controllo a ogni richiesta, `no-store`, nessun URL pubblico permanente) | ✅ verificato end-to-end il 13/12/2026: bozza 404, pubblicato accessibile, ritirato 404 sullo stesso link, file falsi/oltre 10 MB rifiutati |
| T04 Contatti | Validazione, honeypot, captcha obbligatorio, errore di rete, quota (429), «non configurato», nessun successo senza `success:true` (test con fetch simulato) | ✅ test |
| T04 | Recapito reale, Reply-To, hCaptcha reale | ✅ verificato dal committente il 13/12/2026 (messaggio reale ricevuto) |
| T05 | Quote documentate (docs/QUOTE.md), export/restore pronti | ✅ documentazione; 🟡 script non provati |
| T05 | Deploy su Vercel Hobby, prova di ripristino | ⛔ serve Vercel/Supabase |

## Checklist con servizi reali (punti 1-5 eseguiti il 13/12/2026; punto 6 eseguito il 13/12/2026; resta il 7)
1. Login Admin con l'utente di Ilaria; un secondo utente Supabase (se creato) viene rifiutato.
2. Crea bozza → non compare in `/articoli` né in sitemap; apri `/files/article/<id>` e `/media/article/<id>` da finestra anonima → 404.
3. Carica PDF e immagine, conferma autorizzazione, pubblica, attiva PDF → link «Leggi il PDF» funziona in finestra anonima.
4. Ritira → lo stesso link PDF risponde 404; ripristina.
5. Carica un file `.exe` rinominato `.pdf` → rifiutato; PDF > 10 MiB → rifiutato.
6. Modulo contatti: messaggio reale → arriva alla casella di Ilaria con Reply-To del visitatore.
7. `npm run export` → `npm run restore` su progetto di prova → conteggi uguali.


