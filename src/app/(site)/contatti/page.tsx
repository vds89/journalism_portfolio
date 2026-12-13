import type { Metadata } from "next";
import { ContactForm } from "@/components/ContactForm";
import { getProfile } from "@/lib/content";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Contatti",
  description: "Scrivi a Ilaria Ferrari per collaborazioni, articoli, podcast e progetti di divulgazione.",
  alternates: { canonical: "/contatti" },
};

export default async function ContactPage() {
  const profile = await getProfile();
  return (
    <div className="narrow">
      <div className="page-head">
        <h1>Contatti</h1>
        <p>Per proposte di collaborazione, articoli, podcast o progetti di divulgazione, scrivimi con il modulo.</p>
      </div>
      <ContactForm fallbackEmail={profile.publicEmail} />
    </div>
  );
}
