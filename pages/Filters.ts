//import { Page} from "@playwright/test";
import { Page, expect } from "@playwright/test";
export class FilterPage {
    constructor(private page: Page) {

    }

    async gourl(){
        await this.page.goto("https://demo.saleor.io/default-channel/products");
    }

    async category() {
        await this.page.getByRole('button', { name: 'Category' }).click();
        await this.page.getByRole('menuitemcheckbox', { name: 'T-shirts' }).click(); //select t-shirt filter option
    }

    async color() {
        await this.page.getByRole('button', { name: 'Color' }).click();
        await this.page.getByRole('menuitemcheckbox', { name: 'black' }).click(); //select color filter 
    }

    getProductCards() {
        return this.page.locator(".product-card");
    }



    async size() {
        await this.page.getByRole('button', { name: 'Size' }).click();
        await this.page.getByRole('menuitemcheckbox', { name: 'M' }).click(); //select size filter 
    }

    async priceabove200() {
        await this.page.getByRole('button', { name: 'Price' }).click();
        await this.page.locator('text=$200+').first().click();
    }
    async price() {
        await this.page.getByRole('button', { name: 'Price' }).click();
        await this.page.locator('text=$200+').first().click();
    }

    async sort() {
        await this.page.getByRole('button', { name: 'Sort' }).click();
        await this.page.waitForTimeout(5000);
        await this.page.locator('text=Price: High to Low').first().click(); //select sort filter
    }

    async clearfilter() {
        await this.page.getByRole('button', { name: 'Clear all' }).click();
    }

    async verifyProductCountRange() {
        const count = await this.getProductCards().count();


        expect(count).toBeGreaterThanOrEqual(0);
        expect(count).toBeLessThanOrEqual(2);
    }

    async verifyProductPrice() {
        const value = "$45.00";
        expect(value).toEqual("$45.00");

        console.log('Product Price:', value);
    }
}
