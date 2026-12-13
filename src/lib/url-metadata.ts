import { lookup } from "node:dns/promises";
import { isIP } from "node:net";

export interface PageMetadata {
  title: string;
  outlet: string;
  summary: string;
  publishedOn: string;
}

export function isPrivateAddress(ip: string): boolean {
  const kind = isIP(ip);
  if (kind === 4) {
    const [a, b] = ip.split(".").map(Number);
    return (
      a === 0 || a === 10 || a === 127 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127) || a >= 224
    );
  }
  if (kind === 6) {
    const v = ip.toLowerCase();
    if (v.startsWith("::ffff:")) return isPrivateAddress(v.slice(7));
    return v === "::" || v === "::1" || v.startsWith("fc") || v.startsWith("fd") || v.startsWith("fe8") || v.startsWith("fe9") || v.startsWith("fea") || v.startsWith("feb");
  }
  return true;
}

const decode = (s: string) =>
  s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n))).trim();

function metaContent(html: string, keys: string[]): string {
  for (const key of keys) {
    const re = new RegExp(`<meta[^>]+(?:property|name)=["']${key}["'][^>]*>`, "i");
    const tag = html.match(re)?.[0];
    const content = tag?.match(/content=(?:"([^"]*)"|'([^']*)')/i);
    if (content) return decode(content[1] ?? content[2] ?? "");
  }
  return "";
}

export function parseMetadata(html: string, url: string): PageMetadata {
  const titleTag = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? "";
  const date = metaContent(html, ["article:published_time", "datePublished", "date"]).slice(0, 10);
  let host = "";
  try { host = new URL(url).hostname.replace(/^www\./, ""); } catch { /* ignore */ }
  return {
    title: (metaContent(html, ["og:title", "twitter:title"]) || decode(titleTag)).slice(0, 300),
    outlet: (metaContent(html, ["og:site_name"]) || host).slice(0, 120),
    summary: (metaContent(html, ["og:description", "description", "twitter:description"])).slice(0, 600),
    publishedOn: /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : "",
  };
}

/** Legge i metadati di una pagina pubblica con protezioni anti-SSRF. Lancia in caso di problemi. */
export async function fetchPageMetadata(rawUrl: string): Promise<PageMetadata> {
  let url = new URL(rawUrl);
  for (let hop = 0; hop < 4; hop++) {
    if (url.protocol !== "http:" && url.protocol !== "https:") throw new Error("Protocollo non consentito");
    const host = url.hostname.replace(/^\[|\]$/g, "");
    const addresses = isIP(host) ? [{ address: host }] : await lookup(host, { all: true });
    if (!addresses.length || addresses.some((a) => isPrivateAddress(a.address))) throw new Error("Indirizzo non consentito");

    const res = await fetch(url, {
      redirect: "manual",
      signal: AbortSignal.timeout(6000),
      headers: { "User-Agent": "Mozilla/5.0 (compatible; PortfolioMetadataBot/1.0)", Accept: "text/html" },
    });
    if (res.status >= 300 && res.status < 400 && res.headers.get("location")) {
      url = new URL(res.headers.get("location") as string, url);
      continue;
    }
    if (!res.ok) throw new Error(`Risposta ${res.status}`);
    if (!(res.headers.get("content-type") ?? "").includes("html")) throw new Error("Non è una pagina HTML");
    const reader = res.body?.getReader();
    if (!reader) throw new Error("Corpo mancante");
    let html = "";
    const decoder = new TextDecoder();
    while (html.length < 400_000) {
      const { done, value } = await reader.read();
      if (done) break;
      html += decoder.decode(value, { stream: true });
      if (/<\/head>/i.test(html)) break;
    }
    await reader.cancel().catch(() => undefined);
    return parseMetadata(html, url.toString());
  }
  throw new Error("Troppi reindirizzamenti");
}
