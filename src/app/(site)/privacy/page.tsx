import type { Metadata } from "next";
import { getProfile } from "@/lib/content";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Informativa privacy", alternates: { canonical: "/privacy" } };

export default async function PrivacyPage() {
  const p = await getProfile();
  return (
    <div className="narrow prose">
      <div className="page-head"><h1>Informativa privacy</h1></div>
      <h2>Titolare</h2>
      <p>Ilaria Ferrari{p.publicEmail ? ` (${p.publicEmail})` : ""}.</p>
      <h2>Modulo contatti</h2>
      <p>Se usi il modulo, nome, indirizzo email e messaggio vengono inviati direttamente al servizio Web3Forms, che li recapita alla casella email personale della titolare. Il sito non salva i messaggi nel proprio database. Il fornitore può conservare le richieste per il periodo previsto dalle proprie condizioni. Usiamo i dati solo per risponderti. La verifica anti-spam è fornita da hCaptcha.</p>
      <h2>Dati di navigazione</h2>
      <p>Il sito non usa cookie di profilazione né strumenti di analisi. L’hosting (Vercel) può trattare dati tecnici come l’indirizzo IP per erogare il servizio e garantirne la sicurezza.</p>
      <h2>I tuoi diritti</h2>
      <p>Puoi chiedere accesso, rettifica o cancellazione dei tuoi dati scrivendo alla titolare.</p>
    </div>
  );
}
