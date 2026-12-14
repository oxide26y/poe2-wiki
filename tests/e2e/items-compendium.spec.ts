import { expect, test } from "@playwright/test";

test.describe("v1.7.0 Equipment & Uniques Compendium (/items)", () => {
  test("serves validated /api/items across Base and Unique slots and integrates with /sitemap.xml", async ({
    request,
  }) => {
    const apiRes = await request.get("/api/items");
    expect(apiRes.status()).toBe(200);
    const catalog = (await apiRes.json()) as {
      status?: string;
      isSample?: boolean;
      items?: Array<{ rarity?: string; slot?: string }>;
    };
    expect(catalog.status).toBe("verified");
    expect(catalog.isSample).toBe(false);
    expect(catalog.items?.length).toBeGreaterThanOrEqual(2000);

    const rarities = new Set(catalog.items?.map((i) => i.rarity));
    expect(rarities.has("base")).toBe(true);
    expect(rarities.has("unique")).toBe(true);

    const slots = new Set(catalog.items?.map((i) => i.slot));
    expect(slots.has("weapon")).toBe(true);
    expect(slots.has("armour")).toBe(true);
    expect(slots.has("accessory")).toBe(true);
    expect(slots.has("flask")).toBe(true);

    const sitemapRes = await request.get("/sitemap.xml");
    expect(sitemapRes.status()).toBe(200);
    expect(await sitemapRes.text()).toContain("/items");
  });

  test("filters /items by rarity, slots, category reset, defence, attribute, affix search, and pagination with zero horizontal overflow", async ({
    page,
  }) => {
    await page.goto("/items");

    await expect(page.getByTestId("items-result-count")).toContainText("2030");
    await expect(page.getByTestId("items-result-count")).toContainText("36");

    // Zero horizontal overflow on initial render (covers 360/390/768/1280/1440px projects, nav & filters)
    const initialOverflow = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    expect(initialOverflow.scrollWidth).toBeLessThanOrEqual(initialOverflow.innerWidth);

    // Load-more pagination
    await page.getByTestId("items-load-more").click();
    await expect(page.getByTestId("items-result-count")).toContainText("72");

    // Rarity toggle: base -> unique
    await page.getByTestId("item-rarity-base").click();
    await expect(page.getByTestId("items-result-count")).toContainText("1595");
    await page.getByTestId("item-rarity-unique").click();
    await expect(page.getByTestId("items-result-count")).toContainText("435");

    // Slot navigation & category reset on slot change
    await page.getByTestId("item-slot-armour").click();
    await expect(page.getByTestId("item-cat-body-armour")).toBeVisible();
    await page.getByTestId("item-cat-body-armour").click();
    await expect(page.getByTestId("item-card-unique-bitterbloom")).toBeVisible();

    await page.getByTestId("item-slot-weapon").click();
    await expect(page.getByTestId("item-cat-body-armour")).toHaveCount(0);
    await expect(page.getByTestId("item-cat-bow")).toBeVisible();
    await expect(page.getByTestId("item-card-unique-widowhail")).toBeVisible();

    await page.getByTestId("item-slot-accessory").click();
    await expect(page.getByTestId("item-card-unique-igniferis")).toBeVisible();

    await page.getByTestId("item-slot-flask").click();
    await expect(page.getByTestId("item-card-unique-olroth-s-resolve")).toBeVisible();

    // Defence + Attribute filters
    await page.getByTestId("item-slot-armour").click();
    await page.getByTestId("item-def-energy_shield").click();
    await page.getByTestId("item-attr-INT").click();
    await expect(page.getByTestId("item-card-unique-bitterbloom")).toBeVisible();
    await expect(page.getByTestId("item-card-unique-blackbraid")).toHaveCount(0);

    await page.getByTestId("item-def-armour").click();
    await page.getByTestId("item-attr-STR").click();
    await expect(page.getByTestId("item-card-unique-blackbraid")).toBeVisible();

    await page.getByTestId("item-rarity-all").click();
    await page.getByTestId("item-attr-ALL").click();
    await page.getByTestId("item-def-ward").click();
    await expect(page.getByTestId("item-card-base-runeforged-chain-mail")).toBeVisible();

    await page.getByTestId("item-def-hybrid").click();
    await expect(page.getByTestId("item-card-unique-apron-of-emiran")).toBeVisible();

    await page.getByTestId("item-slot-all").click();
    await page.getByTestId("item-def-none").click();
    await page.getByTestId("item-attr-NONE").click();
    await expect(page.getByTestId("item-card-unique-widowhail")).toBeVisible();

    await page.getByTestId("item-attr-INT").click();
    await expect(page.getByTestId("item-card-unique-widowhail")).toHaveCount(0);

    // Reset & affix keyword search
    await page.getByTestId("items-reset-filters").click();
    await expect(page.getByTestId("items-result-count")).toContainText("2030");

    await page.getByTestId("items-search-input").fill("Chaos Resistance");
    await expect(page.getByTestId("item-card-unique-ghostwrithe")).toBeVisible();

    // Zero horizontal overflow after filter interactions
    const filteredOverflow = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    expect(filteredOverflow.scrollWidth).toBeLessThanOrEqual(filteredOverflow.innerWidth);
  });

  test("opens accessible item detail modal, syncs ?item= URL, closes via Escape & close button, and hydrates deep links", async ({
    page,
  }) => {
    await page.goto("/items");
    await page.getByTestId("items-search-input").fill("Ghostwrithe");

    const ghostwritheCard = page.getByTestId("item-card-unique-ghostwrithe");
    await expect(ghostwritheCard).toBeVisible();
    await ghostwritheCard.click();

    const modal = page.getByTestId("item-detail-modal");
    await expect(modal).toBeVisible();
    await expect(modal).toHaveAttribute("role", "dialog");
    await expect(modal).toHaveAttribute("aria-modal", "true");
    await expect(modal).toHaveAttribute("aria-labelledby", "item-modal-title");
    await expect(modal).toContainText("Ghostwrithe");
    await expect(modal).toContainText("Chaos Resistance");

    await expect
      .poll(() => new URL(page.url()).searchParams.get("item"))
      .toBe("unique-ghostwrithe");

    const modalOverflow = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    expect(modalOverflow.scrollWidth).toBeLessThanOrEqual(modalOverflow.innerWidth);

    // Close via Escape key
    await page.keyboard.press("Escape");
    await expect(modal).toHaveCount(0);

    // Re-open & close via close button
    await ghostwritheCard.click();
    await expect(modal).toBeVisible();
    await page.getByTestId("close-item-modal").click();
    await expect(modal).toHaveCount(0);

    // Deep-link hydration on /items?item=unique-headhunter
    await page.goto("/items?item=unique-headhunter");
    await expect(modal).toBeVisible();
    await expect(modal).toHaveAttribute("aria-labelledby", "item-modal-title");
    await expect(modal).toContainText("Headhunter");
  });

  test("indexes items in /search under search-kind-item and recalls by name & Chinese label", async ({
    page,
  }) => {
    await page.goto("/search");
    await expect(page.getByTestId("search-index-ready")).toContainText("装备", {
      timeout: 15000,
    });

    await page.getByTestId("search-kind-item").click();
    await page.getByTestId("global-search-input").fill("幽魂之裹");
    const hit = page.getByTestId("search-result-item:unique-ghostwrithe");
    await expect(hit).toBeVisible();
    await expect(hit).toHaveAttribute("href", "/items?item=unique-ghostwrithe");
  });
});
