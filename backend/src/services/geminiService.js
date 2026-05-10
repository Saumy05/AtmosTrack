const axios = require('axios');

const API_KEY = process.env.GEMINI_API_KEY;
const MODEL_NAME = "gemini-3-flash-preview"; 

const generateAtmosphericSummary = async (city, weatherData, aqiData, scores) => {
    if (!API_KEY) {
        console.warn("GEMINI_API_KEY not found in environment. Falling back to template summary.");
        return null;
    }

    try {
        const prompt = `
            You are a professional atmospheric scientist and climate analyst. 
            Generate a concise, high-fidelity executive summary (max 3-4 sentences) for the environmental conditions in ${city}.
            
            Current Data:
            - Temperature: ${weatherData.temperature}°C (Feels like: ${weatherData.feels_like}°C)
            - Condition: ${weatherData.weather_condition} (${weatherData.weather_description})
            - Humidity: ${weatherData.humidity}%
            - Wind: ${weatherData.wind_speed} m/s
            - AQI: ${aqiData.aqi} (1=Good, 5=Very Poor)
            
            Calculated Intelligence Scores:
            - Stability: ${scores.atmosphericStability}/100
            - Heatwave Risk: ${scores.heatwaveProbability}%
            - AQI Risk: ${scores.aqiRiskScore}%
            - Rainfall Probability: ${scores.rainfallProbability}%
            
            Provide a research-grade analysis that sounds professional and enterprise-ready. Focus on risks if any are present.
        `;

        const response = await axios.post(
            `https://generativelanguage.googleapis.com/v1beta/models/${MODEL_NAME}:generateContent?key=${API_KEY}`,
            {
                contents: [{ parts: [{ text: prompt }] }],
                generationConfig: {
                    maxOutputTokens: 200,
                    temperature: 0.5,
                }
            }
        );

        return response.data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    } catch (error) {
        console.error("Gemini API Error:", error.response?.data || error.message);
        return null;
    }
};

module.exports = {
    generateAtmosphericSummary
};
