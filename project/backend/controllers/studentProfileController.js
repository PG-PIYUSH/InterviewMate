const StudentProfile = require('../models/studentProfile');
const authModel = require('../models/authModel');
const { uploadResumeToS3 } = require('../controllers/profileController');
const { validateSkills, validatePreferences, validateWorkExperienceYears } = require('../utils/validators');

class StudentProfileController {
  // GET /student-profile/:userId
  static getProfile = async (req, res) => {
    try {
      const { userId } = req.params;
      // Authorization: allow if user is requesting own profile or if requester is admin
      const requester = req.user;
      if (!requester) return res.status(401).json({ message: 'Not authorized' });

      const effectiveUserId = userId === 'me' ? requester._id.toString() : userId;
      if (requester.role !== 'admin' && requester._id.toString() !== effectiveUserId) return res.status(403).json({ message: 'Forbidden' });

      const profile = await StudentProfile.findOne({ user: effectiveUserId });
      if (!profile) return res.status(404).json({ message: 'Profile not found' });

      return res.status(200).json({ profile });
    } catch (err) {
      console.error('getProfile error', err);
      return res.status(500).json({ message: err.message });
    }
  };

  // PATCH /student-profile/:userId
  static updateProfile = async (req, res) => {
    try {
      const { userId } = req.params;
      const requester = req.user;
      if (!requester) return res.status(401).json({ message: 'Not authorized' });

      const effectiveUserId = userId === 'me' ? requester._id.toString() : userId;
      if (requester.role !== 'admin' && requester._id.toString() !== effectiveUserId) return res.status(403).json({ message: 'Forbidden' });

      const { skills, preferences, workExperienceYears, headline, bio, resumeKey, resumeUrl } = req.body;

      if (skills !== undefined) {
        const vs = validateSkills(skills);
        if (!vs.valid) return res.status(400).json({ message: vs.message });
      }
      if (preferences !== undefined) {
        const vp = validatePreferences(preferences);
        if (!vp.valid) return res.status(400).json({ message: vp.message });
      }
      if (workExperienceYears !== undefined) {
        const vw = validateWorkExperienceYears(workExperienceYears);
        if (!vw.valid) return res.status(400).json({ message: vw.message });
      }

      const profile = await StudentProfile.findOne({ user: effectiveUserId });
      if (!profile) return res.status(404).json({ message: 'Profile not found' });

      if (skills !== undefined) profile.skills = skills;
      if (preferences !== undefined) profile.preferences = preferences;
      if (workExperienceYears !== undefined) profile.workExperienceYears = workExperienceYears;
      if (headline !== undefined) profile.headline = headline;
      if (bio !== undefined) profile.bio = bio;
      if (resumeKey !== undefined) profile.resumeKey = resumeKey;
      if (resumeUrl !== undefined) profile.resumeUrl = resumeUrl;

      await profile.save();
      return res.status(200).json({ message: 'Profile updated', profile });
    } catch (err) {
      console.error('updateProfile error', err);
      return res.status(500).json({ message: err.message });
    }
  };

  // POST /student-profile/:userId/upload-resume
  static uploadResume = async (req, res) => {
    try {
      const { userId } = req.params;
      const requester = req.user;
      if (!requester) return res.status(401).json({ message: 'Not authorized' });

      const effectiveUserId = userId === 'me' ? requester._id.toString() : userId;
      if (requester.role !== 'admin' && requester._id.toString() !== effectiveUserId) return res.status(403).json({ message: 'Forbidden' });

      if (!req.file) {
        return res.status(400).json({ message: 'No file uploaded' });
      }

      const { buffer, originalname, mimetype } = req.file;

      const s3Result = await uploadResumeToS3(buffer, originalname, mimetype, effectiveUserId);

      const profile = await StudentProfile.findOne({ user: effectiveUserId });
      if (!profile) {
        // Optionally create a profile if it doesn't exist, or return an error
        // For now, let's assume a profile should exist.
        return res.status(404).json({ message: 'Profile not found, please create a profile first' });
      }

      profile.resumeKey = s3Result.key;
      profile.resumeUrl = s3Result.url;
      await profile.save();

      return res.status(200).json({ message: 'Resume uploaded successfully', resumeUrl: s3Result.url, resumeKey: s3Result.key });
    } catch (err) {
      console.error('uploadResume error', err);
      return res.status(500).json({ message: err.message || 'Failed to upload resume' });
    }
  };
}

module.exports = StudentProfileController;
