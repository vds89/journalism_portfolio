# Quote, limiti e comportamento al limite

Fonti ufficiali consultate il 13/12/2026: supabase.com/pricing, vercel.com/docs/plans/hobby, web3forms.com/pricing. Riverificare prima del lancio: i piani cambiano.

| Servizio (piano gratuito) | Limiti rilevanti | Al raggiungimento del limite |
|---|---|---|
| **Vercel Hobby** | 100 GB Fast Data Transfer, 1M richieste CDN e 1M invocazioni funzione al mese, 4 CPU-ore, 100 deploy/giorno, cron giornalieri | Nessun addebito: l'uso resta bloccato finché non passano 30 giorni dall'esaurimento (doc Vercel). Non fare upgrade a Pro. |
| **Supabase Free** | 500 MB database, **1 GB storage file**, 5 GB egress, 50.000 utenti attivi, max 2 progetti attivi; **pausa dopo 1 settimana di inattività** | Il piano Free non ha addebiti automatici. Superata la quota, upload/lettura possono essere limitati (verificare il messaggio in Dashboard → Usage). L'app mostra un errore chiaro e non attiva nulla a pagamento. Il cron giornaliero evita la pausa. |
| **Web3Forms Free** | 250 invii/mese, 1 destinatario, storico 30 giorni, hCaptcha/honeypot inclusi | Il modulo mostra «non è possibile inviare messaggi al momento» e indica di usare l'email pubblica (se impostata). Nessun messaggio di successo falso. |

## Limiti applicativi
- PDF max 10 MiB, immagini max 5 MiB (il bucket applica comunque 10 MiB e solo PDF/JPEG/PNG/WebP).
- Nessun limite al numero di articoli in archivio (9 per pagina); in Home al massimo 6.
- Stima: ~10 articoli con un PDF da 2 MB e un'immagine da 300 KB occupano ~25 MB, molto sotto 1 GB. I PDF passano dalla funzione Vercel solo in lettura (download, non upload): upload diretto a Supabase con URL firmato.
- Il traffico dei PDF/immagini conta su Vercel e su Supabase (egress 5 GB): per un sito da portfolio è ampiamente sufficiente; controllare Usage una volta al mese.
