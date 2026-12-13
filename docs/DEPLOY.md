# Configurazione e deploy (tutto a 0 €)

Non selezionare mai piani a pagamento, prove Pro o carte di credito. Account e progetti vanno intestati a Ilaria.

## 1. Supabase (piano Free)
1. supabase.com → New project → organizzazione **Free**. Scegli una regione UE (es. Frankfurt).
2. **SQL Editor** → incolla ed esegui **in ordine** `supabase/migrations/0001_init.sql` e `supabase/migrations/0002_hero_image.sql` e `supabase/migrations/0003_show_projects.sql` (si possono rieseguire senza danni). Creano tabelle, RLS, il bucket privato `media` e la colonna per l'immagine di sfondo della Home.
3. **Authentication → Providers → Email**: tieni attivo l'accesso con password; **disattiva "Allow new users to sign up"**.
4. **Authentication → Users → Add user → Create new user**: email di Ilaria + password robusta, spunta "Auto Confirm User".
5. **Project Settings → API**: copia URL, `anon` key e `service_role` key (quest'ultima è segreta).

## 2. Web3Forms (piano Free)
1. web3forms.com → Create your form con la **casella personale di Ilaria** come destinatario; conferma il link ricevuto via email.
2. Nel pannello del form attiva **hCaptcha** e controlla che il campo "Reply-To" sia abilitato (usiamo il campo `email` inviato dal modulo).
3. Copia la **Access Key** (non è un segreto di server, ma il destinatario è legato ad essa).

## 3. Variabili d'ambiente
Vedi `.env.example`. In locale: `.env.local`. Su Vercel: Project → Settings → Environment Variables (Production **e** Preview).

| Variabile | Valore |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | da Supabase → API |
| `SUPABASE_SERVICE_ROLE_KEY` | da Supabase → API (solo server, mai `NEXT_PUBLIC_`) |
| `ADMIN_EMAIL` | email dell'utente creata al punto 1.4 |
| `NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY` | access key Web3Forms |
| `NEXT_PUBLIC_WEB3FORMS_HCAPTCHA` | `true` |
| `NEXT_PUBLIC_SITE_URL` | `https://<progetto>.vercel.app` (opzionale) |

Non impostare `DEMO_DATA` in produzione (viene comunque ignorata).

## 4. Vercel (piano Hobby)
1. vercel.com → accedi con l'account di Ilaria, piano **Hobby**. Importa il repository Git (o `vercel` CLI) → framework Next.js, nessuna impostazione da cambiare.
2. Inserisci le variabili del punto 3, poi **Deploy**. Si ottiene `*.vercel.app`; non acquistare domini.
3. `vercel.json` registra un cron giornaliero su `/api/health`: il traffico quotidiano evita la **pausa per inattività** di Supabase Free (1 settimana). Hobby consente cron con frequenza giornaliera.
4. Le anteprime Vercel sono `noindex` automaticamente (header e `robots.txt`).

## 5. Verifica dopo il deploy
`npm run smoke -- https://<progetto>.vercel.app`, poi la checklist in `docs/VERIFICHE.md` (accesso Admin, upload e ritiro PDF, invio reale del modulo, Reply-To).

## 6. Prima di pubblicare
Controllare contenuti, autorizzazioni (immagini, PDF, testi), bio e recapiti, e rileggere `/privacy` (testo base da validare da Ilaria: titolare, conservazione presso Web3Forms, hCaptcha).
