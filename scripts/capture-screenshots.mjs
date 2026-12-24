import fs from "node:fs";
import path from "node:path";
import { chromium } from "@playwright/test";

const BASE_URL = process.env.SCREENSHOT_BASE_URL || "http://127.0.0.1:3000";
const OUT_DIR = process.env.SCREENSHOT_OUT_DIR
  ? path.resolve(process.env.SCREENSHOT_OUT_DIR)
  : path.resolve("screenshots");

fs.mkdirSync(OUT_DIR, { recursive: true });

const CAPTURES = [
  {
    file: "01-landing-desktop-1440.png",
    title: "Landing Page — Desktop Completo (1440×900)",
    category: "Commerciale",
    route: "/",
    viewport: { width: 1440, height: 900 },
    fullPage: true,
  },
  {
    file: "02-landing-hero-1920.png",
    title: "Landing Page — Hero Above the Fold (1920×1080)",
    category: "Commerciale",
    route: "/",
    viewport: { width: 1920, height: 1080 },
    fullPage: false,
  },
  {
    file: "03-demo-guided-1440.png",
    title: "Demo Guidata — Accesso 3 Scenari (1440×900)",
    category: "Commerciale",
    route: "/demo",
    viewport: { width: 1440, height: 900 },
    fullPage: true,
  },
  {
    file: "04-dashboard-1440.png",
    title: "Dashboard Operativa — Modalità Demo (1440×900)",
    category: "Applicazione",
    route: "/dashboard?mode=demo",
    viewport: { width: 1440, height: 900 },
    fullPage: true,
  },
  {
    file: "05-compare-1440.png",
    title: "Nuovo Confronto — Dual Upload & Esempi (1440×900)",
    category: "Applicazione",
    route: "/compare?mode=demo",
    viewport: { width: 1440, height: 900 },
    fullPage: true,
  },
  {
    file: "06-comparison-detail-1440.png",
    title: "Risultato Confronto PO-2026-001 (1440×900)",
    category: "Schermata Flagship",
    route: "/comparisons/cmp_001?mode=demo",
    viewport: { width: 1440, height: 900 },
    fullPage: true,
  },
  {
    file: "07-comparison-inspector-1440.png",
    title: "Risultato PO-2026-001 — Pannello Laterale A120 (1440×900)",
    category: "Schermata Flagship",
    route: "/comparisons/cmp_001?mode=demo",
    viewport: { width: 1440, height: 900 },
    fullPage: false,
    beforeShot: async (page) => {
      await page.getByTestId("comparison-row-A120").click();
      await page.getByTestId("line-inspector-drawer").waitFor({ state: "visible" });
      await page.waitForTimeout(200);
    },
  },
  {
    file: "08-comparison-complex-1440.png",
    title: "Risultato PO-2026-003 — Scenario Da Verificare (1440×900)",
    category: "Schermata Flagship",
    route: "/comparisons/cmp_003?mode=demo",
    viewport: { width: 1440, height: 900 },
    fullPage: true,
  },
  {
    file: "09-comparisons-history-1440.png",
    title: "Storico Confronti (1440×900)",
    category: "Applicazione",
    route: "/comparisons?mode=demo",
    viewport: { width: 1440, height: 900 },
    fullPage: true,
  },
  {
    file: "10-suppliers-1440.png",
    title: "Gestione Fornitori Demo (1440×900)",
    category: "Applicazione",
    route: "/suppliers?mode=demo",
    viewport: { width: 1440, height: 900 },
    fullPage: true,
  },
  {
    file: "11-reports-1440.png",
    title: "Report Operativi (1440×900)",
    category: "Applicazione",
    route: "/reports?mode=demo",
    viewport: { width: 1440, height: 900 },
    fullPage: true,
  },
  {
    file: "12-settings-1440.png",
    title: "Impostazioni Locali & Diagnostica API (1440×900)",
    category: "Applicazione",
    route: "/settings?mode=demo",
    viewport: { width: 1440, height: 900 },
    fullPage: true,
  },
  {
    file: "13-live-offline-error-1440.png",
    title: "Modalità Live Locale — Stato Backend Offline (1440×900)",
    category: "Stati & Errori",
    route: "/dashboard?mode=live",
    viewport: { width: 1440, height: 900 },
    fullPage: false,
    beforeNavigate: async (page) => {
      await page.route("http://127.0.0.1:8000/**", (r) => r.abort("connectionrefused"));
    },
  },
  {
    file: "14-responsive-1366-comparison.png",
    title: "Responsive Laptop 1366×768 — Risultato Confronto",
    category: "Responsive",
    route: "/comparisons/cmp_001?mode=demo",
    viewport: { width: 1366, height: 768 },
    fullPage: false,
  },
  {
    file: "15-responsive-1280-dashboard.png",
    title: "Responsive Laptop 1280×720 — Dashboard",
    category: "Responsive",
    route: "/dashboard?mode=demo",
    viewport: { width: 1280, height: 720 },
    fullPage: false,
  },
  {
    file: "16-responsive-tablet-768-comparison.png",
    title: "Responsive Tablet 768×1024 — Risultato Confronto",
    category: "Responsive",
    route: "/comparisons/cmp_001?mode=demo",
    viewport: { width: 768, height: 1024 },
    fullPage: true,
  },
  {
    file: "17-responsive-mobile-390-landing.png",
    title: "Responsive Mobile 390×844 — Landing Hero",
    category: "Responsive",
    route: "/",
    viewport: { width: 390, height: 844 },
    fullPage: false,
  },
  {
    file: "18-responsive-mobile-390-dashboard.png",
    title: "Responsive Mobile 390×844 — Dashboard",
    category: "Responsive",
    route: "/dashboard?mode=demo",
    viewport: { width: 390, height: 844 },
    fullPage: true,
  },
  {
    file: "19-responsive-mobile-390-comparison.png",
    title: "Responsive Mobile 390×844 — Risultato PO-2026-001",
    category: "Responsive",
    route: "/comparisons/cmp_001?mode=demo",
    viewport: { width: 390, height: 844 },
    fullPage: true,
  },
];

