const express = require('express');
const router = express.Router();
const { Notice, EmergencyAlert, Advertisement } = require('../models/Schemas');

// GET DATA FOR DASHBOARD
router.get('/data', async (req, res) => {
    try {
        const notices = await Notice.find().sort({ createdAt: -1 });
        const alerts = await EmergencyAlert.find({ active: true }).sort({ createdAt: -1 });
        const ads = await Advertisement.find().sort({ createdAt: -1 });

        res.json({ notices, alerts, ads });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
