const mongoose = require('mongoose');

const subscriptionSchema = new mongoose.Schema({
  email: { type: String, required: true },
  city: { type: String, required: true },
  alert_type: { type: String, required: true }, // e.g., "AQI", "HEATWAVE", "RAIN"
  threshold: { type: Number },
  preferred_time: { type: String, default: "08:00" }, // New field for time preference
  active: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Subscription', subscriptionSchema);
