# My Office

**Your workspace. Your people. Your little virtual world.**

**พื้นที่ของคุณ เพื่อนร่วมงานของคุณ และโลกใบเล็ก ๆ ที่เราได้ใช้ร่วมกัน**

My Office is a browser-based virtual social workspace for GFE & GOE. It brings colleagues together in a shared 3D office where everyday communication, presence and optional playful interactions feel more personal.

My Office คือออฟฟิศเสมือนสำหรับ GFE & GOE ที่ใช้งานผ่านเว็บเบราว์เซอร์ ให้เพื่อนร่วมงานได้พบปะ พูดคุย สร้างตัวตน และสนุกกับกิจกรรมเล็ก ๆ ในพื้นที่ 3 มิติร่วมกัน เพื่อให้การติดต่อกันในแต่ละวันเป็นธรรมชาติและใกล้ชิดยิ่งขึ้น

[Open My Office](https://wchanon0909.github.io/office-connect/) · [Changelog](CHANGELOG.md) · [Development](docs/DEVELOPMENT.md) · [Deployment](docs/DEPLOYMENT.md) · [Project Knowledge & AI Handover](docs/PROJECT-KNOWLEDGE.md)

![Release candidate](https://img.shields.io/badge/release-v1.4.2--RC1-2563eb) ![Frontend](https://img.shields.io/badge/frontend-HTML%20%2F%20CSS%20%2F%20JS-475569) ![Hosting](https://img.shields.io/badge/hosting-GitHub%20Pages-24292f)

## v1.4.2 Fix 4 — Race Redesign (candidate)

- Park camera uses the exact current office azimuth/elevation; free wheel zoom retained. NPC floating label removed; click the actual robot. Compact vertical progress HUD with name, lane, status and progress.
- Six named cheer phrases above avatars, server-authoritative 10% simulation speed boost for up to 3 seconds, max five non-overlapping events per racer. Synchronized Agi Up and finish ranks. The arena RPC snapshots reward settings and recalculates rankings/rewards under the existing lock; temporary speech uses park presence.
- Return bookshelf cabinet; animated decorative playground annex, with ferris wheel, swing, slide and foliage. Floor rank decals after each finish. Shared renderer and world chat retained. Race-only polling 1.2s; no extra global polling or RPC endpoint.
- Install Fix4 SQL after verified Fix2, then deploy all site files and refresh. Old race clients are blocked until updated. Local math and mock UI tests pass; production WebGL and Supabase runtime require acceptance. See package README and VALIDATION.

กล้องใช้มุมจริงของออฟฟิศ ไม่มีป้ายเหนือ NPC; เชียร์ด้วยชื่อสัตว์จริงและบัฟจาก server, HUD และเลขอันดับตรงกับผลแข่ง ตู้หนังสือขากลับและสวนตกแต่งเพิ่ม ไม่เปลี่ยนข้อมูลออฟฟิศเดิม

## v1.4.2 — Storybook Racing Rooms (Candidate)

- World access opens for enabled members with assigned desks; the bookshelf still requires walking to it. Admin may close the world and separately control rewards.
- Walk to the robot NPC beside the spectator path to create or join the single arena room. Only the host can start (2–6 eligible players, no requirement to fill every lane). Host can invite other active park visitors; invitations expire after 60 seconds. Leaving the park releases the queue; a disconnected visitor expires after 30 seconds. The host leaving dissolves the waiting room. No host transfer.
- Official participants automatically switch to the race camera; they can select walking or click a walkable point to continue moving. The same six-message world chat is reused in both maps.
- Server-selected pace variation ±8%; 60% chance per entrant of a 1.2–5.8 second delay, represented as a pause or slowdown. The shared deterministic event timeline preserves synchronized ranks and finish times. No additional race RPC, Realtime channel, permanent polling or renderer.
- Install on v1.4.1 and v1.4.0 database schema; new private room/invite tables and two entry timing fields. Run check/install/verify and optional rollback smoke test. Requires live SQL and two-account WebGL acceptance.

เปิดโลกนิทานให้สมาชิกที่มีโต๊ะแล้ว คุยกับหุ่นยนต์เพื่อสร้างหรือเข้าร่วมห้องเดียว เจ้าของห้องชวนเพื่อนในสวนและเริ่มเมื่อมี 2–6 คนได้เอง ระหว่างแข่งเดินและใช้แชทโลกร่วมกับออฟฟิศได้ สุ่มความเร็วและเหตุการณ์หยุดหรือชะลอโดย Server; ผลตรงกันทุกเครื่อง ค่าเริ่มต้นของรางวัลที่ยังปิดอยู่จะไม่ถูกเปิดโดยการอัปเดตนี้

## v1.4.1 — Community Update (Candidate)

- Photo Album retains the latest nine photos without a time-based expiry. A new photo replaces the oldest; comments and reactions are removed with the photo. Existing image compression and Admin deletion remain.
- Expanded photos support up to 50 recent comments (300 characters each); only the author or Admin may delete a comment.
- World Chat uses the existing public speech composer and private member Realtime channel. Six latest messages are stored; the five-second speech bubble remains. Direct messages and group chats are unchanged.
- Storybook bookshelf requires walking to an accessible adjacent floor cell before opening the book. The existing Admin test shortcut remains.
- No permanent polling, extra Realtime channel, or new rendering loop. New history RPCs are on demand; a bounded write records public speech.
- Requires the Community SQL and v1.4.0 RC1 frontend; install the v1.4.1 SQL and reload all clients. Production SQL and WebGL acceptance remain pending.

อัลบั้มเก็บ 9 รูปล่าสุดไม่หมดอายุ รูปที่ 10 แทนรูปเก่าสุด แสดงความคิดเห็นในภาพขยายได้ แชทโลกอยู่ขวาล่างและเก็บ 6 ข้อความล่าสุด ตู้หนังสือต้องเดินไปถึงก่อนเปิดหนังสือ โดยไม่เปลี่ยนสิทธิ์เปิดโลกนิทานหรือระบบแข่งขันเดิม

## v1.4.0 — Storybook World & Pet Racing (RC1)

A separate adjacent island accessed through the bookshelf near the printer or ADMIN → กิจกรรม → โลกนิทาน · จัดการแข่งขัน. One shared arena, 2–6 real competitors, automatic racing and local cheering, plus no-cost practice against simulated animals. Rounded 11-species models, smoother acceleration, curved tunnels, decorative garden borders, camera tracking and compact live HUD. Park visitors see other visitors' positions via the scoped arena state request. Office map and existing office models are intentionally unchanged; an avatar may still appear in the office while its owner is in the park.

โลกนิทานผ่านตู้หนังสือข้างเครื่องพิมพ์หรือเมนู Admin มีสนามเดียว 2–6 คน วิ่งอัตโนมัติ กระโดด ลอดอุโมงค์ ข้ามสะพาน และสลาลอม ฝึกซ้อมฟรีโดยไม่ใช้พลังงานจริง แข่งจริงใช้สัตว์ที่เลือกใช้งาน คำนวณความเร็วจาก Energy, ความอิ่มสำหรับแข่ง, Happiness, Bond และ Fatigue ฝั่งฐานข้อมูล เมื่อเริ่มรอบจริงหัก Energy 20 เพิ่ม Fatigue 15; ฟื้น Fatigue 1 ต่อ 4 นาทีแม้ปิดเว็บ ความอิ่มสำหรับแข่งลด 10 ต่อรอบนับตั้งแต่มื้ออาหารล่าสุดภายใน 24 ชั่วโมง ไม่แก้ Cooldown เดิม

Admin controls world access and coin rewards separately (both off on install), award values, daily quota and queue reset. Database determines duration, ranks and rewards. Awards settle exactly once on the next authorized arena request after the finish; there is no scheduled worker. If nobody is connected, settlement waits for the next visit. No betting. Trophy counts are derived from podium history, not inventory items.

**Install:** run the package's `01-check-only.sql`, `02-install.sql`, `03-verify.sql`; optional transactional `05-smoke-rollback.sql` when park is empty. Apply the contents of `site/` to the existing repository root after Preview 2 UI Fix 1 and v1.3.5. Verify WebGL and two-account race flow before enabling rewards. This RC contains implementation, not verified production deployment. The local UI uses mock Three.js/RPC; actual WebGL visuals and PostgreSQL execution remain pending.

## Features / ฟังก์ชันหลัก

| Feature | รายละเอียด |
|---|---|
| Shared 3D office | ออฟฟิศ 3 มิติ ตัวละคร โต๊ะทำงาน การเดิน และสถานะออนไลน์ |
| Communication | ข้อความส่วนตัว แชทกลุ่ม การสนทนาในพื้นที่ส่วนกลาง และท่าทางทางสังคม |
| Personalization | แต่งตัว ตกแต่งโต๊ะ Desk Studio ความสัมพันธ์ และความสำเร็จ |
| Community boards | อัลบั้ม 9 ภาพ ปฏิกิริยา Emoji กระดาน Post-it และสถานะแจ้งเตือนรายบุคคล |
| Personality | แบบสอบถามและป้ายบุคลิกภาพสำหรับผู้ที่เลือกแชร์ผล |
| Quests & Coins | ภารกิจรายวัน รายสัปดาห์ และระบบเหรียญสำหรับซื้อของ |
| Employee progression | ระดับพนักงานและ XP จากประวัติการรับรางวัลภารกิจ |
| Recognition | คำชมเพื่อนร่วมงาน อันดับประจำเดือน และระบบโหวตพนักงานดีเด่นแยกจากคำชม |
| Pets | สัตว์ 11 ชนิด รับเลี้ยง สะสม ดูแล แต่งตัว เดินตาม วิ่งเล่น อุ้ม ลูบหัว และเล่นกับสัตว์ของเพื่อน |
| Events | ธีมตามเทศกาล เอฟเฟกต์ วงล้ออาหาร และการตรวจตำแหน่งของตกแต่ง |
| Administration | จัดผัง พนักงาน รูปภาพ Post-it กิจกรรม โหวต และสิทธิ์ร้านค้า ผ่านเมนูแยกหมวด |
| Storybook World / Pet Racing | สวนแมพแยก แข่งสนามเดียว 2–6 คน คิว พลังงาน ความเหนื่อย สถิติ และรางวัลที่ Admin ควบคุม |
| Admin coin management | เพิ่ม หัก หรือกำหนดยอดเหรียญแบบรายบุคคลและกลุ่ม พร้อมตรวจยอดและประวัติ |
| Accessibility & layout | มุมกล้องเริ่มต้นร่วมกัน เมนูแบบ Grid/Tab รองรับจอหลายขนาด และฉาก 2D สำรอง |

Pet catalog: Corgi, Shiba, Beagle, Husky, Poodle, orange/black/white/gray/calico cats and rabbit. Each species has its own original SVG portrait. One active pet per user.

สัตว์เลี้ยงมี 11 ชนิด พร้อมภาพเฉพาะตัว นำออกมาในฉากได้ครั้งละหนึ่งตัว และเก็บชื่อ ความผูกพัน ค่าสถานะ และเครื่องแต่งกายแยกตามตัว

## Design principles

### Connection — การเชื่อมโยงกัน

Make everyday conversations and social interactions natural and accessible. My Office is a social space, not an employee productivity monitoring tool.

สร้างพื้นที่ให้เพื่อนร่วมงานได้พบปะ พูดคุย และมีปฏิสัมพันธ์กันอย่างเป็นธรรมชาติ ไม่ใช่เครื่องมือสำหรับติดตามหรือประเมินการทำงานของพนักงาน

### Personalization — การสร้างตัวตน

Give users the freedom to express themselves through their avatars, desks and collections while keeping the shared office at the centre of the experience.

เปิดโอกาสให้ทุกคนสร้างตัวตนผ่านตัวละคร โต๊ะทำงาน และของสะสมในแบบของตัวเอง โดยยังคงให้ออฟฟิศส่วนกลางเป็นหัวใจของประสบการณ์

### Play at your own pace — สนุกได้ตามความสมัครใจ

Quests, Coins, achievements and social activities are optional. Participation is never a requirement for ordinary office use.

เควส เหรียญ ความสำเร็จ และกิจกรรมต่าง ๆ เป็นทางเลือกสำหรับคนที่สนใจ ทุกคนยังสามารถใช้งานออฟฟิศและพูดคุยกับเพื่อนได้ตามปกติ แม้ไม่เข้าร่วมกิจกรรมเหล่านี้

### Performance and continuity — ประสิทธิภาพและความต่อเนื่อง

Improve responsiveness without unnecessarily sacrificing visual quality. Develop incrementally, preserve existing workflows and user data, and validate changes before release.

พัฒนาให้เว็บไซต์ตอบสนองได้ดีขึ้นโดยไม่ลดคุณภาพกราฟิกโดยไม่จำเป็น ต่อยอดระบบทีละส่วน รักษารูปแบบการใช้งานและข้อมูลเดิม พร้อมตรวจสอบการเปลี่ยนแปลงก่อนเผยแพร่


## Technology

| Layer | Technology |
|---|---|
| Frontend | HTML, CSS, vanilla JavaScript |
| Scene | Three.js, orthographic camera |
| Backend | Supabase Auth, PostgreSQL RPC, Realtime and fallback polling |
| Hosting | GitHub Pages, main branch / root (as documented in the source snapshot) |

## Repository structure

```text
index.html          Application entry point
assets/             Original SVGs and brand images
assets/pets/        11 local pet portraits (SVG)
assets/audio/pets/  Optional local animal recordings and credits
css/                Stylesheets
js/core/            Application, view and movement
js/scene/           Rendering and world interactions
js/layout/          Layout editing and room geometry
js/services/        Backend, messaging and hall coordination
js/social/          Social actions, friendship and personalization
js/features/        Quests, desk studio, boards and other features
js/ui/              Theme and interface controls
js/config/          Public browser configuration
data/               Default layout in JS and JSON formats
docs/               Development, deployment and archived release notes
```

## Run locally

No package installation or build step is required. From the repository root, run `python -m http.server 8000` and open `http://localhost:8000/`. External CDN modules and Supabase require internet access. The included public configuration points at the existing backend; use a staging project for tests involving writes.

## Release history / ประวัติการพัฒนา

| Version | Scope |
|---|---|
| v1.0 | Repository organization and core virtual office |
| v1.0.1 R1 Fix1 | Optional database signal-write optimization; install/verify separately |
| v1.1.0 | Shared camera default, gallery reactions, personality badges, board notifications |
| v1.2.0 | Employee levels and starter pets; pet animation hotfix |
| v1.2.1 | Free roam and separate pet controls |
| v1.2.2 | Praise and monthly recognition; SQL ambiguity hotfix |
| v1.3.0 | Pet collection, care, shop and recorded animal audio support |
| v1.3.1 | Pet accessories, friend-pet interaction and Thai praise UI |
| v1.3.2 | Compact pet and admin panels |
| v1.3.3 | 11 pet species, theme placement checks, album administration and monthly voting |
| v1.3.4 | Pet portraits, model silhouette polish, compact cards, admin categories and theme placement report |
| v1.3.5 | Admin coin management, preview, idempotent adjustment and audit history |
| v1.4.0 RC1 | Storybook World, single-arena race, care effects, shared park presence, awards and race admin |

This table records the supplied development packages, not independently confirmed production deployment. Versions with database migrations require their corresponding SQL and verification. The R1 performance patch is optional and its production installation status is not confirmed here.

ตารางนี้บันทึกชุดพัฒนาที่จัดทำแล้ว ไม่ใช่การยืนยันว่า Production ติดตั้งทุกเวอร์ชันครบ ให้ตรวจสถานะจริงก่อนอัปเดต

### Previous update: v1.3.4 — Visual Polish & Optimization

- Eleven distinct local SVG portraits (23,218 bytes in total); browser caching and no external image service.
- Pet cards show only the selected category/page. Six-card layout tested without content scrolling at 739 × 822 and 390 × 844.
- Refined pet model proportions without adding mesh construction call sites.
- Five administration categories: general, employees, content, events and shop.
- Theme placement report with cached clearance results and safe fallback when no suitable location is found.
- No new database migration, RPC endpoint or background polling. Existing pet and employee data are retained by this frontend-only patch.

**Deployment:** apply the contents of the v1.3.4 patch's `site/` to the repository root after v1.3.3 has been installed and verified. Include `assets/pets/`. Commit and refresh after GitHub Pages deploys. No SQL is required for v1.3.4 itself.

**การติดตั้ง:** ใช้ต่อจาก v1.3.3 ที่ติดตั้งครบแล้ว นำไฟล์ใน `site/` รวมถึง `assets/pets/` และ README นี้ไปไว้ที่ root ของ repository ไม่ต้องรัน SQL เพิ่มสำหรับ v1.3.4

### Validation and performance / การตรวจสอบและประสิทธิภาพ

The v1.3.4 package passed JavaScript syntax checks, 66 local HTML resource references, XML parsing of all 11 SVGs and Chromium UI tests with mocked RPC responses. Theme clearance tests passed for the source layout and fallback cases. Actual production FPS, CPU, database load and WebGL animation quality have not been benchmarked for this release. The placement report is not a full 3D preview or a guarantee of collision-free navigation for every custom layout.

การทดสอบ UI ใช้ข้อมูลจำลอง ส่วน FPS, CPU, ภาระฐานข้อมูล และภาพเคลื่อนไหว WebGL บนระบบจริงยังไม่ได้วัด จึงไม่ควรสรุปว่าประสิทธิภาพดีขึ้นเป็นตัวเลขจนกว่าจะทดสอบจริง

### Previous update: v1.3.5 — Admin Coin Management (candidate)

Admin → พนักงาน → จัดการเหรียญ. Add, deduct or set balances for enabled members assigned to desks: all, online, or selected accounts. Preview before/after balances, require a reason and explicit confirmation. The new SQL RPC uses the original wallet and ledger in one transaction with deterministic wallet row locks, idempotent request IDs and private batch audit records. Deductions stop at zero. History shows the latest 20 batches, with per-account details. No background polling or new realtime subscription; other users refresh balances through the existing quest refresh cycle.

Admin สามารถเพิ่ม หัก หรือกำหนดยอด (รวมถึงศูนย์) รายบุคคลหรือแบบกลุ่ม ต้องระบุเหตุผล ตรวจยอดก่อน–หลัง และยืนยัน รายการซ้ำใช้รหัสเดิม ไม่ปรับยอดซ้ำ หากยอดหรือกลุ่มเปลี่ยนระหว่างตรวจและยืนยันให้ตรวจใหม่ จำกัด 500 บัญชีต่อรายการ ยอดสูงสุด 2,147,483,647 เหรียญต่อบัญชี จำนวนที่กรอกสูงสุด 1,000,000,000 เหรียญ ปุ่มแจกออนไลน์เดิมถูกซ่อนใน UI ใหม่ แต่ RPC เดิมไม่ถูกแก้ไข การแจ้งเตือนแจกเหรียญแบบเดิมไม่ได้รวมอยู่ในฟังก์ชันใหม่นี้

**Deployment:** after v1.3.4, run SQL 01-check-only, 02-install, 03-verify, then upload `site/` to the repository root. Test with one account and a small amount before any group adjustment. PostgreSQL/Supabase runtime not tested locally; Chromium UI tests use mock RPC responses. Disabling the feature does not reverse applied balances. No fresh database installer is included.

## Development roadmap / แผนพัฒนาต่อ

| Version | Planned work |
|---|---|
| v1.4.2 RC1 | Storybook Racing Rooms; pending production acceptance |
| v1.4.1 | Community Update (previous release) |
| v1.5.0 | Pet Community — พื้นที่สัตว์เลี้ยงส่วนกลาง |

v1.5.0 remains planned. The v1.4.1 Community Update is a prerequisite for this incremental patch. Priority: visual quality, ease of use, compatibility and measured performance.

See [CHANGELOG.md](CHANGELOG.md), [archived release notes](docs/RELEASE-HISTORY.md), and [Project Knowledge & AI Handover](docs/PROJECT-KNOWLEDGE.md) for earlier project history and architecture. These existing documents may predate the latest patches. Do not rerun historical SQL merely to update documentation.

The frontend and incremental SQL patches are not a complete fresh Supabase installer. A separate reviewed schema, initial data and environment configuration are required for an independent deployment.

## Limitations and privacy

Chat is not end-to-end encrypted. Online features depend on the configured backend and network availability. Browser throttling may delay updates. Guest access and member permissions depend on deployed backend policies. Do not commit service-role keys, passwords or private exports. No new license is asserted by this release.

Employee rankings, praise and voting are optional virtual-office activities, not real-world employee performance assessments. Pet recordings require their respective licenses and credits; local recordings may need to be downloaded separately as described in the v1.3.0 package.


### v1.4.2 Fix 1 — Park camera & NPC
- Default walk camera, straight side-on track, wheel and +/- zoom.
- Race menu via NPC interaction only; world-space robot with projected label.
- Shared world chat retained; no SQL or new RPC.


### v1.4.2 Fix 2
- Full-canvas park, fixed side-on camera with mouse-wheel zoom. Return button walks to the portal before leaving.
- Race RPC guarded DELETE hotfix; keeps rewards, records and permissions unchanged.
