const mongoose = require('mongoose');

const weatherSchema = new mongoose.Schema({
  city: { type: String, required: true },
  temperature: { type: Number, required: true },
  feels_like: { type: Number },
  weather_condition: { type: String },
  weather_description: { type: String },
  humidity: { type: Number },
  pressure: { type: Number },
  wind_speed: { type: Number },
  lat: { type: Number },
  lon: { type: Number },
  timestamp: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Weather', weatherSchema);
