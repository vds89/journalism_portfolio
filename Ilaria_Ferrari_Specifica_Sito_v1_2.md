# Portfolio di Ilaria Ferrari | Specifica per l’AI

**Stato: v1.2.** Progetto personale; idoneità a Vercel Hobby confermata dal committente. Next.js e Vercel Hobby sono requisiti vincolanti.  
**Fonte:** `Ilaria_Ferrari_Portfolio_Requisiti (1).docx`, risposte, «Altre note» e tre immagini allegate. Fornire anche il DOCX all’AI come riferimento visivo. Le immagini sono riferimenti, non asset da pubblicare; non riusare i testi dimostrativi né dedurre uno stack dai template.

## 1. Obiettivo

Portfolio che Ilaria invia alle **redazioni** per ottenere incarichi. Deve mostrare subito che è **giornalista e divulgatrice** e che offre scrittura, realizzazione di podcast e progetti di divulgazione (es. presentazioni di film e rassegne). Percorso principale: capire cosa offre → vedere lavori reali → contattarla. Indicatore principale: richieste pertinenti e nuove collaborazioni, non il solo traffico.

## 2. Esperienza pubblica

| ID | Requisito |
|---|---|
| R01 | Solo italiano al lancio. Nessuna pagina, traduzione o selettore inglese nel MVP. |
| R02 | Archivio con ricerca per titolo, filtro per testata, ordinamento e paginazione. Nessun tetto applicativo al numero di articoli, anteprime o caricamenti. Dichiarare limiti reali di spazio, traffico e dimensione per file. Il limite della selezione in Home non limita l’archivio. |
| R03 | Area riservata per la sola Ilaria, senza codice. Bozze private, pubblicazione, ritiro e ripristino; dettagli al §4. |
| R04 | Pagina Contatti in italiano con modulo e protezione antispam; invio diretto alla casella personale di Ilaria, senza archivio dei messaggi nel sito. |
| R05 | Pagine pubbliche indicizzabili e fruibili da mobile. Titoli e descrizioni pertinenti, URL stabili, sitemap delle sole pagine pubbliche, anteprime social. Bozze e area riservata non accessibili ai visitatori. |
| R06 | Costo obbligatorio pari a **0 €** per hosting, indirizzo pubblico, database, storage, area riservata e modulo. Solo piani gratuiti non a scadenza, senza upgrade automatici o eccedenze fatturabili. |
| R07 | **Stack e hosting obbligatori: Next.js su Vercel Hobby.** Usare Next.js per sito pubblico e area riservata; distribuire il progetto su Vercel Hobby. Non sostituire framework o hosting senza approvazione esplicita. |

### Home: un percorso, non un elenco di link

1. **Presentazione:** «Ilaria Ferrari, giornalista e divulgatrice», bio breve, ambiti di lavoro e servizi. Rendere visibile il collegamento a Contatti.
2. **Articoli in evidenza:** fino a sei articoli scelti e riordinati da Ilaria. Proposta desktop: due righe da tre; su schermi stretti ridurre le colonne. Non mostrare schede vuote. Collegamento a «Tutti gli articoli».
3. **Podcast:** mostrare il podcast disponibile con copertina, titolo, breve descrizione e link diretti a YouTube e Spotify. La sezione deve poter accogliere altri podcast.
4. **Altri progetti:** selezione di progetti di divulgazione, con titolo, descrizione breve e link se disponibile. La sezione viene dopo Podcast e rimane in Home, senza pagina autonoma finché i contenuti non la giustificano.
5. **Chi sono e Contatti:** collegamenti alla bio estesa e al modulo; non duplicare l’intera biografia in Home.

**Menu:** Articoli · Podcast · Altri progetti · Chi sono · Contatti. Il nome rimanda alla Home. Articoli, Podcast, Chi sono e Contatti hanno una pagina dedicata. «Altri progetti» punta a `/#altri-progetti`.

### Direzione visiva

Rivista editoriale **minimalista**: fondo chiaro, verde o azzurro pastello come accenti, tipografia editoriale leggibile, immagini curate e schede pulite. Dal primo riferimento riprendere la gerarchia della Home; dagli altri, la sobrietà delle schede e delle sezioni. La Home mostra fino a sei articoli; il mockup è solo illustrativo. Evitare effetti decorativi invasivi; mantenere contrasto, focus visibile e navigazione da tastiera.

## 3. Contenuti e pubblicazione

