// pages/ProductDetailPage.ts
import { Page, Locator } from '@playwright/test';
export class ProductDetailPage {
  readonly page: Page;
  readonly productTitle: Locator;
  readonly bodyContent: Locator;
  readonly variantButtons: Locator;

  constructor(page: Page) {
    this.page = page;

    // Locators
    this.productTitle   = page.locator('h1').first();
    this.bodyContent    = page.locator('body');
    this.variantButtons = page.locator('button').filter({
      hasText: /^(XS|S|M|L|XL|XXL|\d+)$/
    });
  }
  async getProductName(): Promise<string> {
    return await this.productTitle.innerText();
  }
  async getPrice(): Promise<string> {
    const bodyText = await this.bodyContent.innerText();
    const match    = bodyText.match(/\$[\d,.]+/);
    return match ? match[0] : '';
  }
  getURL(): string {
    return this.page.url();
  }
  async getVariantCount(): Promise<number> {
    return await this.variantButtons.count();
  }
  async selectVariantAt(index: number): Promise<void> {
    await this.variantButtons.nth(index).click();
    await this.page.waitForTimeout(1000);
  }
  async getVariantTextAt(index: number): Promise<string> {
    return await this.variantButtons.nth(index).innerText();
  }
  async isVariantEnabledAt(index: number): Promise<boolean> {
    const btn      = this.variantButtons.nth(index);
    const disabled = await btn.getAttribute('disabled');
    return disabled === null;
  }
}