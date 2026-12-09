# Week 7 Authentication Demo Contract
Status: PROPOSED — local teaching fixture only

## Endpoint 1: GET /api/v1/week7/demo/products

| Cookie / session | ผู้ใช้ / role | Status ที่คาด | Response body ที่คาด | ข้อมูลที่ห้ามคืน |
| --- | --- | --- | --- | --- |
| ไม่มี cookie | ไม่มี | 401 | {"error":{"code":"UNAUTHENTICATED"}} | รายการสินค้า, ข้อมูลผู้ใช้ |
| cookie unknown | ไม่มี (ระบบไม่รู้จัก session) | 401 | {"error":{"code":"UNAUTHENTICATED"}} | รายการสินค้า, ข้อมูลผู้ใช้, ข้อความที่บอกว่า session มีอยู่หรือไม่ |
| cookie ของ buyer | buyer | 200 | {"data":[{"id":"res-201","code":"ADP-USB-C-01","name":"USB-C Adapter"},{"id":"res-202","code":"KBD-WL-02","name":"Wireless Keyboard"}]} | ข้อมูล audit, ค่า session/cookie, ข้อมูลผู้ใช้อื่น |
| cookie ของ admin | admin | 200 | {"data":[{"id":"res-201","code":"ADP-USB-C-01","name":"USB-C Adapter"},{"id":"res-202","code":"KBD-WL-02","name":"Wireless Keyboard"}]} | ค่า session/cookie, ข้อมูลผู้ใช้อื่น |

## Endpoint 2: GET /api/v1/week7/demo/admin/audit

| Cookie / session | ผู้ใช้ / role | Status ที่คาด | Response body ที่คาด | ข้อมูลที่ห้ามคืน |
| --- | --- | --- | --- | --- |
| ไม่มี cookie | ไม่มี | 401 | {"error":{"code":"UNAUTHENTICATED"}} | ข้อมูล audit, `allowed` |
| cookie unknown | ไม่มี (ระบบไม่รู้จัก session) | 401 | {"error":{"code":"UNAUTHENTICATED"}} | ข้อมูล audit, `allowed`, ข้อความที่บอกว่า session มีอยู่หรือไม่ |
| cookie ของ buyer | buyer | 403 | {"error":{"code":"FORBIDDEN"}} | ข้อมูล audit, `allowed: true` |
| cookie ของ admin | admin | 200 | {"data":{"allowed":true}} | ค่า session/cookie, ข้อมูลผู้ใช้อื่น |

ข้อจำกัด: เป็นข้อเสนอ demo เท่านั้น ยังไม่ได้รับรอง ไม่ใช่ระบบ login จริง
และไม่มีการส่ง contract นี้ให้ Web ใช้
ตัวอย่างสมมติ — ข้อเสนอ ไม่ใช่ผลรันจริง