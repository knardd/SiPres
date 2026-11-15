const { Router } = require('express');
const multer = require('multer');
const {
  list,
  create,
  show,
  update,
  remove,
  generateToken,
  getStudentQr,
  getClassBatchQr,
} = require('../../controllers/admin/studentController');
const {
  downloadTemplate,
  exportStudents,
  importStudents,
} = require('../../controllers/admin/studentExcelController');

const router = Router();

// Konfigurasi Multer (Memory Storage) khusus upload file Excel max 5MB
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet') {
      cb(null, true);
    } else {
      cb(Object.assign(new Error('Hanya file .xlsx yang diizinkan'), { status: 400 }));
    }
  },
});

router.get('/', list);
router.post('/', create);

// Route Excel (ditaruh sebelum /:id agar tidak tertangkap sebagai parameter ID)
router.get('/excel/template', downloadTemplate);
router.get('/excel/export', exportStudents);
router.post('/excel/import', upload.single('file'), importStudents);

// Batch QR per kelas (ditaruh sebelum /:id)
router.get('/batch-qr/:class_id', getClassBatchQr);

router.get('/:id', show);
router.put('/:id', update);
router.delete('/:id', remove);
router.post('/:id/generate-token', generateToken);
router.get('/:id/qr', getStudentQr);

module.exports = router;
