const express = require('express');
const router = express.Router();
const { Issue, Notice, EmergencyAlert, Advertisement } = require('../models/Schemas');
const { adminProtect } = require('../middleware/auth');
const multer = require('multer');
const cloudinary = require('cloudinary').v2;
// Multer Storage for Local Uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + '-' + file.originalname);
    }
});

const upload = multer({ storage });

// Utility: Upload to Cloudinary
const uploadToCloudinary = async (filePath) => {
    try {
        const result = await cloudinary.uploader.upload(filePath);
        return result.secure_url;
    } catch (error) {
        console.error(error);
        throw new Error('Image upload failed');
    }
};

// GET ISSUES BY DEPARTMENT
router.get('/issues/:department', adminProtect, async (req, res) => {
    try {
        const { department } = req.params;
        const issues = await Issue.find({ department }).sort({ createdAt: -1 }).populate('user', 'name email');
        res.json(issues);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// UPDATE ISSUE STATUS (Resolve)
// UPDATE ISSUE STATUS (Resolve)
router.put('/issues/:id/resolve', adminProtect, upload.single('afterImage'), async (req, res) => {
    try {
        const { status, resolutionNotes } = req.body;
        const updateData = { status };

        if (status === 'Resolved') {
            updateData.solvedAt = Date.now();
        }
        if (resolutionNotes) updateData.resolutionNotes = resolutionNotes;

        if (req.file) {
            const imageUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
            updateData.afterImage = imageUrl;
        }

        const issue = await Issue.findByIdAndUpdate(req.params.id, updateData, { new: true });

        // Notify User via Socket
        req.io.emit('issueUpdated', { issueId: issue._id, status: issue.status, userId: issue.user });

        res.json(issue);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// MANAGE NOTICES
router.post('/notices', adminProtect, async (req, res) => {
    try {
        const notice = await Notice.create(req.body);
        req.io.emit('newNotice', notice);
        res.status(201).json(notice);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

router.delete('/notices/:id', adminProtect, async (req, res) => {
    try {
        await Notice.findByIdAndDelete(req.params.id);
        res.json({ message: 'Notice deleted' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// MANAGE ALERTS
router.post('/alerts', adminProtect, async (req, res) => {
    try {
        const alert = await EmergencyAlert.create(req.body);
        req.io.emit('newAlert', alert);
        res.status(201).json(alert);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

router.delete('/alerts/:id', adminProtect, async (req, res) => {
    try {
        await EmergencyAlert.findByIdAndDelete(req.params.id);
        res.json({ message: 'Alert deleted' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// MANAGE ADS
router.post('/ads', adminProtect, upload.single('image'), async (req, res) => {
    try {
        const { shopName, description, phone } = req.body;
        let image = '';
        if (req.file) {
            image = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
        }
        const ad = await Advertisement.create({ shopName, description, phone, image });
        req.io.emit('newAd', ad);
        res.status(201).json(ad);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

router.delete('/ads/:id', adminProtect, async (req, res) => {
    try {
        await Advertisement.findByIdAndDelete(req.params.id);
        res.json({ message: 'Ad deleted' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
