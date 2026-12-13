import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a href="#contenuto" className="skip">Vai al contenuto</a>
      <SiteHeader />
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
