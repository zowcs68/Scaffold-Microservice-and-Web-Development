### โครงสร้างฟิลด์ (Fields)
* `id: string` — รหัสประจำรายการ เป็น primary key
* `code: string` — รหัสสินค้า ห้ามซ้ำ เช่น `NB1`, `P1`, `PC1`
* `name: string` — ชื่อสินค้า ต้องมีค่า เช่น `สมุดบันทึก`, `ปากกา`, `ดินสอ`
* `isActive: boolean` — `true` เมื่อเปิดขาย, `false` เมื่อปิดขาย
* `createdAt: Date` — วันและเวลาที่สร้างรายการ

resource  NB01
id:string NB001
code:string NB1 
name:string "สมุดบันทึก"
isActive:boolean true เมื่อเปิดขาย, false เมื่อปิดขาย
createdAt:Date 01/01/2026

resource  P01
id:string P001
code:string P1 
name:string "ปากกา"
isActive:boolean true เมื่อเปิดขาย, false เมื่อปิดขาย
createdAt:Date 01/01/2026

resource  PC01
id:string PC001
code:string PC1 
name:string "ดินสอ"
isActive:boolean true เมื่อเปิดขาย, false เมื่อปิดขาย
createdAt:Date 01/01/2026


## 3. การทำงาน CRUD

### Create (เพิ่มสินค้า)
* **สำเร็จ:** ส่งข้อมูลครบ (`code` ไม่ซ้ำ, `name` มีค่า) -> บันทึกสินค้าใหม่สำเร็จ (เช่น `NB001` สมุดบันทึก หรือ `PEN001` ปากกา) คืนค่า `201 Created`
* **ผิดพลาด:** ไม่ใส่ `name` หรือ `code` ซ้ำกับที่มีอยู่แล้ว -> คืนค่า `400 Bad Request`

### Read (ดูรายการสินค้า)
* **สำเร็จ:** ค้นหาเจอ -> แสดงรายการสินค้าทั้งหมดหรือตาม `id` คืนค่า `200 OK`
* **ผิดพลาด:** ไม่พบ `id` สินค้าที่ค้นหา -> คืนค่า `404 Not Found`

### Update (แก้ไขข้อมูลสินค้า)
* **สำเร็จ:** พบ `id` สินค้าและข้อมูลถูกต้อง -> อัปเดตข้อมูลสำเร็จ (เช่น เปลี่ยนชื่อสินค้า หรือปรับ `isActive` เป็น `false`) คืนค่า `200 OK`
* **ผิดพลาด:** ไม่พบ `id` สินค้า (`404 Not Found`) หรือแก้ไขข้อมูลผิดเงื่อนไข เช่น `name` ว่าง / `code` ซ้ำ (`400 Bad Request`)

### Delete (ลบรายการสินค้า)
* **สำเร็จ:** พบ `id` สินค้า -> ลบรายการสินค้าสำเร็จ คืนค่า `200 OK` หรือ `204 No Content`
* **ผิดพลาด:** ไม่พบ `id` สินค้าที่ต้องการลบ -> คืนค่า `404 Not Found`