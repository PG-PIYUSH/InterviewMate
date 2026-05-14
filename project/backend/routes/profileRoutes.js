const express = require('express');
const router = express.Router();
const multer = require('multer');
const { uploadResumeToS3 } = require('../controllers/profileController');

const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB
  fileFilter: (req, file, cb) => {
    const allowed = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (!allowed.includes(file.mimetype)) {
      return cb(new Error('Only PDF or Word documents are allowed'));
    }
    cb(null, true);
  }
});

router.post('/upload-resume', upload.single('resume'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ ok: false, error: 'No file uploaded' });

    const userId = (req.user && req.user.id) || 'anon';
    const { originalname, buffer, mimetype } = req.file;

    const result = await uploadResumeToS3(buffer, originalname, mimetype, userId);
    console.log('Resume uploaded successfully', result);

    // will update user's profile DB record here with the URL -- profile model not implemented yet

    // await User.findByIdAndUpdate(userId, { resumeUrl: result.url });

    res.json({ ok: true, data: { url: result.url, key: result.key } });
  } catch (err) {
    console.error('Upload error', err);
    res.status(500).json({ ok: false, error: err.message || 'Upload failed' });
  }
});

module.exports = router;
