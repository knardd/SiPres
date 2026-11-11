# Admin Routes Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Membangun seluruh route `/api/v1/admin` untuk manajemen master data: Users, Classes, Students, dan Devices.

**Architecture:** Semua route admin dilindungi oleh middleware `authenticate` + `authorize('admin')`. Setiap resource memiliki controller, route, dan service tersendiri mengikuti pola yang sudah ada (gate + auth). Tidak ada fitur override atau export Excel di plan ini — itu scope terpisah.

**Tech Stack:** Node.js, Express.js, Sequelize, bcryptjs, mysql2

**Spec:** `docs/PRD.md` section 2 (RBAC), section 5; `docs/DATABASE.md`

## Global Constraints

- Node.js + Express.js, Sequelize ORM — tidak boleh raw query kecuali untuk performa kritis
- Response selalu `{ success: true|false, ... }` mengikuti pola existing controllers
- Semua route admin butuh header `Authorization: Bearer <token>` dengan role `admin`
- Password di-hash dengan `bcryptjs` (cost factor 10)
- Tidak ada kolom override (`is_overridden`, `overridden_by_user_id`, `override_reason`) sesuai catatan di `DATABASE.md`
- File mengikuti struktur existing: `src/controllers/`, `src/routes/`, `src/middleware/`

## Review Focus

- Request tanpa body atau body tidak lengkap harus return 400 bukan 500
- Username duplikat saat create/update user harus return 409 bukan 500 (Sequelize UniqueConstraintError)
- NIS duplikat saat create/update student harus return 409
- Device dengan `android_id` duplikat harus return 409
- Delete user yang masih jadi homeroom teacher: class `homeroom_teacher_id` harus jadi NULL (FK ON DELETE SET NULL sudah di DB, tapi response harus tetap 200 OK)

---

## Task 1: Middleware `authorize` sudah ada, aktifkan route admin

**Files:**
- Modify: `src/routes/index.js` (uncomment 1 baris + tambah require)
- Create: `src/routes/admin.js`

**Interfaces:**
- Consumes: `authenticate`, `authorize` dari `src/middleware/authenticate.js`
- Produces: router di `src/routes/admin.js` yang mount sub-router users, classes, students, devices

- [ ] **Step 1: Buat `src/routes/admin.js`**

```js
const { Router } = require('express');
const { authenticate } = require('../middleware/authenticate');
const { authorize } = require('../middleware/authenticate');

const router = Router();
router.use(authenticate, authorize('admin'));

router.use('/users',   require('./admin/users'));
router.use('/classes', require('./admin/classes'));
router.use('/students',require('./admin/students'));
router.use('/devices', require('./admin/devices'));

module.exports = router;
```

- [ ] **Step 2: Buat direktori `src/routes/admin/` dan file placeholder kosong**

```bash
mkdir -p src/routes/admin
touch src/routes/admin/users.js src/routes/admin/classes.js \
      src/routes/admin/students.js src/routes/admin/devices.js
```

- [ ] **Step 3: Uncomment baris admin di `src/routes/index.js`**

Ganti:
```js
// router.use('/admin', require('./admin'));
```
Jadi:
```js
router.use('/admin', require('./admin'));
```

- [ ] **Step 4: Verifikasi server start tanpa error**

```bash
cd backend && node src/index.js
```
Expected: `✅ Database terhubung` dan `🚀 SiPres API berjalan di port 3000`

- [ ] **Step 5: Commit**

```bash
git add src/routes/index.js src/routes/admin.js src/routes/admin/
git commit -m "feat(admin): scaffold admin router with auth guard"
```

---

## Task 2: Admin — User Management (CRUD)

**Files:**
- Create: `src/controllers/admin/userController.js`
- Create: `src/routes/admin/users.js`

**Interfaces:**
- Consumes: `User` model dari `src/models`
- Produces:
  - `GET    /api/v1/admin/users` — list semua user
  - `POST   /api/v1/admin/users` — buat user baru
  - `GET    /api/v1/admin/users/:id` — detail user
  - `PUT    /api/v1/admin/users/:id` — update user
  - `DELETE /api/v1/admin/users/:id` — hapus user

- [ ] **Step 1: Buat `src/controllers/admin/userController.js`**

Implementasi 5 fungsi: `list`, `create`, `show`, `update`, `remove`.

`list`: `User.findAll({ attributes: { exclude: ['password_hash'] } })`

`create(req, res, next)`: validasi `username`, `password`, `role` wajib ada. Hash password dengan `bcryptjs.hash(password, 10)`. Tangkap `SequelizeUniqueConstraintError` → return 409 `{ success: false, message: 'Username sudah digunakan' }`.

`show`: `User.findByPk(id, { attributes: { exclude: ['password_hash'] } })` → 404 jika null.

