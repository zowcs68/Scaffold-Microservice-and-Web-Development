import { json, type RequestHandler } from '@sveltejs/kit';
import { findProduct, isValidQuantity, type OrderResponse } from '../../../../lib/week8/mockCatalog';

const invalid = () => json({ message: 'กรุณาตรวจสอบสินค้าและจำนวน' }, { status: 422 });

// Web mock: ไม่เรียก Microservice และไม่บันทึกคำสั่งซื้อ
export const POST: RequestHandler = async ({ request }) => {
	let body: unknown;
	try {
		body = await request.json();
	} catch {
		return invalid();
	}

	if (typeof body !== 'object' || body === null || Array.isArray(body)) return invalid();

	// รับเฉพาะ productId และ quantity ฟิลด์อื่น เช่น price หรือ owner ถูกปฏิเสธ
	const extraKeys = Object.keys(body).filter((key) => key !== 'productId' && key !== 'quantity');
	if (extraKeys.length > 0) return invalid();

	const { productId, quantity } = body as Record<string, unknown>;
	const product = findProduct(productId);
	if (!product || !isValidQuantity(quantity)) return invalid();

	const order: OrderResponse = {
		orderId: `MOCK-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
		status: 'confirmed',
		item: {
			productId: product.id,
			name: product.name,
			unit: product.unit,
			quantity,
			unitPriceSatang: product.unitPriceSatang
		},
		total: product.unitPriceSatang * quantity
	};

	return json(order, { status: 201 });
};
