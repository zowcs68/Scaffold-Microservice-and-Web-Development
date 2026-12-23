<script lang="ts">
	import {
		MAX_QUANTITY,
		MIN_QUANTITY,
		isValidQuantity,
		mockProducts,
		type OrderRequest,
		type OrderResponse
	} from '../../lib/week8/mockCatalog';
	import Navbar  from '../../lib/week7/compnents/Navbar.svelte';
	type Status = 'idle' | 'submitting' | 'success' | 'error';

	let productId = $state('');
	let quantity = $state<number | null>(1);
	let status = $state<Status>('idle');
	let errorMessage = $state('');
	let invalidField = $state<'product' | 'quantity' | null>(null);
	let order = $state<OrderResponse | null>(null);

	const satang = (amount: number) => amount.toLocaleString('th-TH');

	function fail(message: string, field: 'product' | 'quantity' | null = null) {
		status = 'error';
		errorMessage = message;
		invalidField = field;
	}

	async function submit(event: SubmitEvent) {
		event.preventDefault();
		if (status === 'submitting') return;

		order = null;
		errorMessage = '';
		invalidField = null;

		if (!productId) return fail('กรุณาเลือกสินค้า', 'product');
		if (!isValidQuantity(quantity)) {
			return fail(`กรุณาระบุจำนวนตั้งแต่ ${MIN_QUANTITY} ถึง ${MAX_QUANTITY}`, 'quantity');
		}

		status = 'submitting';
		const payload: OrderRequest = { productId, quantity };

		let response: Response;
		try {
			response = await fetch('/api/week8/orders', {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify(payload)
			});
		} catch {
			return fail('เชื่อมต่อไม่ได้ กรุณาตรวจสอบเครือข่ายแล้วลองใหม่');
		}

		if (response.status === 422) return fail('กรุณาตรวจสอบสินค้าและจำนวน');
		if (response.status >= 500) return fail('เกิดข้อผิดพลาดที่เซิร์ฟเวอร์ กรุณาลองใหม่');
		if (response.status !== 201) return fail(`ส่งคำสั่งซื้อไม่สำเร็จ (HTTP ${response.status})`);

		try {
			order = (await response.json()) as OrderResponse;
			status = 'success';
		} catch {
			fail('อ่านผลตอบกลับไม่ได้ กรุณาลองใหม่');
		}
	}
</script>

<Navbar />

<svelte:head>
	<title>สั่งซื้อสินค้า (Week 8 mock)</title>
</svelte:head>

<main>
	<h1>สั่งซื้อสินค้า</h1>
	
	<form onsubmit={submit} novalidate>
		<p>
			<label for="week8-product">สินค้า</label>
			<select
				id="week8-product"
				bind:value={productId}
				aria-invalid={invalidField === 'product'}
				aria-describedby={invalidField === 'product' ? 'week8-message' : undefined}
			>
				<option value="">-- เลือกสินค้า --</option>
				{#each mockProducts as product (product.id)}
					<option value={product.id}>{product.name}</option>
				{/each}
			</select>
		</p>

		<p>
			<label for="week8-quantity">กรุณาระบุจำนวนตั้งแต่ {MIN_QUANTITY} ถึง {MAX_QUANTITY}</label>
			<input
				id="week8-quantity"
				type="number"
				inputmode="numeric"
				min={MIN_QUANTITY}
				max={MAX_QUANTITY}
				step="1"
				bind:value={quantity}
				aria-invalid={invalidField === 'quantity'}
				aria-describedby={invalidField === 'quantity' ? 'week8-message' : undefined}
			/>
		</p>

		<button 
			type="submit" 
			disabled={status === 'submitting'}
			style="background-color: {status === 'submitting' ? '#ccc' : '#007bff'}; 
			cursor: {status === 'submitting' ? 'not-allowed' : 'pointer'};"
		>ส่งคำสั่งซื้อ</button>
	</form>

	<div id="week8-message" role="status" aria-live="polite" aria-atomic="true">
		{#if status === 'submitting'}
			<p>กำลังส่งคำสั่งซื้อ...</p>
		{:else if status === 'error'}
			<p><strong>ข้อผิดพลาด:</strong> {errorMessage}</p>
		{:else if status === 'success' && order}
			<h2>สั่งซื้อสำเร็จ</h2>
			<dl>
				<dt>เลขคำสั่งซื้อ</dt>
				<dd>{order.orderId}</dd>
				<dt>สถานะ</dt>
				<dd>{order.status === 'confirmed' ? 'ยืนยันแล้ว' : order.status}</dd>
				<dt>สินค้า</dt>
				<dd>{order.item.name} {order.item.quantity} {order.item.unit}</dd>
				<dt>ราคาต่อหน่วย</dt>
				<dd>{satang(order.item.unitPriceSatang)} สตางค์</dd>
				<dt>ยอดรวม</dt>
				<dd>{satang(order.total)} สตางค์</dd>
			</dl>
		{/if}
	</div>
</main>


<style>
	main {
		padding: 1rem;
		max-width: 600px;
		margin: 0 auto;
	}
	input {
		border: 1px solid #ccc;
		border-radius: 0.4rem;
		padding: 0.4rem 0.6rem;
		font-size: 1rem;
	}
	select {
		border: 1px solid #ccc;
		border-radius: 0.4rem;
		padding: 0.4rem 0.6rem;
		font-size: 1rem;
	}
	[aria-invalid="true"] {
		border-color: red;
	}
	button {
		padding: 0.5rem 1rem;
		background-color: #007bff;
		color: white;
		border: none;
		cursor: pointer;
		border-radius: 0.25rem;
 	}
	form {
		border: 1px solid #ccc;
		padding: 1rem;
		border-radius: 0.4rem;
		margin-bottom: 1rem;
	}
	form p {
		margin-bottom: 1rem;
	}
	dl {
		display: grid;
		grid-template-columns: max-content 1fr;
		gap: 0.5rem 1rem;
	}
</style>