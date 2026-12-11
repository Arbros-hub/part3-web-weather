const axios = require("axios");

// Algiers by default; override with LATITUDE / LONGITUDE env vars
const LAT = process.env.LATITUDE || 36.75;
const LON = process.env.LONGITUDE || 3.06;

const URL =
  `https://api.open-meteo.com/v1/forecast?latitude=${LAT}&longitude=${LON}` +
  `&current_weather=true&hourly=relativehumidity_2m&timezone=UTC`;

async function fetchWeather() {
  const { data } = await axios.get(URL, { timeout: 10000 });

  const temperature = data.current_weather.temperature;

  // Humidity: take the hourly value matching the current hour
  const times = data.hourly.time;
  const hums = data.hourly.relativehumidity_2m;
  const currentHour = data.current_weather.time.slice(0, 13); // "YYYY-MM-DDTHH"
  let idx = times.findIndex((t) => t.startsWith(currentHour));
  if (idx === -1) idx = 0;
  const humidity = hums[idx];

  return {
    temperature,
    humidity,
    timestamp: new Date(),
  };
}

module.exports = fetchWeather;
