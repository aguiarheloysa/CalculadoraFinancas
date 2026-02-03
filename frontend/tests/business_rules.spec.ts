import { test, expect } from '@playwright/test';

test.describe('FinanceFlow Business Rules Validation', () => {
    test.beforeEach(async ({ page }) => {
        // Mocks for data loading
        await page.route('**/api/people', async (route) => {
            await route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify([
                    { id: 1, name: 'João Adulto', age: 30 },
                    { id: 2, name: 'Maria Menor', age: 15 }
                ]),
            });
        });

        await page.route('**/api/category', async (route) => {
            await route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify([
                    { id: 1, description: 'Salário', purpose: 1 }, // Receita
                    { id: 2, description: 'Alimentação', purpose: 0 }, // Despesa
                    { id: 3, description: 'Outros', purpose: 2 } // Ambas
                ]),
            });
        });

        await page.route('**/api/transaction', async (route) => {
            if (route.request().method() === 'GET') {
                await route.fulfill({ status: 200, body: JSON.stringify([]) });
            } else {
                await route.fulfill({ status: 201 });
            }
        });

        await page.route('**/api/report/**', async (route) => {
            await route.fulfill({ status: 200, body: JSON.stringify({ people: [], categories: [], grandTotalRevenue: 0, grandTotalExpense: 0, grandNetBalance: 0 }) });
        });

        await page.goto('/');
    });

    test('should NOT allow income for minors (Frontend Validation)', async ({ page }) => {
        await page.click('button:has-text("Cadastrar Transação")');

        await page.fill('input[placeholder="Ex: Supermercado"]', 'Mesada');
        await page.fill('input[placeholder="0,00"]', '100');

        // Seleciona tipo Receita
        await page.selectOption('select:near(label:text("Tipo"))', '1'); // 1 = Receita

        // Seleciona Maria Menor (15 anos)
        await page.selectOption('select:near(label:text("Pessoa Responsável"))', '2');

        // Categoria compatível (Salário/Ambas)
        await page.selectOption('select:near(label:text("Categoria"))', '3');

        await page.click('button:has-text("Confirmar Lançamento")');

        // Deve exibir erro de regra de negócio
        await expect(page.locator('text=Menores de 18 anos só podem cadastrar despesas')).toBeVisible();
    });

    test('should restrict categories based on transaction type', async ({ page }) => {
        await page.click('button:has-text("Cadastrar Transação")');

        // Muda para Despesa
        await page.selectOption('select:near(label:text("Tipo"))', '0'); // 0 = Despesa

        const categoryOptions = page.locator('select:near(label:text("Categoria")) option');

        // Deve listar "Alimentação" (Despesa) e "Outros" (Ambas), mas NÃO "Salário" (Receita)
        await expect(categoryOptions.filter({ hasText: 'Alimentação' })).toBeVisible();
        await expect(categoryOptions.filter({ hasText: 'Outros' })).toBeVisible();
        await expect(categoryOptions.filter({ hasText: 'Salário' })).toBeHidden();
    });

    test('should clear form after successful person registration', async ({ page }) => {
        await page.click('button:has-text("Cadastrar Pessoa")');

        await page.fill('input[placeholder="Nome completo"]', 'Novo Membro');
        await page.fill('input[placeholder="Ex: 30"]', '25');

        await page.route('**/api/people', async (route) => {
            if (route.request().method() === 'POST') {
                await route.fulfill({ status: 201, body: JSON.stringify({ id: 3, name: 'Novo Membro', age: 25 }) });
            } else {
                await route.fulfill({ status: 200, body: JSON.stringify([{ id: 1, name: 'João Adulto', age: 30 }, { id: 2, name: 'Maria Menor', age: 15 }, { id: 3, name: 'Novo Membro', age: 25 }]) });
            }
        });

        await page.click('button:has-text("Salvar Cadastro")');

        // Verifica mensagem de sucesso
        await expect(page.locator('text=Pessoa cadastrada com sucesso')).toBeVisible();

        // Inputs devem estar vazios
        await expect(page.locator('input[placeholder="Nome completo"]')).toHaveValue('');
        await expect(page.locator('input[placeholder="Ex: 30"]')).toHaveValue('');
    });
});
