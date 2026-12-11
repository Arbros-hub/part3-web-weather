const axios = require("axios");

// Algiers by default; override with LATITUDE / LONGITUDE env vars
const LAT = process.env.LATITUDE || 36.75;
const LON = process.env.LONGITUDE || 3.06;

const HEADERS = {
  "User-Agent": "part3-iot-weather/1.0 (+https://github.com/Arbros-hub/part3-web-weather)",
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// 1) Main source: Open-Meteo
async function fromOpenMeteo() {
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${LAT}&longitude=${LON}` +
    `&current_weather=true&hourly=relativehumidity_2m&timezone=UTC`;
  const { data } = await axios.get(url, { timeout: 10000, headers: HEADERS });

  const temperature = data.current_weather.temperature;
  const times = data.hourly.time;
  const hums = data.hourly.relativehumidity_2m;
  const currentHour = data.current_weather.time.slice(0, 13); // "YYYY-MM-DDTHH"
  let idx = times.findIndex((t) => t.startsWith(currentHour));
  if (idx === -1) idx = 0;

  return { temperature, humidity: hums[idx] };
}

// 2) Backup source: MET Norway (used if Open-Meteo is rate-limited, e.g. HTTP 429)
async function fromMetNo() {
  const url = `https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${LAT}&lon=${LON}`;
  const { data } = await axios.get(url, { timeout: 10000, headers: HEADERS });
  const d = data.properties.timeseries[0].data.instant.details;
  return { temperature: d.air_temperature, humidity: d.relative_humidity };
}

async function fetchWeather() {
  let lastError;

  // Try Open-Meteo up to 2 times
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const r = await fromOpenMeteo();
      return { ...r, timestamp: new Date() };
    } catch (err) {
      lastError = err;
      console.warn(`Open-Meteo attempt ${attempt} failed: ${err.message}`);
      if (attempt < 2) await sleep(1500);
    }
  }

  // Fall back to MET Norway
  try {
    const r = await fromMetNo();
    console.log("Used backup source (MET Norway)");
    return { ...r, timestamp: new Date() };
  } catch (err) {
    console.warn(`MET Norway failed: ${err.message}`);
    throw lastError || err;
  }
}

module.exports = fetchWeather;
