# SITE README - My-Office v1.4.2 Fix3 Race Polish

## ไฟล์หลักที่แก้ไข
- `js/scene/park-preview.js`
- `js/scene/race-panel.js`
- `css/park-preview.css`

## เนื้อหาที่เปลี่ยน
### 1) park-preview.js
- ปรับมุมกล้องเป็นมุมเอียงคล้ายฉากออฟฟิศ
- เพิ่ม mouse wheel zoom
- ปิด caption NPC ที่เคยบังฉาก
- เพิ่ม action cheer พร้อมข้อความสุ่ม และ Agi Up
- เพิ่มตู้วาร์ปกลับออฟฟิศ
- เพิ่มของตกแต่งสนามเด็กเล่นและ animation บางส่วน
- เพิ่มเลขลำดับที่พื้นเมื่อสัตว์เข้าเส้นชัย

### 2) race-panel.js
- ปรับ HUD race ให้เป็นรายการแนวตั้งด้านซ้ายบน
- แสดงชื่อ / lane / status / % progress ของแต่ละตัว
- ปุ่ม cheer ถูกวางใน HUD ให้กดระหว่าง race ได้สะดวก

### 3) park-preview.css
- override layout ของ HUD แบบใหม่
- ซ่อน marker NPC
- ปรับ card style ของ progress list

## วิธี deploy
1. สำรองไฟล์ site เดิม
2. นำไฟล์ในโฟลเดอร์ `site/` อัปโหลดทับของเดิม
3. เคลียร์ cache หน้าเว็บ
4. ทดสอบแมพแข่งสัตว์

## Checklist หลัง deploy
- [ ] เข้าฉากแข่งสัตว์ได้ปกติ
- [ ] กล้องเอียงและซูมเมาส์ได้
- [ ] ไม่มีข้อความ NPC ลอยบังจอ
- [ ] HUD progress เป็นแนวตั้ง
- [ ] ปุ่ม cheer ใช้งานได้
- [ ] มี Agi Up และข้อความเชียร์
- [ ] ตู้วาร์ปกลับออฟฟิศแสดงถูกต้อง
- [ ] มีของตกแต่งสนามเด็กเล่น
- [ ] มีเลขอันดับขึ้นบนพื้นเมื่อเข้าเส้นชัย
