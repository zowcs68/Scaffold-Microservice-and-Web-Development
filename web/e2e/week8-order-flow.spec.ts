import { test, expect } from '@playwright/test';

test('rejects quantity zero before sending', async ({ page }) => {
  let requests = 0;
  page.on('request', (request) => {
    if (request.method() === 'POST' &&
        new URL(request.url()).pathname === '/api/week8/orders') {
      requests += 1;
    }
  });
  await page.goto('/week8');
  await page.getByLabel('จำนวน').fill('0');
  await page.getByRole('button', { name: 'ส่งคำสั่งซื้อ' }).click();
  await expect(page.getByText('กรุณาระบุจำนวนตั้งแต่ 1 ถึง 99')).toBeVisible();
  expect(requests).toBe(0);
});
