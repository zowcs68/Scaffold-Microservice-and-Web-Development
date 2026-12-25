# Week 9 checkpoint
- Branch: week9-microservice
- OS / runtime version: windows 11, bun 1.4.2
- Working directory และคำสั่งที่ใช้: Scaffold-Microservice-and-Web-Development/microservices/services 
รันที่ microservices/

```
bun services/catalog/src/index.ts
```

```
bun services/orders/src/index.ts
```

```
curl -i http://localhost:3101/health
```

```
curl -i http://localhost:3102/health
```

- ผู้ตรวจ / วันที่: ซอ 12/25/2026
## ผลตรวจร่วม
| กรณีที่ตรวจ | ผลที่คาด | ผลจริง | สถานะ |
| --- | --- | --- | --- |
| Catalog health | HTTP 200 และชื่อ Catalog |{"status":"ok","service":"catalog","database":"catalog.sqlite"} |ผ่าน |
| Order health | HTTP 200 และชื่อ Order |{"status":"ok","service":"orders","database":"orders.sqlite"} |ผ่าน |
| migration / check | ตรวจ output จริง | Catalog และ Orders migration: `[✓] migrations applied successfully!`; `bun run typecheck` ผ่าน | ผ่าน |
| ขอบเขต DB / imports | ไม่เข้าถึงข้าม Service โดยตรง | Catalog และ Orders ใช้ไฟล์ SQLite ของแต่ละ Service และไม่พบ import ข้าม Service | ผ่าน |
| Git status / diff | เฉพาะไฟล์ใน scope; ไม่ stage SQLite ทดสอบ | ไฟล์ที่เปลี่ยนอยู่ใน scope Microservices/docs และไม่มี SQLite อยู่ใน staged files | ผ่าน |
- ข้อผิดพลาดหรือสิ่งที่ยังไม่ได้ตรวจ: ไม่มีข้อผิดพลาดที่พบใน migration และ typecheck ที่รัน
- แนวทางแก้และผลตรวจซ้ำ: เพิ่ม SQLite client สำหรับ Drizzle; ตรวจซ้ำ migration และ typecheck แล้วผ่าน
## คำตอบรายบุคคล
- ชื่อผู้เรียน: ซอ
- คำถาม / คำตอบด้วยตนเอง: การตรวจ health 200 ของแต่ละ Service พิสูจน์ว่า endpoint ทำงานและฐานข้อมูลของ Service ตนพร้อมใช้งาน แต่ยังไม่พิสูจน์การสื่อสารหรือการสั่งซื้อข้าม Service
- Feedback / สิ่งที่ต้องตรวจซ้ำ: ตรวจผล HTTP และ migration ซ้ำเมื่อมีการเปลี่ยน DB/schema