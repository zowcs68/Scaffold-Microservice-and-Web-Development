# Week 9: Service boundary map

## สถานะของ starter

`microservices/` ขณะนี้ยังเป็นหนึ่ง Bun/Elysia process ไม่ได้เปิดเป็น Catalog Service และ Order Service แยกกัน:

- Process entry point ปัจจุบัน: `microservices/src/index.ts`
- HTTP/app assembly ปัจจุบัน: `microservices/src/app.ts`
- default port ปัจจุบัน: `3000` จาก `PORT ?? 3000`
- Health URL ปัจจุบัน: `http://localhost:3000/health`
- Catalog และ Order ใน Week 9 แยกตาม **logical ownership**; การแยกเป็น process และไฟล์ข้อมูลเป็นเป้าหมายของการปรับโครงสร้าง ไม่ใช่สภาพจริงที่ตรวจได้ตอนนี้

ตำแหน่งและพอร์ตข้างล่างที่ระบุว่าเป็นเป้าหมาย Week 9/Week 10 ใช้ชื่อสอง service และ port ที่คงที่เพื่อกำหนดขอบเขต ไม่ใช่ผลรันจริง

## Catalog Service

- หน้าที่: รับผิดชอบข้อมูลสินค้าและความพร้อมจำหน่าย อ่าน catalog ผ่าน API และไม่รับผิดชอบสถานะคำสั่งซื้อ
- ตารางและข้อมูลเจ้าของ:
  - `products`
  - fields ตาม Drizzle: `id`, `sku`, `name`, `priceSatang`, `createdAt`
  - หน่วยราคาเป็น satang และข้อมูลที่มาจาก catalog ห้ามถูกแก้ราคาเพื่อตอบคำสั่งซื้อ
- Entry point เป้าหมาย: `microservices/services/catalog/src/index.ts`
- Entry point/implementation ปัจจุบัน: `microservices/src/index.ts` สำหรับ process; Catalog logic อยู่ที่ `microservices/src/catalog.ts`
- Config: ใช้ `PORT` และ `DATABASE_PATH`; Catalog เป้าหมาย `PORT=3101`, `DATABASE_PATH=./data/catalog.sqlite`
- Config implementation ปัจจุบัน: startup ใช้ `PORT ?? 3000` และ DB client ใช้ `DATABASE_PATH ?? ./data/catalog.sqlite`
- Schema ปัจจุบัน/เป้าหมาย:
  - ปัจจุบัน: `microservices/src/db/schema.ts` ครอบคลุมทั้ง domain
  - เป้าหมาย: `microservices/services/catalog/src/db/schema.ts` ครอบคลุมเฉพาะ `products`
- Migration folder เป้าหมาย: `microservices/services/catalog/drizzle/`
- Migration folder ปัจจุบัน: `microservices/drizzle/`
- SQLite path: `microservices/data/catalog.sqlite` (ค่านี้จาก runtime และ Drizzle config)
- Port และ health URL เป้าหมาย: `3101`, `http://localhost:3101/health`
- API boundary ที่เกี่ยวข้อง: `GET /api/v1/catalog/products` และ query `available=true|false`

## Order Service

- หน้าที่: สร้าง อ่าน และยกเลิกคำสั่งซื้อ ตรวจจำนวนและ ownership และเปลี่ยนสถานะตามกฎที่อนุญาตเท่านั้น
- ตารางและข้อมูลเจ้าของ:
  - `orders`: `id`, `ownerId`, `status`, `createdAt`
  - `order_items`: `orderId`, `productId`, `productNameSnapshot`, `unitPriceSatang`, `quantity`
  - snapshot ชื่อและราคาสินค้าตอนสั่งซื้อเป็นข้อมูลของ Order ไม่ใช่ข้อมูลที่แก้หลังจาก Catalog เปลี่ยน
- Entry point เป้าหมาย: `microservices/services/orders/src/index.ts`
- Entry point/implementation ปัจจุบัน: `microservices/src/index.ts` สำหรับ process; Order logic อยู่ที่ `microservices/src/orders.ts` แต่ยังไม่ได้นำ route HTTP มาเชื่อม
- Config: ใช้ `PORT` และ `DATABASE_PATH`; Order เป้าหมาย `PORT=3102`, `DATABASE_PATH=./data/orders.sqlite`
- Config implementation เป้าหมาย: กำหนดค่าแยกจาก Catalog ไม่อ่านไฟล์หรือ env ของ Catalog โดยตรง
- Schema ปัจจุบัน/เป้าหมาย:
  - ปัจจุบัน: `microservices/src/db/schema.ts` ครอบคลุมทั้ง domain
  - เป้าหมาย: `microservices/services/orders/src/db/schema.ts` ครอบคลุมเฉพาะ `orders` และ `order_items`
