const express = require('express');
const router = express.Router();
const StudentProfileController = require('../controllers/studentProfileController');
const checkAuthenticatedUser = require('../middlewares/authMiddlewares');
const multer = require('multer');
const upload = multer({ storage: multer.memoryStorage() }); // Use memory storage for S3 upload

router.get('/:userId', checkAuthenticatedUser, StudentProfileController.getProfile);
router.patch('/:userId', checkAuthenticatedUser, StudentProfileController.updateProfile);
router.post('/:userId/upload-resume', checkAuthenticatedUser, upload.single('resume'), StudentProfileController.uploadResume);

module.exports = router;
