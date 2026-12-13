import { redirect } from "next/navigation";
import { Flash, type FlashParams } from "@/components/Flash";
import { getAdminEmail } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/config";
import { login } from "../actions";

export const dynamic = "force-dynamic";

export default async function LoginPage({ searchParams }: { searchParams: FlashParams }) {
  const configured = isSupabaseConfigured();
  if (configured && (await getAdminEmail())) redirect("/admin");
  return (
    <div className="narrow" style={{ padding: "4rem 0" }}>
      <h1>Area riservata</h1>
      <Flash searchParams={searchParams} />
      {configured ? (
        <form action={login}>
          <div className="field">
            <label htmlFor="email">Email</label>
            <input id="email" name="email" type="email" autoComplete="username" required />
          </div>
          <div className="field">
            <label htmlFor="password">Password</label>
            <input id="password" name="password" type="password" autoComplete="current-password" required />
          </div>
          <button className="btn" type="submit">Accedi</button>
        </form>
      ) : (
        <p className="alert info">
          L’area riservata non è ancora configurata: mancano le variabili d’ambiente di Supabase e ADMIN_EMAIL (vedi docs/DEPLOY.md).
        </p>
      )}
    </div>
  );
}
