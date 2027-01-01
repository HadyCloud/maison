import { expect, test } from "@playwright/test";
import { site } from "@/config/site";
import { expectNoA11yViolations } from "./axe";

test("legal page: linked at the bottom of every page, with everything the law asks for", async ({ page }) => {
  const link = page.getByRole("contentinfo").getByRole("link", { name: "Mentions légales" });
  for (const path of ["/", "/menu"]) {
    await page.goto(path);
    await expect(link).toHaveAttribute("href", "/mentions-legales");
  }
  await link.click();
  await expect(page).toHaveURL(/\/mentions-legales$/);
  await expect(page).toHaveTitle(/Mentions légales/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Mentions légales");

  const main = page.getByRole("main");
  const { legal } = site;
  const facts = [
    legal.company,
    `${legal.form} au capital de ${legal.capital}`,
    legal.registeredOffice,
    legal.rcs,
    legal.vat,
    legal.publisher,
    site.phone.primary.display,
    legal.host.name,
    legal.host.address,
    legal.host.phone,
  ];
  for (const fact of facts) await expect(main).toContainText(fact);
  await expect(main.getByRole("link", { name: site.email })).toHaveAttribute("href", `mailto:${site.email}`);
  await expect(main.getByRole("link", { name: "politique de confidentialité" })).toHaveAttribute(
    "href",
    `${site.reservations.url}/confidentialite`,
  );
  await expectNoA11yViolations(page);
});

test("legal page in the three languages, down to the smallest phones", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/mentions-legales");
  for (const [lang, title, dir] of [
    ["fr", "Mentions légales", "ltr"],
    ["en", "Legal notice", "ltr"],
    ["ar", "إشعار قانوني", "rtl"],
  ] as const) {
    await page.getByRole("banner").getByTestId(`lang-${lang}`).click();
    await expect(page.locator("html")).toHaveAttribute("lang", lang);
    await expect(page.locator("html")).toHaveAttribute("dir", dir);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(title);
    await expect(page.getByRole("contentinfo").getByRole("link", { name: title })).toBeVisible();
    await expect(page.getByRole("main")).toContainText(site.legal.rcs);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth),
    ).toBe(0);
    await expectNoA11yViolations(page);
  }
});
