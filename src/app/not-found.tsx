import Link from "next/link";

export default function NotFound() {
  return (
    <div className="narrow" style={{ padding: "5rem 0" }}>
      <h1>Pagina non trovata</h1>
      <p>La pagina cercata non esiste o non è più disponibile.</p>
      <p><Link className="btn" href="/">Torna alla Home</Link></p>
    </div>
  );
}
