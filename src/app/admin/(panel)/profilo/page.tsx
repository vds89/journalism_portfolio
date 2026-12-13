import { Flash, type FlashParams } from "@/components/Flash";
import { Uploader } from "@/components/Uploader";
import { adminGetProfile } from "@/lib/admin-data";
import { mediaUrl } from "@/lib/public-mapping";
import { saveProfile } from "../../actions";

export default async function ProfileAdmin({ searchParams }: { searchParams: FlashParams }) {
  const p = await adminGetProfile();
  return (
    <>
      <h1>Profilo e contatti</h1>
      <Flash searchParams={searchParams} />
      <form action={saveProfile} className="panel">
        <div className="field"><label htmlFor="headline">Titolo del profilo</label><input id="headline" name="headline" type="text" required maxLength={200} defaultValue={p.headline} /></div>
        <div className="field"><label htmlFor="bio_short">Bio breve (Home)</label><textarea id="bio_short" name="bio_short" maxLength={800} defaultValue={p.bio_short} /></div>
        <div className="field"><label htmlFor="bio_long">Bio estesa (Chi sono)</label><textarea id="bio_long" name="bio_long" maxLength={10000} style={{ minHeight: "14rem" }} defaultValue={p.bio_long} /><p className="hint">Separa i paragrafi con una riga vuota.</p></div>
        <div className="two">
          <div className="field"><label htmlFor="areas">Ambiti di lavoro</label><textarea id="areas" name="areas" maxLength={1000} defaultValue={p.areas} /><p className="hint">Uno per riga.</p></div>
          <div className="field"><label htmlFor="services">Servizi</label><textarea id="services" name="services" maxLength={1000} defaultValue={p.services} /><p className="hint">Uno per riga.</p></div>
        </div>
        <h2>Recapiti pubblici</h2>
        <p className="hint">Compaiono nella pagina Chi sono. L’indirizzo che riceve i messaggi del modulo contatti è configurato presso Web3Forms e non è visibile nel sito.</p>
        <div className="field"><label htmlFor="public_email">Email pubblica (facoltativa)</label><input id="public_email" name="public_email" type="email" defaultValue={p.public_email ?? ""} /></div>
        <div className="two">
          <div className="field"><label htmlFor="linkedin_url">LinkedIn</label><input id="linkedin_url" name="linkedin_url" type="url" defaultValue={p.linkedin_url ?? ""} /></div>
          <div className="field"><label htmlFor="instagram_url">Instagram</label><input id="instagram_url" name="instagram_url" type="url" defaultValue={p.instagram_url ?? ""} /></div>
        </div>
        <div className="field"><label htmlFor="portrait_alt">Testo alternativo della foto</label><input id="portrait_alt" name="portrait_alt" type="text" maxLength={300} defaultValue={p.portrait_alt} /></div>
        <button className="btn" type="submit">Salva profilo</button>
      </form>
      <div className="panel">
        <h2>Immagine di sfondo della presentazione (Home)</h2>
        <p className="hint">Paesaggio o immagine orizzontale, almeno 1600 px di larghezza. Nella Home appare a destra, sfumata verso il testo. Se non ne carichi una, resta uno sfondo a tinta unita.</p>
        <Uploader kind="hero" id="1" field="image" label="Immagine di sfondo" hasFile={Boolean(p.hero_image_path)} currentUrl={mediaUrl("hero", "1", p.updated_at)} />
      </div>
      <div className="panel">
        <h2>Foto per Chi sono</h2>
        <Uploader kind="profile" id="1" field="image" label="Foto" hasFile={Boolean(p.portrait_path)} currentUrl={mediaUrl("profile", "1", p.updated_at)} />
      </div>
    </>
  );
}
