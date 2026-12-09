# Act 3 — บันทึกผลทดสอบ authentication และ authorization
ชื่อเล่น: ซอ  เลขที่: 18
| กรณีตรวจ | ผลที่คาด | ผลที่ตรวจจริง | สถานะ (ผ่าน/ไม่ผ่าน/ยังไม่ได้ตรวจ) |
| --- | --- | --- | --- |
| ไม่มี cookie: resources | 401 และ UNAUTHENTICATED | {"error":{"code":"UNAUTHENTICATED"}} | ผ่าน |
| unknown session: resources | 401 และ UNAUTHENTICATED | {"error":{"code":"UNAUTHENTICATED"}} | ผ่าน |
| buyer: resources | 200 และรายการสินค้าตาม contract | {"data":[{"id":"res-201","code":"ADP-USB-C-01","name":"USB-C Adapter"},{"id":"res-202","code":"KBD-WL-02","name":"Wireless Keyboard"}]} | ผ่าน |
| buyer: admin audit | 403 และ FORBIDDEN; ไม่มีข้อมูล audit | {"error":{"code":"FORBIDDEN"}} | ผ่าน |
| admin: admin audit | 200 และ data.allowed เป็น true | {"data":{"allowed":true}} | ผ่าน |
| bun test | 4 tests ผ่าน | 4 pass 0 fail | ผ่าน |
| bun run check | คำสั่งสำเร็จ | 23 pass 0 fail | ผ่าน |
| curl ไม่มี cookie: resources | 401 และ UNAUTHENTICATED | 401 UNAUTHENTICATED | ผ่าน |
| curl buyer: resources | 200 และรายการสินค้าตาม contract | 200 ได้สินค้าครบ 2 รายการ | ผ่าน |
| curl buyer: admin audit | 403 และ FORBIDDEN; ไม่มีข้อมูล audit |403 FORBIDDEN ไม่มีข้อมูล Audit  | ผ่าน |
| curl admin: admin audit | 200 และ data.allowed เป็น true | 200 data.allowed: true | ผ่าน |
บันทึก output จริงของ test/check และ status/body จาก curl: 

