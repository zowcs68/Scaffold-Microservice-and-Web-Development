# Ownership map

Page และ state: `web/src/routes/week8/+page.svelte` ประกอบ form, ทำ client validation, เรียก API client และแสดงผล โดยดูแล state `idle` / `submitting` (ช่วงรอ response หรือ pending) / `success` / `error` ห้ามเรียก Fetch โดยตรง และห้าม import Microservice หรือ SQLite

API client: `web/src/lib/api/week9OrdersClient.ts` (วางแผนสร้าง) ส่ง `POST /api/week8/orders` เฉพาะ `productId` และ `quantity` แล้วแปลงผล HTTP หรือ network ให้ page ใช้ ห้ามเก็บ form state, เข้าถึง DOM, เปลี่ยน contract หรือเรียกฐานข้อมูล

Web mock: `web/src/routes/api/week8/orders/+server.ts` รับ `POST /api/week8/orders` ตรวจ input ฝั่ง server และตอบกลับตาม contract `week8-web-mock-v1` ห้ามอ่าน SQLite หรืออ้างว่าเป็น Elysia service

Component: ยังไม่แยก เพราะแบบฝึกนี้มี form ในหน้าเดียวและยังไม่มี UI ที่ใช้ซ้ำ การแยกตอนนี้จะทำให้ state กระจายโดยไม่จำเป็น

Request body: `productId` เป็น `string`, `quantity` เป็น `number` และไม่ส่ง field อื่น

Response และข้อผิดพลาด:

- Success: mock ตอบ `201` พร้อมข้อมูล, page แสดงผลสำเร็จ
- HTTP error: mock ตอบ `422` หรือ `500`, client ส่ง status และรายละเอียดให้ page แสดงข้อผิดพลาด
- Network error: ไม่ได้รับ HTTP response (เช่น การเชื่อมต่อล้มเหลว), page แสดงข้อผิดพลาดเครือข่าย

# Acceptance cases

| กรณี | ข้อมูลเข้า | ส่ง request หรือไม่ | ผลที่คาดบนหน้าจอ |
|---|---|---|---|
| 1. ข้อมูลถูกต้อง | `productId = "P001"`, `quantity = 1` | ส่ง | ระหว่างรอเป็น `submitting` จากนั้น mock ตอบ `201` และหน้าแสดงผลสำเร็จ |
| 2. ไม่ผ่าน client validation | `productId = ""`, `quantity = 1` | ไม่ส่ง | แสดงข้อความให้แก้ไขข้อมูล |
| 3. ไม่ผ่าน mock validation | `productId = "UNKNOWN"`, `quantity = 1` (ผ่าน client แต่ mock ไม่ยอมรับ) | ส่ง | mock ตอบ `422` และหน้าแสดง HTTP error พร้อมรายละเอียด |
| 4. Mock ขัดข้อง | `productId = "P001"`, `quantity = 1` และกำหนดให้ mock ตอบ `500` | ส่ง | หน้าแสดง HTTP error สถานะ `500` |
| 5. การเชื่อมต่อล้มเหลว | `productId = "P001"`, `quantity = 1` และตั้ง browser เป็น Offline หลังโหลดหน้าแล้ว | พยายามส่ง แต่ไม่ได้รับ HTTP response | หน้าแสดง network error |

# Contract และ changeover

ปลายทาง mock: `POST /api/week8/orders` (`week8-web-mock-v1`) | contract จริง: ยังไม่ accepted และยังไม่ได้ทดสอบกับ Microservice จริง | หลักฐานที่ต้องมี: บันทึกว่าเจ้าของ service และผู้ใช้บริการตรวจและยอมรับ URL, รูปแบบข้อมูล request และผลตอบกลับ (ทั้ง success และ error) ร่วมกันแล้ว