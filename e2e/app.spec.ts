import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const errors: string[] = [];
test.beforeEach(async ({ page }) => {
  errors.length = 0;
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => { if (m.type() === "error" && !/fonts|favicon/.test(m.text())) errors.push(m.text()); });
});
test.afterEach(() => expect(errors, errors.join("\n")).toEqual([]));

async function onboard(page: Page) {
  await page.goto("/");
  await page.waitForURL("**/willkommen/");
  await page.getByRole("button", { name: /Los geht/ }).click();
  await page.getByLabel(/Vorname/).fill("Jahid");
  await page.getByRole("button", { name: /^Weiter/ }).click();
  await page.getByRole("button", { name: /^Weiter/ }).click();
  await page.getByRole("button", { name: /Zu Heute/ }).click();
  await page.waitForURL((u) => u.pathname === "/");
  await page.getByRole("dialog", { name: "10 Wörter für heute" }).getByRole("button", { name: "Später" }).click();
}
const noOverflow = async (page: Page) => {
  const w = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
  expect(w[0], "no horizontal scroll").toBeLessThanOrEqual(w[1] + 1);
};

test("onboarding leads to Heute with one start action", async ({ page }) => {
  await onboard(page);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Jahid");
  await expect(page.getByRole("heading", { name: "Dein Plan für heute" })).toBeVisible();
  await expect(page.getByRole("link", { name: /10 Wörter für heute/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /Lesen · Strategie Teil 1/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /^Starten/ })).toHaveAttribute("href", "/woerter/");
  await noOverflow(page);
});

test("onboarding shows English under German by default", async ({ page }) => {
  await page.goto("/willkommen/");
  await expect(page.getByText("Pass the ÖSD B1, step by step.")).toBeVisible();
  await expect(page.getByRole("button", { name: /Los geht.s Let.s start/ })).toBeVisible();
  await page.getByRole("button", { name: /Los geht/ }).click();
  await expect(page.getByText("Step 2 of 4")).toBeVisible();
  await noOverflow(page);
});

test("strategy cards complete Stufe 1 and unlock Teil 1", async ({ page }) => {
  await onboard(page);
  await page.getByRole("link", { name: /Lesen · Strategie Teil 1/ }).click();
  for (let i = 1; i <= 5; i++) {
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await page.getByRole("button", { name: /Verstanden/ }).click();
  }
  await page.waitForURL("**/lernpfad/");
  await expect(page.getByText("Jetzt dran", { exact: false })).toBeVisible();
  await expect(page.getByText(/^Teil 1 · Blog$/).first()).toBeVisible();
  await noOverflow(page);
});

test("Lesen exam mode: no solution until Abgeben, then result with review", async ({ page, isMobile }) => {
  await onboard(page);
  await page.goto("/ueben/lesen/2/1/");
  const items = await page.getByRole("navigation", { name: "Fragen" }).getByRole("button").count();
  expect(items).toBe(6);
  for (let i = 0; i < items; i++) {
    const g = page.getByRole("group", { name: "Antworten" });
    await g.getByRole("radio").first().check();
    await g.getByRole("radio").nth(1).check(); // answers can be changed until hand-in
    await expect(g.getByRole("radio").nth(1)).toBeChecked();
    await expect(page.getByRole("status", { name: "Rückmeldung" })).not.toContainText(/Richtig|Falsch ·/);
    if (i < items - 1) await page.getByRole("button", { name: "Weiter", exact: true }).click();
  }
  await page.getByRole("button", { name: "Abgeben" }).click();
  await expect(page.getByText(/von 6 richtig/)).toBeVisible();
  await expect(page.getByText(/Teil 1 (geschafft|abgegeben)/)).toBeVisible();
  await expect(page.getByText(/Nächster Schritt:/)).toBeVisible();
  await expect(page.getByText(/Deine Antwort/).first()).toBeVisible();
  if (isMobile) await noOverflow(page);
});

test("Lesen instant mode is optional and shows the solution at once", async ({ page }) => {
  await onboard(page);
  await page.goto("/ueben/lesen/2/2/");
  await page.getByLabel(/Lösung sofort zeigen/).check();
  await page.getByRole("group", { name: "Antworten" }).getByRole("radio").first().check();
  await expect(page.getByRole("status", { name: "Rückmeldung" })).toContainText(/Richtig|Falsch/);
});

test("Jetzt abgeben works with open questions", async ({ page }) => {
  await onboard(page);
  await page.goto("/ueben/lesen/2/3/");
  await page.getByRole("button", { name: /Jetzt abgeben/ }).click();
  await expect(page.getByText(/richtig/).first()).toBeVisible();
});

test("page translation (Chrome Translate) does not crash the app", async ({ page }) => {
  const errs: string[] = []; page.on("pageerror", (e) => errs.push(e.message));
  await onboard(page);
  await page.goto("/ueben/lesen/2/1/");
  await page.waitForLoadState("networkidle"); await page.waitForTimeout(500); // the browser translates after the page has loaded
  const tr = () => page.evaluate(() => { const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); const ns: Text[] = []; while (w.nextNode()) ns.push(w.currentNode as Text); for (const n of ns) { if (!n.nodeValue?.trim() || !n.parentNode || n.parentElement?.closest("[translate=no]")) continue; const f = document.createElement("font"); f.textContent = n.nodeValue; n.parentNode.replaceChild(f, n); } });
  for (let i = 0; i < 3; i++) { await tr(); await page.getByRole("group", { name: "Antworten" }).getByRole("radio").first().check(); await tr(); await page.getByRole("button", { name: "Weiter", exact: true }).click(); }
  await tr(); await page.getByRole("button", { name: /Jetzt abgeben/ }).click();
  await expect(page.getByText(/richtig/).first()).toBeVisible();
  expect(errs).toEqual([]);
});

