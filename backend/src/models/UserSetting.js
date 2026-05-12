const mongoose = require('mongoose');

const UserSettingSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
    unique: true
  },
  theme: {
    type: String,
    default: 'dark'
  },
  brightness: {
    type: String,
    default: '100'
  },
  primaryColor: {
    type: String,
    default: ''
  },
  language: {
    type: String,
    default: 'en'
  },
  smartAlerts: {
    type: Boolean,
    default: true
  },
  healthIntelligence: {
    type: Boolean,
    default: true
  },
  trackedCities: [
    {
      city: String,
      lat: Number,
      lon: Number,
      country: String
    }
  ],
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('UserSetting', UserSettingSchema);
