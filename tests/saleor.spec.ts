import { test, expect } from "@playwright/test";
import { Saleor } from "../pages/product";
import { FilterPage } from "../pages/Filters";
import { ProductListPage } from '../pages/ProductListPage';
import { ProductDetailPage } from '../pages/ProductDetailsPage';
import { config } from '../utils/envConfig';

test.describe("Saleor Tests", () => {



  test("Verify adding product to cart and data integrity", async ({ page }) => {

    const saleorPage = new Saleor(page);
    await page.goto(config.baseURL);
    const product = await saleorPage.selectRandomProduct();
    const finalPrice = await saleorPage.verifyProductDetails(product.name);
    await saleorPage.verifyAddToBag(product.name, finalPrice);
    await saleorPage.verifyCartCalculationsAndCleanup();
  });
});


test("Verify filters functionality", async ({ page }) => {

  const filterPage = new FilterPage(page);
  await page.goto(config.baseURL);
  await filterPage.category();
  await expect(page.getByRole('menuitemcheckbox', { name: 'T-shirts' }))
    .toHaveText('T-shirts');
  await filterPage.color();
  await filterPage.verifyProductCountRange();
  await filterPage.size();
  await filterPage.priceabove200();
  await filterPage.price();
  await filterPage.verifyProductPrice();
  await filterPage.sort();
});

test('Products listing page loads successfully', async ({ page }) => {
  const listPage = new ProductListPage(page);
  await page.goto(config.baseURL);
  await expect(page).toHaveTitle("Products · Saleor Storefront example");
  expect(page.url()).toContain('/products');

  const count = await listPage.getProductCount();
  console.log(`Total products found: ${count}`);

  expect(count).toBeGreaterThan(0);
  for (let i = 0; i < Math.min(count); i++) {
    const name = await listPage.getProductNameAt(i);
    console.log(`Product ${i + 1} name: "${name}"`);
    expect(name).not.toBe('');
  }

  for (let i = 0; i < Math.min(count); i++) {
    const price = await listPage.getProductPriceAt(i);
    console.log(`Product ${i + 1} price: "${price}"`);

    expect(price).not.toBe('');
    expect(price).toMatch(/\$[\d,.]+/);
  }

});

test('Product detail page shows valid price', async ({ page }) => {
  const listPage = new ProductListPage(page);
  const detailPage = new ProductDetailPage(page);

  await page.goto(config.baseURL);
  await listPage.clickProductAt(1);

  const price = await detailPage.getPrice();
  console.log(`Detail page price: "${price}"`);

  expect(price).not.toBe('');
  expect(price).toMatch(/\$[\d,.]+/);

  const url = detailPage.getURL();
  console.log(`Product URL: ${url}`);
  expect(url).toContain('/products/');
  const heading = await detailPage.getProductName();
  expect(heading.toLowerCase()).not.toContain('404');
  expect(heading.toLowerCase()).not.toContain('not found');

});

test('Product detail page shows variant options', async ({ page }) => {
  const listPage = new ProductListPage(page);
  const detailPage = new ProductDetailPage(page);
  await page.goto(config.baseURL);
  await listPage.clickProductAt(1);
  const variantCount = await detailPage.getVariantCount();
  console.log(`Variants found: ${variantCount}`);

  expect(variantCount).toBeGreaterThanOrEqual(1);

  for (let i = 0; i < variantCount; i++) {
    await detailPage.selectVariantAt(i);
    const price = await detailPage.getPrice();
    const variantText = await detailPage.getVariantTextAt(i);
    console.log(`Variant "${variantText}" price: ${price}`);
    const isEnabled = await detailPage.isVariantEnabledAt(i);
    console.log(`Variant "${variantText}" enabled: ${isEnabled}`);

    expect(price).toMatch(/\$[\d,.]+/);
    expect(price).not.toBe('$0.00');
    expect(price).not.toBe('$0');
  }

});