- Migration folder เป้าหมาย: `microservices/services/orders/drizzle/`
- Migration folder ปัจจุบัน: `microservices/drizzle/`
- SQLite path เป้าหมาย: `microservices/data/orders.sqlite`
- Port และ health URL เป้าหมาย: `3102`, `http://localhost:3102/health`

## Dependency ที่อนุญาตและที่ห้าม

- อนุญาตภายใน Catalog: อ่านหรือเขียนเฉพาะ `products` และ migration/schema ของ Catalog
- อนุญาตภายใน Order:
  - อ่านหรือเขียนเฉพาะ `orders` และ `order_items`
  - รับ `productId` จากคำขอ
  - อ่าน snapshot พื้นฐานสำหรับ Week 8 จาก Catalog data source ณเวลาสร้างคำสั่งซื้อ
- อนุญาตต่อสัปดาห์ 10:
  - Web เรียก API ของ Catalog และ Order ผ่าน HTTP ตาม contract ที่รับรอง
  - Order อาจเรียก Catalog ผ่าน HTTP เพื่อยืนยันหรืออ่านข้อมูลสินค้า ซึ่งต้องผูกกันผ่าน contract ไม่ใช่โค้ดภายในหรือฐานข้อมูล
- ห้าม:
  - import `schema`, `db/client` หรือ model ของอีก service
  - เปิดไฟล์ SQLite ของอีก service โดยตรง
  - ให้ service นี้แก้ตารางที่ service อื่นเป็นเจ้าของ
  - ให้ client ส่ง owner, ราคา, ชื่อสินค้า snapshot หรือสถานะมาใช้แทนข้อมูลที่ service เชื่อถือได้
  - สร้าง service-to-service HTTP call ใน Week 9; แผนดังกล่าวเริ่มใช้ใน Week 10

## Trade-off

- ประโยชน์: แยก ownership ของข้อมูลและ migration ทำให้ Catalog หรือ Order เปลี่ยน schema โดยไม่ต้องแก้กันโดยตรง
- ต้นทุน: ต้องดูแล process, port, health, migration และความพร้อมของ service แยกกัน; ข้อมูลสินค้าจะอาจไม่ทันสมัยหรือ service ผูกกันผ่าน availability ของ HTTP มากขึ้น

## Acceptance cases

ผลลัพธ์ในตารางเป็นผลที่คาดไว้สำหรับการตรวจขอบเขต Week 9 ไม่ใช่หลักฐานว่ากรณีตามพอร์ตเป้าหมายผ่านแล้ว

| กรณีที่ตรวจ | ข้อมูลเข้า/เงื่อนไข | ผลที่คาด |
|---|---|---|
| Catalog ownership | เปิดหรือแก้ข้อมูล Catalog | เขียนเฉพาะ `products` ผ่าน Catalog schema/client/migration |
| Order ownership | สร้างคำสั่งซื้อและ item | เขียน `orders` และ `order_items` ภายใน transaction ของ Order |
| Database isolation | ตรวจ path ที่ตั้งค่า | Catalog ใช้ `catalog.sqlite`; Order ใช้ `orders.sqlite` แยกกัน |
| Port isolation | แยก process ตามเป้าหมาย | Catalog ฟัง `3101`; Order ฟัง `3102` |
| Catalog health | `GET http://localhost:3101/health` | ตอบ HTTP 200 และ body health ที่ผ่าน response schema |
| Order health | `GET http://localhost:3102/health` | ตอบ HTTP 200 และ body health ที่ผ่าน response schema |
| Starter health baseline | `GET http://localhost:3000/health` | ตอบ 200 เป็น `{"status":"ok"}` |
| Cross-service import | ค้นหา import schema/client และ sqlite path จากโมดูลอีกฝั่ง | ไม่พบ dependency แบบ direct import/open |
| สร้างคำสั่งซื้อไม่พบสินค้า | Order รับ `productId` ที่ไม่มีใน Catalog | ไม่เพิ่มแถวใน `orders` หรือ `order_items` |
| Snapshot เมื่อสินค้าถูกแก้ | สร้าง order แล้วแก้ชื่อ/ราคาใน Catalog | order เดิมยังเก็บชื่อและราคาตอนสั่ง |
| Owner ยกเลิก | actor อื่นขอยกเลิกคำสั่งซื้อของ owner คนอื่น | คืน `order_not_found` และสถานะเดิมไม่เปลี่ยน |
| HTTP inter-service | ตรวจใน Week 9 | ไม่มี HTTP call ระหว่าง Catalog และ Order |
