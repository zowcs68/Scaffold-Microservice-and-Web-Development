# แผนหน้าเว็บ Week 7
## Route plan
| URL | ไฟล์หน้า | เมนูร่วม / layout | แหล่งข้อมูล | สิ่งที่คาดว่าเห็น |
| --- | --- | --- | --- | --- |
| /week7 | web/src/routes/week7/+page.svelte | +layout.svelte | web/static/week7/resources.json | รายการข้อมูลและปุ่มทดลอง |
| /week7/account | web/src/routes/week7/account/+page.svelte | +layout.svelte | ไม่มีข้อมูลรายการ | ข้อความหน้าบัญชีตัวอย่าง |

## Page outline
- /week7: เมนู, ชื่อหน้า, ปุ่มทดลอง, ข้อความสถานะ และรายการข้อมูล
- /week7/account: เมนู, ชื่อหน้าบัญชี และข้อความหน้าตัวอย่าง

## DOM map
- /week7: nav และลิงก์; main มี h1, button, p และ ul ที่มี li
- /week7/account: เมนูจาก layout; main มี h1 และ p

## คำอธิบายแผน
- /week7/account มาจากโฟลเดอร์ account ภายใต้ web/src/routes/week7
- เมนูอยู่ใน +layout.svelte เพราะทั้งสองหน้าใช้เมนูเดียวกัน
- ปุ่ม login เป็นตัวอย่างสำหรับหน้าจอ ยังไม่ได้ตรวจสิทธิ์จริง

## Action 3 — ผลการทดสอบ
- วันที่ตรวจ: ...
- คำสั่ง: ...
- ผลที่คาด: ...
- ผลจริง: ...
- คำตอบเรื่องการเปิด account โดยตรง: ...
