const admin = require('firebase-admin');

let initialized = false;

function initFirebase() {
  if (initialized) return;
  const serviceAccountPath = process.env.FCM_SERVICE_ACCOUNT;
  if (!serviceAccountPath) return;

  try {
    const serviceAccount = require(serviceAccountPath);
    admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });
    initialized = true;
  } catch {
    console.warn('⚠️  FCM: file service account tidak ditemukan, notifikasi dinonaktifkan');
  }
}

initFirebase();

/**
 * Kirim push notification ke orang tua secara async (fire-and-forget).
 * Tidak memblokir response ke tablet.
 */
async function sendAttendanceNotification({ fcmToken, studentName, type, scanTime }) {
  if (!initialized || !fcmToken) return;

  const label = type === 'check_in' ? 'tiba di sekolah' : 'pulang dari sekolah';
  const time = new Date(scanTime).toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Jakarta',
  });

  const message = {
    token: fcmToken,
    notification: {
      title: `📍 Presensi ${studentName}`,
      body: `${studentName} ${label} pukul ${time}`,
    },
    data: {
      student_name: studentName,
      attendance_type: type,
      scan_time: scanTime.toString(),
    },
  };

  try {
    await admin.messaging().send(message);
  } catch (err) {
    console.error('FCM send error:', err.message);
  }
}

module.exports = { sendAttendanceNotification };
