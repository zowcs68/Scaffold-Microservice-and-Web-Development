# Week 8 Order Rules

## Goal
ระบุพฤติกรรมการสร้างคำสั่งซื้อที่ต้องการ รวมถึงการอ่านและยกเลิกคำสั่งซื้อ

## Trusted inputs
- productId และ quantity มาจากคำขอ (ต้องตรวจสอบก่อนใช้)
- ชื่อสินค้าและราคาต้องอ่านจากฐานข้อมูล (`products.priceSatang`)
- ผู้เป็นเจ้าของมาจากข้อมูลยืนยันตัวตนที่เชื่อถือได้
- ราคาที่ผู้ใช้ส่งมากับคำขอจะไม่ถูกนำมาใช้

## Rules
- quantity เป็นจำนวนเต็มตั้งแต่ 1 ถึง 5
- สินค้าต้องมีอยู่ในฐานข้อมูล (products table)
- คำสั่งซื้อใหม่เริ่มที่สถานะ `pending`
- คำสั่งซื้อและรายการสินค้าบันทึกสำเร็จหรือย้อนกลับพร้อมกัน

ผลลัพธ์ของ service ที่ใช้ในแบบฝึกและการทดสอบ (ยังไม่ใช่ API contract ที่ประกาศใช้):

| ผลลัพธ์ | ความหมาย |
| --- | --- |
| `created` | สร้างคำสั่งซื้อสำเร็จ |
| `invalid_input` | ข้อมูลที่รับไม่ผ่านกฎ |
| `product_not_found` | ไม่พบสินค้าที่ระบุ |
| `cancelled` | ยกเลิกคำสั่งซื้อสำเร็จ |
| `order_not_found` | ไม่พบคำสั่งซื้อที่เข้าถึงได้ |
| `invalid_transition` | สถานะปัจจุบันไม่อนุญาตให้เปลี่ยน |

## Transaction boundary
การสร้างคำสั่งซื้อหนึ่งครั้งบันทึกสองส่วนใน transaction เดียวกัน

1. บันทึกคำสั่งซื้อ (เจ้าของ และสถานะ `pending`)
2. บันทึกรายการสินค้า (productId, quantity, `productNameSnapshot`, `unitPriceSatang`)

- สำเร็จทั้งสองส่วน จึง commit และคืน `created`
- ส่วนใดส่วนหนึ่งล้มเหลว ต้อง rollback ทั้งหมด
- กรณีไม่พบสินค้า ต้องคืน `product_not_found` และไม่มีคำสั่งซื้อค้าง
- นอกจากข้อความ error ต้องตรวจในฐานข้อมูลว่าไม่มีแถวใหม่ ทั้งในส่วนคำสั่งซื้อและรายการสินค้า

## Price snapshot
- `productNameSnapshot`: ชื่อสินค้าที่อ่านจากฐานข้อมูล ณ เวลาสั่งซื้อ
- `unitPriceSatang`: ราคาต่อหน่วย (หน่วยเป็น satang) จาก `products.priceSatang` ณ เวลาสั่งซื้อ
- เมื่อร้านเปลี่ยนชื่อหรือราคาภายหลัง คำสั่งซื้อเดิมยังเก็บค่าตอนสั่ง

## Ownership and allowed state transitions
- การอ่านและยกเลิกต้องตรวจ owner ทุกครั้ง
- actor คนอื่นอ่านหรือยกเลิกไม่ได้ และสถานะไม่เปลี่ยน
- เจ้าของยกเลิกได้เฉพาะคำสั่งซื้อที่เป็น `pending`

| สถานะปัจจุบัน | การกระทำของเจ้าของ | ผลลัพธ์ | สถานะหลังจากนั้น |
| --- | --- | --- | --- |
| `pending` | ยกเลิก | `cancelled` | `cancelled` |
| `confirmed` | ยกเลิก | `invalid_transition` | `confirmed` |
| `cancelled` | ยกเลิก | `invalid_transition` | `cancelled` |

