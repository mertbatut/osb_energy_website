import { test, expect } from "@playwright/test";
import products from "../src/data/bess.json" with { type: "json" };
const designs = ["tas", "antrasit", "katalog"];
async function ready(page) {
  await page.waitForFunction(() => document.documentElement.dataset.appReady === "true");
  await page.evaluate(async () => {
    document.querySelectorAll("img").forEach((i) => (i.loading = "eager"));
    await Promise.all([...document.images].map((i) => i.decode().catch(() => {})));
    await document.fonts.ready;
  });
}
for (const variant of designs)
  for (const product of [null, ...products]) {
    const base = "/bess-onizleme/" + variant,
      url = base + (product ? "/" + product.id : "");
    test("design " + url, async ({ page }, info) => {
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      const failures = [];
      page.on("response", (r) => {
        if (r.status() >= 400) failures.push(r.url());
      });
      await page.goto(url);
      await ready(page);
      await expect(page.locator("h1")).toHaveText(
        product ? product.name : "Batarya enerji depolama",
      );
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        "href",
        "https://osbenergywebsite.vercel.app" + url,
      );
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
        "content",
        "noindex, follow",
      );
      expect(
        await page
          .locator("main img")
          .evaluateAll((images) =>
            images.every((i) => i.naturalWidth > 0 && getComputedStyle(i).objectFit === "contain"),
          ),
      ).toBe(true);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
      ).toBe(true);
      const text = await page.locator(".bess-copy").boundingBox(),
        visual = await page.locator(".bess-product-stage").boundingBox();
      if (Number(info.project.name) < 768 || (variant === "antrasit" && !product))
        // The dark hero overlaps only the transparent image margin by 32 px.
        expect(visual.y + (variant === "antrasit" && !product ? 32 : 0)).toBeGreaterThanOrEqual(
          text.y + text.height - 1,
        );
      else expect(visual.x).toBeGreaterThan(text.x + text.width - 1);
      if (Number(info.project.name) < 1024)
        await page.getByRole("button", { name: "Menü", exact: true }).click();
      const nav = page.locator(
        Number(info.project.name) >= 1024 ? ".desktop" : "#mobile-navigation",
      );
      await expect(nav.getByRole("link", { name: "BESS", exact: true })).toHaveAttribute(
        "aria-current",
        "page",
      );
      await expect(nav.getByRole("link", { name: "BESS", exact: true })).toHaveAttribute(
        "href",
        base,
      );
      if (Number(info.project.name) < 1024) await page.keyboard.press("Escape");
      if (product) {
        await expect(page.locator(".bess-description")).toHaveText(product.description);
        for (const [label, value] of product.specs) {
          await expect(page.locator(".bess-specifications")).toContainText(label);
          await expect(page.locator(".bess-specifications")).toContainText(value);
        }
        const zoom = page.getByRole("button", { name: "Ürün görselini büyüt" });
        await zoom.click();
        const dialog = page.getByRole("dialog", { name: "BESS ürün görseli" });
        await expect(dialog).toBeVisible();
        await expect(dialog.locator("img")).toHaveAttribute("alt", product.name);
        for (let i = 0; i < 3; i++) {
          await page.keyboard.press("Tab");
          expect(await dialog.evaluate((d) => d.contains(document.activeElement))).toBe(true);
        }
        await page.keyboard.press("Escape");
        await expect(dialog).not.toBeVisible();
        await expect(zoom).toBeFocused();
        const next = designs[(designs.indexOf(variant) + 1) % 3];
        await page
          .getByRole("navigation", { name: "Tasarım seçimi" })
          .locator(`a[href="/bess-onizleme/${next}/${product.id}"]`)
          .click();
        await expect(page.locator("h1")).toHaveText(product.name);
        await page.getByRole("link", { name: "BESS üniteleri", exact: true }).click();
        await expect(page).toHaveURL(new RegExp("/bess-onizleme/" + next + "#uniteler$"));
      } else {
        await page.getByRole("link", { name: "Üniteleri keşfet" }).click();
        await expect(page.locator("#uniteler")).toBeInViewport();
        await expect(page.locator(".bess-unit")).toHaveCount(3);
        for (const p of products) {
          const row = page
            .locator(".bess-unit")
            .filter({ has: page.getByRole("heading", { name: p.name, exact: true }) });
          await expect(row).toContainText(p.capacity);
          expect((await row.boundingBox()).height).toBeGreaterThanOrEqual(44);
          await row.click();
          await expect(page).toHaveURL(new RegExp(base + "/" + p.id + "$"));
          await page.reload();
          await expect(page.locator("h1")).toHaveText(p.name);
          await page.getByRole("link", { name: "BESS üniteleri" }).click();
        }
      }
      await page.getByRole("link", { name: "İletişime geç", exact: true }).click();
      await expect(page.locator("h1")).toHaveText("İletişim");
      expect(errors).toEqual([]);
      expect(failures).toEqual([]);
    });
  }
test("BESS menu, original URLs and reduced motion", async ({ page }, info) => {
  await page.goto("/");
  await ready(page);
  await expect(page.locator("main .bess-intro")).toHaveCount(0);
  if (Number(info.project.name) < 1024)
    await page.getByRole("button", { name: "Menü", exact: true }).click();
  await page
    .locator(Number(info.project.name) < 1024 ? "#mobile-navigation" : ".desktop")
    .getByRole("link", { name: "BESS", exact: true })
    .click();
  await expect(page).toHaveURL(/\/bess$/);
  for (const product of products) {
    await page.goto("/?sayfa=bess&id=" + product.id);
    await expect(page.locator("h1")).toHaveText(product.name);
  }
  await page.goto("/?sayfa=bess&id=unknown");
  await expect(page.locator("h1")).toHaveText("Sayfa bulunamadı");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/bess-onizleme/tas");
  await ready(page);
  expect(
    await page
      .locator(".bess-hero-image img")
      .evaluate((i) => i.style.transform.startsWith("matrix3d")),
  ).toBe(true);
});
