const mongoose = require('mongoose');

const authSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    password: {
        type: String,
        required: true
    },
    // Optional basic profile fields (can be null for older users). Frontend should require these on signup/update.
    fullName: {
        type: String,
        trim: true,
        default: null
    },
    collegeName: {
        type: String,
        trim: true,
        default: null
    },
    phone: {
        type: String,
        trim: true,
        default: null
    },
    // Role: student, recruiter, institution, admin
    role: {
        type: String,
        enum: ['student', 'recruiter', 'institution', 'admin'],
        default: 'student'
    },
    // Reference to a role-specific profile document (keeps auth collection light)
    profile: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'StudentProfile',
        default: null
    }
}, { timestamps: true });

const authModel = mongoose.model('auth', authSchema);
module.exports = authModel;