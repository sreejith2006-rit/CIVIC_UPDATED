const express = require('express');
const router = express.Router();
const { Issue } = require('../models/Schemas');
const { protect, adminProtect } = require('../middleware/auth');
const multer = require('multer');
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

// CREATE ISSUE (User)
router.post('/', protect, upload.single('image'), async (req, res) => {
    try {
        const { title, description, department, lat, lng, address } = req.body;
        let imageUrl = '';

        if (req.file) {
            // Construct local URL
            imageUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
        }

        const complaintId = 'CL-' + Date.now().toString().slice(-6); // Simple ID

        const issue = await Issue.create({
            title,
            description,
            department,
            beforeImage: imageUrl,
            location: { lat, lng, address },
            user: req.user.id,
            complaintId
        });

        // socket io emit simple notification
        req.io.emit('newIssue', { message: `New ${department} issue reported` });

        res.status(201).json(issue);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// GET MY ISSUES (User)
router.get('/my-issues', protect, async (req, res) => {
    try {
        const issues = await Issue.find({ user: req.user.id }).sort({ createdAt: -1 });
        res.json(issues);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// GET ALL ISSUES (Admin - with filters)
// Actually Admin routes might be in adminRoutes, but standard CRUD can be here.
// Let's put Admin View logic in adminRoutes to separate concerns as requested ("Admin Dashboard contains folders").
// But GET /issues/:id can be here for shared view.

// GET ALL ISSUES (Community Feed)
router.get('/community', protect, async (req, res) => {
    try {
        const issues = await Issue.find()
            .sort({ createdAt: -1 })
            .populate('user', 'name')
            .populate('comments.user', 'name'); // Populate commenter names
        res.json(issues);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// LIKE ISSUE
router.put('/:id/like', protect, async (req, res) => {
    try {
        const issue = await Issue.findById(req.params.id);
        if (!issue) return res.status(404).json({ message: 'Issue not found' });

        if (issue.likes.includes(req.user.id)) {
            // Unlike
            issue.likes = issue.likes.filter(id => id.toString() !== req.user.id);
        } else {
            // Like
            issue.likes.push(req.user.id);
        }

        await issue.save();
        res.json(issue.likes);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// COMMENT ON ISSUE
router.post('/:id/comment', protect, async (req, res) => {
    try {
        const { text } = req.body;
        const issue = await Issue.findById(req.params.id);
        if (!issue) return res.status(404).json({ message: 'Issue not found' });

        const newComment = {
            user: req.user.id,
            text,
            createdAt: new Date()
        };

        issue.comments.push(newComment);
        await issue.save();

        // Return the new comment with populated user name for immediate UI update
        const populatedIssue = await Issue.findById(req.params.id).populate('comments.user', 'name');
        const addedComment = populatedIssue.comments[populatedIssue.comments.length - 1];

        res.json(addedComment);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// GET ISSUE BY ID
router.get('/:id', protect, async (req, res) => {
    try {
        const issue = await Issue.findById(req.params.id);
        if (!issue) return res.status(404).json({ message: 'Issue not found' });
        // Check if user owns it or is admin? 
        // For now, allow viewing.
        res.json(issue);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// DELETE ISSUE (User)
router.delete('/:id', protect, async (req, res) => {
    try {
        const issue = await Issue.findById(req.params.id);
        if (!issue) return res.status(404).json({ message: 'Issue not found' });

        // Check ownership
        if (issue.user.toString() !== req.user.id) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        await Issue.findByIdAndDelete(req.params.id);
        res.json({ message: 'Issue deleted' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
