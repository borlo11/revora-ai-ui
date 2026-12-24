import { expect, test } from "@playwright/test";

const REQUIRED_VIEWPORTS = [
  { name: "1920x1080", width: 1920, height: 1080 },
  { name: "1536x864", width: 1536, height: 864 },
  { name: "1440x900", width: 1440, height: 900 },
  { name: "1366x768", width: 1366, height: 768 },
  { name: "1280x720", width: 1280, height: 720 },
  { name: "768x1024", width: 768, height: 1024 },
  { name: "390x844", width: 390, height: 844 },
];

test.describe("Procurement AI — Core Navigation & Landing", () => {
  test("renders landing page with all key commercial sections and interactive controls", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));

    await page.goto("/");
    await expect(
      page.getByRole("heading", {
        name: "Scopri cosa cambia nelle conferme dei tuoi fornitori.",
      })
    ).toBeVisible();

    // Hero interactive preview shows shared scenario PO-2026-001
    await expect(page.getByText("PO-2026-001 / CO-2026-001").first()).toBeVisible();
    await expect(page.getByTestId("demo-data-pill").first()).toBeVisible();

    // Interactive demo widget tab switching
    await page.getByRole("tab", { name: "Conferma da verificare" }).click();
    await expect(page.getByText("PO-2026-003").first()).toBeVisible();

    // Time savings calculator updates when slider changes
    const savedBefore = await page.getByTestId("calculator-saved-hours").innerText();
    await page.locator("#calc-docs").fill("500");
    const savedAfter = await page.getByTestId("calculator-saved-hours").innerText();
    expect(savedAfter).not.toEqual(savedBefore);

    // Pricing button shows transparent local demo notice instead of external submission
    await page.getByRole("button", { name: "Richiedi sessione demo" }).click();
    await expect(
      page.getByText("Funzione commerciale non attiva nella demo locale")
    ).toBeVisible();

    expect(errors).toEqual([]);
  });

  test("navigates across all primary application pages without runtime errors", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));

    const routes = [
      { path: "/demo", heading: "Esplora Revora AI in modalità guidata." },
      { path: "/dashboard", heading: "Panoramica operativa" },
      { path: "/compare", heading: "Nuovo confronto" },
      { path: "/comparisons", heading: "Storico confronti" },
      { path: "/comparisons/cmp_001", heading: /PO-2026-001/ },
      { path: "/review", heading: "Revisione operatore" },
      { path: "/evidence", heading: "Evidence Explorer" },
      { path: "/suppliers", heading: "Fornitori" },
      { path: "/reports", heading: "Report operativi" },
      { path: "/settings", heading: "Impostazioni locali" },
    ];

    for (const route of routes) {
      await page.goto(route.path);
      await expect(page.getByRole("heading", { level: 1, name: route.heading })).toBeVisible();
    }

    expect(errors).toEqual([]);
  });
});

test.describe("Procurement AI — Comparison Result Flagship Screen (PO-2026-001)", () => {
  test("displays exact shared scenario metrics, filters, search, inline expansion, and side inspector", async ({
    page,
  }) => {
    await page.goto("/comparisons/cmp_001?mode=demo");

    // Verify exact shared scenario summary numbers (Section 12)
    await expect(page.getByTestId("summary-total-lines")).toHaveText("5");
    await expect(page.getByTestId("summary-matched-lines")).toHaveText("1");
    await expect(page.getByTestId("summary-discrepancy-lines")).toHaveText("4");
    await expect(page.getByTestId("summary-review-lines")).toHaveText("0");
    await expect(page.getByTestId("summary-price-exposure")).toHaveText("70,00 €");

    // Verify persistent synthetic data indicator
    await expect(page.getByTestId("demo-data-banner")).toBeVisible();

    // Verify all 5 shared SKUs are present
    for (const sku of ["A120", "CAB500", "B42", "M300", "X7"]) {
      await expect(page.getByTestId(`comparison-row-${sku}`)).toBeVisible();
    }

    // Toggle "Mostra solo anomalie" -> hides B42 (MATCH)
    await page.getByTestId("only-anomalies-switch").click();
    await expect(page.getByTestId("comparison-row-B42")).toBeHidden();
    await expect(page.getByTestId("comparison-row-A120")).toBeVisible();

    // Reset toggle and test search
    await page.getByTestId("only-anomalies-switch").click();
    await page.getByTestId("comparison-lines-search").fill("M300");
    await expect(page.getByTestId("comparison-row-M300")).toBeVisible();
    await expect(page.getByTestId("comparison-row-A120")).toBeHidden();
    await page.getByTestId("comparison-lines-search").fill("");

    // Test anomaly type filter
    await page.getByTestId("anomaly-type-filter").selectOption("MISSING_LINE");
    await expect(page.getByTestId("comparison-row-X7")).toBeVisible();
    await expect(page.getByTestId("comparison-row-A120")).toBeHidden();
    await page.getByTestId("anomaly-type-filter").selectOption("ALL");

    // Open side inspector drawer by clicking A120
    await page.getByTestId("comparison-row-A120").click();
    const drawer = page.getByTestId("line-inspector-drawer");
    await expect(drawer).toBeVisible();
    await expect(drawer.getByText("12,50 €")).toBeVisible();
    await expect(drawer.getByText("13,20 €")).toBeVisible();
    // Verify no invented document coordinates
    await expect(
      drawer.getByText(/Posizione originale nel file non restituita dal backend/)
    ).toBeVisible();

    // Navigate to next row inside drawer (CAB500)
    await drawer.getByRole("button", { name: "Riga successiva" }).click();
    await expect(drawer.getByText("CAB500 — Cavo schermato multipolare")).toBeVisible();

    // Close drawer with Escape
    await page.keyboard.press("Escape");
    await expect(drawer).toBeHidden();

    // Verify keyboard navigation opens drawer with Enter
    await page.getByTestId("comparison-row-M300").focus();
    await page.keyboard.press("Enter");
    await expect(page.getByTestId("line-inspector-drawer")).toBeVisible();
    await expect(
      page.getByTestId("line-inspector-drawer").getByText("24/01/2027")
    ).toBeVisible();
  });

  test("handles complex scenario with null price_exposure and REVIEW_REQUIRED lines", async ({
    page,
  }) => {
    await page.goto("/comparisons/cmp_003?mode=demo");
    await expect(page.getByTestId("summary-review-lines")).toHaveText("3");
    await expect(page.getByTestId("summary-price-exposure")).toHaveText("Non calcolabile");
    await expect(page.getByText("Avviso documento")).toBeVisible();
  });
});

