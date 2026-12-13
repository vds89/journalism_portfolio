import { describe, expect, it, vi } from "vitest";
import { submitContact, validateContact } from "@/lib/contact";

const valid = { name: "Mario Rossi", email: "mario@example.com", message: "Vorrei proporre una collaborazione.", captcha: "tok" };
const json = (status: number, body: unknown) => vi.fn(async () => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } }));

describe("T04 modulo contatti", () => {
  it("non dichiara successo se non configurato", async () => {
    const f = vi.fn();
    const r = await submitContact(valid, { accessKey: undefined, captchaRequired: true, fetchImpl: f as never });
    expect(r).toMatchObject({ ok: false, kind: "not_configured" });
    expect(f).not.toHaveBeenCalled();
  });

  it("valida i campi in italiano", () => {
    const { fields } = validateContact({ name: "", email: "x", message: "ciao" });
    expect(fields.name).toBeDefined();
    expect(fields.email).toMatch(/email/);
    expect(fields.message).toMatch(/breve/);
  });

  it("invia con email del visitatore (Reply-To) e conferma solo su success=true", async () => {
    const f = json(200, { success: true });
    const r = await submitContact(valid, { accessKey: "KEY", captchaRequired: true, fetchImpl: f as never });
    expect(r).toEqual({ ok: true });
    const call = f.mock.calls[0] as unknown as [string, RequestInit];
    expect(call[0]).toBe("https://api.web3forms.com/submit");
    const body = JSON.parse(String(call[1].body));
    expect(body).toMatchObject({ access_key: "KEY", email: "mario@example.com", name: "Mario Rossi", "h-captcha-response": "tok" });
  });

  it("non conferma se il servizio risponde 200 senza success", async () => {
    const r = await submitContact(valid, { accessKey: "KEY", captchaRequired: true, fetchImpl: json(200, { success: false, message: "boh" }) as never });
    expect(r).toMatchObject({ ok: false, kind: "rejected" });
  });

  it("gestisce quota esaurita (429)", async () => {
    const r = await submitContact(valid, { accessKey: "KEY", captchaRequired: true, fetchImpl: json(429, { success: false }) as never });
    expect(r).toMatchObject({ ok: false, kind: "quota" });
  });

  it("gestisce errore di rete", async () => {
    const f = vi.fn(async () => { throw new TypeError("network"); });
    const r = await submitContact(valid, { accessKey: "KEY", captchaRequired: true, fetchImpl: f as never });
    expect(r).toMatchObject({ ok: false, kind: "network" });
  });

  it("antispam: honeypot e captcha mancante bloccano l’invio", async () => {
    const f = vi.fn();
    expect(await submitContact({ ...valid, botcheck: "x" }, { accessKey: "KEY", captchaRequired: true, fetchImpl: f as never })).toMatchObject({ ok: false });
    expect(await submitContact({ ...valid, captcha: "" }, { accessKey: "KEY", captchaRequired: true, fetchImpl: f as never })).toMatchObject({ ok: false, kind: "captcha" });
    expect(f).not.toHaveBeenCalled();
  });
});
