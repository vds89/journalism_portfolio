import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { getProfile } from "@/lib/content";

export const dynamic = "force-dynamic";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const showProjects = await getProfile().then((p) => p.showProjects).catch(() => true);
  return (
    <>
      <a href="#contenuto" className="skip">Vai al contenuto</a>
      <SiteHeader showProjects={showProjects} />
      <main id="contenuto" tabIndex={-1}>{children}</main>
      <footer className="site-footer">
        <div className="wrap">
          <span>© {new Date().getFullYear()} Ilaria Ferrari</span>
          <nav aria-label="Piè di pagina">
            <Link href="/contatti">Contatti</Link> · <Link href="/privacy">Informativa privacy</Link>
          </nav>
        </div>
      </footer>
    </>
  );
}