test("Heute v2: streak copy, readiness, reminder page", async ({ page }) => {
  await onboard(page);
  await expect(page.getByText("Heute anfangen")).toBeVisible();
  await expect(page.getByText("Bereit für die Prüfung?")).toBeVisible();
  await expect(page.getByText(/0 von 12 geübt/).first()).toBeVisible();
  await page.getByRole("link", { name: /Tägliche Erinnerung/ }).click();
  await page.waitForURL("**/erinnerung/");
  await page.getByRole("radio", { name: "07:00" }).click();
  const dl = page.waitForEvent("download");
  await page.getByRole("button", { name: "In Kalender eintragen" }).click();
  expect((await dl).suggestedFilename()).toBe("B1-Praxis-Erinnerung.ics");
  await noOverflow(page);
  const res = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
  expect(res.violations.filter((v) => ["serious", "critical"].includes(v.impact ?? ""))).toEqual([]);
  await page.goto("/");
  await expect(page.getByText("Im Kalender um 07:00")).toBeVisible();
});

test("all Lesen task types render (match and Ja/Nein)", async ({ page }) => {
  await onboard(page);
  await page.goto("/ueben/lesen/3/3/");
  await expect(page.getByRole("group", { name: "Antworten" }).getByRole("radio")).toHaveCount(11);
  await page.goto("/ueben/lesen/3/4/");
  await expect(page.getByRole("group", { name: "Antworten" }).getByRole("radio")).toHaveCount(2);
  await expect(page.getByText(/dafür \(Ja\) oder dagegen/)).toBeVisible();
});

test("word tooltip opens on a German word", async ({ page, isMobile }) => {
  await onboard(page);
  await page.goto("/ueben/lesen/1/1/");
  if (isMobile) await page.getByRole("tab", { name: "Text" }).click();
  const word = page.locator("article .w", { hasText: /^Küche$/ }).first();
  if (isMobile) { await word.tap(); await word.tap(); } else await word.click({ clickCount: 3 });
  const tip = page.getByRole("dialog", { name: /Bedeutung von Küche/ });
  await expect(tip).toBeVisible();
  await expect(tip).toContainText("kitchen");
});

test("Bibliothek: search, lesson, flashcards", async ({ page }) => {
  await onboard(page);
  await page.goto("/bibliothek/");
  await page.getByPlaceholder(/Wort suchen/).fill("zelten");
  const hit = page.getByRole("link", { name: /zelten/ }).first();
  await expect(hit).toBeVisible();
  await hit.click();
  await expect(page.getByRole("button", { name: /zelten/, expanded: true })).toBeVisible();
  await expect(page.getByText("Übungssätze", { exact: true })).toBeVisible();
  await page.getByRole("link", { name: /Lektion üben/ }).click();
  await page.getByRole("button", { name: "Lösung zeigen" }).click();
  await page.getByRole("button", { name: /Gewusst/ }).click();
  await expect(page.getByText(/2 von 30/)).toBeVisible();
});

