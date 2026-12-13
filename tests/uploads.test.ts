import { describe, expect, it } from "vitest";
import { checkUploadedContent, checkUploadRequest, sniffType } from "@/lib/uploads";

const pdf = new TextEncoder().encode("%PDF-1.7\n...");
const png = Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0]);
const jpg = Uint8Array.from([0xff, 0xd8, 0xff, 0xe0]);
const webp = new TextEncoder().encode("RIFF\0\0\0\0WEBPVP8 ");
const exe = Uint8Array.from([0x4d, 0x5a, 0x90, 0x00]);

describe("upload", () => {
  it("riconosce i tipi dai primi byte", () => {
    expect(sniffType(pdf)).toBe("application/pdf");
    expect(sniffType(png)).toBe("image/png");
    expect(sniffType(jpg)).toBe("image/jpeg");
    expect(sniffType(webp)).toBe("image/webp");
    expect(sniffType(exe)).toBeNull();
  });
  it("rifiuta un file con estensione falsa", () => {
    expect(checkUploadedContent("pdf", exe)).toMatch(/non è un file valido/);
    expect(checkUploadedContent("pdf", png)).toMatch(/non è un file valido/);
    expect(checkUploadedContent("image", pdf)).toMatch(/non è un file valido/);
    expect(checkUploadedContent("pdf", pdf)).toBeNull();
  });
  it("applica i limiti di dimensione e tipo", () => {
    expect(checkUploadRequest("pdf", "application/pdf", 10 * 1024 * 1024)).toBeNull();
    expect(checkUploadRequest("pdf", "application/pdf", 10 * 1024 * 1024 + 1)).toMatch(/limite/);
    expect(checkUploadRequest("pdf", "text/html", 100)).toMatch(/Formato/);
    expect(checkUploadRequest("image", "image/png", 5 * 1024 * 1024 + 1)).toMatch(/limite/);
    expect(checkUploadRequest("image", "image/png", 0)).toMatch(/vuoto/);
  });
  it("controlla la dimensione reale del contenuto", () => {
    const big = new Uint8Array(10 * 1024 * 1024 + 1);
    big.set(pdf);
    expect(checkUploadedContent("pdf", big)).toMatch(/limite/);
  });
});
