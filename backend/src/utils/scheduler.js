const cron = require('node-cron');
const Subscription = require('../models/Subscription');
const weatherService = require('../services/weatherService');
const { sendEmail, templates } = require('../services/emailService');

// Run every hour
cron.schedule('0 * * * *', async () => {
    console.log("Running scheduled job: Check atmospheric alerts & Proactive forecasting");
    try {
        const subscriptions = await Subscription.find({ active: true });
        if (!subscriptions.length) return;
        
        const cities = [...new Set(subscriptions.map(s => s.city))];
        const forecastDataMap = {};
        const currentWeatherDataMap = {};
        
        for (const city of cities) {
            try {
                // Fetch current for immediate threshold checks
                const current = await weatherService.fetchAndSaveCurrentWeather(city);
                currentWeatherDataMap[city] = current;

                // Fetch forecast for proactive 2-3 hour alerts
                const forecast = await weatherService.fetchForecast(city);
                if (forecast && forecast.list && forecast.list.length > 0) {
                    forecastDataMap[city] = forecast.list[0]; // Next 3-hour window
                }
            } catch (err) {
                console.error(`Failed to fetch data for ${city}:`, err.message);
            }
        }
        
        // Use India Timezone for the hour check to match the user's expectations
        const now = new Date();
        const indiaTime = new Intl.DateTimeFormat('en-IN', {
            hour: '2-digit',
            hour12: false,
            timeZone: 'Asia/Kolkata'
        }).format(now);
        const currentHour = indiaTime.padStart(2, '0') + ':00';
        
        console.log(`Scheduler checking time: ${currentHour}`);
        
        for (const sub of subscriptions) {
            const current = currentWeatherDataMap[sub.city];
            const upcoming = forecastDataMap[sub.city];
            
            // 1. Daily Intelligence Briefing (at preferred time)
            if (sub.preferred_time === currentHour && current) {
                console.log(`Sending scheduled briefing to ${sub.email} for ${sub.city}`);
                
                // Construct a comprehensive briefing
                const aqi = current.aqi || (await weatherService.fetchAQI(current.lat, current.lon))?.list[0]?.main.aqi;
                const aqiStatus = aqi >= 5 ? "Very Poor" : aqi >= 4 ? "Poor" : aqi >= 3 ? "Moderate" : "Good";
                
                const briefingData = {
                    city: sub.city,
                    temp: current.temperature,
                    condition: current.weather_condition,
                    humidity: current.humidity,
                    aqi: aqi,
                    aqiStatus: aqiStatus,
                    recommendation: aqi >= 4 ? "High pollution detected. Avoid outdoor activities." : "Atmospheric conditions are stable."
                };

                // Send a rich summary instead of just conditional alerts
                await sendEmail(
                    sub.email, 
                    `📅 Daily Intelligence Briefing: ${sub.city}`, 
                    templates.dailySummary ? templates.dailySummary(briefingData) : templates.instant(`
                        Your daily atmospheric report for ${sub.city} is ready.
                        Temperature: ${briefingData.temp}°C
                        Condition: ${briefingData.condition}
                        Air Quality: ${briefingData.aqiStatus}
                        
                        Recommendation: ${briefingData.recommendation}
                    `)
                );
            }

            // 2. Proactive "Upcoming 3-Hour" Emergency Alerts (Always active for subscribers)
            if (upcoming) {
                const mainCondition = upcoming.weather[0].main.toLowerCase();
                const temp = upcoming.main.temp;
                const windSpeed = upcoming.wind.speed * 3.6; // km/h
                
                let proactiveMsg = null;
                let subject = null;

                if (mainCondition.includes('thunderstorm') || windSpeed > 50) {
                    subject = `⚠️ URGENT: Storm expected in ${sub.city} within 3 hours`;
                    proactiveMsg = `Our predictive models detect an incoming Storm/Thunderstorm in ${sub.city} in the next 3 hours. Wind speeds may reach ${windSpeed.toFixed(1)} km/h. Please seek shelter.`;
                } else if (mainCondition.includes('rain') || upcoming.pop > 0.7) {
                    subject = `🌧️ NOTICE: Rain expected in ${sub.city} soon`;
                    proactiveMsg = `Expect rainfall in ${sub.city} within the next 3 hours (Probability: ${(upcoming.pop * 100).toFixed(0)}%). Consider carrying an umbrella.`;
                } else if (temp > 40) {
                    subject = `🌡️ EXTREME HEAT: Rising temperatures in ${sub.city}`;
                    proactiveMsg = `Extreme heat detected in the upcoming 3-hour forecast for ${sub.city}. Temperatures will reach ${temp.toFixed(1)}°C. Stay hydrated.`;
                }

                if (proactiveMsg) {
                    // Send proactive alert
                    await sendEmail(sub.email, subject, templates.instant(proactiveMsg));
                }
            }
        }
    } catch (error) {
        console.error("Scheduler error:", error);
    }
});
