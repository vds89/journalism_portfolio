import "server-only";
import { redirect } from "next/navigation";
import { isSupabaseConfigured } from "./config";
import { sessionClient } from "./supabase-server";

export function isAdminEmail(email: string | null | undefined) {
  const allowed = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  return Boolean(allowed && email && email.trim().toLowerCase() === allowed);
}

/** Restituisce l'email dell'amministratrice autenticata, altrimenti null. Verifica il token presso Supabase. */
export async function getAdminEmail(): Promise<string | null> {
  if (!isSupabaseConfigured()) return null;
  const supabase = await sessionClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user || !isAdminEmail(data.user.email)) return null;
  return data.user.email ?? null;
}

/** Per pagine Admin: reindirizza al login se non autorizzata. */
export async function requireAdminPage(): Promise<string> {
  const email = await getAdminEmail();
  if (!email) redirect("/admin/login");
  return email;
}

/** Per Server Actions e Route Handler: lancia se non autorizzata. */
export async function requireAdminAction(): Promise<string> {
  const email = await getAdminEmail();
  if (!email) throw new Error("Non autorizzato");
  return email;
}

