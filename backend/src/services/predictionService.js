const predictTemperatures = (temps) => {
    if (!temps || temps.length === 0) return [];
    
    // Simple linear regression / moving average hybrid for lightweight prediction
    const n = temps.length;
    let sumX = 0, sumY = 0, sumXY = 0, sumXX = 0;
    
    for (let i = 0; i < n; i++) {
        sumX += i;
        sumY += temps[i];
        sumXY += i * temps[i];
        sumXX += i * i;
    }
    
    const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX) || 0;
    const intercept = (sumY - slope * sumX) / n || temps[temps.length - 1];
    
    const predictions = [];
    let lastTemp = temps[temps.length - 1];
    
    for (let i = 1; i <= 5; i++) {
        // dampen the slope to avoid extreme predictions
        let nextTemp = lastTemp + (slope * 0.5); 
        predictions.push(Math.round(nextTemp * 100) / 100);
        lastTemp = nextTemp;
    }
    
    return predictions;
};

// Advanced intelligent scoring (Lightweight AI rules)
const calculateAtmosphericScores = (weatherData, aqiData) => {
    const temp = weatherData.main.temp;
    const humidity = weatherData.main.humidity;
    const windSpeed = weatherData.wind.speed;
    const aqi = aqiData ? (aqiData.aqi || (aqiData.list && aqiData.list[0]?.main?.aqi) || 1) : 1; // 1-5
    
    // Heatwave Probability (0-100%)
    let heatwaveProb = 0;
    if (temp > 35) heatwaveProb = Math.min(100, (temp - 35) * 10 + (humidity * 0.2));
    else if (temp > 40) heatwaveProb = 90 + (temp - 40) * 2;
    
    // Rainfall Probability (0-100%)
    let rainfallProb = 0;
    if (humidity > 80 && temp < 30) rainfallProb = (humidity - 80) * 3;
    
    // Fog Severity (0-100)
    let fogSeverity = 0;
    if (humidity > 90 && temp < 20 && windSpeed < 5) fogSeverity = (humidity - 90) * 10 - windSpeed * 2;
    
    // AQI Risk Score (0-100)
    const aqiRisk = (aqi - 1) * 25; // 1:0, 2:25, 3:50, 4:75, 5:100
    
    // Stability Score (100 is highly stable, 0 is highly unstable)
    const stabilityScore = Math.max(0, 100 - (heatwaveProb * 0.3 + aqiRisk * 0.4 + (windSpeed > 15 ? 30 : 0)));

    return {
        heatwaveProbability: Math.round(Math.max(0, heatwaveProb)),
        rainfallProbability: Math.round(Math.max(0, rainfallProb)),
        fogSeverityIndex: Math.round(Math.max(0, fogSeverity)),
        aqiRiskScore: Math.round(aqiRisk),
        atmosphericStability: Math.round(stabilityScore)
    };
};

module.exports = {
    predictTemperatures,
    calculateAtmosphericScores
};
