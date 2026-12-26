export type MockProduct = {
	id: string;
	name: string;
	unit: string;
	unitPriceSatang: number; // บาท
};

export const MIN_QUANTITY = 1;
export const MAX_QUANTITY = 99;

export const mockProducts: readonly MockProduct[] = [
	{ id: 'notebook', name: 'สมุด', unit: 'เล่ม', unitPriceSatang: 12900 },
	{ id: 'pen', name: 'ปากกา', unit: 'เล่ม', unitPriceSatang: 2500 }
];

export function findProduct(productId: unknown): MockProduct | undefined {
	return mockProducts.find((product) => product.id === productId);
}

export function isValidQuantity(quantity: unknown): quantity is number {
	return (
		typeof quantity === 'number' &&
		Number.isInteger(quantity) &&
		quantity >= MIN_QUANTITY &&
		quantity <= MAX_QUANTITY
	);
}

export type OrderRequest = {
	productId: string;
	quantity: number;
};

export type OrderResponse = {
	orderId: string;
	status: 'confirmed';
	item: {
		productId: string;
		name: string;
		unit: string;
		quantity: number;
		unitPriceSatang: number;
	};
	total: number;
};
