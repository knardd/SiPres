require('dotenv').config();
const bcrypt = require('bcryptjs');
const {
  sequelize,
  User,
  Class,
  Student,
  Device,
  AttendanceLog,
} = require('../models');

async function seedDummyData() {
  try {
    console.log('🔄 Menghubungkan ke database...');
    await sequelize.authenticate();
    console.log('✅ Database terhubung.');

    // Sinkronkan tabel terlebih dahulu
    await sequelize.sync({ alter: false });
    console.log('✅ Struktur tabel dipastikan sinkron.');

    // 1. Seed Users (Admin, Wali Kelas, Guru BK)
    console.log('🌱 Menyiapkan data Users...');
    const passwordHash = await bcrypt.hash('password123', 10);
    const adminPasswordHash = await bcrypt.hash('admin123', 10);

    const [admin] = await User.findOrCreate({
      where: { username: 'admin' },
      defaults: {
        password_hash: adminPasswordHash,
        role: 'admin',
        is_homeroom: false,
        is_bk: false,
      },
    });

    const [guruAndi] = await User.findOrCreate({
      where: { username: 'guru_andi' },
      defaults: {
        password_hash: passwordHash,
        role: 'teacher',
        is_homeroom: true,
        is_bk: false,
      },
    });

    const [guruDewi] = await User.findOrCreate({
      where: { username: 'guru_dewi' },
      defaults: {
        password_hash: passwordHash,
        role: 'teacher',
        is_homeroom: true,
        is_bk: false,
      },
    });

    const [guruBudiBK] = await User.findOrCreate({
      where: { username: 'guru_budi_bk' },
      defaults: {
        password_hash: passwordHash,
        role: 'teacher',
        is_homeroom: false,
        is_bk: true,
      },
    });

    // 2. Seed Classes
    console.log('🌱 Menyiapkan data Kelas...');
    const [kelas1] = await Class.findOrCreate({
      where: { class_name: 'X IPA 1' },
      defaults: {
        homeroom_teacher_id: guruAndi.id,
      },
    });
    // Pastikan wali kelas terhubung
    if (!kelas1.homeroom_teacher_id) {
      kelas1.homeroom_teacher_id = guruAndi.id;
      await kelas1.save();
    }

    const [kelas2] = await Class.findOrCreate({
      where: { class_name: 'X IPA 2' },
      defaults: {
        homeroom_teacher_id: guruDewi.id,
      },
    });
    if (!kelas2.homeroom_teacher_id) {
      kelas2.homeroom_teacher_id = guruDewi.id;
      await kelas2.save();
    }

    // 3. Seed Devices (Tablet Gerbang)
    console.log('🌱 Menyiapkan data Tablet Gerbang...');
    const [tabletDepan] = await Device.findOrCreate({
      where: { android_id: 'TAB-GERBANG-DEPAN' },
      defaults: {
        device_name: 'Tablet Gerbang Depan',
        is_active: true,
      },
    });

    await Device.findOrCreate({
      where: { android_id: 'TAB-GERBANG-BELAKANG' },
      defaults: {
        device_name: 'Tablet Gerbang Belakang',
        is_active: true,
      },
    });

    // 4. Seed Students
    console.log('🌱 Menyiapkan data Siswa...');
    const dummyStudents = [
      { nis: '20261001', full_name: 'Budi Santoso', class_id: kelas1.id, parent_access_token: 'token_budi_1001' },
      { nis: '20261002', full_name: 'Siti Aminah', class_id: kelas1.id, parent_access_token: 'token_siti_1002' },
      { nis: '20261003', full_name: 'Rizky Pratama', class_id: kelas1.id, parent_access_token: 'token_rizky_1003' },
      { nis: '20261004', full_name: 'Dewi Lestari', class_id: kelas1.id, parent_access_token: 'token_dewi_1004' },
      { nis: '20261005', full_name: 'Fajar Hidayat', class_id: kelas1.id, parent_access_token: 'token_fajar_1005' },

      { nis: '20262001', full_name: 'Anisa Rahma', class_id: kelas2.id, parent_access_token: 'token_anisa_2001' },
      { nis: '20262002', full_name: 'Bagas Setiawan', class_id: kelas2.id, parent_access_token: 'token_bagas_2002' },
      { nis: '20262003', full_name: 'Cindy Claudia', class_id: kelas2.id, parent_access_token: 'token_cindy_2003' },
      { nis: '20262004', full_name: 'Dimas Anggara', class_id: kelas2.id, parent_access_token: 'token_dimas_2004' },
      { nis: '20262005', full_name: 'Eka Novita', class_id: kelas2.id, parent_access_token: 'token_eka_2005' },
    ];

    const studentRecords = [];
    for (const s of dummyStudents) {
      let [student, created] = await Student.findOrCreate({
        where: { nis: s.nis },
        defaults: s,
      });
      if (!student.parent_access_token || student.class_id !== s.class_id) {
        student.parent_access_token = s.parent_access_token;
        student.class_id = s.class_id;
        await student.save();
      }
      studentRecords.push(student);
    }

    // 5. Seed Attendance Logs
    console.log('🌱 Menyiapkan contoh Log Presensi...');
    const now = new Date();
    const todayMorning = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 6, 45, 0);
    const todayNoon = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 14, 15, 0);

    const budi = studentRecords.find(s => s.nis === '20261001');
    const dewi = studentRecords.find(s => s.nis === '20261004');
    const rizky = studentRecords.find(s => s.nis === '20261003');

    // Budi: Scan gerbang masuk pagi ini
    if (budi) {
      const countBudi = await AttendanceLog.count({ where: { student_id: budi.id } });
      if (countBudi === 0) {
        await AttendanceLog.create({
          student_id: budi.id,
          device_id: tabletDepan.id,
          scan_time: todayMorning,
          attendance_type: 'check_in',
          status: 'hadir',
        });
      }
    }

    // Dewi: Scan gerbang masuk dan pulang hari ini
    if (dewi) {
      const countDewi = await AttendanceLog.count({ where: { student_id: dewi.id } });
      if (countDewi === 0) {
        await AttendanceLog.create({
          student_id: dewi.id,
          device_id: tabletDepan.id,
          scan_time: todayMorning,
          attendance_type: 'check_in',
          status: 'hadir',
        });
        await AttendanceLog.create({
          student_id: dewi.id,
          device_id: tabletDepan.id,
          scan_time: todayNoon,
          attendance_type: 'check_out',
          status: 'hadir',
        });
      }
    }

    // Rizky: Input manual oleh Wali Kelas (Izin)
    if (rizky) {
      const countRizky = await AttendanceLog.count({ where: { student_id: rizky.id } });
      if (countRizky === 0) {
        await AttendanceLog.create({
          student_id: rizky.id,
          device_id: null,
          scan_time: todayMorning,
          attendance_type: 'check_in',
          status: 'izin',
        });
      }
    }

    console.log('\n🎉 ==============================================');
    console.log('✅ SEEDING DUMMY DATA BERHASIL LENGKAP!');
    console.log('==============================================');
    console.log('Akun Login yang Tersedia:');
    console.log('  1. Admin       : username: admin        | password: admin123');
    console.log('  2. Wali Kelas 1: username: guru_andi    | password: password123 (Wali X IPA 1)');
    console.log('  3. Wali Kelas 2: username: guru_dewi    | password: password123 (Wali X IPA 2)');
    console.log('  4. Guru BK     : username: guru_budi_bk | password: password123');
    console.log('\nPerangkat Tablet Gerbang:');
    console.log('  - Header X-Device-Token: TAB-GERBANG-DEPAN');
    console.log('  - Header X-Device-Token: TAB-GERBANG-BELAKANG');
    console.log('\nToken Orang Tua (Header X-Parent-Token):');
    console.log('  - Budi Santoso (X IPA 1): token_budi_1001');
    console.log('  - Dewi Lestari (X IPA 1): token_dewi_1004');
    console.log('  - Rizky Pratama(X IPA 1): token_rizky_1003');
    console.log('==============================================\n');
  } catch (err) {
    console.error('❌ Gagal menjalankan seeder:', err);
  } finally {
    await sequelize.close();
  }
}

seedDummyData();
