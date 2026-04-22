import { Page, expect } from "@playwright/test";
import { randomInt } from "crypto";

export class Saleor {
    page: Page;

    constructor(page: Page) {
        this.page = page;
    }

    async selectRandomProduct() {
        const items = this.page.locator("article.group");
        const count = await items.count();
        
        const limit = Math.min(4, count);
        const index = randomInt(0, limit);
        
        const selectedItem = items.nth(index);        
        const name = (await selectedItem.locator("h3").textContent())?.trim() || "";
        const price = (await selectedItem.locator("span", { hasText: "$" }).first().textContent())?.trim() || "";
        
        console.log(`Selected product ${name} with price ${price}`);
        
        await selectedItem.locator("a").click();    
        await this.page.waitForTimeout(3000); 
        return { name, price };
    }

    async verifyProductDetails(expectedName: string) {

        const breadcrumbItems = this.page.locator("ol.flex.items-center li");
        await expect(breadcrumbItems).toHaveCount(3);

        const title = this.page.locator("h1").first();
        await expect(title).toBeVisible();
        await expect(title).toHaveText(expectedName);

        const priceLocator = this.page.locator("span", { hasText: "$" }).first();
        await expect(priceLocator).toBeVisible();

        let productPriceText = await priceLocator.innerText();
        let finalPrice = productPriceText.split(" - ")[0].trim();

        const selectOptionsBtn = this.page.getByRole("button", { name: /select options/i });
        if (await selectOptionsBtn.isVisible()) {

            const variantGroups = this.page.locator('[role="group"][aria-labelledby^="variant-label"]');
            const groupCount = await variantGroups.count();

            for (let i = 0; i < groupCount; i++) {

                const group = variantGroups.nth(i);
                const buttons = group.locator("button");
                const count = await buttons.count();

                if (count === 0) continue;

                const firstText = (await buttons.first().innerText()).trim();
                const isNumericGroup = !isNaN(Number(firstText));

                if (isNumericGroup && count > 1) {
                    await buttons.nth(1).click();
                    await this.page.waitForTimeout(3000);
                    console.log(`Selected size ${(await buttons.nth(1).innerText()).trim()}`);
                } else {
                    await buttons.last().click();
                    console.log(`Selected size ${firstText}`);
                }
            }

            await priceLocator.waitFor({ state: "visible" });

            productPriceText = await priceLocator.innerText();
            finalPrice = productPriceText.split(" - ")[0].trim();

            console.log(`Updated price after selection: ${finalPrice}`);
        }

        await expect(this.page.getByText("Secure checkout")).toBeVisible();
        await expect(this.page.getByText(/Free delivery/)).toBeVisible();

        const description = this.page.getByRole("button", { name: "Description" });
        await description.click();
        await this.page.waitForTimeout(3000);
        await expect(this.page.locator('[data-value="description"]')).toContainText(/./);

        const details = this.page.getByRole("button", { name: "Product Details" });
        await details.click();
        await this.page.waitForTimeout(3000);
        await expect(this.page.locator('[data-value="details"]')).toContainText(/./);

        const shipping = this.page.getByRole("button", { name: "Shipping & Returns" });
        await shipping.click();
        await this.page.waitForTimeout(3000);
        await expect(this.page.locator('[data-value="shipping"]')).toContainText(/./);

        const addToBagBtn = this.page.getByRole("button", { name: /add to bag/i });
        await expect(addToBagBtn).toBeEnabled();
        await addToBagBtn.click();
        await this.page.waitForTimeout(3000);

        console.log(`Added product to cart with price ${finalPrice}`);
        return finalPrice;
    }

    async verifyAddToBag(name: string, price: string) {

        const cartNavBtn = this.page.locator('[data-testid="CartNavItem"]');
        await expect(cartNavBtn).toBeVisible();

        const cartCount = cartNavBtn.locator("span").first();
        await expect(cartCount).not.toHaveText("0");

        await cartNavBtn.click();
        await this.page.waitForTimeout(3000);
        console.log(`Opened cart`);

        const cartDialog = this.page.locator('[role="dialog"], [data-testid*="cart"], aside');
        await expect(cartDialog).toBeVisible();

        await expect(cartDialog).toContainText(name);
        const priceText = await cartDialog.locator('span').filter({ hasText: '$' }).last().innerText();
        const actualPriceNum = parseFloat(priceText.replace(/[^0-9.]/g, ''));
        const expectedPriceNum = parseFloat(price.replace(/[^0-9.]/g, ''));

        expect(actualPriceNum).toBeGreaterThanOrEqual(expectedPriceNum);
        await expect(cartDialog.getByRole("link", { name: /checkout/i })).toBeVisible();
        await expect(cartDialog.getByRole("link", { name: /continue shopping/i })).toBeVisible();
        await this.page.waitForTimeout(3000);
    }

    async verifyCartCalculationsAndCleanup() {
        const cartDialog = this.page.locator('[role="dialog"]');
        await expect(cartDialog).toBeVisible();

        const shippingText = await cartDialog.getByText(/Add \$|free shipping/i).innerText();
        const freeShipping = Number(shippingText.replace(/[^0-9.]/g, ""));
        console.log(`Need $${freeShipping} more to get free shipping`);

        const subtotalLocator = cartDialog.getByText('Subtotal').locator('..').getByText('$').last();
        const initialSubtotalText = await subtotalLocator.innerText();
        const initialSubtotal = Number(initialSubtotalText.replace(/[^0-9.]/g, ""));
        console.log(`Initial subtotal is $${initialSubtotal}`);

        await cartDialog.locator('button:has(svg.lucide-plus)').click();

        await expect(subtotalLocator).not.toHaveText(initialSubtotalText);

        const updatedSubtotalText = await subtotalLocator.innerText();
        const updatedSubtotal = Number(updatedSubtotalText.replace(/[^0-9.]/g, ""));
        console.log(`Updated subtotal after increasing quantity is $${updatedSubtotal}`);

        expect(updatedSubtotal).toBeGreaterThan(initialSubtotal);
        const totalText = await cartDialog.getByText('Total').locator('..').getByText('$').last().innerText();
        const total = Number(totalText.replace(/[^0-9.]/g, ""));
        console.log(`Total price is $${total}`);

        expect(total).toBe(updatedSubtotal);
        await cartDialog.locator('button:has(svg.lucide-trash2)').click();
        await expect(cartDialog.locator('li')).toHaveCount(1);
        console.log(`Removed product from cart`);
    }

    async verifyBagIsEmpty() {
        const cartDialog = this.page.locator('[role="dialog"]');
        await expect(cartDialog).toBeVisible();
        await expect(cartDialog).toContainText('Your bag is empty');
        await expect(cartDialog).toContainText('(0 items)');
        await expect(cartDialog.getByRole('link', { name: /start shopping/i })).toBeVisible();
        console.log(`Bag is empty`);
    }
}