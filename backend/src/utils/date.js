const WIB_TIMEZONE = 'Asia/Jakarta';

const wibDateFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: WIB_TIMEZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

/**
 * Format objek Date / timestamp menjadi string 'YYYY-MM-DD' dalam zona waktu Asia/Jakarta (WIB).
 * Aman dari bug konversi UTC / .toISOString().
 * @param {Date|string|number} date
 * @returns {string} Contoh: '2026-11-12'
 */
function formatDateWIB(date = new Date()) {
  const d = new Date(date);
  if (isNaN(d.getTime())) return '';
  return wibDateFormatter.format(d);
}

module.exports = {
  WIB_TIMEZONE,
  formatDateWIB,
};
