const express = require('express');
const router = express.Router();
const predictionService = require('../services/predictionService');

router.post('/predict', (req, res) => {
    try {
        const { temps } = req.body;
        if (!temps || !Array.isArray(temps)) {
            return res.status(400).json({ error: "Temperatures array is required" });
        }
        
        const predictions = predictionService.predictTemperatures(temps);
        res.json({
            predictions,
            generated_at: new Date().toISOString()
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// A new endpoint for advanced AI summaries requested by the user
router.get('/analysis/:city', async (req, res) => {
    try {
        const city = req.params.city;
        const weatherService = require('../services/weatherService');
        const geminiService = require('../services/geminiService');
        const openAiService = require('../services/openAiService');
        
        // Fetch current weather and AQI
        const weatherData = await weatherService.fetchAndSaveCurrentWeather(city);
        const aqiData = await weatherService.fetchAQI(weatherData.lat, weatherData.lon);
        
        const scores = predictionService.calculateAtmosphericScores(
            { main: { temp: weatherData.temperature, humidity: weatherData.humidity, feels_like: weatherData.feels_like }, weather: [{ main: weatherData.weather_condition, description: weatherData.weather_description }], wind: { speed: weatherData.wind_speed } },
            aqiData
        );
        
        // 🚀 MULTI-AI FAILOVER SYSTEM
        let summary = null;
        let aiProvider = null;

        // Try Gemini 3 First (The Future Engine)
        summary = await geminiService.generateAtmosphericSummary(city, weatherData, aqiData, scores);
        if (summary) aiProvider = "Google Gemini 3";

        // Fallback to OpenAI GPT (The Stable Engine)
        if (!summary) {
            summary = await openAiService.generateAtmosphericSummary(city, weatherData, aqiData, scores);
            if (summary) aiProvider = "OpenAI GPT-4";
        }

        // Final Fallback to Local Templates (The Safety Engine)
        if (!summary) {
            aiProvider = "Internal Logic";
            summary = `Atmospheric analysis for ${city} indicates a stability score of ${scores.atmosphericStability}/100. `;
            if (scores.heatwaveProbability > 50) summary += `High heatwave probability (${scores.heatwaveProbability}%) detected. `;
            if (scores.aqiRiskScore > 50) summary += `Air quality risk is elevated. `;
            if (scores.rainfallProbability > 50) summary += `Conditions are favorable for precipitation. `;
            
            summary += scores.atmosphericStability > 75 
                ? "Overall, conditions remain stable." 
                : "Environmental factors suggest cautious monitoring.";
        }

        res.json({
            city,
            scores,
            summary,
            generated_at: new Date().toISOString(),
            ai_powered: !!summary
        });
    } catch (error) {
        console.error("Analysis route error:", error);
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
