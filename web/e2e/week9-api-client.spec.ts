import { expect, test, type Page } from '@playwright/test';
import { createOrder } from '../src/lib/api/week9OrdersClient';

const API = '**/api/week8/orders';

async function openForm(page: Page) {
	// รอให้ hydrate ก่อนกรอก form
	await page.goto('/week8', { waitUntil: 'networkidle' });
}

async function fillAndSubmit(page: Page, quantity = '1', productId = 'notebook') {
	await page.locator('#week8-product').selectOption(productId);
	await page.locator('#week8-quantity').fill(quantity);
	await page.getByRole('button', { name: 'ส่งคำสั่งซื้อ' }).click();
}

function countRequests(page: Page) {
	const sent: unknown[] = [];
	page.on('request', (request) => {
		if (request.url().endsWith('/api/week8/orders')) sent.push(request.postDataJSON());
	});
	return sent;
}

test.describe('week9 page + API client', () => {
	test('ข้อมูลถูกต้อง: ส่งเฉพาะ productId/quantity และแสดงผลสำเร็จจาก mock จริง', async ({ page }) => {
		const sent = countRequests(page);
		await openForm(page);

		const responsePromise = page.waitForResponse(API);
		await fillAndSubmit(page, '2');

		expect((await responsePromise).status()).toBe(201);
		await expect(page.getByRole('heading', { name: 'สั่งซื้อสำเร็จ' })).toBeVisible();
		await expect(page.locator('#week8-message')).toContainText('25,800');
		expect(sent).toEqual([{ productId: 'notebook', quantity: 2 }]);
	});

	for (const { name, productId, quantity, message } of [
		{ name: 'ไม่เลือกสินค้า', productId: '', quantity: '1', message: 'กรุณาเลือกสินค้า' },
		{ name: 'จำนวน 0', productId: 'notebook', quantity: '0', message: 'ตั้งแต่ 1 ถึง 99' },
		{ name: 'จำนวน 100', productId: 'notebook', quantity: '100', message: 'ตั้งแต่ 1 ถึง 99' }
	]) {
		test(`client validation (${name}): ไม่ส่ง request`, async ({ page }) => {
			const sent = countRequests(page);
			await openForm(page);
			await fillAndSubmit(page, quantity, productId);

			await expect(page.locator('#week8-message')).toContainText(message);
			expect(sent).toHaveLength(0);
		});
	}

	// ค่าจาก UI ผ่าน mock เสมอเมื่อผ่าน client validation จึงจำลอง response
	for (const { status, message } of [
		{ status: 422, message: 'กรุณาตรวจสอบสินค้าและจำนวน' },
		{ status: 500, message: 'เกิดข้อผิดพลาดที่เซิร์ฟเวอร์' },
		{ status: 201, message: 'อ่านผลตอบกลับไม่ได้' }
	]) {
		test(`response ${status} ที่ใช้ไม่ได้: แสดงข้อผิดพลาด`, async ({ page }) => {
			await page.route(API, (route) => route.fulfill({ status, body: 'not json' }));
			await openForm(page);
			await fillAndSubmit(page);

			await expect(page.locator('#week8-message')).toContainText(message);
		});
	}

	test('network failure: แสดง network error', async ({ page }) => {
		await page.route(API, (route) => route.abort('failed'));
		await openForm(page);
		await fillAndSubmit(page);

		await expect(page.locator('#week8-message')).toContainText('เชื่อมต่อไม่ได้');
	});

	test('submitting: ปุ่มถูก disable ระหว่างรอ response', async ({ page }) => {
		let release!: () => void;
		const gate = new Promise<void>((resolve) => (release = resolve));
		await page.route(API, async (route) => {
			await gate;
			await route.continue();
		});
		await openForm(page);
		await fillAndSubmit(page);

		const button = page.getByRole('button', { name: 'ส่งคำสั่งซื้อ' });
		await expect(button).toBeDisabled();
		await expect(page.locator('#week8-message')).toContainText('กำลังส่งคำสั่งซื้อ');

		release();
		await expect(button).toBeEnabled();
		await expect(page.getByRole('heading', { name: 'สั่งซื้อสำเร็จ' })).toBeVisible();
	});
});

// ตรวจ result ของ client โดยตรง โดยแทน fetch ชั่วคราว
test.describe('week9OrdersClient result', () => {
	const realFetch = globalThis.fetch;
	test.afterEach(() => {
		globalThis.fetch = realFetch;
	});

	const request = { productId: 'notebook', quantity: 1 };

	test('HTTP failure คืน status และ body', async () => {
		globalThis.fetch = async () => Response.json({ message: 'bad' }, { status: 422 });

		expect(await createOrder(request)).toEqual({
			kind: 'http-error',
			status: 422,
			body: { message: 'bad' }
		});
	});

	test('network failure แยกจาก HTTP failure', async () => {
		globalThis.fetch = async () => {
			throw new TypeError('offline');
		};

		expect(await createOrder(request)).toEqual({ kind: 'network-error' });
	});

	test('ตัด field อื่นออกจาก request body', async () => {
		let body: unknown;
		globalThis.fetch = async (_input, init) => {
			body = JSON.parse(String(init?.body));
			return Response.json({}, { status: 201 });
		};

		await createOrder({ ...request, price: 1 } as typeof request);

		expect(body).toEqual(request);
	});
});