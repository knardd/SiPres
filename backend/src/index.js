require('dotenv').config();
process.env.TZ = process.env.TZ || 'Asia/Jakarta';

const express = require('express');
const cors = require('cors');

const { sequelize } = require('./models');
const routes = require('./routes');
const errorHandler = require('./middleware/errorHandler');

const app = express();

const ALLOWED_ORIGINS = (process.env.CORS_ORIGINS || '')
  .split(',')
  .map(o => o.trim())
  .filter(Boolean);

app.use(cors({
  origin: ALLOWED_ORIGINS.length > 0
    ? (origin, cb) => {
        // Izinkan request tanpa origin (mobile app / tablet LAN) dan origin yang terdaftar
        if (!origin || ALLOWED_ORIGINS.includes(origin)) return cb(null, true);
        cb(new Error(`Origin tidak diizinkan: ${origin}`));
      }
    : true, // Fallback ke allow-all jika CORS_ORIGINS belum di-set (dev)
}));
app.use(express.json());

// Health-check
app.get('/health', (req, res) => res.json({ status: 'ok' }));

// API routes
app.use('/api/v1', routes);

// Global error handler — harus paling bawah
app.use(errorHandler);

const PORT = process.env.PORT || 3000;

async function bootstrap() {
  try {
    await sequelize.authenticate();
    console.log('✅ Database terhubung');

    // sync hanya di development — di production pakai migrations
    if (process.env.NODE_ENV !== 'production') {
      await sequelize.sync({ alter: false });
      console.log('✅ Models disinkronkan');
    }

    app.listen(PORT, () => {
      console.log(`🚀 SiPres API berjalan di port ${PORT}`);
    });
  } catch (err) {
    console.error('❌ Gagal koneksi database:', err);
    process.exit(1);
  }
}

bootstrap();
