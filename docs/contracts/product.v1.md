### 2.1 สร้างรายการสินค้าใหม่ (Create)
* **Endpoint:** `POST /api/v1/resources`

  ```json
  {
    "code": "NB1",
    "name": "สมุดบันทึก",
    "isActive": true
  }
  ```
* **Response (สำเร็จ — `201 Created`):**
  ```json
  {
    "id": "NB001",
    "code": "NB1",
    "name": "สมุดบันทึก",
    "isActive": true,
    "createdAt": "2026-01-01T00:00:00.000Z"
  }
  ```
* **Response (ผิดพลาด):**
  * `400 Bad Request` — ไม่ได้ส่ง `code` หรือ `name` หรือส่งค่าว่าง
  * `409 Conflict` — รหัสสินค้า `code` ซ้ำกับที่มีอยู่ในระบบ

---

### 2.2 ดึงรายการสินค้าทั้งหมด (Read All)
* **Endpoint:** `GET /api/v1/resources`
* **Response (สำเร็จ — `200 OK`):**
  ```json
  [
    {
      "id": "NB001",
      "code": "NB1",
      "name": "สมุดบันทึก",
      "isActive": true,
      "createdAt": "2026-01-01T00:00:00.000Z"
    },
    {
      "id": "P001",
      "code": "P1",
      "name": "ปากกา",
      "isActive": true,
      "createdAt": "2026-01-01T00:00:00.000Z"
    }
  ]
  ```

---

### 2.3 ดึงรายการสินค้ารายชิ้น (Read by ID)
* **Endpoint:** `GET /api/v1/resources/{id}`
* **Response (สำเร็จ — `200 OK`):**
  ```json
  {
    "id": "P001",
    "code": "P1",
    "name": "ปากกา",
    "isActive": true,
    "createdAt": "2026-01-01T00:00:00.000Z"
  }
  ```
* **Response (ผิดพลาด):**
  * `404 Not Found` — ไม่พบสินค้าตาม `id` ที่ระบุ

---

### 2.4 แก้ไขข้อมูลสินค้า (Update)
* **Endpoint:** `PUT /api/v1/resources/{id}`
* **Request Body:**
  ```json
  {
    "code": "PC1",
    "name": "ดินสอไม้ 2B",
    "isActive": false
  }
  ```
* **Response (สำเร็จ — `200 OK`):**
  ```json
  {
    "id": "PC01",
    "code": "PC1",
    "name": "ดินสอไม้ 2B",
    "isActive": false,
    "createdAt": "2026-01-01T00:00:00.000Z"
  }
  ```
* **Response (ผิดพลาด):**
  * `400 Bad Request` — ข้อมูลไม่ถูกต้อง (เช่น `name` เป็นค่าว่าง)
  * `404 Not Found` — ไม่พบสินค้าตาม `id` ที่ระบุ
  * `409 Conflict` — `code` ใหม่ไปซ้ำกับสินค้าอื่น

---

### 2.5 ลบรายการสินค้า (Delete)
* **Endpoint:** `DELETE /api/v1/resources/{id}`
* **Response (สำเร็จ — `204 No Content` หรือ `200 OK`):**
  ```json
  {
    "message": "Resource deleted successfully"
  }
  ```
* **Response (ผิดพลาด):**
  * `404 Not Found` — ไม่พบสินค้าตาม `id` ที่ต้องการลบ

---

## 3. รูปแบบ Error Response มาตรฐาน
เมื่อเกิดข้อผิดพลาด (`400`, `404`, `409`) ระบบจะส่งข้อความแจ้งเตือนกลับในรูปแบบเดียวกัน:
```json
{
  "error": {
    "code": "RESOURCE_NOT_FOUND",
    "message": "ไม่พบรายการสินค้าที่ระบุ"
  }
}
```