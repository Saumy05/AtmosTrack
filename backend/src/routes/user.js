const express = require('express');
const router = express.Router();
const UserSetting = require('../models/UserSetting');

// Get settings for a user
router.get('/:userId', async (req, res) => {
  try {
    const settings = await UserSetting.findOne({ userId: req.params.userId });
    if (!settings) {
      return res.status(404).json({ message: 'Settings not found' });
    }
    res.json(settings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update or create settings for a user
router.post('/', async (req, res) => {
  const { userId, ...settingsData } = req.body;
  
  if (!userId) {
    return res.status(400).json({ message: 'userId is required' });
  }

  try {
    const settings = await UserSetting.findOneAndUpdate(
      { userId },
      { ...settingsData, updatedAt: Date.now() },
      { new: true, upsert: true }
    );
    res.json(settings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
