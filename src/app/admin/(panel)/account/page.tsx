import { Flash, type FlashParams } from "@/components/Flash";
import { getAdminEmail } from "@/lib/auth";
import { PASSWORD_MIN } from "@/lib/validation";
import { changePassword } from "../../actions";

export default async function AccountPage({ searchParams }: { searchParams: FlashParams }) {
  const email = await getAdminEmail();
  return (
    <>
      <h1>Il mio account</h1>
      <Flash searchParams={searchParams} />
      <p>Accesso come <strong>{email}</strong>.</p>
      <form action={changePassword} className="panel" style={{ maxWidth: 480 }}>
        <h2>Cambia password</h2>
        <input type="text" name="username" value={email ?? ""} autoComplete="username" readOnly hidden />
        <div className="field"><label htmlFor="current">Password attuale</label><input id="current" name="current" type="password" autoComplete="current-password" required /></div>
        <div className="field"><label htmlFor="next">Nuova password</label><input id="next" name="next" type="password" autoComplete="new-password" minLength={PASSWORD_MIN} required /><p className="hint">Almeno {PASSWORD_MIN} caratteri, con maiuscole, minuscole, numeri e simboli.</p></div>
        <div className="field"><label htmlFor="confirm">Ripeti la nuova password</label><input id="confirm" name="confirm" type="password" autoComplete="new-password" minLength={PASSWORD_MIN} required /></div>
        <button className="btn" type="submit">Cambia password</button>
      </form>
    </>
  );
}
