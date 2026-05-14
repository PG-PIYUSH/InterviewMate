const authModel = require('../models/authModel');
const StudentProfile = require('../models/studentProfile');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const validator = require('validator');
const { signToken } = require('../utils/token');
const { client: redisClient } = require('../config/redis');

class AuthController {
    static userRegistration = async (req, res) => {
        console.log('Content-Type:', req.headers['content-type']);
        console.log('Registration request body at start:', req.body);

        const { captchaToken } = req.body;

        if (!captchaToken) {
        return res.status(400).json({ error: "Captcha token missing" });
        }

        // 1. Verify CAPTCHA
        const captchaRes = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: `secret=${process.env.TURNSTILE_SECRET_KEY}&response=${captchaToken}`,
        });

        const captchaData = await captchaRes.json();
        console.log("CAPTCHA verification response:", captchaData);

        if (!captchaData.success) {
            return res.status(400).json({ error: "Captcha verification failed" });
        }
                // console.log('CAPTCHA verification response:', captchaData);

        // 2. Register user
        console.log('Registration Request Body:', req.body);

        // Accept additional fields from frontend
        // Note: role may be omitted by the client; treat missing role as 'student' for validation purposes
        // Allow payload to be either at top-level or wrapped in { user: { ... } }
        const payloadSource = (req.body && req.body.user) ? req.body.user : req.body || {};
        const {
            username,
            email,
            password,
            role,
            fullName: rawFullName = null,
            collegeName: rawCollegeName = null,
            phone: rawPhone = null,
            companyName: rawCompanyName = null,
            institutionName: rawInstitutionName = null,
            // fallbacks that some frontends may send
            firstName = '',
            lastName = '',
            college = null,
            company = null,
            institution = null,
            phoneNumber = null,
            // snake_case fallbacks
            full_name = null,
            college_name = null,
            company_name = null,
            institution_name = null,
            phone_number = null,
        } = payloadSource;
        // console.log('Raw request body:', req.body);

        // Normalize/fallbacks: combine firstName + lastName into fullName when needed
        // Prefer explicit fields, then fall back to snake_case or alternate field names
        const fullName = (rawFullName && String(rawFullName).trim()) || (full_name && String(full_name).trim()) || `${String(firstName || '').trim()} ${String(lastName || '').trim()}`.trim() || null;
        const collegeName = (rawCollegeName && String(rawCollegeName).trim()) || (college_name && String(college_name).trim()) || (college && String(college).trim()) || null;
        const companyName = (rawCompanyName && String(rawCompanyName).trim()) || (company_name && String(company_name).trim()) || (company && String(company).trim()) || null;
        const institutionName = (rawInstitutionName && String(rawInstitutionName).trim()) || (institution_name && String(institution_name).trim()) || (institution && String(institution).trim()) || null;
        const phone = (rawPhone && String(rawPhone).trim()) || (phone_number && String(phone_number).trim()) || (phoneNumber && String(phoneNumber).trim()) || null;

        const effectiveRole = role || 'student';
        console.log('Extracted data:', { username, email, hasPassword: !!password, effectiveRole, fullName, collegeName, phone });

        try {
            // Basic required fields -- baadme change hoye kuch
            const missingBase = [];
            if (!username) missingBase.push('username');
            if (!email) missingBase.push('email');
            if (!password) missingBase.push('password');
            if (missingBase.length > 0) return res.status(400).json({ message: `Missing required field(s): ${missingBase.join(', ')}` });

            // Validate email format
            if (!validator.isEmail(String(email))) return res.status(400).json({ message: 'Invalid email format' });

            // Role-specific required fields
            const missingForRole = [];
            if (effectiveRole === 'student') {
                if (!fullName) missingForRole.push('fullName');
                if (!collegeName) missingForRole.push('collegeName');
                if (!phone) missingForRole.push('phone');
            } else if (effectiveRole === 'recruiter') {
                if (!fullName) missingForRole.push('fullName');
                if (!companyName) missingForRole.push('companyName');
                if (!phone) missingForRole.push('phone');
            } else if (effectiveRole === 'institution') {
                if (!fullName) missingForRole.push('fullName');
                if (!institutionName) missingForRole.push('institutionName');
                if (!phone) missingForRole.push('phone');
            }
            if (missingForRole.length > 0) return res.status(400).json({ message: `Missing required field(s) for role '${effectiveRole}': ${missingForRole.join(', ')}` });

            // Validate phone (basic digits-only length check)
            const phoneDigits = String(phone || '').replace(/\D/g, '');
            if (!phoneDigits || phoneDigits.length < 10) return res.status(400).json({ message: 'Invalid phone number; must include at least 10 digits' });

            // normalize email to lowercase for uniqueness
            const normalizedEmail = String(email).toLowerCase().trim();
            const isUser = await authModel.findOne({ normalizedEmail });
            if (isUser) return res.status(409).json({ message: 'user already exists, pls login' });

            const genSalt = await bcrypt.genSalt(10);
            const hashPassword = await bcrypt.hash(password, genSalt);
            // Build user payload using normalized values and effectiveRole
            const userPayload = {
                username,
                email,
                password: hashPassword,
                role: effectiveRole,
                fullName,
            };
            if (effectiveRole === 'student') userPayload.collegeName = collegeName;
            if (effectiveRole === 'recruiter') userPayload.companyName = companyName;
            if (effectiveRole === 'institution') userPayload.institutionName = institutionName;
            if (phone) userPayload.phone = phone;

            const newUser = new authModel(userPayload);

            // If role is student (use effectiveRole), create an associated StudentProfile document and link it
            const savedUser = await newUser.save();
            if (effectiveRole === 'student') {
                const profile = new StudentProfile({ user: savedUser._id });
                await profile.save();
                savedUser.profile = profile._id;
                await savedUser.save();
            }
            console.log('Saved user:', savedUser);
            return res.status(200).json({ message: 'user registered successfully', savedUser });
        } catch (err) {
            console.error('Registration error', err);
            return res.status(500).json({ message: err.message });
        }
    };

    static userLogin = async (req, res) => {
        console.log('Login request body:', req.body);
        const { email, password } = req.body;

        try {
            if (!email || !password) return res.status(400).json({ message: 'all fields are required' });

            const isUser = await authModel.findOne({ email });
            if (!isUser) return res.status(400).json({ message: 'user does not exist' });

            const isMatch = await bcrypt.compare(password, isUser.password);
            if (!isMatch) return res.status(400).json({ message: 'password is incorrect' });

            const { token, jti } = signToken({ userId: isUser._id }, '2d');
            console.log('Issued token jti:', jti);

            // Include role and userId in the response so frontend can store and use them
            return res.status(200).header('auth-token', token).json({ message: 'user login successfully', token, name: isUser.username, role: isUser.role, userId: isUser._id, jti });
        } catch (err) {
            console.error('Login error', err);
            return res.status(500).json({ message: err.message });
        }
    };

    static userLogout = async (req, res) => {
        try {
            const authHeader = req.headers['authorization'] || req.headers['Authorization'];
            if (!authHeader) return res.status(400).json({ message: 'No authorization header' });
            const parts = authHeader.split(' ');
            if (parts.length !== 2) return res.status(400).json({ message: 'Invalid auth header' });
            const token = parts[1];

            // Decode without verifying to get jti and exp
            const decoded = jwt.decode(token, { complete: true }) || {};
            const payload = decoded.payload || decoded;
            const jti = payload.jti;
            const exp = payload.exp; // seconds since epoch
            if (!jti || !exp) return res.status(400).json({ message: 'Token missing jti/exp' });

            const ttl = Math.max(0, exp - Math.floor(Date.now() / 1000));
            // Store revoked jti with TTL in Redis
            await redisClient.setEx(`revoked_jti:${jti}`, ttl, '1');

            return res.status(200).json({ message: 'Logged out' });
        } catch (err) {
            console.error('Logout error', err);
            return res.status(500).json({ message: err.message });
        }
    };

    static getNewCategory = async (req, res) => {
        try {
            res.send('get new category');
        } catch (err) {
            return res.status(500).json({ message: err.message });
        }
    };
}

module.exports = AuthController;
