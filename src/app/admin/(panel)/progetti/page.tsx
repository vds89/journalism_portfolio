import Link from "next/link";
import { Flash, type FlashParams } from "@/components/Flash";
import { adminListProjects } from "@/lib/admin-data";
import { deleteProject } from "../../actions";

export default async function ProjectsAdmin({ searchParams }: { searchParams: FlashParams }) {
  const items = await adminListProjects();
  return (
    <>
      <div className="section-head"><h1>Altri progetti</h1><Link className="btn" href="/admin/progetti/nuovo">Nuovo progetto</Link></div>
      <Flash searchParams={searchParams} />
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
