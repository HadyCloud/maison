import { expect, test } from "@playwright/test";
import { expectNoA11yViolations } from "./axe";

/** Reservations platform shown in section #reserver (same default as src/config/site.ts). */
const PLATFORM = (
  process.env.NEXT_PUBLIC_RESERVATIONS_URL || "https://reservations.hadyjomaa0.workers.dev"
).replace(/\/+$/, "");
const BOOKING = "/#reserver";

test("reservation links point to the booking section, the phone stays a phone link", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  await expect(page.getByTestId("hero-reserve")).toHaveAttribute("href", BOOKING);
  await expect(page.getByTestId("nav-reserve")).toHaveAttribute("href", BOOKING);
  await expect(page.getByTestId("nav-reserve")).toHaveText("Réserver");

  await page
    .getByRole("navigation", { name: "Navigation principale" })
    .getByRole("link", { name: "Infos" })
    .click();
  await expect(page.locator("#infos")).toBeInViewport({ ratio: 0.2 });
  await expect(page.getByTestId("reserve-online")).toHaveAttribute("href", "#reserver");
  await expect(page.getByTestId("privatisation-cta")).toHaveAttribute("href", BOOKING);
  await expect(page.getByTestId("privatisation-cta")).toHaveText("Réserver");
  await expect(page.getByTestId("reserve-phone")).toHaveAttribute("href", "tel:+33955316701");
  await expect(page.getByTestId("reserve-phone")).toHaveText("09 55 31 67 01");
  await expect(page.getByRole("link", { name: /Itinéraire/ }).first()).toHaveAttribute(
    "href",
    /google\.com\/maps/,
  );
  await expectNoA11yViolations(page);
});

test("booking section embeds the reservations platform", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  const section = page.locator("#reserver");
  await page.getByTestId("hero-reserve").click();
  await expect(section).toBeInViewport({ ratio: 0.2 });
  const src = await section.locator("iframe").getAttribute("src");
  expect(src?.startsWith(`${PLATFORM}/r/maison-l?embed=1&lang=fr`)).toBe(true);
  await expect(section.getByRole("heading", { level: 2 })).toHaveText("Réserver une table");
});
