const axios = require('axios');
const Weather = require('../models/Weather');
const { INDIAN_CITIES_DATA } = require('../utils/constants');

const OPENWEATHER_API_KEY = process.env.OPENWEATHERMAP_API_KEY;

const fetchAndSaveCurrentWeather = async (city) => {
    try {
        const url = `https://api.openweathermap.org/data/2.5/weather?q=${city},IN&appid=${OPENWEATHER_API_KEY}&units=metric`;
        const response = await axios.get(url);
        const data = response.data;
        
        const weatherRecord = new Weather({
            city: data.name,
            temperature: data.main.temp,
            feels_like: data.main.feels_like,
            weather_condition: data.weather[0].main,
            weather_description: data.weather[0].description,
            humidity: data.main.humidity,
            pressure: data.main.pressure,
            wind_speed: data.wind.speed,
            lat: data.coord.lat,
            lon: data.coord.lon
        });
        
        await weatherRecord.save();
        return weatherRecord;
    } catch (error) {
        console.error("Error fetching weather:", error);
        throw error;
    }
};

const getHistoricalData = async (city, days) => {
    const date = new Date();
    date.setDate(date.getDate() - days);
    
    return await Weather.find({ 
        city: { $regex: new RegExp(`^${city}$`, 'i') }, 
        timestamp: { $gte: date } 
    }).sort({ timestamp: -1 });
};

const getTrends = async (city, days) => {
    // A simplified trend aggregation grouping by day
    const date = new Date();
    date.setDate(date.getDate() - days);
    
    const records = await Weather.aggregate([
        {
            $match: {
                city: { $regex: new RegExp(`^${city}$`, 'i') },
                timestamp: { $gte: date }
            }
        },
        {
            $group: {
                _id: {
                    $dateToString: { format: "%Y-%m-%d", date: "$timestamp" }
                },
                avg_temp: { $avg: "$temperature" },
                max_temp: { $max: "$temperature" },
                min_temp: { $min: "$temperature" }
            }
        },
        { $sort: { _id: 1 } }
    ]);
    
    return records.map(r => ({
        date: r._id,
        avg_temp: r.avg_temp,
        max_temp: r.max_temp,
        min_temp: r.min_temp
    }));
};

const getCityStats = async (city) => {
    const stats = await Weather.aggregate([
        {
            $match: {
                city: { $regex: new RegExp(`^${city}$`, 'i') }
            }
        },
        {
            $group: {
                _id: null,
                avg_temp: { $avg: "$temperature" },
                max_temp: { $max: "$temperature" },
                min_temp: { $min: "$temperature" },
                record_count: { $sum: 1 }
            }
        }
    ]);
    
    if (stats.length === 0) return null;
    return stats[0];
};

const deleteCityRecords = async (city) => {
    const result = await Weather.deleteMany({ city: { $regex: new RegExp(`^${city}$`, 'i') } });
    return result.deletedCount;
};

const fetchAQI = async (lat, lon) => {
    try {
        const url = `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${OPENWEATHER_API_KEY}`;
        const response = await axios.get(url);
        if (response.data && response.data.list && response.data.list.length > 0) {
            const item = response.data.list[0];
            return {
                aqi: item.main.aqi,
                ...item.components
            };
        }
        return response.data;
    } catch (error) {
        console.error("Error fetching AQI:", error);
        throw error;
    }
};

const fetchForecast = async (city) => {
    try {
        const url = `https://api.openweathermap.org/data/2.5/forecast?q=${city},IN&appid=${OPENWEATHER_API_KEY}&units=metric`;
        const response = await axios.get(url);
        return response.data;
    } catch (error) {
        console.error("Error fetching forecast:", error);
        throw error;
    }
};

const getTrackedCities = async () => {
    const citiesWithData = await Weather.distinct('city');
    return citiesWithData.map(cityName => {
        const metadata = INDIAN_CITIES_DATA.find(c => c.name.toLowerCase() === cityName.toLowerCase());
        return {
            city: cityName,
            state: metadata?.state || "India",
            region: metadata?.region || "Unknown",
            icon: metadata?.icon || "📍"
        };
    });
};

module.exports = {
    fetchAndSaveCurrentWeather,
    getHistoricalData,
    getTrends,
    getCityStats,
    deleteCityRecords,
    fetchAQI,
    fetchForecast,
    getTrackedCities
};
