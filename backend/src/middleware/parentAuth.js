const { Student, Class, User } = require('../models');

/**
 * Middleware autentikasi khusus Orang Tua Siswa.
 * Memvalidasi token dari header:
 * - X-Parent-Token: <token>
 * atau
 * - Authorization: Bearer <token>
 */
const parentAuth = async (req, res, next) => {
  const token = req.headers['x-parent-token'] || (
    req.headers['authorization'] && req.headers['authorization'].startsWith('Bearer ')
      ? req.headers['authorization'].split(' ')[1]
      : null
  );

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Token akses orang tua wajib disertakan',
    });
  }

  try {
    const student = await Student.findOne({
      where: { parent_access_token: token },
      include: [
        {
          model: Class,
          as: 'class',
          include: [
            {
              model: User,
              as: 'homeroom_teacher',
              attributes: ['id', 'username'],
            },
          ],
        },
      ],
    });

    if (!student) {
      return res.status(401).json({
        success: false,
        message: 'Token akses tidak valid atau tidak terdaftar',
      });
    }

    // Simpan data siswa ke request agar dapat digunakan oleh controller
    req.student = student;
    next();
  } catch (err) {
    next(err);
  }
};

module.exports = parentAuth;
