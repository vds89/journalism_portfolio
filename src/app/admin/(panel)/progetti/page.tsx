import Link from "next/link";
import { Flash, type FlashParams } from "@/components/Flash";
import { adminGetProfile, adminListProjects } from "@/lib/admin-data";
import { deleteProject, setProjectsVisible } from "../../actions";

export default async function ProjectsAdmin({ searchParams }: { searchParams: FlashParams }) {
  const [items, profile] = await Promise.all([adminListProjects(), adminGetProfile()]);
  const visible = profile.show_projects !== false;
  return (
    <>
      <div className="section-head"><h1>Altri progetti</h1><Link className="btn" href="/admin/progetti/nuovo">Nuovo progetto</Link></div>
      <Flash searchParams={searchParams} />
      <div className="panel">
        <h2>Sezione nel sito</h2>
        <p>
          La sezione «Altri progetti» è <strong>{visible ? "visibile" : "nascosta"}</strong> nella Home{visible ? "" : " e nel menu"}.
          {" "}Nascondila se al momento non ci sono progetti da mostrare: i progetti restano salvati e potrai riattivarla in qualsiasi momento.
        </p>
        <form action={setProjectsVisible}>
          <input type="hidden" name="show" value={visible ? "0" : "1"} />
          <button className={`btn ${visible ? "secondary" : ""}`} type="submit">{visible ? "Nascondi la sezione dal sito" : "Mostra la sezione nel sito"}</button>
        </form>
      </div>
      {items.length === 0 ? <p className="empty">Nessun progetto.</p> : (
        <ul>
          {items.map((p) => (
            <li key={p.id} style={{ marginBottom: ".8rem" }}>
              <Link href={`/admin/progetti/${p.id}`}>{p.title}</Link> <span className={`status ${p.published ? "published" : "draft"}`}>{p.published ? "Pubblicato" : "Bozza"}</span>
              <form action={deleteProject} style={{ display: "inline", marginLeft: ".5rem" }}><input type="hidden" name="id" value={p.id} /><button className="btn small danger" type="submit">Elimina</button></form>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