test.describe("Procurement AI — Upload Validation & Strict Live/Demo Separation", () => {
  test("validates file formats, supports replace/remove, and refuses silent demo simulation for real uploads", async ({
    page,
  }) => {
    await page.goto("/compare?mode=demo");

    // Reject unsupported extension (.exe)
    await page.getByTestId("po-upload-input").setInputFiles({
      name: "malware.exe",
      mimeType: "application/octet-stream",
      buffer: Buffer.from("invalid"),
    });
    await expect(page.getByTestId("po-upload-error")).toContainText("Formato non supportato");

    // Accept valid CSV + PDF files
    await page.getByTestId("po-upload-input").setInputFiles({
      name: "ordine_po_2026_099.csv",
      mimeType: "text/csv",
      buffer: Buffer.from("sku,qty,price\nA120,100,12.50\n"),
    });
    await expect(page.getByTestId("po-upload-selected")).toContainText("ordine_po_2026_099.csv");

    await page.getByTestId("conf-upload-input").setInputFiles({
      name: "conferma_fornitore.pdf",
      mimeType: "application/pdf",
      buffer: Buffer.from("%PDF-1.4 demo content"),
    });
    await expect(page.getByTestId("conf-upload-selected")).toContainText("conferma_fornitore.pdf");

    // Submitting real files in Demo Mode must NOT simulate fake comparison results
    await page.getByTestId("compare-submit-btn").click();
    await expect(
      page.getByText("Elaborazione di file reali non disponibile in Modalità Demo")
    ).toBeVisible();

    // Remove confirmation file -> submit button disables
    await page.getByTestId("conf-upload-remove").click();
    await expect(page.getByTestId("conf-upload-dropzone")).toBeVisible();
    await expect(page.getByTestId("compare-submit-btn")).toBeDisabled();
  });

  test("shows explicit offline error in LIVE LOCAL MODE with zero silent fallback", async ({
    page,
  }) => {
    // Force backend requests to fail deterministically
    await page.route("http://127.0.0.1:8000/**", (route) => route.abort("connectionrefused"));

    await page.goto("/dashboard?mode=live");
    await expect(page.getByTestId("backend-offline-panel")).toBeVisible();
    await expect(page.getByTestId("demo-data-banner")).toHaveCount(0);

    // Explicit switch to Demo Mode works cleanly
    await page.getByTestId("switch-to-demo-from-offline").click();
    await expect(page.getByTestId("demo-data-banner")).toBeVisible();
  });

  test("executes mocked API v1 multipart /compare contract cleanly in LIVE LOCAL MODE", async ({
    page,
  }) => {
    await page.route("http://127.0.0.1:8000/api/v1/health", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ status: "ok", version: "0.2.0", mode: "local" }),
      });
    });

    await page.route("http://127.0.0.1:8000/api/v1/compare", async (route) => {
      expect(route.request().method()).toBe("POST");
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          comparison_id: "cmp_live_mock_1",
          status: "DISCREPANCY",
          currency: "EUR",
          purchase_order_number: "PO-LIVE-77",
          confirmation_number: "CO-LIVE-77",
          supplier_name: "Fornitore Contract Test",
          summary: {
            total_lines: 1,
            matched_lines: 0,
            discrepancy_lines: 1,
            review_lines: 0,
            price_exposure: "15.00",
            processing_ms: 120,
          },
          lines: [
            {
              id: "L1",
              sku: "TST-01",
              description: "Articolo test contratto",
              status: "DISCREPANCY",
              ordered: {
                quantity: "10",
                unit: "PZ",
                unit_price: "10.00",
                delivery_date: "2027-02-01",
              },
              confirmed: {
                quantity: "10",
                unit: "PZ",
                unit_price: "11.50",
                delivery_date: "2027-02-01",
              },
              anomalies: [
                {
                  code: "PRICE_MISMATCH",
                  severity: "HIGH",
                  field: "unit_price",
                  expected: "10.00",
                  actual: "11.50",
                  delta: "1.50",
                  message: "Prezzo unitario aumentato",
                },
              ],
            },
          ],
          warnings: [],
        }),
      });
    });

    await page.goto("/compare?mode=live");
    await expect(page.getByTestId("topbar-backend-status")).toContainText("Backend online");

    await page.getByTestId("po-upload-input").setInputFiles({
      name: "po.json",
      mimeType: "application/json",
      buffer: Buffer.from('{"po":"PO-LIVE-77"}'),
    });
    await page.getByTestId("conf-upload-input").setInputFiles({
      name: "conf.json",
      mimeType: "application/json",
      buffer: Buffer.from('{"conf":"CO-LIVE-77"}'),
    });

    await page.getByTestId("compare-submit-btn").click();
    await page.waitForURL("**/comparisons/cmp_live_mock_1");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("PO-LIVE-77");
    await expect(page.getByTestId("summary-price-exposure")).toHaveText("15,00 €");
    await expect(page.getByTestId("demo-data-banner")).toHaveCount(0);
  });
});

