import { describe, expect, it } from "vitest";
import { isPrivateAddress, parseMetadata } from "@/lib/url-metadata";

describe("protezione SSRF", () => {
  it.each(["127.0.0.1", "10.1.2.3", "192.168.0.5", "172.16.0.1", "169.254.169.254", "::1", "fd00::1", "::ffff:127.0.0.1", "0.0.0.0"])("blocca %s", (ip) => {
    expect(isPrivateAddress(ip)).toBe(true);
  });
  it.each(["93.184.216.34", "8.8.8.8", "2606:4700:4700::1111"])("consente %s", (ip) => {
    expect(isPrivateAddress(ip)).toBe(false);
  });
});

describe("estrazione metadati", () => {
  it("legge Open Graph", () => {
    const html = `<head><title>Fallback</title><meta property="og:title" content="Titolo &amp; più"><meta property="og:site_name" content="La Testata"><meta property="article:published_time" content="2024-03-12T10:00:00Z"></head>`;
    expect(parseMetadata(html, "https://x.example/a")).toMatchObject({ title: "Titolo & più", outlet: "La Testata", publishedOn: "2024-03-12" });
  });
  it("senza metadati usa titolo pagina e dominio", () => {
    expect(parseMetadata("<title>Solo titolo</title>", "https://www.esempio.it/a")).toMatchObject({ title: "Solo titolo", outlet: "esempio.it", publishedOn: "" });
  });
});
