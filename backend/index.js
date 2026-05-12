require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./src/config/db');

// Import routes
const weatherRoutes = require('./src/routes/weather');
const predictionRoutes = require('./src/routes/prediction');
const alertRoutes = require('./src/routes/alerts');
const userRoutes = require('./src/routes/user');

// Start scheduler
require('./src/utils/scheduler');

const app = express();
const PORT = process.env.PORT || 8000;

// Connect to Database
connectDB();

// Middleware
app.use(cors({
  origin: process.env.CORS_ORIGINS ? process.env.CORS_ORIGINS.split(',') : '*',
  credentials: true
}));
app.use(express.json());

// Routes
app.use('/api/weather', weatherRoutes);
app.use('/api/alerts', alertRoutes);
app.use('/api/user', userRoutes);
// The frontend calls `/predict` directly so we expose it at root
app.use('/', predictionRoutes);

app.get('/', (req, res) => {
    res.json({
        message: "Atmospheric Data Processing API",
        version: "1.0.0"
    });
});

app.get('/health', (req, res) => {
    res.json({ status: "healthy" });
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
