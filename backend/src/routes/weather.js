const express = require('express');
const router = express.Router();
const weatherService = require('../services/weatherService');
const { INDIAN_CITIES_DATA } = require('../utils/constants');

router.get('/current', async (req, res) => {
    try {
        const { city } = req.query;
        if (!city) return res.status(400).json({ error: "City is required" });
        const record = await weatherService.fetchAndSaveCurrentWeather(city);
        res.json(record);
    } catch (error) {
        const msg = error.response?.data?.message || error.message;
        res.status(500).json({ error: `Weather API Error: ${msg}` });
    }
});

router.get('/historical', async (req, res) => {
    try {
        const { city, days } = req.query;
        if (!city) return res.status(400).json({ error: "City is required" });
        const records = await weatherService.getHistoricalData(city, parseInt(days) || 7);
        res.json(records);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.get('/trends', async (req, res) => {
    try {
        const { city, days } = req.query;
        if (!city) return res.status(400).json({ error: "City is required" });
        const trends = await weatherService.getTrends(city, parseInt(days) || 7);
        res.json(trends);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.get('/cities', async (req, res) => {
    try {
        const cities = await weatherService.getTrackedCities();
        res.json(cities);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.get('/stats/:city', async (req, res) => {
    try {
        const stats = await weatherService.getCityStats(req.params.city);
        if (!stats) return res.status(404).json({ error: "No data found" });
        res.json(stats);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.delete('/city/:city', async (req, res) => {
    try {
        const deleted = await weatherService.deleteCityRecords(req.params.city);
        if (deleted === 0) return res.status(404).json({ error: "No records found" });
        res.status(204).send();
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.get('/aqi', async (req, res) => {
    try {
        const { lat, lon } = req.query;
        if (!lat || !lon) return res.status(400).json({ error: "Lat and lon required" });
        const data = await weatherService.fetchAQI(lat, lon);
        res.json(data);
    } catch (error) {
        const msg = error.response?.data?.message || error.message;
        res.status(500).json({ error: `AQI API Error: ${msg}` });
    }
});

router.get('/forecast', async (req, res) => {
    try {
        const { city } = req.query;
        if (!city) return res.status(400).json({ error: "City is required" });
        const data = await weatherService.fetchForecast(city);
        res.json(data);
    } catch (error) {
        const msg = error.response?.data?.message || error.message;
        res.status(500).json({ error: `Forecast API Error: ${msg}` });
    }
});

router.get('/search', (req, res) => {
    const { q } = req.query;
    if (!q) return res.json([]);
    const query = q.toLowerCase();
    const matches = INDIAN_CITIES_DATA.filter(city => 
        city.name.toLowerCase().includes(query) || 
        city.state.toLowerCase().includes(query)
    );
    res.json(matches.slice(0, 5));
});

module.exports = router;