test.describe("Procurement AI — Responsive Zero Horizontal Overflow Matrix", () => {
  const routesToVerify = ["/", "/dashboard", "/compare", "/comparisons/cmp_001", "/review", "/evidence", "/reports"];

  for (const vp of REQUIRED_VIEWPORTS) {
    test(`no global horizontal overflow at ${vp.name}`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });

      for (const route of routesToVerify) {
        await page.goto(route);
        await page.waitForLoadState("networkidle");
        const overflow = await page.evaluate(() => {
          return document.documentElement.scrollWidth - window.innerWidth;
        });
        expect(
          overflow,
          `Unexpected horizontal overflow (${overflow}px) on ${route} at ${vp.name}`
        ).toBeLessThanOrEqual(1);
      }
    });
  }
});

test.describe("Revora AI — Phase 02N Refinement Invariants", () => {
  test("keeps sidebar badge, dashboard KPI, review queue, and /review counters strictly consistent", async ({
    page,
  }) => {
    await page.goto("/dashboard?mode=demo");

    const sidebarBadge = (await page.getByTestId("sidebar-review-badge").innerText()).trim();
    const ledgerOpen = (await page.getByTestId("ledger-open-reviews").innerText()).trim();
    const queueOpen = (await page.getByTestId("queue-open-count").innerText()).trim();

    expect(sidebarBadge).toBe("4");
    expect(ledgerOpen).toBe(sidebarBadge);
    expect(queueOpen).toBe(sidebarBadge);

    // Price variations display PO numbers to distinguish duplicate SKUs across POs
    const poTags = await page.getByTestId("price-variation-po").allInnerTexts();
    expect(poTags).toContain("PO-2026-001");
    expect(poTags).toContain("PO-2026-004");

    // Navigate to /review and confirm matching open count + non-empty Approved tab
    await page.goto("/review?mode=demo");
    await expect(page.getByTestId("review-page-open-count")).toHaveText(sidebarBadge);
    await page.getByTestId("review-filter-CONFIRMED").click();
    await expect(page.getByText("PO-2026-002")).toBeVisible();
  });

  test("switches light/dark themes cleanly across marketing and workspace pages", async ({
    page,
  }) => {
    await page.goto("/");
    await page.getByTestId("marketing-theme-toggle").click();
    const isDarkAfterToggle = await page.evaluate(() =>
      document.documentElement.classList.contains("dark")
    );

    await page.goto("/reports?mode=demo");
    const persistedDark = await page.evaluate(() =>
      document.documentElement.classList.contains("dark")
    );
    expect(persistedDark).toBe(isDarkAfterToggle);
  });
});
