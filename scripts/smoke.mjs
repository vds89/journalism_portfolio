// Smoke test contro un sito già in esecuzione. Uso: npm run smoke -- https://nome.vercel.app
const base = (process.argv[2] ?? "http://localhost:3000").replace(/\/$/, "");
let failed = 0;
const check = (name, ok, extra = "") => {
  console.log(`${ok ? "OK  " : "FAIL"} ${name}${extra ? " — " + extra : ""}`);
  if (!ok) failed++;
};
const get = (p, init) => fetch(base + p, { redirect: "manual", ...init });

for (const p of ["/", "/articoli", "/podcast", "/chi-sono", "/contatti", "/privacy", "/sitemap.xml", "/robots.txt"]) {
  const r = await get(p);
  check(`GET ${p}`, r.status === 200, String(r.status));
}
const home = await (await get("/")).text();
const order = ["in-evidenza", "podcast", "progetti"].map((s) => home.indexOf(`<h2 id="${s}"`));
check("Home: ordine Articoli > Podcast > Altri progetti", order.every((i) => i > 0) && order[0] < order[1] && order[1] < order[2]);
const cards = (home.match(/<article class="card"/g) ?? []).length;
check("Home: al massimo 6 articoli in evidenza", cards <= 6, `${cards}`);

const admin = await get("/admin/articoli");
check("/admin senza sessione reindirizza al login", admin.status === 307 || admin.status === 302 || admin.status === 308, `${admin.status} ${admin.headers.get("location") ?? ""}`);
const ghost = await get("/files/article/00000000-0000-4000-8000-0000000000ff");
check("PDF inesistente/privato → 404", ghost.status === 404, String(ghost.status));
const img = await get("/media/article/00000000-0000-4000-8000-0000000000ff");
check("Immagine inesistente/privata → 404", img.status === 404, String(img.status));
const sitemap = await (await get("/sitemap.xml")).text();
check("Sitemap senza /admin e /files", !/\/admin|\/files\//.test(sitemap));
const robots = await (await get("/robots.txt")).text();
check("robots.txt presente", /User-Agent/i.test(robots), /Disallow: \/\s*$/m.test(robots) ? "anteprima: tutto escluso (atteso fuori produzione)" : "produzione");
const h = await get("/api/health");
check("/api/health risponde", h.status === 200 || h.status === 503, String(h.status));

console.log(failed ? `\n${failed} controlli falliti` : "\nTutti i controlli superati");
process.exit(failed ? 1 : 0);

