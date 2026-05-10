const express = require('express');
const router = express.Router();
const Subscription = require('../models/Subscription');
const { sendEmail, templates } = require('../services/emailService');
router.post('/subscribe', async (req, res) => {
    try {
        const { email, city, alert_type, threshold } = req.body;
        if (!email || !city || !alert_type) {
            return res.status(400).json({ error: "Email, city, and alert_type are required" });
        }
        
        const subscription = new Subscription({
            email,
            city,
            alert_type,
            threshold: threshold || 35 // Default threshold for heatwave
        });
        
        await subscription.save();
        res.status(201).json({ message: "Successfully subscribed to alerts", subscription });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.get('/my-alerts/:email', async (req, res) => {
    try {
        const alerts = await Subscription.find({ email: req.params.email });
        res.json(alerts);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.delete('/unsubscribe/:id', async (req, res) => {
    try {
        await Subscription.findByIdAndDelete(req.params.id);
        res.status(204).send();
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.post('/sync', async (req, res) => {
    try {
        const { email, cities, alerts, preferred_time } = req.body;
        if (!email) return res.status(400).json({ error: "Email is required" });

        // Remove old subscriptions for this email
        await Subscription.deleteMany({ email });

        const newSubscriptions = [];
        for (const city of cities) {
            for (const [key, enabled] of Object.entries(alerts)) {
                if (enabled) {
                    newSubscriptions.push({
                        email,
                        city,
                        alert_type: key.toUpperCase(),
                        preferred_time: preferred_time || "08:00"
                    });
                }
            }
        }

        if (newSubscriptions.length > 0) {
            await Subscription.insertMany(newSubscriptions);
        }

        res.json({ message: "Preferences synced successfully", count: newSubscriptions.length });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.post('/send-instant', async (req, res) => {
    try {
        const { email, message } = req.body;
        if (!email) return res.status(400).json({ error: "Email is required" });
        
        const subject = "⚠️ AtmosTrack Instant Alert";
        const html = templates.instant(message || 'Immediate attention required regarding atmospheric conditions.');

        await sendEmail(email, subject, html);
        
        res.json({ message: "Instant alert email sent successfully" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.post('/signup-email', async (req, res) => {
    try {
        const { email, name } = req.body;
        if (!email) return res.status(400).json({ error: "Email is required" });

        const subject = "Welcome to AtmosTrack Intelligence Platform";
        const html = templates.signup(name || email.split('@')[0]);

        await sendEmail(email, subject, html);
        res.json({ message: "Welcome email sent" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.post('/login-email', async (req, res) => {
    try {
        const { email, name } = req.body;
        if (!email) return res.status(400).json({ error: "Email is required" });

        const timestamp = new Date().toLocaleString("en-IN", {
            day: "2-digit", month: "short", year: "numeric",
            hour: "2-digit", minute: "2-digit", hour12: true
        });

        const subject = "Security Alert: Successful Login to AtmosTrack";
        const html = templates.login(name || email.split('@')[0], timestamp);

        await sendEmail(email, subject, html);
        res.json({ message: "Login notification sent" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
