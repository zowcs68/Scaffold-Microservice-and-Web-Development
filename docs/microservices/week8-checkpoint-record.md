# Week 8 — Checkpoint record
- ผู้เรียน: ซอ
- Branch: week8-microservice
- สภาพแวดล้อม: bun 1.4.5
- คำสั่ง: ```bun test test/orders.test.ts```
- ผลจริง: 
```
bun test v1.4.5 (a7733435c)

test/orders.test.ts:
✓ createOrder > example: stores a pending order and a price snapshot [8.91ms]
✓ createOrder > cases 1-2: accepts boundary quantity 1 [2.71ms]
✓ createOrder > cases 1-2: accepts boundary quantity 5 [3.27ms]
✓ createOrder > cases 3-6: rejects quantity 0 [1.55ms]
✓ createOrder > cases 3-6: rejects quantity 6 [1.96ms]
✓ createOrder > cases 3-6: rejects quantity -1 [2.27ms]
✓ createOrder > cases 3-6: rejects quantity 1.5 [1.19ms]
✓ createOrder > rejects malformed input null [1.90ms]
✓ createOrder > rejects malformed input "pen-01" [1.85ms]
✓ createOrder > rejects malformed input {} [1.13ms]
✓ createOrder > rejects malformed input {
  quantity: 2,
} [1.25ms]
✓ createOrder > rejects malformed input {
  productId: "",
  quantity: 2,
} [2.92ms]
✓ createOrder > rejects malformed input {
  productId: 1,
  quantity: 2,
} [9.24ms]
✓ createOrder > rejects malformed input {
  productId: "pen-01",
} [0.89ms]
✓ createOrder > rejects malformed input {
  productId: "pen-01",
  quantity: "2",
} [1.02ms]
✓ createOrder > rejects malformed input {
  productId: "pen-01",
  quantity: NaN,
} [1.39ms]
✓ createOrder > case 7: unknown product leaves no rows [1.95ms]
✓ createOrder > case 8: ignores price, name and owner sent by the client [5.67ms]
✓ createOrder > case 9: old order keeps its snapshot after the product changes [3.32ms]
✓ createOrder > case 10: failed item insert rolls back the order [1.99ms]
✓ ownership and transitions > case 11: another user cannot read the order [2.16ms]
✓ ownership and transitions > case 12: another user cannot cancel the order [1.78ms]
✓ ownership and transitions > unknown order id [1.25ms]
✓ ownership and transitions > case 13: owner cancels a pending order only [5.45ms]
✓ ownership and transitions > cases 14-15: cannot cancel a confirmed order [1.44ms]
✓ ownership and transitions > cases 14-15: cannot cancel a cancelled order [1.50ms]
✓ schema constraints > deleting an order deletes its items [1.45ms]
✓ schema constraints > database rejects quantity 0 [1.45ms]
✓ schema constraints > database rejects quantity 6 [1.46ms]
✓ schema constraints > database rejects quantity 1.5 [0.92ms]
✓ schema constraints > database rejects an unknown status [1.15ms]

 31 pass
 0 fail
 71 expect() calls
Ran 31 tests across 1 file. [2.23s]
```
- จำนวน tests: 31 | ผ่าน: 31 | ไม่ผ่าน: 0

## กรณีที่ตรวจ
| กรณี | ข้อมูลเข้า | ผลที่คาด | ผลจริง | ผ่าน/ไม่ผ่าน |
|---|---|---|---|---|
| ผู้ใช้อื่นยกเลิกคำสั่งซื้อ | B ขอให้ยกเลิก order ของ A ที่ pending | ปฏิเสธและสถานะไม่เปลี่ยน | คืน `order_not_found` และสถานะยังเป็น `pending` | ผ่าน |

## ข้อจำกัด
ผลตรวจครอบคลุม service และฐานข้อมูลด้วยข้อมูลจำลอง ยังไม่ยืนยัน API หรือการเข้าสู่ระบบจริง
