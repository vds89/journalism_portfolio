import { IMAGE_MAX_BYTES, PDF_MAX_BYTES } from "./types";

export type UploadField = "image" | "pdf";
export const ALLOWED = {
  image: { types: ["image/jpeg", "image/png", "image/webp"], max: IMAGE_MAX_BYTES, label: "JPEG, PNG o WebP fino a 5 MB" },
  pdf: { types: ["application/pdf"], max: PDF_MAX_BYTES, label: "PDF fino a 10 MB" },
} as const;

const EXT: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "application/pdf": "pdf" };
export const extensionFor = (type: string) => EXT[type];

export function checkUploadRequest(field: UploadField, contentType: string, size: number): string | null {
  const rule = ALLOWED[field];
  if (!(rule.types as readonly string[]).includes(contentType)) return `Formato non consentito. Ammessi: ${rule.label}.`;
  if (!Number.isFinite(size) || size <= 0) return "Il file è vuoto.";
  if (size > rule.max) return `Il file supera il limite (${rule.label}).`;
  return null;
}

/** Riconosce il tipo reale dai primi byte, indipendentemente da estensione e Content-Type dichiarato. */
export function sniffType(bytes: Uint8Array): string | null {
  const startsWith = (sig: number[], offset = 0) => sig.every((b, i) => bytes[offset + i] === b);
  if (startsWith([0x25, 0x50, 0x44, 0x46, 0x2d])) return "application/pdf"; // %PDF-
  if (startsWith([0xff, 0xd8, 0xff])) return "image/jpeg";
  if (startsWith([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return "image/png";
  if (startsWith([0x52, 0x49, 0x46, 0x46]) && startsWith([0x57, 0x45, 0x42, 0x50], 8)) return "image/webp";
  return null;
}

export function checkUploadedContent(field: UploadField, bytes: Uint8Array): string | null {
  const rule = ALLOWED[field];
  if (bytes.byteLength > rule.max) return `Il file supera il limite (${rule.label}).`;
  const real = sniffType(bytes);
  if (!real || !(rule.types as readonly string[]).includes(real)) return `Il contenuto non è un file valido. Ammessi: ${rule.label}.`;
  return null;
}
