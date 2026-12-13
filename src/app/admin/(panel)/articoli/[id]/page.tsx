import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleCard } from "@/components/ArticleCard";
import { Flash, type FlashParams } from "@/components/Flash";
import { Uploader } from "@/components/Uploader";
import { UrlField } from "@/components/UrlField";
import { adminGetArticle } from "@/lib/admin-data";
import { toPublicArticle } from "@/lib/public-mapping";
import { publishProblem } from "@/lib/validation";
import { createArticle, saveArticle, setArticleStatus } from "../../../actions";

type Props = { params: Promise<{ id: string }>; searchParams: FlashParams };

export default async function ArticleEditor({ params, searchParams }: Props) {
  const { id } = await params;
  const isNew = id === "nuovo";
  const article = isNew ? null : await adminGetArticle(id);
  if (!isNew && !article) notFound();
  const a = article;
  const problem = a ? publishProblem(a) : null;
  // Anteprima: mostra tutto il materiale caricato, come apparirebbe dopo la conferma dei diritti.
  const preview = a ? toPublicArticle({ ...a, rights_confirmed: true, pdf_visible: Boolean(a.pdf_path) }) : null;

  return (
    <>
      <p><Link href="/admin/articoli">← Articoli</Link></p>
      <h1>{isNew ? "Nuovo articolo" : a?.title}</h1>
      {a && <p><span className={`status ${a.status}`}>{{ draft: "Bozza", published: "Pubblicato", withdrawn: "Ritirato" }[a.status]}</span></p>}
      <Flash searchParams={searchParams} />

      <form action={isNew ? createArticle : saveArticle} className="panel">
        {a && <input type="hidden" name="id" value={a.id} />}
        <UrlField defaultValue={a?.original_url ?? ""} />
        <div className="field"><label htmlFor="title">Titolo</label><input id="title" name="title" type="text" required maxLength={300} defaultValue={a?.title ?? ""} /></div>
        <div className="two">
          <div className="field"><label htmlFor="outlet">Testata</label><input id="outlet" name="outlet" type="text" maxLength={120} defaultValue={a?.outlet ?? ""} /></div>
          <div className="field"><label htmlFor="topic">Tema</label><input id="topic" name="topic" type="text" maxLength={120} defaultValue={a?.topic ?? ""} /></div>
        </div>
        <div className="two">
          <div className="field"><label htmlFor="published_on">Data di pubblicazione</label><input id="published_on" name="published_on" type="date" defaultValue={a?.published_on ?? ""} /><p className="hint">Usata per l’ordinamento. Se vuota, al momento della pubblicazione si usa la data di oggi.</p></div>
          <div className="field check" style={{ alignSelf: "center" }}><input id="paywalled" name="paywalled" type="checkbox" defaultChecked={a?.paywalled ?? false} /><label htmlFor="paywalled">Articolo a pagamento sulla testata (paywall)</label></div>
        </div>
        <div className="field"><label htmlFor="summary">Breve sintesi (facoltativa)</label><textarea id="summary" name="summary" maxLength={600} style={{ minHeight: "5rem" }} defaultValue={a?.summary ?? ""} /></div>
        <div className="field"><label htmlFor="body_text">Testo dell’articolo (facoltativo)</label><textarea id="body_text" name="body_text" maxLength={100000} style={{ minHeight: "12rem" }} defaultValue={a?.body_text ?? ""} /><p className="hint">Obbligatorio solo se non c’è l’URL originale. Separa i paragrafi con una riga vuota.</p></div>
        <div className="two">
          <div className="field"><label htmlFor="image_alt">Testo alternativo dell’immagine</label><input id="image_alt" name="image_alt" type="text" maxLength={300} defaultValue={a?.image_alt ?? ""} /></div>
          <div className="field"><label htmlFor="image_credit">Credito dell’immagine</label><input id="image_credit" name="image_credit" type="text" maxLength={200} defaultValue={a?.image_credit ?? ""} /></div>
        </div>
        <div className="field check"><input id="rights_confirmed" name="rights_confirmed" type="checkbox" defaultChecked={a?.rights_confirmed ?? false} /><label htmlFor="rights_confirmed">Confermo di avere l’autorizzazione a pubblicare l’immagine, il testo e l’eventuale PDF di questo articolo.</label></div>
        {a && (
          <div className="field check"><input id="pdf_visible" name="pdf_visible" type="checkbox" defaultChecked={a.pdf_visible} disabled={!a.pdf_path} /><label htmlFor="pdf_visible">Mostra il link «Leggi il PDF» (richiede un PDF caricato e l’autorizzazione qui sopra)</label></div>
        )}
        <button className="btn" type="submit">{isNew ? "Crea bozza" : "Salva modifiche"}</button>
      </form>

      {a && (
        <>
          <div className="panel">
            <h2>Immagine e PDF</h2>
            <p className="hint">Il PDF è facoltativo e non cambia la destinazione del clic sulla scheda. Resta privato finché non attivi «Mostra il link» e l’articolo non è pubblicato.</p>
            <Uploader kind="article" id={a.id} field="image" label="Immagine di copertina" hasFile={Boolean(a.image_path)} currentUrl={`/media/article/${a.id}?v=${new Date(a.updated_at).getTime()}`} />
            <Uploader kind="article" id={a.id} field="pdf" label="PDF dell’articolo (facoltativo)" hasFile={Boolean(a.pdf_path)} currentUrl={`/files/article/${a.id}`} />
          </div>

          <div className="panel">
            <h2>Pubblicazione</h2>
            {a.status === "published" ? (
              <>
                <p>L’articolo è visibile al pubblico. Ritirandolo, scheda, immagine e PDF non sono più accessibili.</p>
                <form action={setArticleStatus}><input type="hidden" name="id" value={a.id} /><input type="hidden" name="to" value="withdrawn" /><button className="btn secondary" type="submit">Ritira l’articolo</button></form>
              </>
            ) : (
              <>
                <p>{a.status === "withdrawn" ? "L’articolo è ritirato: non è visibile al pubblico." : "L’articolo è una bozza: non è visibile al pubblico."}</p>
                {problem && <p className="alert info">Prima di pubblicare: {problem}</p>}
                <form action={setArticleStatus}><input type="hidden" name="id" value={a.id} /><input type="hidden" name="to" value="published" /><button className="btn" type="submit">{a.status === "withdrawn" ? "Ripristina e pubblica" : "Pubblica"}</button></form>
              </>
            )}
          </div>

          {preview && (
            <div className="panel">
              <h2>Anteprima della scheda</h2>
              <p className="hint">Il clic sul titolo apre {preview.external ? "la pagina della testata" : "una pagina interna del sito"}.</p>
              <div style={{ maxWidth: 360 }}><ArticleCard article={preview} /></div>
            </div>
          )}
        </>
      )}
    </>
  );
}