## bun test test/auth.test.ts
```
$ bun test test/auth.test.ts
bun test v1.4.5 (a7733435c)

test/auth.test.ts:
✓ rejects a request without a session [10.15ms]
✓ rejects an unknown session [0.54ms]
✓ allows buyer resources but denies admin audit [1.46ms]
✓ allows the seeded admin session to access admin audit [0.21ms]

 4 pass
 0 fail
 10 expect() calls
Ran 4 tests across 1 file. [68.00ms]
```
## bun check
```
$ bun check
$ bun run lint && bun run typecheck && bun run test
$ eslint .
$ tsc --noEmit
$ bun test
bun test v1.4.5 (a7733435c)

test/auth.test.ts:
✓ rejects a request without a session [13.41ms]
✓ rejects an unknown session [0.60ms]
✓ allows buyer resources but denies admin audit [1.64ms]
✓ allows the seeded admin session to access admin audit [0.20ms]

test/catalog.test.ts:
✓ คืน fixture ทั้งหมดเมื่อไม่ส่ง available [18.00ms]
✓ กรอง available=true [0.49ms]
✓ กรอง available=false [0.21ms]
✓ ปฏิเสธ available=yes ด้วย error body ตามข้อเสนอ [0.63ms]
✓ ปฏิเสธ available= ด้วย status และ body เดียวกัน [0.29ms]

test/health.test.ts:
✓ health route > returns the validated health response [1.35ms]

test/week2-product.test.ts:
✓ quantity 1 [0.08ms]
✓ quantity 2 [0.02ms]
✓ quantity 5 [0.01ms]
✓ zero quantity
✓ quantity above five
✓ fractional quantity
✓ unavailable product [0.03ms]
✓ product remains unchanged [0.03ms]
✓ unavailable product [0.03ms]

src/db/schema.test.ts:
✓ ข้อมูลถูกต้องบันทึกสำเร็จและ isActive เริ่มต้นเป็น true [90.74ms]
✓ code ซ้ำถูกปฏิเสธด้วย UNIQUE [2.38ms]
✓ name เป็น NULL ถูกปฏิเสธด้วย NOT NULL [1.54ms]
✓ id เป็น NULL ถูกปฏิเสธด้วย NOT NULL [3.48ms]

 23 pass
 0 fail
 37 expect() calls
Ran 23 tests across 5 files. [1126.00ms]
```
## curl
```
1.ไม่มี Cookie: resources
curl -i http://localhost:3000/api/v1/week7/demo/products

HTTP/1.1 401 Unauthorized
Content-Type: application/json;charset=utf-8
Date: Wed, 09 Dec 2026 16:53:01 GMT
Content-Length: 36
{"error":{"code":"UNAUTHENTICATED"}}
```
```
2.Unknown Session: resources
 curl -i \
-H "Cookie: demo_session=unknown-session" \
  http://localhost:3000/api/v1/week7/demo/products

HTTP/1.1 401 Unauthorized
Content-Type: application/json;charset=utf-8
Date: Wed, 09 Dec 2026 16:55:37 GMT
Content-Length: 36
{"error":{"code":"UNAUTHENTICATED"}}
```
```
3.Buyer: resources
curl -i \
  -H "Cookie: demo_session=week7-test-buyer" \
  http://localhost:3000/api/v1/week7/demo/products

HTTP/1.1 200 OK
Content-Type: application/json;charset=utf-8
Date: Wed, 09 Dec 2026 16:57:03 GMT
Content-Length: 135
{"data":[{"id":"res-201","code":"ADP-USB-C-01","name":"USB-C Adapter"},{"id":"res-202","code":"KBD-WL-02","name":"Wireless Keyboard"}]}
```
```
4.Buyer: Admin Audit
 curl -i curl -i \
  -H "Cookie: demo_session=week7-test-buyer" \
  http://localhost:3000/api/v1/week7/demo/admin/audit
  
HTTP/1.1 403 Forbidden
Content-Type: application/json;charset=utf-8
Date: Wed, 09 Dec 2026 17:01:27 GMT
Content-Length: 30
{"error":{"code":"FORBIDDEN"}}
```


คำอธิบายรายบุคคล: 

```
จากการพัฒนาและทดสอบระบบจริง พบว่าระบบจะตรวจสอบค่า Cookie demo_session เพื่อระบุตัวตนและสิทธิ์ของผู้ใช้งานก่อน หากไม่มี Cookie หรือ Session ไม่ถูกต้อง ระบบจะตอบกลับด้วย 401 Unauthorized แต่ถ้าผู้ใช้งานผ่านการยืนยันตัวตนแล้ว ทั้ง Buyer และ Admin จะสามารถเข้าถึง API สำหรับดูรายการสินค้าได้ ส่วน API /admin/audit จะอนุญาตเฉพาะผู้ใช้ที่มี Role เป็น Admin เท่านั้น หาก Buyer พยายามเข้าถึงจะได้รับ 403 Forbidden และไม่สามารถดูข้อมูล Audit ได้

ในการทดสอบได้ใช้ทั้ง bun test เพื่อตรวจสอบการทำงานของระบบอัตโนมัติ และ bun run check เพื่อตรวจสอบความถูกต้องของโค้ด ซึ่งผลการทดสอบผ่านทั้งหมด นอกจากนี้ยังใช้ curl ทดสอบ API กับเซิร์ฟเวอร์ที่เปิดใช้งานจริง เพื่อยืนยันว่า Status Code และข้อมูลที่ตอบกลับตรงตามเงื่อนไขที่กำหนดไว้ โดยผลการทดสอบผ่านครบทุกกรณีตามแผนที่วางไว้
```

