import { test, expect } from '@playwright/test';

test.describe('FinanceFlow App Full Flow', () => {
    test.beforeEach(async ({ page }) => {
        // Basic mocks for initialization
        await page.route('**/api/people', async (route) => {
            await route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify([{ id: 1, name: 'John Doe', age: 30 }]),
            });
        });

        await page.route('**/api/category', async (route) => {
            await route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify([
                    { id: 1, description: 'Alimentação', purpose: 0 }, // Despesa
                    { id: 2, description: 'Salário', purpose: 1 }, // Receita
                ]),
            });
        });

        await page.route('**/api/transaction', async (route) => {
            if (route.request().method() === 'GET') {
                await route.fulfill({
                    status: 200,
                    contentType: 'application/json',
                    body: JSON.stringify([]),
                });
            } else {
                await route.fulfill({ status: 201 });
            }
        });

        await page.route('**/api/report/people', async (route) => {
            await route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify({
                    people: [{ personId: 1, name: 'John Doe', totalRevenue: 0, totalExpense: 0, balance: 0 }],
                    grandTotalRevenue: 0,
                    grandTotalExpense: 0,
                    grandNetBalance: 0
                }),
            });
        });

        await page.route('**/api/report/categories', async (route) => {
            await route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify({
                    categories: [{ categoryId: 1, description: 'Alimentação', totalRevenue: 0, totalExpense: 0, balance: 0 }],
                    grandTotalRevenue: 0,
                    grandTotalExpense: 0,
                    grandNetBalance: 0
                }),
            });
        });

        await page.goto('/');
    });

    test('should navigate between Dashboard and Reports', async ({ page }) => {
        await page.click('button:has-text("Relatórios")');
        await expect(page.locator('h1')).toContainText('Relatórios Detalhados');

        await page.click('button:has-text("Dashboard")');
        await expect(page.locator('h1')).toContainText('Minha Visão Geral');
    });

    test('should handle validation errors from backend', async ({ page }) => {
        await page.locator('input[placeholder*="Aluguel"]').fill('Test Error');
        await page.locator('input[type="number"]').fill('100');
        await page.locator('select').first().selectOption({ label: 'John Doe (30 anos)' });
        await page.locator('select').last().selectOption({ label: 'Alimentação' });

        // Mock a validation error
        await page.route('**/api/transaction', async (route) => {
            if (route.request().method() === 'POST') {
                await route.fulfill({
                    status: 400,
                    contentType: 'text/plain',
                    body: 'Erro de validação simulado',
                });
            }
        });

        await page.click('button:has-text("Confirmar Lançamento")');
        await expect(page.locator('text=Erro de validação simulado')).toBeVisible();
    });

    test('should add and delete a transaction', async ({ page }) => {
        await page.locator('input[placeholder*="Aluguel"]').fill('Supermarket');
        await page.locator('input[type="number"]').fill('150');
        await page.getByRole('button', { name: 'Despesa' }).click();
        await page.locator('select').first().selectOption({ label: 'John Doe (30 anos)' });
        await page.locator('select').last().selectOption({ label: 'Alimentação' });

        // Mock GET after post
        await page.route('**/api/transaction', async (route) => {
            if (route.request().method() === 'GET') {
                await route.fulfill({
                    status: 200,
                    contentType: 'application/json',
                    body: JSON.stringify([{
                        id: 123,
                        description: 'Supermarket',
                        value: 150,
                        type: 0,
                        peopleId: 1,
                        categoryId: 1,
                        people: { id: 1, name: 'John Doe' },
                        category: { id: 1, description: 'Alimentação' }
                    }]),
                });
            } else {
                await route.fulfill({ status: 201 });
            }
        });

        await page.click('button:has-text("Confirmar Lançamento")');
        await expect(page.locator('table')).toContainText('Supermarket');

        // Test Delete
        await page.route('**/api/transaction/123', async (route) => {
            await route.fulfill({ status: 204 });
        });

        // Mock GET after delete (back to empty)
        await page.route('**/api/transaction', async (route) => {
            await route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify([]),
            });
        });

        page.on('dialog', dialog => dialog.accept());
        await page.locator('button:has(.lucide-trash2)').click({ force: true });

        await expect(page.locator('text=Nenhuma transação encontrada')).toBeVisible();
    });
});