function buildGalleryHtml(records) {
  const cards = records
    .map(
      (r) => `
      <article class="card">
        <div class="meta">
          <span class="cat">${r.category}</span>
          <span class="vp">${r.viewport.width}×${r.viewport.height}</span>
          <span class="ov ${r.overflowPx > 1 ? "bad" : "ok"}">Overflow X: ${r.overflowPx}px</span>
        </div>
        <h2>${r.title}</h2>
        <p class="route"><code>${r.route}</code></p>
        <a href="./${r.file}" target="_blank" rel="noopener">
          <img src="./${r.file}" alt="${r.title}" loading="lazy" />
        </a>
      </article>`
    )
    .join("\n");

  return `<!doctype html>
<html lang="it">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Procurement AI — Galleria Screenshot Visual QA</title>
  <style>
    :root { --bg:#F7F8FA; --surface:#FFFFFF; --ink:#111827; --sec:#526075; --border:#E5E7EB; --brand:#2457E6; }
    * { box-sizing: border-box; }
    body { margin:0; font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; background:var(--bg); color:var(--ink); padding:32px; }
    header { max-width:1400px; margin:0 auto 28px; display:flex; flex-wrap:wrap; justify-content:space-between; align-items:flex-end; gap:16px; border-bottom:1px solid var(--border); padding-bottom:20px; }
    h1 { margin:0; font-size:24px; letter-spacing:-0.02em; }
    .sub { margin:6px 0 0; font-size:13px; color:var(--sec); }
    .grid { max-width:1400px; margin:0 auto; display:grid; grid-template-columns:repeat(auto-fill, minmax(400px, 1fr)); gap:20px; }
    .card { background:var(--surface); border:1px solid var(--border); border-radius:12px; padding:16px; display:flex; flex-direction:column; gap:8px; }
    .meta { display:flex; flex-wrap:wrap; gap:6px; font-size:11px; }
    .cat { background:#EEF3FE; color:var(--brand); border:1px solid #C7D7FE; padding:2px 8px; border-radius:999px; font-weight:600; }
    .vp { background:#F1F3F7; color:var(--sec); padding:2px 8px; border-radius:999px; font-family:monospace; }
    .ov.ok { background:#ECFDF5; color:#11694A; padding:2px 8px; border-radius:999px; font-family:monospace; }
    .ov.bad { background:#FEF2F2; color:#B42323; padding:2px 8px; border-radius:999px; font-family:monospace; }
    h2 { margin:2px 0 0; font-size:15px; }
    .route { margin:0; font-size:12px; color:var(--sec); }
    img { width:100%; height:auto; max-height:360px; object-fit:cover; object-position:top; border-radius:8px; border:1px solid var(--border); display:block; }
  </style>
</head>
<body>
  <header>
    <div>
      <h1>Procurement AI — Galleria Screenshot Visual QA</h1>
      <p class="sub">Phase 02D · ${records.length} schermate acquisite con Playwright Chromium in locale.</p>
    </div>
    <div class="sub">Generato il ${new Date().toISOString()}</div>
  </header>
  <main class="grid">
    ${cards}
  </main>
</body>
</html>`;
}

async function main() {
  const browser = await chromium.launch();
  const report = [];

  for (const item of CAPTURES) {
    const context = await browser.newContext({
      viewport: item.viewport,
      locale: "it-IT",
    });
    const page = await context.newPage();
    const pageErrors = [];
    page.on("pageerror", (err) => pageErrors.push(err.message));

    if (item.beforeNavigate) {
      await item.beforeNavigate(page);
    }

    await page.goto(`${BASE_URL}${item.route}`, { waitUntil: "networkidle" });
    await page.waitForTimeout(350);

    if (item.beforeShot) {
      await item.beforeShot(page);
    }

    const overflowPx = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth
    );

    const outPath = path.join(OUT_DIR, item.file);
    await page.screenshot({ path: outPath, fullPage: item.fullPage });

    report.push({
      file: item.file,
      title: item.title,
      category: item.category,
      route: item.route,
      viewport: item.viewport,
      overflowPx,
      pageErrors,
    });

    console.log(
      `[OK] ${item.file} (${item.viewport.width}x${item.viewport.height}) overflow=${overflowPx}px errors=${pageErrors.length}`
    );

    await context.close();
  }

  await browser.close();

  fs.writeFileSync(
    path.join(OUT_DIR, "manifest.json"),
    JSON.stringify({ generatedAt: new Date().toISOString(), captures: report }, null, 2),
    "utf8"
  );
  fs.writeFileSync(path.join(OUT_DIR, "index.html"), buildGalleryHtml(report), "utf8");
  console.log(`Gallery generated at ${path.join(OUT_DIR, "index.html")}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
