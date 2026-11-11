## 6. Structure & Relational Database Schema

```sql
-- 1. Table Users (Admin & Teachers)
CREATE TABLE users (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(100) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('admin', 'teacher') NOT NULL DEFAULT 'teacher',
    is_homeroom BOOLEAN DEFAULT FALSE,
    is_bk BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Table Classes
CREATE TABLE classes (
    id INT PRIMARY KEY AUTO_INCREMENT,
    class_name VARCHAR(20) UNIQUE NOT NULL, -- e.g., 'X IPA 1'
    homeroom_teacher_id BIGINT NULL,
    FOREIGN KEY (homeroom_teacher_id) REFERENCES users(id) ON DELETE SET NULL
);

-- 3. Table Students
CREATE TABLE students (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    nis VARCHAR(20) UNIQUE NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    class_id INT NOT NULL,
    parent_access_token VARCHAR(50) UNIQUE NULL,
    parent_fcm_token VARCHAR(255) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (class_id) REFERENCES classes(id)
);

-- 4. Table Gate Devices
CREATE TABLE devices (
    id INT PRIMARY KEY AUTO_INCREMENT,
    device_name VARCHAR(50) NOT NULL, -- e.g., 'Tablet Gerbang Depan'
    android_id VARCHAR(100) UNIQUE NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 5. Table Attendance Logs (Gate & Classroom Overrides)
CREATE TABLE attendance_logs (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    student_id BIGINT NOT NULL,
    device_id INT NULL, -- NULL if entered manually by teacher
    scan_time DATETIME NOT NULL,
    attendance_type ENUM('check_in', 'check_out') NOT NULL,
    status ENUM('hadir', 'sakit', 'izin', 'dispen', 'alpa') NOT NULL DEFAULT 'hadir',
    is_overridden BOOLEAN DEFAULT FALSE, // ini nanti saja gak usah dibuat
    overridden_by_user_id BIGINT NULL,  // ini nanti saja gak usah dibuat
    override_reason VARCHAR(255) NULL,  // ini nanti saja gak usah dibuat
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES students(id),
    FOREIGN KEY (device_id) REFERENCES devices(id),
    FOREIGN KEY (overridden_by_user_id) REFERENCES users(id), //ini nanti saja gak usah dibuat
    INDEX idx_student_scan (student_id, scan_time)
);
```
