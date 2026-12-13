import Link from "next/link";
import { requireAdminPage } from "@/lib/auth";
import { logout } from "../actions";

export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const email = await requireAdminPage();
  return (
    <>
      <header className="admin-bar">
        <div className="wrap">
          <strong>Area riservata</strong>
          <nav aria-label="Area riservata" style={{ display: "flex", gap: "1.1rem", flexWrap: "wrap" }}>
            <Link href="/admin">Riepilogo</Link>
            <Link href="/admin/articoli">Articoli</Link>
            <Link href="/admin/home">Home</Link>
            <Link href="/admin/podcast">Podcast</Link>
            <Link href="/admin/progetti">Progetti</Link>
            <Link href="/admin/profilo">Profilo e contatti</Link>
            <Link href="/admin/account">Account</Link>
            <Link href="/" target="_blank">Vedi il sito</Link>
          </nav>
          <span className="spacer" />
          <span style={{ fontSize: ".9rem" }}>{email}</span>
          <form action={logout}><button type="submit">Esci</button></form>
        </div>
      </header>
      <main className="wrap" style={{ padding: "2rem 0 4rem" }}>{children}</main>
    </>
  );
}
