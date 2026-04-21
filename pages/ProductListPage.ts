// pages/ProductListPage.ts
import { Page, Locator } from '@playwright/test';

export class ProductListPage {
  readonly page: Page;
  readonly url: string;
  readonly productCards: Locator;
  readonly pageHeading: Locator;

  constructor(page: Page) {
    this.page = page;
    this.url = 'https://demo.saleor.io/default-channel/products';

    // Locators
    this.productCards = page.locator('a[href*="/products/"]');
    this.pageHeading  = page.locator('h1, h2').first();
  }
  async goto(): Promise<void> {
    await this.page.goto(this.url);
    await this.page.waitForLoadState('networkidle');
    await this.page.waitForTimeout(2000);
  }
  async getProductCount(): Promise<number> {
    return await this.productCards.count();
  }
  async getProductNameAt(index: number): Promise<string> {
    const card = this.productCards.nth(index);
    const text = await card.locator('p, h3, span').first().innerText();
    return text.trim();
  }
  async getProductPriceAt(index: number): Promise<string> {
    const card    = this.productCards.nth(index);
    const allText = await card.innerText();
    const match   = allText.match(/\$[\d,.]+/);
    return match ? match[0] : '';
  }
  async getProductHrefAt(index: number): Promise<string | null> {
    return await this.productCards.nth(index).getAttribute('href');
  }
  async clickProductAt(index: number): Promise<void> {
    const href = await this.getProductHrefAt(index);
    await this.page.goto(`https://demo.saleor.io${href}`);
    await this.page.waitForLoadState('networkidle');
    await this.page.waitForTimeout(2000);
  }
}