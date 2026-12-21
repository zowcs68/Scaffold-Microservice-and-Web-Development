# แผนหน้าเว็บ Week 7
## Route plan
| URL | ไฟล์หน้า | เมนูร่วม / layout | แหล่งข้อมูล | สิ่งที่คาดว่าเห็น |
| --- | --- | --- | --- | --- |
| /week7 | web/src/routes/week7/+page.svelte | +layout.svelte | web/static/week7/resources.json | รายการข้อมูลและปุ่มทดลอง |
| /week7/account | web/src/routes/week7/account/+page.svelte | +layout.svelte | ไม่มีข้อมูลรายการ | ข้อความหน้าบัญชีตัวอย่าง |

## Page outline
- /week7: navbar ชื่อร้านและเมนู, ชื่อหน้า, ปุ่มทดลอง, เข้าสู่ระบบและล็อกเอาท์, ข้อความสถานะ และรายการข้อมูล
- /week7/account: ชื่อร้านและเมนู, ชื่อหน้าบัญชี และข้อความหน้าตัวอย่าง

## DOM map
- /week7: nav และลิงก์; main มี h1, button, p และ ul ที่มี li
- /week7/account: เมนูจาก layout; main มี h1 และ p

## คำอธิบายแผน
- /week7/account มาจากโฟลเดอร์ account ภายใต้ web/src/routes/week7
- เมนูอยู่ใน web/src/lib/week/components/Navbar.svelte import มาใช้ใน +layout.svelte เพราะทั้งสองหน้าใช้เมนูเดียวกัน
- ปุ่ม login เป็นตัวอย่างสำหรับหน้าจอ ยังไม่ได้ตรวจสิทธิ์จริง


## Action 2 — ผลการตรวจ
| กรณีที่ตรวจ | ผลที่คาด | ผลที่ตรวจจริง | สถานะ |
| --- | --- | --- | --- |
| หน้า /week7 | แสดงรายการและเมนู | มีรายการที่โหลดมาจริง | ผ่าน |
| ข้อมูลว่าง | แสดงข้อความไม่มีรายการ | ไม่พบ resources ใน mock | ผ่าน |
| ข้อมูลผิดรูปแบบ | แสดงข้อความผิดพลาด | ข้อมูลตัวอย่างไม่ตรงรูปแบบ | ผ่าน |
| เปิดหน้าบัญชีโดยตรง | แสดงหน้าบัญชีตัวอย่าง | แสดงหน้า account preview | ผ่าน |
อธิบาย load, การตรวจข้อมูล และข้อจำกัด demo: เมื่อมีการเปิด /week7 มีการรับ data จาก +page.ts ใน +page.ts fetch ข้อมูลจาก resources.jsonถ้า fetch ข้อมูลผิดพาด !response.ok ส่ง status http-error ถ้า status ok เช็คข้อมูลด้วย isResourceList ถ้าไม่ผ่าน invalid-data ถ้าผ่านเช็คว่าข้อมูลว่างไหมถ้าว่างส่ง status empty ถ้าไม่ว่าง ready ถ้า catch ทำการส่ง network-error



## Action 3 — ผลการทดสอบ
- วันที่ตรวจ: 21/12/2026
- คำสั่ง: bun test:e2e
- ผลที่คาด: ผ่านทุกเทส
- ผลจริง: 'loads layout and resources from the Web mock' ไม่ผ่านเพราะผมเปลี่ยนข้อมูลใน resources.json แต่พอเปลี่ยนเทสนี้ await expect(page.getByText('notebook')).toBeVisible(); ก็เทสผ่าน
- คำตอบเรื่องการเปิด account โดยตรง: เปิดได้เลยโดยตรงและเปิดผ่านลิงก์ในเมนู
