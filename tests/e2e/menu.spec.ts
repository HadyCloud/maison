import { expect, test } from "@playwright/test";
import { formatPrice } from "@/lib/format";
import { expectNoA11yViolations } from "./axe";
import { dishWithPhoto, firstCategory, middleCategory, signatures } from "./carte";

test("goes from the top bar to La Carte; the tabs follow the scroll", async ({ page }) => {
  await page.goto("/");
  await page
    .getByRole("navigation", { name: "Navigation principale" })
    .getByRole("link", { name: "La Carte" })
    .click();
  await expect(page).toHaveURL(/\/menu$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/La Carte/);

  const tab = (category: typeof firstCategory) =>
    page.getByTestId("menu-tabs").getByRole("link", { name: category.name.fr, exact: true });
  await expect(tab(firstCategory)).toHaveAttribute("aria-current", "true");
  await tab(middleCategory).click();
  await expect(tab(middleCategory)).toHaveAttribute("aria-current", "true", { timeout: 5000 });
  await expect(page.locator(`#${middleCategory.id}`)).toBeInViewport();

  // Prices share one right-aligned column, in euros with two decimals.
  const dish = page.locator(`#${dishWithPhoto.id}`);
  await expect(dish.getByText(formatPrice(dishWithPhoto.price ?? 0, "fr")).first()).toBeVisible();
  await expect(dish.locator("img")).toHaveCount(1);
  await expectNoA11yViolations(page);
});

test("a signature on the home page links to its dish on the menu", async ({ page }) => {
  await page.goto("/");
  await page.getByTestId("signature-card").filter({ visible: true }).first().getByRole("link").click();
  const id = signatures[0]?.id;
  await expect(page).toHaveURL(new RegExp(`/menu#${id}$`));
  await expect(page.locator(`#${id}`)).toBeInViewport();
});
