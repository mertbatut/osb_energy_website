import { test, expect } from "@playwright/test";
import data from "../src/data/content.json" with { type: "json" };
const routes = [
  ["/", "DENEYİM, KALİTE ve BAŞARIYI"],
  ["/hakkimizda", "20 Yıllık Yenilenebilir Enerji Deneyimi"],
  ["/faaliyet-alanlari", "Faaliyet Alanları"],
  ["/projeler", "Projeler"],
  ["/blog", "Blog"],
  ["/iletisim", "İletişim"],
  ["/kvkk", "KVKK"],
  ["/tasarim-sistemi", "Tasarım Sistemi"],
  ...data.projects.map((p) => ["/projeler/" + p.id, p.title]),
  ...data.pages.slice(1, 5).map((p, i) => ["/faaliyet-alanlari/" + i, p.title]),
  ...data.blogs.map((b, i) => ["/blog/" + i, b.title]),
];
async function loadImages(page) {
  await page.waitForFunction(() => document.documentElement.dataset.appReady === "true");
  await page.evaluate(async () => {
    const imgs = [...document.images];
    imgs.forEach((i) => (i.loading = "eager"));
    await Promise.all(imgs.map((i) => i.decode().catch(() => {})));
    await document.fonts.ready;
  });
}
for (const [url, title] of routes) {
  test("page " + url, async ({ page }) => {
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    const failures = [];
    page.on("response", (r) => {
      if (r.status() >= 400) failures.push(r.url() + ":" + r.status());
    });
    await page.goto(url);
    await expect(page.locator("h1")).toContainText(title);
    await loadImages(page);
    const broken = await page.evaluate(() =>
      [...document.images].filter((i) => !i.naturalWidth).map((i) => i.src),
    );
    expect(broken).toEqual([]);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    ).toBe(true);
    expect(await page.locator('a[href=""], a[href="#"]').count()).toBe(0);
    expect(errors).toEqual([]);
    expect(failures).toEqual([]);
    if (url !== "/tasarim-sistemi")
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "index, follow");
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      "https://osbenergywebsite.vercel.app" + url,
    );
    const item = url.startsWith("/projeler/")
      ? data.projects.find((p) => url.endsWith("/" + p.id))
      : url.startsWith("/faaliyet-alanlari/")
        ? data.pages[Number(url.split("/").pop()) + 1]
        : url.startsWith("/blog/")
          ? data.blogs[Number(url.split("/").pop())]
          : null;
    if (item)
      for (const line of item.text) {
        const parts = line.replace(/^• /, "").split(": ");
        for (const part of parts) await expect(page.locator("main")).toContainText(part);
      }
  });
}
test("filters and Turkish search combine", async ({ page }) => {
  await page.goto("/projeler");
  await expect(page.locator("#count")).toHaveText("27 proje");
  await page.getByRole("button", { name: "RES", exact: true }).click();
  await expect(page.locator("#count")).toHaveText("24 proje");
  await page.getByRole("button", { name: "GES", exact: true }).click();
  await expect(page.locator("#count")).toHaveText("3 proje");
  await page.getByRole("searchbox").fill("ışıksoy");
  await expect(page.locator("#count")).toHaveText("1 proje");
  await page.getByRole("button", { name: "Tümü", exact: true }).click();
  await expect(page.locator("#count")).toHaveText("4 proje");
  await page.getByRole("searchbox").fill("ALTIEYLÜL");
  await expect(page.locator("#count")).toHaveText("2 proje");
  await page.getByRole("button", { name: "GES", exact: true }).click();
  await expect(page.locator("#count")).toHaveText("0 proje");
  await expect(page.getByText("Aramanıza uygun proje bulunamadı.")).toBeVisible();
});
test("gallery keyboard, wrap and focus", async ({ page }) => {
  await page.goto("/projeler/3");
  const trigger = page.getByRole("button", { name: "Kapak fotoğrafını büyüt" });
  await trigger.click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog.locator("output")).toHaveText("1 / 10");
  await page.keyboard.press("ArrowLeft");
  await expect(dialog.locator("output")).toHaveText("10 / 10");
  await dialog.getByRole("button", { name: "Sonraki" }).click();
  await expect(dialog.locator("output")).toHaveText("1 / 10");
  await dialog.getByRole("button", { name: "Önceki" }).click();
  await expect(dialog.locator("output")).toHaveText("10 / 10");
  for (let i = 0; i < 7; i++) {
    await page.keyboard.press("Tab");
    expect(
      await page.evaluate(() =>
        document.querySelector("dialog[open]").contains(document.activeElement),
      ),
    ).toBe(true);
  }
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await expect(trigger).toBeFocused();
});
test("mobile menu and active links", async ({ page }, testInfo) => {
  test.skip(Number(testInfo.project.name) >= 1024);
  await page.goto("/");
  const trigger = page.getByRole("button", { name: "Menü", exact: true });
  const box = await trigger.boundingBox();
  expect(box.width).toBeGreaterThanOrEqual(44);
  expect(box.height).toBeGreaterThanOrEqual(44);
  expect(Math.abs(box.x + box.width / 2 - Number(testInfo.project.name) / 2)).toBeLessThan(1);
  await trigger.click();
  const dialog = page.getByRole("dialog", { name: "Mobil menü" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("link", { name: "Ana Sayfa", exact: true })).toHaveAttribute(
    "aria-current",
    "page",
  );
  for (let i = 0; i < 10; i++) {
    await page.keyboard.press("Tab");
    expect(
      await page.evaluate(() =>
        document.querySelector("dialog[open]").contains(document.activeElement),
      ),
    ).toBe(true);
  }
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  await trigger.click();
  await dialog.getByRole("link", { name: "Projeler", exact: true }).click();
  await expect(page.locator("h1")).toHaveText("Projeler");
  await expect(page.getByRole("dialog")).not.toBeVisible();
});
test("references pause, resume and reduced motion", async ({ page }) => {
  await page.goto("/");
  const control = page.getByRole("button", { name: "Referans animasyonunu duraklat" });
  await control.click();
  expect(
    await page.locator(".reference-track").evaluate((e) => getComputedStyle(e).animationPlayState),
  ).toBe("paused");
  await page.getByRole("button", { name: "Referans animasyonunu sürdür" }).click();
  expect(
    await page.locator(".reference-track").evaluate((e) => getComputedStyle(e).animationPlayState),
  ).toBe("running");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(control).not.toBeVisible();
  expect(
    await page.locator(".reference-track").evaluate((e) => getComputedStyle(e).animationName),
  ).toBe("none");
  await expect(page.locator(".reference-track ul[aria-hidden]")).not.toBeVisible();
  expect(await page.locator(".reference-track ul:first-child li").count()).toBe(11);
  await loadImages(page);
  expect(
    await page
      .locator(".reference-track ul:first-child img")
      .evaluateAll((imgs) => imgs.every((i) => i.naturalWidth === 225 && i.naturalHeight === 110)),
  ).toBe(true);
});
test("legacy query IDs and not found", async ({ page }) => {
  for (const [url, title] of [
    ["/?sayfa=proje&id=5", "IŞIKSOY TEKSTIL RES-2"],
    ["/ProductDetails?id=3", data.projects[0].title],
    ["/BlogDetails?id=1", data.blogs[0].title],
    ["/BlogDetails?id=3", data.blogs[2].title],
    ["/?sayfa=yazi&id=0", data.blogs[0].title],
    ["/?sayfa=hizmet&id=3", data.pages[4].title],
    ["/?sayfa=bilinmeyen", "Sayfa bulunamadı"],
    ["/?sayfa=hizmet&id=99", "Sayfa bulunamadı"],
    ["/?sayfa=yazi", "Sayfa bulunamadı"],
    ["/BlogDetails?id=0", "Sayfa bulunamadı"],
    ["/projeler/999", "Sayfa bulunamadı"],
  ]) {
    await page.goto(url);
    await expect(page.locator("h1")).toContainText(title);
  }
});
test("hero image selection and section links", async ({ page }, testInfo) => {
  await page.goto("/");
  await loadImages(page);
  const image = page.locator(".hero-media img");
  expect(await image.evaluate((i) => i.currentSrc)).toContain(
    Number(testInfo.project.name) < 768 ? "hero-wind-mobile.webp" : "hero-wind-wide.webp",
  );
  await page.getByRole("link", { name: "Projeleri incele", exact: true }).click();
  await expect(page).toHaveURL(/#projelerimiz$/);
  await expect
    .poll(() =>
      page.locator("#projelerimiz").evaluate((e) => Math.abs(e.getBoundingClientRect().top)),
    )
    .toBeLessThan(2);
});