`update`: field yang bisa diupdate: `username`, `role`, `is_homeroom`, `is_bk`, dan opsional `password`. Jika `password` ada di body, hash ulang. Tangkap UniqueConstraintError → 409.

`remove`: `User.findByPk(id)` → 404 jika null → `user.destroy()` → 200 `{ success: true, message: 'User dihapus' }`.

- [ ] **Step 2: Buat `src/routes/admin/users.js`**

```js
const { Router } = require('express');
const { list, create, show, update, remove } = require('../../controllers/admin/userController');
const router = Router();

router.get('/',    list);
router.post('/',   create);
router.get('/:id', show);
router.put('/:id', update);
router.delete('/:id', remove);

module.exports = router;
```

- [ ] **Step 3: Test manual dengan curl**

```bash
# Login admin dulu
TOKEN=$(curl -s -X POST http://localhost:3000/api/v1/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"username":"admin","password":"admin123"}' | jq -r '.token')

# List users
curl -s http://localhost:3000/api/v1/admin/users \
  -H "Authorization: Bearer $TOKEN" | jq

# Create user
curl -s -X POST http://localhost:3000/api/v1/admin/users \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{"username":"guru1","password":"pass123","role":"teacher"}' | jq
```

Expected list: array JSON tanpa field `password_hash`. Expected create: `{ success: true, user: { id, username, role, ... } }`

- [ ] **Step 4: Test edge case — duplikat username**

```bash
# Jalankan create yang sama dua kali
# Expected response ke-2: status 409, { success: false, message: 'Username sudah digunakan' }
```

- [ ] **Step 5: Commit**

```bash
git add src/controllers/admin/ src/routes/admin/users.js
git commit -m "feat(admin): user CRUD endpoints"
```

---

## Task 3: Admin — Class Management (CRUD)

**Files:**
- Create: `src/controllers/admin/classController.js`
- Create: `src/routes/admin/classes.js`

**Interfaces:**
- Consumes: `Class`, `User` model
- Produces:
  - `GET    /api/v1/admin/classes`
  - `POST   /api/v1/admin/classes`
  - `GET    /api/v1/admin/classes/:id`
  - `PUT    /api/v1/admin/classes/:id`
  - `DELETE /api/v1/admin/classes/:id`

- [ ] **Step 1: Buat `src/controllers/admin/classController.js`**

`list`: `Class.findAll({ include: [{ model: User, as: 'homeroom_teacher', attributes: ['id','username'] }] })`

`create(req, res, next)`: validasi `class_name` wajib. `homeroom_teacher_id` opsional (nullable). Tangkap UniqueConstraintError → 409 `'Nama kelas sudah ada'`.

`show`: `Class.findByPk(id, { include: homeroom_teacher + students count })` → 404 jika null.

`update`: field yang bisa diupdate: `class_name`, `homeroom_teacher_id`. Tangkap UniqueConstraintError → 409.

`remove`: `Class.findByPk(id)` → 404 → `kelas.destroy()` → 200.

- [ ] **Step 2: Buat `src/routes/admin/classes.js`** (pola sama dengan users.js)

- [ ] **Step 3: Test manual**

```bash
curl -s -X POST http://localhost:3000/api/v1/admin/classes \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{"class_name":"X IPA 1"}' | jq
```

Expected: `{ success: true, class: { id, class_name, homeroom_teacher_id: null } }`

- [ ] **Step 4: Test duplikat class_name → 409**

- [ ] **Step 5: Commit**

```bash
git add src/controllers/admin/classController.js src/routes/admin/classes.js
git commit -m "feat(admin): class CRUD endpoints"
```

---

## Task 4: Admin — Student Management (CRUD + generate token)

**Files:**
- Create: `src/controllers/admin/studentController.js`
- Create: `src/routes/admin/students.js`

**Interfaces:**
- Consumes: `Student`, `Class` model, `crypto` (built-in Node)
- Produces:
  - `GET    /api/v1/admin/students`
  - `POST   /api/v1/admin/students`
  - `GET    /api/v1/admin/students/:id`
  - `PUT    /api/v1/admin/students/:id`
  - `DELETE /api/v1/admin/students/:id`
  - `POST   /api/v1/admin/students/:id/generate-token` — regenerate `parent_access_token`

- [ ] **Step 1: Buat `src/controllers/admin/studentController.js`**

`list`: `Student.findAll({ include: Class })` — sertakan nama kelas.

`create`: validasi `nis`, `full_name`, `class_id` wajib. Auto-generate `parent_access_token` dengan `crypto.randomBytes(16).toString('hex')`. Tangkap UniqueConstraintError pada `nis` → 409 `'NIS sudah terdaftar'`.

`show`: `Student.findByPk(id, { include: Class })` → 404 jika null.

`update`: field yang bisa diupdate: `nis`, `full_name`, `class_id`. Tangkap UniqueConstraintError → 409.

`remove`: destroy → 200.