test("Profil: account sign-in form is offered", async ({ page }) => {
  await onboard(page);
  await page.goto("/profil/");
  await expect(page.getByRole("heading", { name: "Konto" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Anmeldelink senden" })).toBeDisabled();
  await page.getByLabel("E-Mail").fill("test@example.com");
  await expect(page.getByRole("button", { name: "Anmeldelink senden" })).toBeEnabled();
});

test("Profil: dark mode persists across reload", async ({ page }) => {
  await onboard(page);
  await page.goto("/profil/");
  await page.getByRole("switch", { name: "Dunkles Design" }).click();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});

test("Hören: start screen, exam mode, answer, result and transcript", async ({ page }) => {
  await onboard(page);
  await page.goto("/pruefungen/2/");
  await expect(page.getByRole("heading", { name: "Hören" })).toBeVisible();
  await page.goto("/ueben/hoeren/2/2/");
  await expect(page.getByRole("heading", { name: /Teil 2/ })).toBeVisible();
  await expect(page.getByLabel(/Prüfungsmodus/)).toBeChecked();
  await expect(page.getByRole("button", { name: "Ton testen" })).toBeVisible();
  await page.getByRole("button", { name: /Hören starten/ }).click();
  // exam mode: a play button but no rewind
  await expect(page.getByRole("button", { name: "Abspielen" })).toBeVisible();
  await expect(page.getByRole("button", { name: /10 s/ })).toHaveCount(0);
  const groups = await page.locator("fieldset").count();
  expect(groups).toBe(5);
  for (let n = 1; n <= 5; n++) await page.locator(`fieldset:nth-of-type(${n}) label`).first().click();
  await expect(page.getByRole("button", { name: "Auswerten", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Auswerten", exact: true }).click();
  await expect(page.getByText(/von 5 richtig/)).toBeVisible();
  await page.getByRole("button", { name: /Text mitlesen und hören/ }).click();
  await expect(page.getByLabel("Hörtext")).toBeVisible();
  await expect(page.getByRole("button", { name: /10 s/ })).toBeVisible();
  await noOverflow(page);
});

test("Hören: practice mode has rewind and slow speed; open tasks are counted", async ({ page }) => {
  await onboard(page);
  await page.goto("/ueben/hoeren/1/3/");
  await page.getByLabel(/Übungsmodus/).check();
  await page.getByRole("button", { name: /Hören starten/ }).click();
  await expect(page.getByRole("button", { name: /10 s/ })).toBeVisible();
  await expect(page.getByRole("button", { name: "Langsamer abspielen" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Auswerten · 7 offen" })).toBeVisible();
  await page.getByRole("button", { name: "Auswerten · 7 offen" }).click();
  await expect(page.getByText("von 7 richtig")).toBeVisible();
});

test("Lernpfad: Hören has its own path that starts with strategy cards", async ({ page }) => {
  await onboard(page);
  await page.goto("/lernpfad/");
  await page.getByRole("tab", { name: "Hören" }).click();
  await expect(page.getByText("Strategie Teil 1").first()).toBeVisible();
  await page.getByRole("link", { name: /Weiter/ }).click();
  await page.waitForURL("**/lernpfad/hoeren-strategie/1/");
  await expect(page.getByRole("heading", { name: "Fünf kurze Texte" })).toBeVisible();
});

test("Konjugation: rules, verb tabs and a quiz that shows the rule after each answer", async ({ page }) => {
  await onboard(page);
  await page.goto("/bibliothek/konjugation/");
  await expect(page.getByRole("heading", { name: "Konjugation", level: 1 })).toBeVisible();
  await expect(page.getByText("Vokalwechsel bei du und er/sie/es").first()).toBeVisible();
  await page.getByRole("tab", { name: "Unregelmäßig" }).click();
  const row = page.getByRole("button", { name: /^fahren/ });
  if (await row.isVisible()) await row.click();
  await expect(page.getByText("fährst").first()).toBeVisible();
  await page.goto("/ueben/konjugation/irregular/");
  await page.getByRole("button", { name: "Starten" }).click();
  for (let i = 0; i < 10; i++) {
    await page.getByRole("radio").first().click();
    await expect(page.getByText(/^(Richtig|Nicht ganz)\.$/)).toBeVisible();
    await page.getByRole("button", { name: i === 9 ? "Ergebnis ansehen" : "Weiter" }).click();
  }
  await expect(page.getByText(/\d+ von 10/)).toBeVisible();
});

test("Schreiben: write, tick the points, self-check and compare with the model", async ({ page }) => {
  await onboard(page);
  await page.goto("/ueben/schreiben/2/3/");
  await expect(page.getByRole("button", { name: "Prüfen" })).toBeDisabled();
  await page.getByRole("button", { name: /Bausteine/ }).click();
  await page.getByRole("button", { name: /Sehr geehrter Herr/ }).click();
  await page.getByLabel("Dein Text").pressSequentially(" vielen Dank für Ihre Nachricht. Leider kann ich am Donnerstag nicht kommen, weil ich arbeite. Es tut mir leid. Mit freundlichen Grüßen");
  await page.getByRole("checkbox").first().check();
  await page.getByRole("button", { name: "Prüfen" }).click();
  await expect(page.getByRole("heading", { name: /\d+ von \d+/ })).toBeVisible();
  await expect(page.getByText("Mustertext")).toBeVisible();
  await page.getByRole("button", { name: "Text überarbeiten" }).click();
  await expect(page.getByLabel("Dein Text")).toHaveValue(/Leider kann ich/);
});

test("Lernpfad: Schreiben tab and Prüfungen set page offer Schreiben", async ({ page }) => {
  await onboard(page);
  await page.goto("/lernpfad/");
  await page.getByRole("tab", { name: "Schreiben" }).click();
  await expect(page.getByText("Strategie Teil 1").first()).toBeVisible();
  await page.goto("/pruefungen/2/");
  await expect(page.getByRole("heading", { name: "Schreiben" })).toBeVisible();
  await expect(page.getByRole("link", { name: /Formelle E-Mail/ })).toBeVisible();
});

test("Sprechen Teil 1: partner dialogue ends with a finished plan", async ({ page }) => {
  await onboard(page);
  await page.goto("/ueben/sprechen/1/2/");
  for (let i = 0; i < 4; i++) {
    await expect(page.getByRole("button", { name: "Partner hören" })).toBeVisible();
    await page.locator("main section").nth(1).locator("button.rounded-2xl").first().click();
  }
  await expect(page.getByText("Plan fertig.")).toBeVisible();
  await noOverflow(page);
});

test("Sprechen Teil 2: notes per slide are kept and the presentation can be finished", async ({ page }) => {
  await onboard(page);
  await page.goto("/ueben/sprechen/2/3/");
  await page.getByLabel(/Meine Stichpunkte/).fill("Handy, Schule, Sicherheit");
  await page.getByRole("tab", { name: /Erfahrung/ }).click();
  await page.getByRole("tab", { name: /Thema/ }).click();
  await expect(page.getByLabel(/Meine Stichpunkte/)).toHaveValue("Handy, Schule, Sicherheit");
  await page.getByRole("tab", { name: /Schluss/ }).click();
  await page.getByRole("button", { name: "Präsentation fertig geübt" }).click();
  await expect(page.getByText("Gespeichert. Gut gemacht!")).toBeVisible();
});

test("Sprechen: Lernpfad tab, Teil 3 and Generalprobe need ticks before finishing", async ({ page }) => {
  await onboard(page);
  await page.goto("/lernpfad/");
  await page.getByRole("tab", { name: "Sprechen" }).click();
  await expect(page.getByText("Strategie Teil 1").first()).toBeVisible();
  await page.goto("/ueben/sprechen/3/");
  await expect(page.getByRole("button", { name: "Teil 3 geübt" })).toBeDisabled();
  for (const c of await page.getByRole("checkbox").all()) await c.check();
  await expect(page.getByRole("button", { name: "Teil 3 geübt" })).toBeEnabled();
  await page.goto("/ueben/sprechen/probe/");
  await expect(page.getByRole("button", { name: "Generalprobe abschließen" })).toBeDisabled();
});

for (const path of ["/", "/ueben/sprechen/1/1/", "/ueben/sprechen/2/1/", "/ueben/sprechen/3/", "/ueben/sprechen/probe/", "/lernpfad/sprechen-strategie/1/", "/ueben/schreiben/2/1/", "/ueben/schreiben/2/2/", "/lernpfad/schreiben-strategie/1/", "/bibliothek/konjugation/", "/ueben/konjugation/alle/", "/lernpfad/hoeren-strategie/2/", "/lernpfad/", "/pruefungen/", "/pruefungen/2/", "/bibliothek/", "/bibliothek/B1/1/", "/ueben/lesen/2/2/", "/ueben/hoeren/1/1/", "/ueben/hoeren/2/4/", "/profil/", "/lernpfad/strategie/1/"]) {
  test(`accessibility and layout ${path}`, async ({ page }) => {
    await onboard(page);
    await page.goto(path);
    await page.waitForTimeout(300);
    await noOverflow(page);
    const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
    const serious = r.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    expect(serious.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(" ")).join(" | ")}`)).toEqual([]);
  });
}

test("Generalprobe: four modules in exam order, result needs Lesen and Hören", async ({ page }) => {
  await onboard(page);
  await page.goto("/pruefungen/");
  await page.getByRole("link", { name: /Öffnen/ }).first().click();
  await page.waitForURL("**/pruefungen/probe/");
  await expect(page.getByRole("heading", { name: "Generalprobe" })).toBeVisible();
  const items = page.locator("ol > li");
  await expect(items).toHaveCount(4);
  await expect(items.nth(0)).toContainText("Lesen");
  await expect(items.nth(3)).toContainText("Sprechen");
  await expect(page.getByText(/sobald Lesen und Hören fertig sind/)).toBeVisible();
  await noOverflow(page);
  await page.getByRole("link", { name: "Mit Lesen beginnen" }).click();
  await page.waitForURL("**/ueben/lesen/1/1/");
  const res = await new AxeBuilder({ page: await (async () => { await page.goto("/pruefungen/probe/"); return page; })() }).withTags(["wcag2a", "wcag2aa"]).analyze();
  expect(res.violations.filter((v) => ["serious", "critical"].includes(v.impact ?? ""))).toEqual([]);
});

test("Einstufung: 15 questions, result with a start suggestion and skip option", async ({ page }) => {
  await onboard(page);
  await page.goto("/einstufung/");
  await expect(page.getByRole("heading", { name: "Wo stehst du?" })).toBeVisible();
  await page.getByRole("button", { name: "Starten" }).click();
  for (let i = 0; i < 15; i++) {
    await page.getByRole("button", { name: /Ich weiß es nicht/ }).click();
    await page.getByRole("button", { name: i === 14 ? "Ergebnis" : "Weiter" }).click();
  }
  await expect(page.getByRole("heading", { name: /0 von 15/ })).toBeVisible();
  await expect(page.getByText(/Grundlagen an/)).toBeVisible();
  await noOverflow(page);
  const res = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
  expect(res.violations.filter((v) => ["serious", "critical"].includes(v.impact ?? ""))).toEqual([]);
  await page.goto("/profil/");
  await expect(page.getByText("Einstufung", { exact: true })).toBeVisible();
});

test("Fehlerheft: wrong answers are collected and can be practised", async ({ page }) => {
  await onboard(page);
  await page.goto("/ueben/lesen/2/1/");
  for (let i = 0; i < 6; i++) {
    await page.getByRole("group", { name: "Antworten" }).getByRole("radio").first().check();
    if (i < 5) await page.getByRole("button", { name: "Weiter", exact: true }).click();
  }
  await page.getByRole("button", { name: "Abgeben" }).click();
  await page.goto("/fehlerheft/");
  await expect(page.getByRole("heading", { name: "Fehlerheft" })).toBeVisible();
  await expect(page.getByText(/offene Fehler/).first()).toBeVisible();
  await noOverflow(page);
  const res = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
  expect(res.violations.filter((v) => ["serious", "critical"].includes(v.impact ?? ""))).toEqual([]);
  await page.getByRole("link", { name: /Fehler üben/ }).click();
  await page.waitForURL("**/fehlerheft/ueben/");
  await page.getByRole("radio").first().click();
  await expect(page.getByText(/Richtig\.|Noch nicht\./)).toBeVisible();
});

test("Fehlerheft: a missed Konjugation form is collected and corrected", async ({ page }) => {
  await onboard(page);
  await page.evaluate(() => { const s = JSON.parse(localStorage.getItem("b1praxis2") || "{}"); s.state.kmiss = { "K#gehen#0": 1 }; localStorage.setItem("b1praxis2", JSON.stringify(s)); });
  await page.goto("/fehlerheft/");
  await expect(page.getByText(/Konjugation · Verb/).first()).toBeVisible();
  await expect(page.getByText(/1 Konjugation/)).toBeVisible();
  await noOverflow(page);
  await page.getByRole("link", { name: /Fehler üben/ }).click();
  await page.waitForURL("**/fehlerheft/ueben/");
  await page.getByRole("radio", { name: "gehe", exact: true }).click();
  await expect(page.getByText("Richtig.")).toBeVisible();
  await page.getByRole("button", { name: "Ergebnis" }).click();
  await page.goto("/fehlerheft/");
  await expect(page.getByText("Alles korrigiert.")).toBeVisible();
});

for (const path of ["/", "/pruefungen/probe/", "/bibliothek/konjugation/", "/ueben/sprechen/1/1/", "/ueben/hoeren/2/1/", "/einstufung/", "/fehlerheft/", "/erinnerung/", "/lernpfad/", "/ueben/lesen/2/1/"]) {
  test(`dark mode contrast ${path}`, async ({ page }) => {
    await onboard(page);
    await page.evaluate(() => { const s = JSON.parse(localStorage.getItem("b1praxis2") || "{}"); s.state.settings.dark = true; localStorage.setItem("b1praxis2", JSON.stringify(s)); });
    await page.goto(path); await page.waitForTimeout(400);
    const r = await new AxeBuilder({ page }).withRules(["color-contrast"]).analyze();
    expect(r.violations.map((v) => v.nodes.slice(0, 3).map((n) => n.target.join(" ")).join(" | "))).toEqual([]);
  });
}

test("word tip shows meanings, synonyms and 3 examples, and stays open while scrolling inside", async ({ page, isMobile }) => {
  await onboard(page);
  await page.goto("/ueben/lesen/2/1/");
  if (isMobile) await page.getByRole("tab", { name: "Text" }).click();
  await page.locator(".w", { hasText: /^Wohnungssuche$/ }).first().click({ clickCount: 3 });
  const tip = page.getByRole("dialog", { name: /Bedeutung von/ });
  await expect(tip).toContainText("Synonyme");
  await expect(tip).toContainText("Beispiele");
  await expect(tip.getByRole("button", { name: /Beispiel \d anhören/ })).toHaveCount(3);
  await tip.evaluate((el) => { el.scrollTop = 200; el.dispatchEvent(new Event("scroll")); });
  await expect(tip).toBeVisible();
});

test("any German word on a screen opens the tip, e.g. the greeting heading", async ({ page }) => {
  await onboard(page);
  const h1 = page.getByRole("heading", { level: 1 }).first();
  const box = (await h1.boundingBox())!;
  await page.mouse.click(box.x + 30, box.y + box.height / 2, { clickCount: 3 });
  await expect(page.getByRole("dialog", { name: /Bedeutung von (Guten|Gute)/ })).toBeVisible();
});

test("word tip always fits on screen (top, middle and bottom words)", async ({ page }) => {
  await onboard(page);
  await page.goto("/lernpfad/strategie/1/");
  await page.waitForLoadState("networkidle");
  const vh = page.viewportSize()!.height;
  const words = page.locator("main .w");
  const n = await words.count();
  expect(n).toBeGreaterThan(5);
  for (const i of [0, Math.floor(n / 2), n - 1]) {
    const w = words.nth(i); await w.scrollIntoViewIfNeeded();
    await w.click({ clickCount: 3 });
    const tip = page.getByRole("dialog", { name: /Bedeutung von/ });
    await expect(tip).toBeVisible();
    await page.waitForTimeout(400); // synonyms and examples load
    const b = (await tip.boundingBox())!;
    expect(b.y).toBeGreaterThanOrEqual(0);
    expect(b.y + b.height).toBeLessThanOrEqual(vh);
    await page.keyboard.press("Escape");
  }
});

test("strategy cards have a back button from card 2 on", async ({ page }) => {
  await onboard(page);
  await page.goto("/lernpfad/strategie/1/");
  await expect(page.getByRole("link", { name: /Zurück zu Karte/ })).toHaveCount(0);
  await page.getByRole("button", { name: /Verstanden, nächste Karte/ }).click();
  await page.waitForURL("**/strategie/2/");
  await page.getByRole("link", { name: "Zurück zu Karte 1" }).click();
  await page.waitForURL("**/strategie/1/");
  await noOverflow(page);
});

test("every Teil is open: Lernpfad has no locks, module page lists exercises", async ({ page }) => {
  await onboard(page);
  await page.goto("/lernpfad/");
  await expect(page.getByText(/Öffnet sich nach/)).toHaveCount(0);
  await expect(page.getByText(/Alles ist offen/)).toBeVisible();
  await page.goto("/");
  await page.getByRole("link", { name: /Lesen Teil 5, noch offen/ }).click();
  await page.waitForURL("**/module/lesen/#teil-5");
  await expect(page.getByRole("tab", { name: "Teil 5" })).toHaveAttribute("aria-selected", "true");
  await expect(page.getByRole("link", { name: /Starten/ }).first()).toBeVisible();
  await noOverflow(page);
  for (const m of ["hoeren", "schreiben", "sprechen"]) { await page.goto(`/module/${m}/`); await expect(page.locator("main ul li a").first()).toBeVisible(); await noOverflow(page); }
});

test("10 Wörter: welcome pop-up, cards, details, test and result", async ({ page }) => {
  await onboard(page);
  await page.reload();
  await expect(page.getByRole("dialog", { name: "10 Wörter für heute" })).toHaveCount(0); // "Später" holds until tomorrow
  await page.goto("/woerter/");
  await expect(page.getByText("Wort 1 von 10").first()).toBeVisible();
  await page.getByRole("button", { name: "Karte umdrehen" }).click();
  await page.getByRole("button", { name: "Details" }).click();
  await expect(page.getByText("Bedeutung")).toBeVisible();
  await noOverflow(page);
  await page.getByRole("button", { name: "Zurück zur Karte" }).click();
  await page.getByRole("button", { name: "Test starten" }).click();
  for (let i = 0; i < 10; i++) {
    await page.getByRole("radiogroup", { name: "Antworten" }).getByRole("radio").first().click();
    await expect(page.getByRole("status")).toBeVisible();
    await page.getByRole("button", { name: i < 9 ? "Weiter" : "Ergebnis" }).click();
  }
  await expect(page.getByText(/von 10 richtig/)).toBeVisible();
  await page.goto("/");
  await expect(page.getByRole("link", { name: /^Weiter/ })).toBeVisible(); // words done, plan moves on
});

test("Hilfe answers app questions and looks words up", async ({ page }) => {
  await onboard(page);
  await page.getByRole("button", { name: "Hilfe öffnen" }).click();
  const d = page.getByRole("dialog", { name: "Hilfe" });
  await d.getByRole("button", { name: "Wo sehe ich meine Fehler?" }).click();
  await expect(d.getByRole("link", { name: "Fehlerheft öffnen" })).toBeVisible();
  await d.getByLabel("Wort oder Frage").fill("Was heißt Wohnung?");
  await d.getByRole("button", { name: "Senden" }).click();
  await expect(d.getByText(/flat|apartment/).first()).toBeVisible();
  const res = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
  expect(res.violations.filter((v) => ["serious", "critical"].includes(v.impact ?? ""))).toEqual([]);
});

test("Zeitformen: three tenses, filter, person switch, rules", async ({ page, isMobile }) => {
  await onboard(page);
  await page.goto("/bibliothek/konjugation/#zeitformen");
  await expect(page.getByRole("tab", { name: "Zeitformen" })).toHaveAttribute("aria-selected", "true");
  await page.getByRole("button", { name: "Mit „sein“" }).click();
  if (isMobile) await page.getByRole("button", { name: /^fahren/ }).click();
  const box = isMobile ? page.getByRole("listitem").filter({ hasText: /^fahren/ }) : page.getByRole("row", { name: /^fahren/ });
  await expect(box).toContainText("fuhr");
  await expect(box).toContainText("bin gefahren");
  await expect(box).toContainText("Ich bin mit dem Zug nach Wien gefahren.");
  await page.getByRole("button", { name: "er/sie/es" }).click();
  await expect(box).toContainText("ist gefahren");
  await page.getByText("Regeln: haben oder sein, ge-, Präteritum").click();
  await expect(page.getByText("verkaufen → verkauft (nicht: geverkauft)")).toBeVisible();
  await noOverflow(page);
  for (const dark of [false, true]) {
    if (dark) { await page.evaluate(() => { const s = JSON.parse(localStorage.getItem("b1praxis2") || "{}"); s.state.settings.dark = true; localStorage.setItem("b1praxis2", JSON.stringify(s)); }); await page.reload(); await page.waitForTimeout(400); if (isMobile) await page.getByRole("button", { name: /^fahren/ }).click(); }
    const res = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
    expect(res.violations.filter((v) => ["serious", "critical"].includes(v.impact ?? "")).map((v) => v.id + v.nodes[0].target)).toEqual([]);
  }
});

test("tense quizzes work and a miss lands in the Fehlerheft", async ({ page }) => {
  await onboard(page);
  let wrong = 0;
  for (const k of ["haben-sein", "partizip", "praeteritum"]) {
    await page.goto(`/ueben/konjugation/${k}/`);
    await page.getByRole("button", { name: "Starten" }).click();
    for (let i = 0; i < 10; i++) {
      await page.getByRole("radio").first().click();
      if (await page.getByText("Nicht ganz.").isVisible()) wrong++;
      await expect(page.getByText(/^(Richtig|Nicht ganz)\.$/)).toBeVisible();
      await page.getByRole("button", { name: i === 9 ? "Ergebnis ansehen" : "Weiter" }).click();
    }
    await expect(page.getByText(/\d+ von 10/)).toBeVisible();
    await noOverflow(page);
  }
  expect(wrong).toBeGreaterThan(0);
  await page.goto("/fehlerheft/");
  await expect(page.getByText(new RegExp(`${wrong} Konjugation`))).toBeVisible();
  await expect(page.getByRole("link", { name: "Regeln öffnen" }).first()).toHaveAttribute("href", /#zeitformen$/);
  await page.getByRole("link", { name: /Fehler üben/ }).click();
  await expect(page.getByRole("radio").first()).toBeVisible();
});

const axeBoth = async (page: Page) => {
  for (const dark of [false, true]) {
    if (dark) { await page.evaluate(() => { const s = JSON.parse(localStorage.getItem("b1praxis2") || "{}"); s.state.settings.dark = true; localStorage.setItem("b1praxis2", JSON.stringify(s)); }); await page.reload(); await page.waitForTimeout(400); }
    const res = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
    expect(res.violations.filter((v) => ["serious", "critical"].includes(v.impact ?? "")).map((v) => v.id + v.nodes[0].target)).toEqual([]);
  }
};

test("Redemittel: open from Bibliothek, switch exam part, quiz and saved score", async ({ page }) => {
  await onboard(page);
  await page.goto("/bibliothek/");
  await expect(page.getByText("1.2.1")).toHaveCount(0);
  await page.getByRole("link", { name: /Redemittel/ }).first().click();
  await expect(page.getByRole("heading", { level: 1, name: "Redemittel" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Höflich ablehnen" })).toBeVisible();
  for (const [tab, group] of [["Sprechen 2", "Vorteile"], ["Sprechen 3", "Zeit gewinnen"], ["Lesen 4", "Dafür (Ja)"], ["Schreiben", "Schluss und Gruß"]]) {
    await page.getByRole("tab", { name: tab }).click();
    await expect(page.getByRole("heading", { name: group })).toBeVisible();
    await noOverflow(page);
  }
  await page.reload();
  await expect(page.getByRole("tab", { name: "Schreiben" })).toHaveAttribute("aria-selected", "true");
  await page.getByRole("link", { name: "Quiz starten" }).click();
  await page.getByRole("button", { name: "Starten" }).click();
  for (let i = 0; i < 10; i++) {
    await expect(page.getByRole("radio")).toHaveCount(4);
    await page.getByRole("radio").first().click();
    await expect(page.getByText(/^(Richtig|Nicht ganz)\.$/)).toBeVisible();
    await noOverflow(page);
    await page.getByRole("button", { name: i === 9 ? "Ergebnis ansehen" : "Weiter" }).click();
  }
  await expect(page.getByText(/\d+ von 10/)).toBeVisible();
  await page.getByRole("link", { name: "Zur Liste" }).click();
  await expect(page.getByText(/zuletzt \d+\/10/)).toBeVisible();
  await axeBoth(page);
});

test("Wendungen: topics, search in both languages, topic page and quiz", async ({ page }) => {
  await onboard(page);
  await page.goto("/bibliothek/");
  await page.getByRole("link", { name: /Wendungen/ }).first().click();
  await expect(page.getByRole("link", { name: /Ausdrücke/ })).toHaveCount(12);
  await noOverflow(page);
  const s = page.getByRole("searchbox", { name: "Wendung suchen" });
  await s.fill("postpone"); await expect(page.getByText("einen Termin verschieben")).toBeVisible();
  await s.fill("Prüfung"); await expect(page.getByText("eine Prüfung bestehen")).toBeVisible();
  await s.fill("xyzq"); await expect(page.getByText(/Keine Treffer/)).toBeVisible();
  await s.fill("");
  await axeBoth(page);
  await page.goto("/bibliothek/wendungen/");
  await page.getByRole("link", { name: /Arbeit und Beruf/ }).click();
  await expect(page.getByText("Überstunden machen")).toBeVisible();
  await noOverflow(page);
  await axeBoth(page);
  await page.getByRole("link", { name: "Quiz starten" }).click();
  await page.getByRole("button", { name: "Starten" }).click();
  await page.getByRole("radio").first().click();
  await expect(page.getByText(/^(Richtig|Nicht ganz)\.$/)).toBeVisible();
  await noOverflow(page);
  await axeBoth(page);
});

test("Tipps: list, prefix lesson with groups, group quiz and full quiz", async ({ page }) => {
  await onboard(page);
  await page.goto("/bibliothek/");
  await page.getByRole("link", { name: /Tipps & Tricks/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Tipps & Tricks" })).toBeVisible();
  await noOverflow(page); await axeBoth(page); await page.goto("/bibliothek/tipps/");
  await page.getByRole("button", { name: "Sätze" }).click();
  await expect(page.getByRole("link", { name: /weil, denn, deshalb/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /16 kleine Wörter/ })).toHaveCount(0);
  await page.getByRole("button", { name: "Alle" }).click();
  await page.getByRole("link", { name: /16 kleine Wörter/ }).click();
  await expect(page.getByText("aufstehen", { exact: true })).toBeVisible();
  for (const [tab, word] of [["ein · ab · weg · zurück", "zurückrufen"], ["mit · vor · nach · los", "losfahren"], ["be · ent · zer · er", "zerbrechen"]]) {
    await page.getByRole("tab", { name: tab }).click();
    await expect(page.getByText(word, { exact: true })).toBeVisible();
    await noOverflow(page);
  }
  await axeBoth(page);
  await page.getByRole("link", { name: "Gruppe testen" }).click();
  await page.getByRole("button", { name: "Starten" }).click();
  await expect(page.getByText(/Frage 1 von 5/)).toBeVisible();
  for (let i = 0; i < 5; i++) { await page.getByRole("radio").first().click(); await expect(page.getByText(/^(Richtig|Nicht ganz)\. Sag es jetzt laut\.$/)).toBeVisible(); if (i === 0) await noOverflow(page); await page.getByRole("button", { name: i === 4 ? "Ergebnis ansehen" : "Weiter" }).click(); }
  await expect(page.getByText(/\d von 5/)).toBeVisible();
  await page.getByRole("link", { name: "Zum Tipp" }).click();
  await expect(page.getByText(/zuletzt \d\/5/)).toBeVisible();
});

test("every tip opens and its quiz can be finished", async ({ page }) => {
  await onboard(page);
  for (const id of ["vorsilben", "artikel", "lange-woerter", "verb-position", "pronomen", "bitten", "praesens", "kleine-woerter"]) {
    await page.goto(`/bibliothek/tipps/${id}/`); await noOverflow(page);
    await page.goto(`/ueben/tipps/${id}/`);
    await page.getByRole("button", { name: "Starten" }).click();
    for (let i = 0; i < 10; i++) {
      await page.getByRole("radio").first().click(); await noOverflow(page);
      const end = page.getByRole("button", { name: "Ergebnis ansehen" });
      if (await end.isVisible()) { await end.click(); break; }
      await page.getByRole("button", { name: "Weiter" }).click();
    }
    await expect(page.getByText(/\d+ von \d+/)).toBeVisible(); await noOverflow(page);
  }
});

test("own tips: add in Bangla, edit, delete, undo, still there after reload", async ({ page }) => {
  await onboard(page);
  await page.goto("/bibliothek/tipps/");
  await page.getByRole("button", { name: "Tipp hinzufügen" }).click();
  await expect(page.getByRole("button", { name: "Speichern" })).toBeDisabled();
  await page.getByText("Trick", { exact: true }).click();
  await page.getByLabel("Das will ich mir merken").fill("dass: Verb am Ende");
  await page.getByLabel(/Erklärung oder Beispiel/).fill("ক্রিয়া শেষে বসে");
  await noOverflow(page); await page.getByRole("button", { name: "Speichern" }).click();
  await expect(page.getByText("ক্রিয়া শেষে বসে")).toBeVisible();
  await page.getByRole("button", { name: /^Ändern/ }).click();
  await page.getByLabel("Das will ich mir merken").fill("weil: Verb am Ende"); await page.getByRole("button", { name: "Speichern" }).click();
  await expect(page.getByText("weil: Verb am Ende")).toBeVisible();
  await page.getByRole("button", { name: /^Löschen/ }).click();
  await expect(page.getByText("weil: Verb am Ende")).toHaveCount(0);
  await page.getByRole("button", { name: "Rückgängig" }).click();
  await page.goto("/bibliothek/tipps/#meine"); await page.reload();
  await expect(page.getByText("weil: Verb am Ende")).toBeVisible();
  await axeBoth(page);
});

test.describe("early morning in Dhaka", () => {
  test.use({ timezoneId: "Asia/Dhaka" });
  test("practice at 1:30 am counts for the local day", async ({ page }) => {
    await page.clock.setFixedTime(new Date("2026-12-22T19:30:00Z"));
    await onboard(page);
    await page.goto("/ueben/tipps/artikel/"); await page.getByRole("button", { name: "Starten" }).click();
    for (let i = 0; i < 10; i++) { await page.getByRole("radio").first().click(); await page.getByRole("button", { name: i === 9 ? "Ergebnis ansehen" : "Weiter" }).click(); }
    const days = await page.evaluate(() => JSON.parse(localStorage.getItem("b1praxis2") || "{}").state.days);
    expect(days).toEqual(["2026-12-23"]);
  });
});

const showText = async (page: Page) => { const t = page.getByRole("tab", { name: "Text", exact: true }); if (await t.isVisible()) await t.click(); };
const marked = (page: Page) => page.locator(".w.hl");

test("highlighter: tap, swipe, remove, no answer picked, kept after reload", async ({ page, isMobile }) => {
  await onboard(page);
  await page.goto("/ueben/lesen/2/2/");
  const pen = page.getByRole("button", { name: "Markieren", exact: true });
  await pen.click();
  await expect(pen).toHaveAttribute("aria-pressed", "true");
  // a word inside an answer option: marked, but not chosen
  const word = page.locator("fieldset label .w").first();
  if (isMobile) await word.tap(); else await word.click();
  await expect(marked(page)).toHaveCount(1);
  await expect(page.locator("input[type=radio]:checked")).toHaveCount(0);
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await noOverflow(page);
  await showText(page);
  const w = page.locator("[data-zone=t] article p .w");
  await w.nth(3).scrollIntoViewIfNeeded();
  const a = (await w.nth(1).boundingBox())!, b = (await w.nth(4).boundingBox())!;
  if (isMobile) {
    const c = await page.context().newCDPSession(page), pt = (r: typeof a) => [{ x: r.x + r.width / 2, y: r.y + r.height / 2 }];
    await c.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: pt(a) });
    for (let i = 1; i <= 6; i++) await c.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: a.x + a.width / 2 + ((b.x + b.width / 2 - a.x - a.width / 2) * i) / 6, y: a.y + a.height / 2 + ((b.y - a.y) * i) / 6 }] });
    await c.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  } else { await page.mouse.move(a.x + 4, a.y + 6); await page.mouse.down(); await page.mouse.move(b.x + 4, b.y + 6, { steps: 8 }); await page.mouse.up(); }
  await expect(marked(page)).toHaveCount(5);
  if (isMobile) await w.nth(2).tap(); else await w.nth(2).click();
  await expect(marked(page)).toHaveCount(4);
  await page.getByRole("button", { name: "Fertig" }).click();
  await page.reload(); await showText(page);
  await expect(marked(page)).toHaveCount(4);
  await axeBoth(page);
  // switched off again: answers work as before
  const q = page.getByRole("tab", { name: "Fragen" }); if (await q.isVisible()) await q.click();
  await page.locator("fieldset label").nth(1).click();
  await expect(page.locator("input[type=radio]:checked")).toHaveCount(1);
  await page.getByRole("button", { name: "Markieren", exact: true }).click();
  await page.getByRole("button", { name: "Alles löschen" }).click();
  await expect(marked(page)).toHaveCount(0);
});

test("highlighter in Hören marks questions", async ({ page }) => {
  await onboard(page);
  await page.goto("/ueben/hoeren/2/1/");
  await page.getByRole("button", { name: /Hören starten/ }).click();
  await page.getByRole("button", { name: "Markieren", exact: true }).click();
  await page.locator("legend .w").nth(1).click();
  await expect(marked(page)).toHaveCount(1);
  await expect(page.locator("input[type=radio]:checked")).toHaveCount(0);
  await noOverflow(page); await axeBoth(page);
});

test("the proof is marked yellow in every kind of set, not only the official one", async ({ page }) => {
  await onboard(page);
  for (const [set, teil] of [[2, 1], [15, 2], [29, 5]]) {
    await page.goto(`/ueben/lesen/${set}/${teil}/`);
    const now = page.getByRole("checkbox", { name: /Lösung sofort zeigen/ }); await now.check();
    await page.locator("fieldset label").first().click();
    await page.getByRole("button", { name: "Im Text zeigen" }).click();
    await expect(page.locator("mark[data-ev]").first()).toBeVisible();
  }
});

test("rhythm table: runs, stops, hides words in memory mode, reaches the end", async ({ page }) => {
  await onboard(page);
  await page.goto("/bibliothek/tipps/pronomen/");
  await expect(page.getByRole("button", { name: "Anhören: mir", exact: true })).toBeVisible();
  await noOverflow(page); await axeBoth(page);
  await page.getByRole("button", { name: "Stimme" }).click();
  await page.getByRole("button", { name: /^Tempo/ }).click(); // Mittel -> Schnell
  await page.getByRole("button", { name: "Start", exact: true }).click();
  await expect(page.locator("td [data-on]")).toHaveText(/mir/, { timeout: 4000 });
  await page.getByRole("button", { name: "Stopp" }).click();
  await expect(page.locator("td [data-on]")).toHaveCount(0);
  await page.getByText("Aus dem Kopf", { exact: true }).click();
  await expect(page.getByRole("button", { name: /^Verdeckt/ })).toHaveCount(18);
  await noOverflow(page);
  await page.getByRole("button", { name: "Start", exact: true }).click();
  await expect(page.getByRole("button", { name: /^Verdeckt/ })).toHaveCount(16, { timeout: 8000 });
  await page.getByRole("button", { name: "Stopp" }).click();
  await page.goto("/bibliothek/tipps/praesens/"); await noOverflow(page);
  await page.getByRole("button", { name: "Stimme" }).click();
  await page.getByRole("button", { name: /^Tempo/ }).click();
  await page.getByRole("button", { name: "Start", exact: true }).click();
  await expect(page.getByText(/^Geschafft/)).toBeVisible({ timeout: 25000 });
});

test("verb quizzes show a memory trick after a mistake, never after a right answer", async ({ page }) => {
  await onboard(page);
  for (const cat of ["modal", "irregular", "haben-sein", "partizip"]) {
    await page.goto(`/ueben/konjugation/${cat}/`);
    await page.getByRole("button", { name: "Starten" }).click();
    let seen = false;
    for (let i = 0; i < 10; i++) {
      await page.getByRole("radio").first().click();
      const wrong = await page.getByText("Nicht ganz.").isVisible();
      await expect(page.getByText("Trick", { exact: true })).toHaveCount(wrong ? 1 : 0);
      if (wrong && !seen) { seen = true; await noOverflow(page); }
      if (i < 9) await page.getByRole("button", { name: "Weiter" }).click();
    }
    expect(seen).toBe(true);
  }
});

test("trick of the day: guess, see the rule, answer kept after reload, new one next day", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-12-29T10:00:00"));
  await onboard(page);
  const card = page.getByRole("region", { name: "Trick des Tages" });
  await expect(card.getByText("Erst raten, dann siehst du den Trick.")).toBeVisible();
  await expect(card.getByRole("link", { name: "Ganzen Tipp ansehen" })).toHaveCount(0);
  const first = await card.locator("p").first().innerText();
  await card.getByRole("radio").first().click();
  await expect(card.getByText(/^(Richtig|Nicht ganz)\./)).toBeVisible();
  await page.reload();
  await expect(card.getByRole("link", { name: "Ganzen Tipp ansehen" })).toBeVisible();
  await noOverflow(page);
  await axeBoth(page);
  await page.clock.setFixedTime(new Date("2026-12-30T10:00:00"));
  await page.reload();
  await expect(card.getByText("Erst raten, dann siehst du den Trick.")).toBeVisible();
  expect(await card.locator("p").first().innerText()).not.toBe(first);
});

test("verb library: level marks, search, details, Perfekt quiz", async ({ page }) => {
  await onboard(page);
  await page.goto("/bibliothek/");
  await page.getByRole("link", { name: /Verben A1–C1/ }).click();
  const items = page.getByRole("main").locator("ul > li");
  await expect(items).toHaveCount(40);
  await page.getByRole("group", { name: "Niveau" }).getByRole("button", { name: "C1" }).click();
  await expect(page.getByText(/über dem B1-Niveau/)).toBeVisible();
  await page.getByRole("group", { name: "Niveau" }).getByRole("button", { name: "Alle" }).click();
  await page.getByRole("searchbox").fill("abfahren");
  await expect(items).toHaveCount(1);
  await items.getByRole("button").first().click();
  await expect(items.getByText("er fuhr ab")).toBeVisible();
  await expect(items.getByText("er ist abgefahren").first()).toBeVisible();
  await noOverflow(page);
  await axeBoth(page);
  await page.goto("/ueben/verben/#A1");
  for (let i = 0; i < 10; i++) {
    await page.getByRole("radiogroup", { name: "Antworten" }).getByRole("radio").first().click();
    await page.getByRole("button", { name: i === 9 ? "Ergebnis ansehen" : "Weiter" }).click();
  }
  await expect(page.getByRole("heading", { name: /von 10/ })).toBeVisible();
  await noOverflow(page);
});

test("pictures: a word shows its scene and steps through all three", async ({ page }) => {
  await onboard(page);
  await page.goto("/bibliothek/verben/");
  await page.getByRole("searchbox").fill("sprechen");
  await page.getByRole("main").getByRole("button", { name: /^sprechen/ }).first().click();
  const next = page.getByRole("button", { name: "Nächstes Bild (1 von 3)" });
  const img = next.locator("img");
  await expect(img).toBeVisible();
  await expect.poll(() => img.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(400);
  await next.click();
  await expect(page.getByRole("button", { name: "Nächstes Bild (2 von 3)" })).toBeVisible();
  await noOverflow(page);
  await axeBoth(page);
});
