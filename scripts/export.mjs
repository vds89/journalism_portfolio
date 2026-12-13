// Esporta database (JSON) e file (bucket "media") in backup/<data>/.
// Uso: npm run export
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { BUCKET, TABLES, client, listAll } from "./lib.mjs";

const db = client();
const stamp = new Date().toISOString().replace(/[:.]/g, "-");
const root = path.join("backup", stamp);
await mkdir(path.join(root, "db"), { recursive: true });

const manifest = { createdAt: new Date().toISOString(), tables: {}, files: 0 };
for (const table of TABLES) {
  const { data, error } = await db.from(table).select("*");
  if (error) throw new Error(`${table}: ${error.message}`);
  await writeFile(path.join(root, "db", `${table}.json`), JSON.stringify(data, null, 2));
  manifest.tables[table] = data.length;
  console.log(`tabella ${table}: ${data.length} righe`);
}

const storage = db.storage.from(BUCKET);
for (const file of await listAll(storage)) {
  const { data, error } = await storage.download(file);
  if (error) throw new Error(`${file}: ${error.message}`);
  const target = path.join(root, "media", ...file.split("/"));
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, Buffer.from(await data.arrayBuffer()));
  manifest.files++;
}
console.log(`file scaricati: ${manifest.files}`);
await writeFile(path.join(root, "manifest.json"), JSON.stringify(manifest, null, 2));
console.log(`Backup completato in ${root}`);