`generateToken(req, res, next)`: `Student.findByPk(id)` → 404 → set `parent_access_token = crypto.randomBytes(16).toString('hex')` → save → return token baru.

- [ ] **Step 2: Buat `src/routes/admin/students.js`**

```js
router.get('/',    list);
router.post('/',   create);
router.get('/:id', show);
router.put('/:id', update);
router.delete('/:id', remove);
router.post('/:id/generate-token', generateToken);
```

- [ ] **Step 3: Test create student**

```bash
curl -s -X POST http://localhost:3000/api/v1/admin/students \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{"nis":"20261001","full_name":"Budi Santoso","class_id":1}' | jq
```

Expected: student object dengan `parent_access_token` terisi.

- [ ] **Step 4: Test generate-token**

```bash
curl -s -X POST http://localhost:3000/api/v1/admin/students/1/generate-token \
  -H "Authorization: Bearer $TOKEN" | jq
```

Expected: `{ success: true, parent_access_token: "<hex string baru>" }`

- [ ] **Step 5: Test duplikat NIS → 409**

- [ ] **Step 6: Commit**

```bash
git add src/controllers/admin/studentController.js src/routes/admin/students.js
git commit -m "feat(admin): student CRUD + generate parent token"
```

---

## Task 5: Admin — Device Management (CRUD)

**Files:**
- Create: `src/controllers/admin/deviceController.js`
- Create: `src/routes/admin/devices.js`

**Interfaces:**
- Consumes: `Device` model
- Produces:
  - `GET    /api/v1/admin/devices`
  - `POST   /api/v1/admin/devices`
  - `GET    /api/v1/admin/devices/:id`
  - `PUT    /api/v1/admin/devices/:id`
  - `DELETE /api/v1/admin/devices/:id`
  - `PATCH  /api/v1/admin/devices/:id/toggle` — toggle `is_active`

- [ ] **Step 1: Buat `src/controllers/admin/deviceController.js`**

`list`: `Device.findAll()`.

`create`: validasi `device_name`, `android_id` wajib. Tangkap UniqueConstraintError pada `android_id` → 409 `'Android ID sudah terdaftar'`.

`show`: `Device.findByPk(id)` → 404 jika null.

`update`: field yang bisa diupdate: `device_name`, `android_id`, `is_active`. Tangkap UniqueConstraintError → 409.

`remove`: destroy → 200.

`toggle(req, res, next)`: `Device.findByPk(id)` → 404 → flip `device.is_active` → save → return `{ success: true, is_active: device.is_active }`.

- [ ] **Step 2: Buat `src/routes/admin/devices.js`**

```js
router.get('/',    list);
router.post('/',   create);
router.get('/:id', show);
router.put('/:id', update);
router.delete('/:id', remove);
router.patch('/:id/toggle', toggle);
```

- [ ] **Step 3: Test registrasi device baru**

```bash
curl -s -X POST http://localhost:3000/api/v1/admin/devices \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{"device_name":"Tablet Gerbang Depan","android_id":"ABC-123"}' | jq
```

Expected: `{ success: true, device: { id, device_name, android_id, is_active: true } }`

- [ ] **Step 4: Test toggle is_active**

```bash
curl -s -X PATCH http://localhost:3000/api/v1/admin/devices/1/toggle \
  -H "Authorization: Bearer $TOKEN" | jq
```

Expected: `{ success: true, is_active: false }` (flip dari true)

- [ ] **Step 5: Test duplikat android_id → 409**

- [ ] **Step 6: Commit**

```bash
git add src/controllers/admin/deviceController.js src/routes/admin/devices.js
git commit -m "feat(admin): device CRUD + toggle active"
```

---

## Task 6: Seed data admin awal

**Files:**
- Create: `src/seeders/adminSeeder.js`

**Interfaces:**
- Consumes: `User` model, `bcryptjs`
- Produces: script yang bisa dijalankan sekali untuk insert user admin default

- [ ] **Step 1: Buat `src/seeders/adminSeeder.js`**

```js
// Jalankan: node src/seeders/adminSeeder.js
// Membuat user admin default jika belum ada
```

Script: load `.env`, koneksi sequelize, cek apakah `username = 'admin'` sudah ada, jika belum insert dengan `password_hash = bcrypt.hashSync('admin123', 10)`, role `admin`.

- [ ] **Step 2: Jalankan seeder**

```bash
node src/seeders/adminSeeder.js
```

Expected: `✅ Admin user created` atau `ℹ️  Admin sudah ada, skip`

- [ ] **Step 3: Verifikasi login admin berhasil**

```bash
curl -s -X POST http://localhost:3000/api/v1/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"username":"admin","password":"admin123"}' | jq '.success'
```

Expected: `true`

- [ ] **Step 4: Commit**

```bash
git add src/seeders/
git commit -m "feat(admin): add admin seeder script"
```
