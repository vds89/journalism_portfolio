# Passaggio di consegna: dalle credenziali di prova a quelle di Ilaria

Cosa cambiare, dove e in che ordine per far entrare Ilaria in Admin con le sue credenziali e per consegnarle account e servizi.

## Come funziona l'accesso (per capire cosa si cambia)

L'accesso all'area `/admin` richiede **due cose insieme**:

1. un **utente in Supabase Auth** (email + password), e
2. la variabile **`ADMIN_EMAIL`** su Vercel uguale all'email di quell'utente.

Se l'email non coincide con `ADMIN_EMAIL`, il login viene rifiutato anche con password corretta. Nel codice non ci sono credenziali: cambiano solo i valori in Supabase e Vercel.

## 1. Cambiare l'utente Admin (in quest'ordine)

1. **Crea l'utente di Ilaria.** Supabase → Authentication → Users → Add user → Create new user.
   - Email: quella di Ilaria. Password provvisoria robusta (almeno 12 caratteri, con maiuscole, minuscole, numeri e simboli). Spunta **Auto Confirm User**.
2. **Aggiorna `ADMIN_EMAIL`.** Vercel → Project → Settings → Environment Variables → `ADMIN_EMAIL` = email di Ilaria, per **Production e Preview**. Poi **Redeploy** (le variabili si applicano solo ai nuovi deploy).
3. **Verifica il login di Ilaria.** `https://<sito>/admin/login` con email e password provvisoria.
4. **Cambio password.** Appena entrata, Ilaria apre **Account** (menu in alto in Admin), inserisce la password provvisoria e ne sceglie una sua. Ti dice solo "fatto", mai la password.
5. **Elimina l'utente di prova.** Supabase → Authentication → Users → il tuo utente → Delete user. Dopo il passo 2 non può più entrare, ma eliminalo comunque.
6. **Locale.** Se hai un `.env.local` con il tuo `ADMIN_EMAIL`, aggiornalo o cancellalo: non va condiviso né committato.

Password dimenticata: Supabase → Authentication → Users → utente → imposta una nuova password provvisoria. Poi Ilaria la cambia da Admin → Account.

## 2. Modulo contatti (Web3Forms)

Il destinatario dei messaggi è legato alla **Access Key**. Se per le prove hai usato la tua casella:

1. Crea un nuovo form su web3forms.com con la **casella personale di Ilaria** come destinatario e conferma il link ricevuto via email. Attiva hCaptcha.
2. Su Vercel sostituisci `NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY` con la nuova chiave (Production e Preview) e fai **Redeploy**.
3. Invia un messaggio di prova da `/contatti`: deve arrivare a Ilaria, con "Rispondi" verso l'email inserita nel modulo.
4. Elimina il vecchio form dal tuo account Web3Forms.

## 3. Contenuti e recapiti

- Elimina articoli, podcast, progetti e file di prova (Admin → Articoli: ritira ed elimina; stesso per Podcast e Progetti).
- Admin → **Profilo e contatti**: bio, servizi, ambiti, **email pubblica** (se vuota non compare nulla), LinkedIn, Instagram, foto e immagine di sfondo. Controlla che non ci sia il tuo indirizzo.
- Rileggi `/privacy` con Ilaria: titolare, recapito, conservazione presso Web3Forms.

## 4. Proprietà degli account (la specifica prevede account intestati a Ilaria)

Valuta con lei se trasferire o ricreare ciascun servizio con il suo account. Le funzioni di trasferimento vanno verificate sulle dashboard prima di usarle.

| Servizio | Cosa fare |
|---|---|
| **GitHub** (repository) | Trasferisci il repository al suo account o aggiungila come proprietaria (Settings → Danger Zone → Transfer). Vercel si ricollega al repository. |
| **Vercel** (Hobby) | Il progetto è nel tuo account Hobby. Per intestarlo a lei: Settings → General → Transfer Project verso il suo account Hobby, oppure ricrea il progetto sul suo account importando il repository e reinserendo le variabili. Non attivare Pro né trial. |
| **Supabase** (Free) | Il progetto è nella tua organizzazione. Trasferiscilo a una sua organizzazione Free (Organization/Project Settings → Transfer project), oppure crealo da zero nel suo account, applica le migrazioni 0001–0003 e ripristina un backup (`docs/BACKUP.md`). |
| **Web3Forms** | Il form va sull'account/email di Ilaria (sezione 2). |

Dopo ogni trasferimento di Vercel o Supabase ricontrolla le variabili d'ambiente e rifai il deploy.

## 5. Elenco variabili su Vercel dopo la consegna

| Variabile | Valore | Da aggiornare? |
|---|---|---|
| `ADMIN_EMAIL` | email di Ilaria | **Sì** |
| `NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY` | chiave del form di Ilaria | **Sì** (se il form era tuo) |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` | progetto Supabase | Solo se cambia progetto o account Supabase |
| `NEXT_PUBLIC_WEB3FORMS_HCAPTCHA` | `true` | No |
| `NEXT_PUBLIC_SITE_URL` | URL pubblico | Solo se cambia l'URL |

La `SUPABASE_SERVICE_ROLE_KEY` dà pieno accesso ai dati: non incollarla in chat, email o nel repository. Se è stata condivisa per errore, rigenerala in Supabase → Project Settings → API e aggiornala su Vercel.

## 6. Controllo finale (con Ilaria)

- [ ] Login Admin con le **sue** credenziali; il tuo utente non entra più.
- [ ] Cambio password riuscito da Admin → Account.
- [ ] Messaggio di prova dal modulo ricevuto nella **sua** casella, con Reply-To corretto.
- [ ] Nessun contenuto di prova online; Home, Archivio e Chi sono mostrano solo materiali autorizzati.
- [ ] Referente e frequenza per il backup concordati (`docs/BACKUP.md`) e prova di ripristino eseguita (T05).
- [ ] Guida Admin consegnata (`docs/GUIDA_ILARIA.md`).
