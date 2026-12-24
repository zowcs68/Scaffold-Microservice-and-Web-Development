# Template checkpoint record:
ชื่อผู้เรียน / Week: ซอ week9

branch: week9-web | browser / OS: chome windows 11

คำสั่งที่รัน:

```bun run test:e2e -- e2e/week9-api-client.spec.ts```  

output จริง: 

```
Running 12 tests using 2 workers

  ✓   1 …9-api-client.spec.ts:26:2 › week9 page + API client › ข้อมูลถูกต้อง: ส่งเฉพาะ productId/quantity และแสดงผลสำเร็จจาก mock จริง (968ms)
  ✓   2 …hromium] › e2e/week9-api-client.spec.ts:44:3 › week9 page + API client › client validation (ไม่เลือกสินค้า): ไม่ส่ง request (907ms)
  ✓   3 [chromium] › e2e/week9-api-client.spec.ts:44:3 › week9 page + API client › client validation (จำนวน 0): ไม่ส่ง request (793ms)
  ✓   4 [chromium] › e2e/week9-api-client.spec.ts:44:3 › week9 page + API client › client validation (จำนวน 100): ไม่ส่ง request (794ms)
  ✓   5 [chromium] › e2e/week9-api-client.spec.ts:60:3 › week9 page + API client › response 422 ที่ใช้ไม่ได้: แสดงข้อผิดพลาด (796ms)
  ✓   6 [chromium] › e2e/week9-api-client.spec.ts:60:3 › week9 page + API client › response 500 ที่ใช้ไม่ได้: แสดงข้อผิดพลาด (817ms)
  ✓   7 [chromium] › e2e/week9-api-client.spec.ts:60:3 › week9 page + API client › response 201 ที่ใช้ไม่ได้: แสดงข้อผิดพลาด (781ms)
  ✓   8 [chromium] › e2e/week9-api-client.spec.ts:69:2 › week9 page + API client › network failure: แสดง network error (785ms)
  ✓   9 [chromium] › e2e/week9-api-client.spec.ts:77:2 › week9 page + API client › submitting: ปุ่มถูก disable ระหว่างรอ response (803ms)
  ✓  10 [chromium] › e2e/week9-api-client.spec.ts:106:2 › week9OrdersClient result › HTTP failure คืน status และ body (8ms)
  ✓  11 [chromium] › e2e/week9-api-client.spec.ts:116:2 › week9OrdersClient result › network failure แยกจาก HTTP failure (2ms)
  ✓  12 [chromium] › e2e/week9-api-client.spec.ts:124:2 › week9OrdersClient result › ตัด field อื่นออกจาก request body (3ms)

  12 passed (5.4s)

```



| กรณีตรวจ | ผลที่คาด | ผลจริง | สถานะ | หลักฐานหรือ trace path | ข้อจำกัด |
|---|---|---|---|---|---|
| ข้อมูลถูกต้อง (`notebook`, จำนวน 1) | ส่ง request, mock ตอบ `201`, หน้าแสดงผลสำเร็จ | | ผ่าน | | ใช้ Web mock ไม่มีการบันทึกคำสั่งซื้อ |
| ไม่ผ่าน client validation (ไม่เลือกสินค้า หรือจำนวน 0 / 100) | ไม่ส่ง request, หน้าแสดงข้อความให้แก้ไข | | ผ่าน | | ไม่ได้ทดสอบการตรวจฝั่ง mock |
| `422` | ส่ง request, หน้าแสดง HTTP error | | ผ่าน | | ต้องใช้ response จำลอง เพราะค่าที่ผิดถูก client ดักก่อน |
| `500` | ส่ง request, หน้าแสดง HTTP error | | ผ่าน | | ต้องใช้ response จำลอง |
| Network failure | พยายามส่ง ไม่ได้รับ HTTP response, หน้าแสดง network error | | ผ่าน | | จำลองการเชื่อมต่อล้มเหลว |

## Mock และ changeover

| หัวข้อ | รายละเอียด |
|---|---|
| Mock target | `POST /api/week8/orders` (Web mock, `week8-web-mock-v1`) |
| Real target | ยังไม่ทราบ |
| Owner / acceptance ที่ยังขาด | ยังไม่ทราบเจ้าของ service และยังไม่มีการยอมรับ URL, รูปแบบข้อมูล และ response ร่วมกัน |
| เหตุผลที่ยังไม่ switch | contract จริงยังไม่ accepted และยังไม่ได้ทดสอบกับ Microservice จริง |

## User flow โครงงาน

| ส่วน | รายละเอียด |
|---|---|
| Flow | เลือกสินค้าและจำนวน → กดส่งคำสั่งซื้อ → รอ response → แสดงผลสำเร็จหรือข้อผิดพลาด |
| Page | `/week8` (`web/src/routes/week8/+page.svelte`) |
| Component | ไม่ได้แยก component ของ form (หน้าใช้ `Navbar` ร่วม) |
| State owner | page: ค่าใน form และ `idle` / `submitting` / `success` / `error` |
| Client | `web/src/lib/api/week9OrdersClient.ts` |
| Mock / contract readiness | Web mock พร้อมใช้ตาม contract เดิม, contract จริงยังไม่ accepted |