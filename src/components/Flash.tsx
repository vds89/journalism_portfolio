export type FlashParams = Promise<Record<string, string | string[] | undefined>>;

export async function Flash({ searchParams }: { searchParams: FlashParams }) {
  const sp = await searchParams;
  const pick = (k: string) => { const v = sp[k]; return (Array.isArray(v) ? v[0] : v) || null; };
  const ok = pick("ok");
  const err = pick("err");
  return (
    <div role="status" aria-live="polite">
      {ok && <p className="alert ok">{ok}</p>}
      {err && <p className="alert err" role="alert">{err}</p>}
    </div>
  );
}
