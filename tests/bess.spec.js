import { test, expect } from "@playwright/test";
import products from "../src/data/bess.json" with { type: "json" };

async function ready(page) {
  await page.waitForFunction(() => document.documentElement.dataset.appReady === "true");
  await page.evaluate(async () => {
    document.querySelectorAll("img").forEach((image) => (image.loading = "eager"));
    await Promise.all([...document.images].map((image) => image.decode().catch(() => {})));
    await document.fonts.ready;
  });
}

for (const product of [null, ...products]) {
  const url = "/bess" + (product ? "/" + product.id : "");
  test(url + " technical catalogue", async ({ page }, info) => {
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    const failures = [];
    page.on("response", (response) => {
      if (response.status() >= 400) failures.push(response.url());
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
      "index, follow",
    );
    await expect(page.locator(".bess-preview-bar")).toHaveCount(0);
    expect(
      await page
        .locator("main img")
        .evaluateAll((images) =>
          images.every((image) => image.naturalWidth > 0 && getComputedStyle(image).objectFit === "contain"),
        ),
    ).toBe(true);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    ).toBe(true);

    const copy = await page.locator(".bess-copy").boundingBox();
    const visual = await page.locator(".bess-product-stage").boundingBox();
    if (Number(info.project.name) < 768)
      expect(visual.y).toBeGreaterThanOrEqual(copy.y + copy.height - 1);
    else expect(visual.x).toBeGreaterThan(copy.x + copy.width - 1);

    if (Number(info.project.name) < 1024)
      await page.getByRole("button", { name: "Menü", exact: true }).click();
    const nav = page.locator(
      Number(info.project.name) >= 1024 ? ".desktop" : "#mobile-navigation",
    );
    const bessLink = nav.getByRole("link", { name: "BESS", exact: true });
    await expect(bessLink).toHaveAttribute("aria-current", "page");
    await expect(bessLink).toHaveAttribute("href", "/bess");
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
      await page.keyboard.press("Escape");
      await expect(dialog).not.toBeVisible();
      await expect(zoom).toBeFocused();
      await page.getByRole("link", { name: "BESS üniteleri", exact: true }).click();
      await expect(page).toHaveURL(/\/bess#uniteler$/);
    } else {
      await page.getByRole("link", { name: "Üniteleri keşfet" }).click();
      await expect(page.locator("#uniteler")).toBeInViewport();
      await expect(page.locator(".bess-unit")).toHaveCount(3);
      for (const item of products) {
        const row = page
          .locator(".bess-unit")
          .filter({ has: page.getByRole("heading", { name: item.name, exact: true }) });
        await expect(row).toContainText(item.capacity);
        expect((await row.boundingBox()).height).toBeGreaterThanOrEqual(44);
        await row.click();
        await expect(page).toHaveURL(new RegExp("/bess/" + item.id + "$"));
        await page.reload();
        await expect(page.locator("h1")).toHaveText(item.name);
        await page.getByRole("link", { name: "BESS üniteleri" }).click();
      }
    }
    await page.getByRole("link", { name: "İletişime geç", exact: true }).click();
    await expect(page.locator("h1")).toHaveText("İletişim");
    expect(errors).toEqual([]);
    expect(failures).toEqual([]);
  });
}

test("BESS navigation, legacy URL and reduced motion", async ({ page }) => {
  await page.goto("/");
  await ready(page);
  await expect(page.locator("main .bess-intro")).toHaveCount(0);
  await page.goto("/?sayfa=bess");
  await expect(page.locator("h1")).toHaveText("Batarya enerji depolama");
  for (const product of products) {
    await page.goto("/?sayfa=bess&id=" + product.id);
    await expect(page.locator("h1")).toHaveText(product.name);
  }
  await page.goto("/?sayfa=bess&id=unknown");
  await expect(page.locator("h1")).toHaveText("Sayfa bulunamadı");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/bess");
  await ready(page);
  expect(
    await page
      .locator(".bess-product-family img")
      .first()
      .evaluate((image) => image.style.transform.startsWith("matrix3d")),
  ).toBe(true);
});
