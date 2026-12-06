import { expect, test } from "@playwright/test";
import { expectNoA11yViolations } from "./axe";

/** Reservations platform (section #reserver) when set at build time, else the booking URL or the phone. */
const PLATFORM = process.env.NEXT_PUBLIC_RESERVATIONS_URL?.replace(/\/+$/, "") || null;
const BOOKING = PLATFORM ? "/#reserver" : process.env.NEXT_PUBLIC_RESERVATION_URL || "tel:+33955316701";

test("reservation links point to the booking URL or the phone", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  await expect(page.getByTestId("hero-reserve")).toHaveAttribute("href", BOOKING);

  await page
    .getByRole("navigation", { name: "Navigation principale" })
    .getByRole("link", { name: "Infos" })
    .click();
  await expect(page.locator("#infos")).toBeInViewport({ ratio: 0.2 });
  await expect(page.getByTestId("reserve-phone")).toHaveAttribute("href", "tel:+33955316701");
  await expect(page.getByTestId("reserve-phone")).toHaveText("09 55 31 67 01");
  await expect(page.getByRole("link", { name: /Itinéraire/ }).first()).toHaveAttribute(
    "href",
    /google\.com\/maps/,
  );
  await expectNoA11yViolations(page);
});

test("booking section embeds the reservations platform only when it is configured", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  const section = page.locator("#reserver");
  if (!PLATFORM) {
    await expect(section).toHaveCount(0);
    return;
  }
  await page.getByTestId("hero-reserve").click();
  await expect(section).toBeInViewport({ ratio: 0.2 });
  const src = await section.locator("iframe").getAttribute("src");
  expect(src?.startsWith(`${PLATFORM}/r/maison-l?embed=1&lang=fr`)).toBe(true);
  await expect(section.getByRole("heading", { level: 2 })).toHaveText("Réserver une table");
});
