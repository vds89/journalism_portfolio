export const WEB3FORMS_ENDPOINT = "https://api.web3forms.com/submit";

export interface ContactInput {
  name: string;
  email: string;
  message: string;
  botcheck?: string;
  captcha?: string;
}

export type ContactResult =
  | { ok: true }
  | { ok: false; kind: "not_configured" | "validation" | "captcha" | "quota" | "network" | "rejected"; message: string; fields?: Partial<Record<"name" | "email" | "message", string>> };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateContact(input: ContactInput) {
  const fields: Partial<Record<"name" | "email" | "message", string>> = {};
  const name = input.name.trim();
  const email = input.email.trim();
  const message = input.message.trim();
  if (name.length < 2) fields.name = "Inserisci il tuo nome.";
  else if (name.length > 100) fields.name = "Il nome è troppo lungo (massimo 100 caratteri).";
  if (!EMAIL_RE.test(email) || email.length > 200) fields.email = "Inserisci un indirizzo email valido.";
  if (message.length < 10) fields.message = "Il messaggio è troppo breve (almeno 10 caratteri).";
  else if (message.length > 5000) fields.message = "Il messaggio è troppo lungo (massimo 5000 caratteri).";
  return { fields, clean: { name, email, message } };
}

/**
 * Invia il messaggio direttamente a Web3Forms (flusso browser del piano gratuito).
 * Restituisce `ok: true` solo se il servizio conferma esplicitamente l'invio.
 */
export async function submitContact(
  input: ContactInput,
  opts: { accessKey: string | undefined; captchaRequired: boolean; fetchImpl?: typeof fetch },
): Promise<ContactResult> {
  if (!opts.accessKey) {
    return { ok: false, kind: "not_configured", message: "Il modulo non è ancora attivo. Riprova più tardi." };
  }
  const { fields, clean } = validateContact(input);
  if (Object.keys(fields).length) {
    return { ok: false, kind: "validation", message: "Controlla i campi evidenziati.", fields };
  }
  if (input.botcheck) {
    return { ok: false, kind: "rejected", message: "Messaggio non inviato." };
  }
  if (opts.captchaRequired && !input.captcha) {
    return { ok: false, kind: "captcha", message: "Completa la verifica anti-spam e riprova." };
  }
  const doFetch = opts.fetchImpl ?? fetch;
  try {
    const res = await doFetch(WEB3FORMS_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        access_key: opts.accessKey,
        subject: "Nuovo messaggio dal portfolio di Ilaria Ferrari",
        from_name: "Portfolio Ilaria Ferrari",
        name: clean.name,
        email: clean.email, // Web3Forms lo usa come Reply-To
        message: clean.message,
        botcheck: "",
        ...(input.captcha ? { "h-captcha-response": input.captcha } : {}),
      }),
    });
    let data: { success?: boolean; message?: string } = {};
    try {
      data = await res.json();
    } catch {
      /* risposta non JSON: trattata come errore */
    }
    if (res.ok && data.success === true) return { ok: true };
    if (res.status === 429 || /limit|quota|exceed/i.test(data.message ?? "")) {
      return {
        ok: false, kind: "quota",
        message: "Al momento non è possibile inviare messaggi dal sito. Riprova tra qualche giorno oppure scrivi direttamente all’indirizzo indicato nella pagina Chi sono.",
      };
    }
    if (/captcha/i.test(data.message ?? "")) {
      return { ok: false, kind: "captcha", message: "Verifica anti-spam non superata. Riprova." };
    }
    return { ok: false, kind: "rejected", message: "Il messaggio non è stato inviato. Riprova tra poco." };
  } catch {
    return { ok: false, kind: "network", message: "Connessione non riuscita: il messaggio non è stato inviato. Controlla la rete e riprova." };
  }
}
