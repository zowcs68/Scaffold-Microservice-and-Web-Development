import type { OrderRequest, OrderResponse } from '../week8/mockCatalog';

const ORDERS_PATH = '/api/week8/orders';

export type CreateOrderResult =
	| { kind: 'success'; status: 201; order: OrderResponse }
	| { kind: 'http-error'; status: number; body: unknown }
	| { kind: 'network-error' };

export async function createOrder({ productId, quantity }: OrderRequest): Promise<CreateOrderResult> {
	let response: Response;
	try {
		response = await fetch(ORDERS_PATH, {
			method: 'POST',
			headers: { 'content-type': 'application/json' },
			// ระบุ field เอง เพื่อไม่ให้ field อื่นหลุดไปกับ request
			body: JSON.stringify({ productId, quantity })
		});
	} catch {
		return { kind: 'network-error' };
	}

	const body = await readBody(response);

	// 201 ที่อ่าน body ไม่ได้ ไม่นับว่าสำเร็จ
	if (response.status === 201 && typeof body === 'object' && body !== null) {
		return { kind: 'success', status: 201, order: body as OrderResponse };
	}

	return { kind: 'http-error', status: response.status, body };
}

// คืน JSON ถ้าแปลงได้ ไม่เช่นนั้นคืนข้อความดิบ (null เมื่ออ่าน body ไม่ได้)
async function readBody(response: Response): Promise<unknown> {
	let text: string;
	try {
		text = await response.text();
	} catch {
		return null;
	}

	try {
		return JSON.parse(text);
	} catch {
		return text;
	}
}