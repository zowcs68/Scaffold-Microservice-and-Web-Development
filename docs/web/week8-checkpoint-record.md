# Week 8 Checkpoint Record

- ชื่อผู้เรียน: ซอ
- Branch: week8-web
- สภาพแวดล้อม: bun 1.4.5
- วันที่ตรวจ: 23/12/2026

## คำสั่งและผลที่รันจริง
- คำสั่ง: ```bun run test:e2e -- e2e/week8-order-flow.spec.ts```
- Output จริง:
```
Running 1 test using 1 worker

  ✓  1 [chromium] › e2e/week8-order-flow.spec.ts:3:1 › rejects quantity zero before sending (2.5s)

  1 passed (6.6s)
```  

## ผลการทดสอบ
| กรณี | ผลที่คาด | ผลที่ตรวจจริง | สถานะ |
| --- | --- | --- | --- |
| ข้อมูลถูกต้อง | สั่งซื้อสำเร็จ | สั่งซื้อสำเร็จ | ผ่าน |
| จำนวนไม่ถูกต้อง | ข้อผิดพลาด | ข้อผิดพลาด: กรุณาระบุจำนวนตั้งแต่ 1 ถึง 99 | ผ่าน |
| ส่งข้อมูลผิดไปยัง endpoint โดยตรง | กรุณาตรวจสอบสินค้าและจำนวน | {"message":"กรุณาตรวจสอบสินค้าและจำนวน"} | ผ่าน |
| ระหว่างรอ response | เว็บแสดง pending  | กำลังส่งคำสั่งซื้อ... | ผ่าน |
| HTTP 500 | เชื่อมต่อไม่ได้ | ข้อผิดพลาด: เชื่อมต่อไม่ได้ กรุณาตรวจสอบเครือข่ายแล้วลองใหม่ | ผ่าน |
| Network error | เชื่อมต่อไม่ได้ | ข้อผิดพลาด: เชื่อมต่อไม่ได้ กรุณาตรวจสอบเครือข่ายแล้วลองใหม่ | ผ่าน |
|  |  |  |  |
|  |  |  |  |

## ตรวจความเข้าใจรายบุคคล
- กรณีสำเร็จ พร้อมชี้ code/test: สมุดจำนวน 2 ได้ HTTP 201 และ total = 25800 สตางค์
  - code: `+server.ts` → `return json(order, { status: 201 })` และ `total = unitPriceSatang * quantity`
  - test: กดส่งจากฟอร์ม ผลที่ตรวจจริง: ได้ HTTP 201 
- กรณีผิดพลาด พร้อมชี้ code/test: ส่งจำนวน 0 ไป endpoint โดยตรง ได้ HTTP 422
  - code: `+server.ts` → `if (!product || !isValidQuantity(quantity)) return invalid();`
  - test: ส่งด้วย `fetch` จาก Console ผลที่ตรวจจริง: ใส่จำนวน 0 ได้ 422{"message":"กรุณาตรวจสอบสินค้าและจำนวน"}
- Feedback -

## ข้อจำกัด
- ใช้ Web mock ไม่เรียก Microservice และไม่บันทึกคำสั่งซื้อ
- ข้อมูลในหน้าเว็บหายเมื่อ reload
- กรณี 500 และ network error เป็นการจำลองจาก browser