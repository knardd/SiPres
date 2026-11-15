require('dotenv').config();
const bcrypt = require('bcryptjs');
const { sequelize, User } = require('../models');

async function seed() {
  try {
    await sequelize.authenticate();

    const existing = await User.findOne({ where: { username: 'admin' } });
    if (existing) {
      console.log('ℹ️  Admin sudah ada, skip');
      return;
    }

    await User.create({
      username: 'admin',
      password_hash: await bcrypt.hash('admin123', 10),
      role: 'admin',
      is_homeroom: false,
      is_bk: false,
    });

    console.log('✅ Admin user berhasil dibuat (username: admin, password: admin123)');
  } catch (err) {
    console.error('❌ Seeder gagal:', err.message);
  } finally {
    await sequelize.close();
  }
}

seed();
