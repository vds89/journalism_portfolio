// Ripristina un backup creato da export.mjs in un progetto Supabase con le migrazioni già applicate.
// Uso: npm run restore -- backup/<cartella>
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { BUCKET, TABLES, client } from "./lib.mjs";

const root = process.argv[2];
if (!root) {
  console.error("Indica la cartella del backup: npm run restore -- backup/<cartella>");
  process.exit(1);
}
const db = client();
const mime = { pdf: "application/pdf", jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp" };

async function* walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(full);
    else yield full;
  }
}

// Prima i file, poi le righe: così nessun record punta a un file mancante.
let files = 0;
try {
  for await (const file of walk(path.join(root, "media"))) {
    const key = path.relative(path.join(root, "media"), file).split(path.sep).join("/");
    const ext = key.split(".").pop().toLowerCase();
    const { error } = await db.storage.from(BUCKET).upload(key, await readFile(file), { upsert: true, contentType: mime[ext] });
    if (error) throw new Error(`${key}: ${error.message}`);
    files++;
  }
} catch (e) {
  if (e.code !== "ENOENT") throw e;
}
console.log(`file ripristinati: ${files}`);

for (const table of TABLES) {
  const rows = JSON.parse(await readFile(path.join(root, "db", `${table}.json`), "utf8"));
  if (!rows.length) continue;
  // Le posizioni in Home hanno un indice univoco: si azzerano e si riassegnano dopo l'inserimento.
  const featured = table === "articles" ? rows.map((r) => [r.id, r.featured_position]) : [];
  const clean = table === "articles" ? rows.map((r) => ({ ...r, featured_position: null })) : rows;
  const { error } = await db.from(table).upsert(clean, { onConflict: "id" });
  if (error) throw new Error(`${table}: ${error.message}`);
  for (const [id, pos] of featured.filter(([, p]) => p !== null)) {
    const { error: e2 } = await db.from("articles").update({ featured_position: pos }).eq("id", id);
    if (e2) throw new Error(`articles.featured_position: ${e2.message}`);
  }
  console.log(`tabella ${table}: ${rows.length} righe`);
}
console.log("Ripristino completato.");