`confirmed` ใช้ทดสอบกรณีที่ยกเลิกไม่ได้ แบบฝึกนี้ไม่ได้สร้างระบบชำระเงิน

## Acceptance cases
ตารางนี้เป็นผลที่คาดหวัง ยังไม่ใช่ผลการทดสอบจริง

| Case | Input | Expected result | Must not happen |
| --- | --- | --- | --- |
| ตัวอย่าง | productId=pen-01, quantity=2 | `created` สร้างคำสั่งซื้อและเก็บราคา ณ เวลาสั่ง | ราคาจาก browser ไม่ถูกนำมาใช้ |
| 1. จำนวนต่ำสุด | productId=pen-01, quantity=1 | `created` สถานะ `pending` | ปฏิเสธค่าที่ขอบล่าง |
| 2. จำนวนสูงสุด | productId=pen-01, quantity=5 | `created` สถานะ `pending` | ปฏิเสธค่าที่ขอบบน |
| 3. จำนวนเป็นศูนย์ | productId=pen-01, quantity=0 | `invalid_input` | มีคำสั่งซื้อหรือรายการสินค้าถูกบันทึก |
| 4. จำนวนเกินกำหนด | productId=pen-01, quantity=6 | `invalid_input` | ปรับเป็น 5 แล้วสร้างคำสั่งซื้อ |
| 5. จำนวนติดลบ | productId=pen-01, quantity=-1 | `invalid_input` | มีคำสั่งซื้อหรือรายการสินค้าถูกบันทึก |
| 6. จำนวนเป็นทศนิยม | productId=pen-01, quantity=1.5 | `invalid_input` | ปัดเป็นจำนวนเต็มแล้วสร้างคำสั่งซื้อ |
| 7. ไม่พบสินค้า | productId=ค่าที่ไม่มีใน products, quantity=2 | `product_not_found` | มีคำสั่งซื้อค้างในฐานข้อมูล |
| 8. ผู้ใช้ส่งราคามาเอง | productId=pen-01, quantity=2, priceSatang=1 (ราคาใน DB ไม่ใช่ 1) | `created` โดยใช้ราคาจาก DB | บันทึก unitPriceSatang=1 |
| 9. ร้านเปลี่ยนชื่อและราคา | มีคำสั่งซื้อเดิม แล้วแก้ชื่อและราคาใน products | คำสั่งซื้อเดิมมีชื่อและราคาตอนสั่ง | snapshot เปลี่ยนตามสินค้า |
| 10. บันทึกรายการสินค้าล้มเหลว | คำขอถูกต้อง แต่จำลองให้บันทึกรายการสินค้าไม่สำเร็จ | สร้างไม่สำเร็จ และ rollback ทั้ง transaction | เหลือคำสั่งซื้อที่ไม่มีรายการสินค้า |
| 11. คนอื่นอ่านคำสั่งซื้อ | actor=B, คำสั่งซื้อของ A | `order_not_found` | B เห็นข้อมูลคำสั่งซื้อ |
| 12. คนอื่นยกเลิก | actor=B, คำสั่งซื้อ `pending` ของ A | `order_not_found` | สถานะเปลี่ยนจาก `pending` |
| 13. เจ้าของยกเลิก pending | actor=A, คำสั่งซื้อ `pending` ของ A | `cancelled` สถานะเป็น `cancelled` | สถานะยังเป็น `pending` |
| 14. ยกเลิก confirmed | actor=A, คำสั่งซื้อ `confirmed` ของ A | `invalid_transition` | สถานะเปลี่ยนเป็น `cancelled` |
| 15. ยกเลิกซ้ำ | actor=A, คำสั่งซื้อ `cancelled` ของ A | `invalid_transition` | คืนผลว่ายกเลิกสำเร็จอีกครั้ง |