| Entità | Dati e comportamento |
|---|---|
| Articolo | Titolo, testata, tema, immagine con credito e testo alternativo, URL originale se esiste, PDF facoltativo e/o testo inserito a mano. Proposta: data di pubblicazione per l’ordinamento e breve sintesi facoltativa. La scheda mostra chiaramente titolo, testata, immagine e tema. Per ogni articolo con URL originale, il clic principale sulla scheda apre direttamente la pagina dell’articolo sulla testata, con o senza PDF. Per un contenuto senza URL (es. solo stampa o testo originale), usare una pagina interna con il materiale pubblicabile. |
| Podcast | Titolo, descrizione, copertina e URL YouTube/Spotify. Un podcast al lancio; più elementi gestibili in futuro. Link diretti, senza embed come impostazione iniziale. |
| Altro progetto | Titolo, descrizione, immagine e link facoltativi. Proposta: tipologia per distinguere rassegne, presentazioni e altri progetti. |
| Profilo e contatti | Bio breve e lunga, recapiti pubblici approvati e destinatario privato del modulo. Non esporre il destinatario privato nel codice client. |

- **Inserimento articoli:** supportare URL, caricamento PDF e testo manuale. Proposta: suggerire i metadati da URL se disponibili, sempre modificabili; se l’estrazione fallisce, l’inserimento manuale deve funzionare. Non rendere l’estrazione automatica un prerequisito.
- **PDF e paywall:** il caricamento PDF è sempre disponibile in Admin, anche se l’articolo ha già un URL e anche se non è a pagamento. L’allegato è facoltativo: se manca, non mostrare pulsanti vuoti e non cambiare layout, presenza in evidenza o destinazione del clic principale. Se autorizzato e pubblicato, mostrare un link secondario «Leggi il PDF», distinto dal link alla testata e senza annidare link. Un paywall non cambia la destinazione del clic; segnalarlo se noto. Non rendere pubblici PDF, testi o immagini senza autorizzazione verificata.
- **Migrazione:** circa 9–10 articoli, da confermare con l’elenco di Ilaria. Basta un Excel/CSV con titolo, testata, URL, data, tema, immagine/credito, permesso e flag Home. Importazione in bozza o inserimento manuale; niente importatore dedicato come requisito MVP.

## 4. Area riservata e contatti

- **Una sola utenza.** Ilaria crea, modifica, vede in anteprima, pubblica, ritira e ripristina articoli; gestisce immagini, testate, categorie e selezione/ordine della Home. Può aggiungere e aggiornare podcast e progetti, biografia e recapiti. Le modifiche persistono. Nessun flusso di approvazione, pubblicazione programmata o ruoli multipli nel MVP.
- **Protezione:** autenticazione, autorizzazione lato server, credenziali fuori dal codice, verifica tipo/dimensione degli upload e protezione di bozze e relativi allegati. La visibilità in Home non sostituisce lo stato di pubblicazione.
- **Modulo:** nome, email e messaggio. Invio diretto alla casella personale di Ilaria, senza Gmail intermedia obbligatoria e senza salvare i messaggi nel database del sito. Validazione, antispam e stati di invio, conferma ed errore in italiano. Impostare `Reply-To` all’email del visitatore; non usare il suo indirizzo come mittente. Confermare destinatario, informativa e trattamento presso il fornitore prima dell’attivazione pubblica.

## 5. Architettura: Next.js su Vercel

