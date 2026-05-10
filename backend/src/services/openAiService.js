const axios = require('axios');

const API_KEY = process.env.OPENAI_API_KEY;

const generateAtmosphericSummary = async (city, weatherData, aqiData, scores) => {
    if (!API_KEY) return null;

    try {
        const response = await axios.post(
            'https://api.openai.com/v1/chat/completions',
            {
                model: "gpt-4o-mini", // Efficient and high-quality
                messages: [
                    {
                        role: "system",
                        content: "You are a professional atmospheric scientist. Generate a concise 3-4 sentence research-grade environmental report."
                    },
                    {
                        role: "user",
                        content: `Report for ${city}: Temp ${weatherData.temperature}°C, ${weatherData.weather_condition}, AQI ${aqiData.aqi}, Stability Score ${scores.atmosphericStability}/100.`
                    }
                ],
                max_tokens: 200,
                temperature: 0.5
            },
            {
                headers: {
                    'Authorization': `Bearer ${API_KEY}`,
                    'Content-Type': 'application/json'
                }
            }
        );

        return response.data.choices[0].message.content.trim();
    } catch (error) {
        console.error("OpenAI API Error:", error.response?.data || error.message);
        return null;
    }
};

module.exports = {
    generateAtmosphericSummary
};
