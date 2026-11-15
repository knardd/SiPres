// Global error handler — pasang paling akhir setelah semua routes
const errorHandler = (err, req, res, next) => {
  const status = err.status || 500;

  // Di production, sembunyikan detail error internal agar tidak bocor info sensitif
  const message = status === 500 && process.env.NODE_ENV === 'production'
    ? 'Internal Server Error'
    : err.message || 'Internal Server Error';

  if (process.env.NODE_ENV !== 'production') {
    console.error(`[${req.method}] ${req.path} →`, err);
  }

  res.status(status).json({ success: false, message });
};

module.exports = errorHandler;