- **Stack obbligatorio:** Next.js con App Router e TypeScript, in un unico progetto. Pagine pubbliche con HTML indicizzabile; area riservata in `/admin`; Route Handlers per operazioni server-side e autorizzazione. Usare il runtime Node.js per le integrazioni che lo richiedono. Tenere credenziali e chiavi riservate nelle variabili d’ambiente di Vercel, mai nel bundle pubblico.
- **Hosting obbligatorio:** Vercel Hobby, con sottodominio gratuito `*.vercel.app`. Usare ambienti di anteprima per i test e tenere le anteprime fuori dall’indice dei motori di ricerca. Account e progetto intestati a Ilaria. Non acquistare un dominio.
- **Vincolo di costo:** usare Vercel Hobby per questo progetto personale. Rispettare le quote gratuite; non attivare Pro, trial a pagamento o eccedenze fatturabili. Se un limite impedisce il lancio, segnalarlo senza cambiare hosting o piano in automatico.
- **Dati, autenticazione e allegati:** valutare Supabase Free per Postgres, Auth e Storage, come servizio esterno a Vercel. Verificare quote, eventuale sospensione per inattività e assenza di addebiti automatici prima di adottarlo. Consentire l’accesso Admin solo all’account di Ilaria; verificare sessione e permessi lato server. Salvare metadati in Postgres e PDF/immagini in Storage, non nel filesystem del deploy. Per i PDF usare un bucket privato, upload autenticato e accesso pubblico mediato da un controllo sullo stato di pubblicazione; non usare URL pubblici permanenti per bozze o allegati ritirati. Verificare che gli upload non transitino per una funzione Vercel se superano i suoi limiti: usare upload diretto autorizzato al servizio di storage. Proposta iniziale: limite PDF di 10 MiB, da verificare con file reali e quote del piano. In caso di quota esaurita, mostrare un errore chiaro senza attivare servizi a pagamento.
- **Email, prima scelta:** [Web3Forms Free](https://web3forms.com/pricing?ref=apptoshi), fino a 250 invii/mese, un destinatario per modulo, honeypot e hCaptcha. Verificare l’indirizzo personale di Ilaria e inviare dal modulo direttamente al servizio via HTTPS, senza SMTP o password Gmail. Il campo `email` imposta il [Reply-To](https://docs.web3forms.com/getting-started/customizations/custom-reply-to). Usare il flusso browser documentato per il piano gratuito. Il fornitore conserva le richieste: verificare condizioni e conservazione prima di abilitarlo. Nessuna copia nel database del sito. Gestire la quota esaurita senza addebiti e senza mostrare conferme false.
- **Alternativa email:** Gmail dedicata come mittente, con recapito alla casella personale, solo se la soluzione gestita non è adatta. Inviare da backend con autenticazione supportata da Google, credenziali lato server, destinatario fisso e antispam; non configurare SMTP nel browser. Verificare la compatibilità del runtime prima di scegliere il trasporto.

## 6. Consegna e criteri di accettazione

- **T01 Home:** italiano soltanto. Presentazione, fino a sei articoli selezionabili e riordinabili, Podcast, poi Altri progetti. Nessuna pagina autonoma per Altri progetti. Nessuno scorrimento orizzontale su mobile.
- **T02 Archivio e PDF:** con più articoli della dimensione di una pagina, verificare ricerca, filtro, ordinamento e paginazione. Testare una scheda in evidenza con PDF e una senza: entrambe aprono l’URL originale con il clic principale. Il PDF autorizzato ha un link separato. Testare URL senza metadati, articolo a pagamento senza PDF e contenuto senza URL.
- **T03 Area riservata:** Ilaria modifica bio e recapiti, pubblica e ritira un articolo, aggiunge podcast e progetti. Le modifiche persistono. Un visitatore non vede bozze o allegati privati; un allegato ritirato non è più accessibile pubblicamente.
- **T04 Contatti:** inviare un messaggio reale alla casella concordata, verificare `Reply-To`, antispam, errore di rete e quota esaurita. Non conservare messaggi nel database del sito.
- **T05 Costo e consegna:** verificare il deploy di Next.js su Vercel Hobby, le quote di ogni servizio, il comportamento al limite e l’assenza di upgrade o eccedenze fatturabili. Consegnare guida Admin, accessi, esportazione dei dati e dei file, procedura di backup e prova di ripristino.

**Prima del lancio:** raccogliere elenco dei 9–10 articoli, selezione Home, materiali autorizzati, bio, recapiti, dati del podcast e progetti; confermare casella personale, informativa e referente per backup e manutenzione. Nessuna data di lancio vincolante.

## 7. Istruzione per il modello AI

Usa questa specifica come base di sviluppo. Prima di scrivere codice, restituisci mappa delle pagine, schema dati, flussi Admin, architettura Next.js su Vercel Hobby a 0 € con quote documentate e piano di test T01–T05. Verifica con un prototipo l’upload PDF, il ritiro degli allegati e il recapito email. Non introdurre l’inglese, una pagina autonoma Altri progetti, un dominio a pagamento o servizi con eccedenze fatturabili. Segnala eventuali incompatibilità senza cambiare requisiti in silenzio. Dopo approvazione, implementa per fasi in ambiente di prova. Non pubblicare, creare account, acquistare servizi o sostituire Next.js e Vercel Hobby senza autorizzazione.
