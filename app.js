/**
 * SkyFlow Weather Forecast Dashboard Logic
 * Powered by Open-Meteo API & Geocoding API
 */

// --- Global Application State ---
const state = {
  currentLocation: {
    name: 'New York',
    latitude: 40.7128,
    longitude: -74.006,
    country: 'United States',
    admin1: 'New York'
  },
  weatherData: null,
  unit: localStorage.getItem('skyflow_unit') || 'C', // 'C' or 'F'
  favorites: JSON.parse(localStorage.getItem('skyflow_favorites')) || [
    { name: 'New York', latitude: 40.7128, longitude: -74.006, country: 'United States', admin1: 'New York' },
    { name: 'London', latitude: 51.5085, longitude: -0.1257, country: 'United Kingdom', admin1: 'England' },
    { name: 'Tokyo', latitude: 35.6895, longitude: 139.6917, country: 'Japan', admin1: 'Tokyo' },
    { name: 'Paris', latitude: 48.8566, longitude: 2.3522, country: 'France', admin1: 'Île-de-France' }
  ],
  searchTimeout: null,
  activeIntervals: {
    particles: null,
    lightning: null,
    clock: null
  }
};

// --- WMO Weather Code Mappings ---
const WEATHER_CODES = {
  0: { desc: 'clear sky', theme: 'clear', iconDay: getSunIcon, iconNight: getMoonIcon },
  1: { desc: 'mainly clear', theme: 'clear', iconDay: getSunIcon, iconNight: getMoonIcon },
  2: { desc: 'partly cloudy', theme: 'cloudy', iconDay: getPartlyCloudyDayIcon, iconNight: getPartlyCloudyNightIcon },
  3: { desc: 'overcast', theme: 'cloudy', iconDay: getCloudyIcon, iconNight: getCloudyIcon },
  45: { desc: 'foggy', theme: 'cloudy', iconDay: getCloudyIcon, iconNight: getCloudyIcon },
  48: { desc: 'depositing rime fog', theme: 'cloudy', iconDay: getCloudyIcon, iconNight: getCloudyIcon },
  51: { desc: 'light drizzle', theme: 'rain', iconDay: getRainIcon, iconNight: getRainIcon },
  53: { desc: 'moderate drizzle', theme: 'rain', iconDay: getRainIcon, iconNight: getRainIcon },
  55: { desc: 'dense drizzle', theme: 'rain', iconDay: getRainIcon, iconNight: getRainIcon },
  56: { desc: 'light freezing drizzle', theme: 'rain', iconDay: getRainIcon, iconNight: getRainIcon },
  57: { desc: 'dense freezing drizzle', theme: 'rain', iconDay: getRainIcon, iconNight: getRainIcon },
  61: { desc: 'slight rain', theme: 'rain', iconDay: getRainIcon, iconNight: getRainIcon },
  63: { desc: 'moderate rain', theme: 'rain', iconDay: getRainIcon, iconNight: getRainIcon },
  65: { desc: 'heavy rain', theme: 'rain', iconDay: getRainIcon, iconNight: getRainIcon },
  66: { desc: 'light freezing rain', theme: 'rain', iconDay: getRainIcon, iconNight: getRainIcon },
  67: { desc: 'heavy freezing rain', theme: 'rain', iconDay: getRainIcon, iconNight: getRainIcon },
  71: { desc: 'slight snowfall', theme: 'snow', iconDay: getSnowIcon, iconNight: getSnowIcon },
  73: { desc: 'moderate snowfall', theme: 'snow', iconDay: getSnowIcon, iconNight: getSnowIcon },
  75: { desc: 'heavy snowfall', theme: 'snow', iconDay: getSnowIcon, iconNight: getSnowIcon },
  77: { desc: 'snow grains', theme: 'snow', iconDay: getSnowIcon, iconNight: getSnowIcon },
  80: { desc: 'slight rain showers', theme: 'rain', iconDay: getRainIcon, iconNight: getRainIcon },
  81: { desc: 'moderate rain showers', theme: 'rain', iconDay: getRainIcon, iconNight: getRainIcon },
  82: { desc: 'violent rain showers', theme: 'rain', iconDay: getRainIcon, iconNight: getRainIcon },
  85: { desc: 'slight snow showers', theme: 'snow', iconDay: getSnowIcon, iconNight: getSnowIcon },
  86: { desc: 'heavy snow showers', theme: 'snow', iconDay: getSnowIcon, iconNight: getSnowIcon },
  95: { desc: 'thunderstorm', theme: 'storm', iconDay: getStormIcon, iconNight: getStormIcon },
  96: { desc: 'thunderstorm with light hail', theme: 'storm', iconDay: getStormIcon, iconNight: getStormIcon },
  99: { desc: 'thunderstorm with heavy hail', theme: 'storm', iconDay: getStormIcon, iconNight: getStormIcon }
};

// --- Custom Animated SVGs ---
function getSunIcon() {
  return `<svg viewBox="0 0 64 64" width="100%" height="100%"><circle cx="32" cy="32" r="13" fill="#fbbf24" stroke="#f59e0b" stroke-width="1.5" /><g class="svg-spin-node" stroke="#fbbf24" stroke-width="3.5" stroke-linecap="round"><line x1="32" y1="8" x2="32" y2="12" /><line x1="32" y1="52" x2="32" y2="56" /><line x1="8" y1="32" x2="12" y2="32" /><line x1="52" y1="32" x2="56" y2="32" /><line x1="15.03" y1="15.03" x2="17.86" y2="17.86" /><line x1="46.14" y1="46.14" x2="48.97" y2="48.97" /><line x1="15.03" y1="48.97" x2="17.86" y2="46.14" /><line x1="46.14" y1="17.86" x2="48.97" y2="15.03" /></g></svg>`;
}

function getMoonIcon() {
  return `<svg viewBox="0 0 64 64" width="100%" height="100%"><path d="M30,14 C19.5,14 12,21.5 12,32 C12,42.5 19.5,50 30,50 C35.2,50 39.8,47.9 43.1,44.5 C32.5,43.4 24.2,34.5 24.2,23.6 C24.2,19.3 25.8,15.4 28.5,12.3 C29,12.1 29.5,12 30,12 Z M30,14 C30.6,14 31.1,14 31.7,14 C27.5,16.5 24.7,21.1 24.7,26.4 C24.7,34.3 31.1,40.7 39,40.7 C43.2,40.7 47,38.9 49.6,36 C47.5,44.4 39.5,50.7 30,50.7 Z" fill="#e2e8f0" stroke="#cbd5e1" stroke-width="1" class="svg-float-node"/></svg>`;
}

function getPartlyCloudyDayIcon() {
  return `<svg viewBox="0 0 64 64" width="100%" height="100%"><g class="svg-float-node"><circle cx="20" cy="22" r="9" fill="#fbbf24" stroke="#f59e0b" stroke-width="1.5" /><g stroke="#fbbf24" stroke-width="3" stroke-linecap="round" class="svg-spin-node" style="transform-origin: 20px 22px;"><line x1="20" y1="5" x2="20" y2="8" /><line x1="20" y1="36" x2="20" y2="39" /><line x1="3" y1="22" x2="6" y2="22" /><line x1="34" y1="22" x2="37" y2="22" /><line x1="8" y1="10" x2="10" y2="12" /><line x1="30" y1="32" x2="32" y2="34" /><line x1="8" y1="34" x2="10" y2="32" /><line x1="30" y1="10" x2="32" y2="12" /></g></g><path class="svg-float-node" d="M44 38a6 6 0 0 0-6-6 6.5 6.5 0 0 0-2.2.4A9.5 9.5 0 1 0 18 38a6 6 0 0 0 6 6h14a6 6 0 0 0 6-6z" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="2" style="animation-delay: -1.5s;" /></svg>`;
}

function getPartlyCloudyNightIcon() {
  return `<svg viewBox="0 0 64 64" width="100%" height="100%"><g class="svg-float-node"><path d="M24,18 C18,18 13.5,22.5 13.5,29 C13.5,35.5 18,40 24,40 C27,40 29.8,38.8 31.8,36.7 C25.2,36 20,30.5 20,23.8 C20,21.1 21,18.7 22.7,16.8 C23.1,16.8 23.5,16.8 24,16.8 Z" fill="#e2e8f0" stroke="#cbd5e1" stroke-width="1"/></g><path class="svg-float-node" d="M44 38a6 6 0 0 0-6-6 6.5 6.5 0 0 0-2.2.4A9.5 9.5 0 1 0 18 38a6 6 0 0 0 6 6h14a6 6 0 0 0 6-6z" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="2" style="animation-delay: -1.5s;" /></svg>`;
}

function getCloudyIcon() {
  return `<svg viewBox="0 0 64 64" width="100%" height="100%"><path class="svg-float-node" d="M36 30a5 5 0 0 0-5-5 5.5 5.5 0 0 0-1.8.3A8 8 0 1 0 14 30a5 5 0 0 0 5 5h12a5 5 0 0 0 5-5z" fill="#cbd5e1" opacity="0.85" /><path class="svg-float-node" d="M48 38a6.5 6.5 0 0 0-6.5-6.5 7 7 0 0 0-2.4.4A10 10 0 1 0 20 38a6.5 6.5 0 0 0 6.5 6.5h15A6.5 6.5 0 0 0 48 38z" fill="#f1f5f9" stroke="#94a3b8" stroke-width="2" style="animation-delay: -2s;" /></svg>`;
}

function getRainIcon() {
  return `<svg viewBox="0 0 64 64" width="100%" height="100%"><path class="svg-float-node" d="M44 32a6 6 0 0 0-6-6 6.5 6.5 0 0 0-2 .3A9 9 0 1 0 22 32a6 6 0 0 0 6 6h10a6 6 0 0 0 6-6z" fill="#94a3b8" stroke="#64748b" stroke-width="2.2" /><g stroke="#38bdf8" stroke-width="3" stroke-linecap="round"><line class="svg-drip-node-1" x1="26" y1="44" x2="23" y2="52" /><line class="svg-drip-node-2" x1="32" y1="44" x2="29" y2="52" /><line class="svg-drip-node-3" x1="38" y1="44" x2="35" y2="52" /></g></svg>`;
}

function getSnowIcon() {
  return `<svg viewBox="0 0 64 64" width="100%" height="100%"><path class="svg-float-node" d="M44 32a6 6 0 0 0-6-6 6.5 6.5 0 0 0-2 .3A9 9 0 1 0 22 32a6 6 0 0 0 6 6h10a6 6 0 0 0 6-6z" fill="#e2e8f0" stroke="#cbd5e1" stroke-width="2.2" /><g fill="#ffffff"><circle class="svg-snow-node-1" cx="26" cy="44" r="2.5" /><circle class="svg-snow-node-2" cx="32" cy="47" r="2" /><circle class="svg-snow-node-3" cx="38" cy="44" r="2.5" /></g></svg>`;
}

function getStormIcon() {
  return `<svg viewBox="0 0 64 64" width="100%" height="100%"><path class="svg-float-node" d="M44 32a6 6 0 0 0-6-6 6.5 6.5 0 0 0-2 .3A9 9 0 1 0 22 32a6 6 0 0 0 6 6h10a6 6 0 0 0 6-6z" fill="#475569" stroke="#334155" stroke-width="2.2" /><polygon class="svg-flash-node" points="32,40 23,51 29,51 25,59 37,47 31,47" fill="#facc15" stroke="#eab308" stroke-width="1" /></svg>`;
}

// Get clean mapping of weather code to descriptor and SVG
function getWeatherDetails(code, isDay = true) {
  const mapping = WEATHER_CODES[code] || { desc: 'unknown conditions', theme: 'clear', iconDay: getSunIcon, iconNight: getMoonIcon };
  const iconFn = isDay ? mapping.iconDay : mapping.iconNight;
  return {
    desc: mapping.desc,
    theme: mapping.theme,
    icon: iconFn()
  };
}

// --- Initial setup on page load ---
document.addEventListener('DOMContentLoaded', () => {
  setupBackgroundLayers();
  setupEventListeners();
  renderFavorites();
  
  // Apply units switch visually
  const unitToggle = document.getElementById('unit-toggle');
  unitToggle.checked = state.unit === 'F';
  
  // Try Geolocation automatically on load, fallback to default city on failure or timeout
  getCurrentLocationGPS();
});

// Create background divs for smooth cross-fading
function setupBackgroundLayers() {
  const bgContainer = document.getElementById('weather-bg');
  bgContainer.innerHTML = `
    <div class="bg-layer bg-clear active" id="bg-clear"></div>
    <div class="bg-layer bg-cloudy" id="bg-cloudy"></div>
    <div class="bg-layer bg-rain" id="bg-rain"></div>
    <div class="bg-layer bg-snow" id="bg-snow"></div>
    <div class="bg-layer bg-storm" id="bg-storm"></div>
  `;
}

// Set up UI Event Listeners
function setupEventListeners() {
  // Search Autocomplete as user types
  const searchInput = document.getElementById('search-input');
  searchInput.addEventListener('input', handleSearchInput);
  
  // Close suggestions dropdown when clicking outside
  document.addEventListener('click', (e) => {
    const searchWrapper = document.querySelector('.search-wrapper');
    if (searchWrapper && !searchWrapper.contains(e.target)) {
      document.getElementById('suggestions-list').classList.add('hidden');
    }
  });

  // Handle Enter key in Search input
  searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const suggestions = document.querySelectorAll('.suggestion-item');
      if (suggestions.length > 0) {
        suggestions[0].click(); // Trigger click on first suggestion
      } else {
        triggerManualSearch(searchInput.value);
      }
    }
  });

  // Geolocation button
  document.getElementById('geo-btn').addEventListener('click', getCurrentLocationGPS);

  // Unit switch toggle (°C to °F)
  document.getElementById('unit-toggle').addEventListener('change', (e) => {
    state.unit = e.target.checked ? 'F' : 'C';
    localStorage.setItem('skyflow_unit', state.unit);
    updateDashboardUI();
  });

  // Favorite / Bookmark star button
  document.getElementById('favorite-btn').addEventListener('click', toggleFavorite);
}

// --- Autocomplete & Geocoding Search ---
function handleSearchInput(e) {
  const query = e.target.value.trim();
  const dropdown = document.getElementById('suggestions-list');

  // Clear existing debounced search
  clearTimeout(state.searchTimeout);

  if (query.length < 2) {
    dropdown.classList.add('hidden');
    return;
  }

  // Debounce API calls (300ms)
  state.searchTimeout = setTimeout(async () => {
    try {
      const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=5&language=en&format=json`);
      if (!res.ok) throw new Error('Geocoding search failed');
      const data = await res.json();
      
      renderSuggestions(data.results || []);
    } catch (err) {
      console.error('Search Geocoding Error:', err);
    }
  }, 300);
}

// Display suggestions in dropdown
function renderSuggestions(results) {
  const dropdown = document.getElementById('suggestions-list');
  dropdown.innerHTML = '';

  if (results.length === 0) {
    dropdown.innerHTML = `<div class="suggestion-item"><span class="suggestion-name">No results found</span></div>`;
    dropdown.classList.remove('hidden');
    return;
  }

  results.forEach(loc => {
    const item = document.createElement('div');
    item.className = 'suggestion-item';
    
    const adminStr = [loc.admin1, loc.country].filter(Boolean).join(', ');
    item.innerHTML = `
      <span class="suggestion-name">${loc.name}</span>
      <span class="suggestion-admin">${adminStr}</span>
    `;

    item.addEventListener('click', () => {
      // Set chosen location
      state.currentLocation = {
        name: loc.name,
        latitude: loc.latitude,
        longitude: loc.longitude,
        country: loc.country || '',
        admin1: loc.admin1 || ''
      };
      
      dropdown.classList.add('hidden');
      document.getElementById('search-input').value = '';
      fetchWeatherForCurrentLocation();
    });

    dropdown.appendChild(item);
  });

  dropdown.classList.remove('hidden');
}

// Fallback manual search if user presses enter
async function triggerManualSearch(query) {
  if (!query) return;
  try {
    const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=1&language=en&format=json`);
    const data = await res.json();
    if (data.results && data.results.length > 0) {
      const loc = data.results[0];
      state.currentLocation = {
        name: loc.name,
        latitude: loc.latitude,
        longitude: loc.longitude,
        country: loc.country || '',
        admin1: loc.admin1 || ''
      };
      fetchWeatherForCurrentLocation();
    }
  } catch (err) {
    console.error('Manual search failed:', err);
  }
}

// --- Geolocation Automatic Detection ---
function getCurrentLocationGPS() {
  const geoBtn = document.getElementById('geo-btn');
  geoBtn.disabled = true;
  geoBtn.classList.add('pulse-slow');

  if (!navigator.geolocation) {
    console.log("Geolocation is not supported by this browser.");
    fallbackToDefaultCity();
    return;
  }

  navigator.geolocation.getCurrentPosition(
    async (position) => {
      const lat = position.coords.latitude;
      const lon = position.coords.longitude;

      state.currentLocation = {
        name: 'My Location',
        latitude: lat,
        longitude: lon,
        country: '',
        admin1: 'Detected GPS'
      };

      // Attempt to retrieve a friendly city name from reverse coordinates via search or just keep it "My Location"
      try {
        const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${lat.toFixed(2)},${lon.toFixed(2)}&count=1&language=en&format=json`);
        // Note: open-meteo search api doesn't directly support lat,lon parsing like this,
        // but we can search for closest cities or just let the name remain "Detected GPS".
      } catch (e) {}

      fetchWeatherForCurrentLocation();
    },
    (error) => {
      console.warn("Geolocation access denied or timed out:", error.message);
      fallbackToDefaultCity();
    },
    { timeout: 8000 }
  );
}

function fallbackToDefaultCity() {
  const geoBtn = document.getElementById('geo-btn');
  geoBtn.disabled = false;
  geoBtn.classList.remove('pulse-slow');
  
  // Default is already state.currentLocation (New York)
  fetchWeatherForCurrentLocation();
}

// --- Fetch Weather from Open-Meteo ---
async function fetchWeatherForCurrentLocation() {
  const geoBtn = document.getElementById('geo-btn');
  geoBtn.disabled = false;
  geoBtn.classList.remove('pulse-slow');

  const { latitude, longitude } = state.currentLocation;
  
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,pressure_msl,wind_speed_10m&hourly=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,uv_index_max,precipitation_probability_max&timezone=auto`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('Failed to fetch weather data');
    const data = await res.json();
    
    state.weatherData = data;
    updateDashboardUI();
  } catch (err) {
    console.error('Fetch Weather Error:', err);
    document.getElementById('weather-description').innerText = 'Error loading weather data.';
  }
}

// --- UI Dashboard Renderer ---
function updateDashboardUI() {
  if (!state.weatherData) return;

  const current = state.weatherData.current;
  const daily = state.weatherData.daily;
  const hourly = state.weatherData.hourly;
  
  const isDay = current.is_day !== 0; // if provided, else check hours
  const codeDetails = getWeatherDetails(current.weather_code, isDay);
  
  // 1. Update background gradients & active weather effects
  triggerWeatherBackground(codeDetails.theme);
  
  // 2. Favorite button state
  const favIcon = document.getElementById('favorite-icon');
  const isFav = state.favorites.some(f => 
    Math.abs(f.latitude - state.currentLocation.latitude) < 0.01 && 
    Math.abs(f.longitude - state.currentLocation.longitude) < 0.01
  );
  if (isFav) {
    document.getElementById('favorite-btn').classList.add('active');
  } else {
    document.getElementById('favorite-btn').classList.remove('active');
  }
  
  // 3. Location details
  let locName = state.currentLocation.name;
  if (state.currentLocation.country) {
    locName += `, ${state.currentLocation.country}`;
  }
  document.getElementById('location-name').innerText = locName;
  
  // Local Clock & Date Update
  updateLocalTime(state.weatherData.timezone);

  // 4. Temperatures (Unit Conversion)
  const currentTemp = formatTemp(current.temperature_2m);
  document.getElementById('current-temp').innerText = currentTemp;
  
  document.getElementById('temp-max').innerText = formatTemp(daily.temperature_2m_max[0]) + '°';
  document.getElementById('temp-min').innerText = formatTemp(daily.temperature_2m_min[0]) + '°';
  
  // Weather status desc & icon
  document.getElementById('weather-description').innerText = codeDetails.desc;
  document.getElementById('weather-icon-container').innerHTML = codeDetails.icon;

  // 5. Metrics Cards
  document.getElementById('metric-realfeel').innerText = formatTemp(current.apparent_temperature) + '°';
  document.getElementById('metric-humidity').innerText = current.relative_humidity_2m + '%';
  document.getElementById('metric-wind').innerText = current.wind_speed_10m + ' km/h';
  document.getElementById('metric-uv').innerText = daily.uv_index_max[0].toFixed(1);
  document.getElementById('metric-precip').innerText = daily.precipitation_probability_max[0] + '%';
  document.getElementById('metric-pressure').innerText = Math.round(current.pressure_msl) + ' hPa';

  // 6. Populate Hourly Forecast List & Draw Temperature Chart
  renderHourlyForecastAndChart();

  // 7. Populate 7-Day Forecast
  renderWeeklyForecast();

  // Render favorites list
  renderFavorites();
}

// Convert Celsius from API into displaying unit
function formatTemp(tempC) {
  if (state.unit === 'F') {
    return Math.round((tempC * 9/5) + 32);
  }
  return Math.round(tempC);
}

// Update the Date/Time field according to local timezone of location
function updateLocalTime(timezoneName) {
  clearInterval(state.activeIntervals.clock);
  
  const timeField = document.getElementById('current-time');
  const tick = () => {
    try {
      const now = new Date();
      // Format options relative to weather timezone location
      const timeStr = now.toLocaleTimeString('en-US', {
        timeZone: timezoneName,
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      });
      const dateStr = now.toLocaleDateString('en-US', {
        timeZone: timezoneName,
        weekday: 'long',
        month: 'short',
        day: 'numeric'
      });
      timeField.innerText = `${dateStr} • ${timeStr}`;
    } catch (e) {
      timeField.innerText = new Date().toLocaleDateString();
    }
  };
  
  tick();
  state.activeIntervals.clock = setInterval(tick, 30000); // refresh time label every 30s
}

// --- Dynamic Dynamic Weather Visuals (Themes & Particles) ---
function triggerWeatherBackground(theme) {
  // Toggle bg layers cross-fade
  const layers = document.querySelectorAll('.bg-layer');
  layers.forEach(layer => {
    if (layer.id === `bg-${theme}`) {
      layer.classList.add('active');
    } else {
      layer.classList.remove('active');
    }
  });

  // Clear animations running
  const particles = document.getElementById('weather-particles');
  particles.innerHTML = '';
  clearInterval(state.activeIntervals.particles);
  clearInterval(state.activeIntervals.lightning);

  if (theme === 'clear') {
    // Generate ambient slow floating glow blobs
    for (let i = 0; i < 3; i++) {
      const blob = document.createElement('div');
      blob.className = 'glow-blob';
      blob.style.left = Math.random() * 80 + '%';
      blob.style.top = Math.random() * 80 + '%';
      blob.style.animationDelay = (i * -5) + 's';
      blob.style.width = (Math.random() * 200 + 200) + 'px';
      blob.style.height = blob.style.width;
      particles.appendChild(blob);
    }
  } else if (theme === 'rain') {
    // Spawn falling rain drops
    const spawnRain = () => {
      const dropCount = 45;
      for (let i = 0; i < dropCount; i++) {
        const drop = document.createElement('div');
        drop.className = 'rain-drop';
        drop.style.left = Math.random() * 100 + 'vw';
        drop.style.top = '-30px';
        drop.style.animationDuration = (Math.random() * 0.7 + 0.6) + 's';
        drop.style.animationDelay = (Math.random() * 1.5) + 's';
        particles.appendChild(drop);
      }
    };
    spawnRain();
  } else if (theme === 'snow') {
    // Spawn falling snowflakes
    const spawnSnow = () => {
      const flakeCount = 35;
      for (let i = 0; i < flakeCount; i++) {
        const flake = document.createElement('div');
        flake.className = 'snowflake';
        flake.style.left = Math.random() * 100 + 'vw';
        flake.style.top = '-10px';
        const size = (Math.random() * 4 + 2) + 'px';
        flake.style.width = size;
        flake.style.height = size;
        flake.style.animationDuration = (Math.random() * 3 + 3) + 's';
        flake.style.animationDelay = (Math.random() * 5) + 's';
        particles.appendChild(flake);
      }
    };
    spawnSnow();
  } else if (theme === 'storm') {
    // Rain droplets + flashes of lightning!
    const spawnRain = () => {
      const dropCount = 40;
      for (let i = 0; i < dropCount; i++) {
        const drop = document.createElement('div');
        drop.className = 'rain-drop';
        drop.style.left = Math.random() * 100 + 'vw';
        drop.style.top = '-30px';
        drop.style.animationDuration = (Math.random() * 0.6 + 0.5) + 's';
        drop.style.animationDelay = (Math.random() * 1.5) + 's';
        particles.appendChild(drop);
      }
    };
    spawnRain();

    // Create flash layer
    const flash = document.createElement('div');
    flash.className = 'lightning-flash';
    particles.appendChild(flash);

    // Lightning trigger interval (randomized trigger between 4s and 9s)
    const runLightning = () => {
      flash.classList.add('flash-active');
      setTimeout(() => {
        flash.classList.remove('flash-active');
      }, 600);
      
      // Reschedule next storm flash
      clearInterval(state.activeIntervals.lightning);
      state.activeIntervals.lightning = setInterval(runLightning, Math.random() * 6000 + 4000);
    };
    state.activeIntervals.lightning = setInterval(runLightning, 5000);
  }
}

// --- Hourly Forecast & SVG Chart Drawer ---
function renderHourlyForecastAndChart() {
  const hourly = state.weatherData.hourly;
  const listContainer = document.getElementById('hourly-list');
  listContainer.innerHTML = '';
  
  // Find current hour index
  const now = new Date();
  let currentHourIdx = 0;
  
  // Match timezone to find corresponding local hour
  try {
    const localHourStr = now.toLocaleDateString('en-US', {
      timeZone: state.weatherData.timezone,
      year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hour12: false
    });
    // Parse target local hour
    const match = localHourStr.match(/(\d{4})-(\d{2})-(\d{2}),?\s+(\d{2})/);
    if (match) {
      const targetTimeStr = `${match[1]}-${match[2]}-${match[3]}T${match[4]}:00`;
      const idx = hourly.time.findIndex(t => t.startsWith(targetTimeStr));
      if (idx !== -1) currentHourIdx = idx;
    }
  } catch (e) {
    // Fallback: match local computer hour to closest API time index
    const localISO = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString();
    const cleanHour = localISO.split(':')[0] + ':00';
    const idx = hourly.time.findIndex(t => t.startsWith(cleanHour));
    if (idx !== -1) currentHourIdx = idx;
  }

  // Slice forecast for the next 24 hours (we draw chart for 8 intervals, i.e., every 3 hours)
  const count = 24;
  const hourlyData = [];
  
  for (let i = 0; i < count; i++) {
    const idx = currentHourIdx + i;
    if (idx >= hourly.time.length) break;
    
    const timeVal = new Date(hourly.time[idx]);
    const isDayTime = timeVal.getHours() > 6 && timeVal.getHours() < 19;
    const details = getWeatherDetails(hourly.weather_code[idx], isDayTime);
    
    const tempValue = hourly.temperature_2m[idx];
    const formattedHour = timeVal.toLocaleTimeString('en-US', { hour: 'numeric', hour12: true });
    
    hourlyData.push({
      hourLabel: formattedHour,
      temp: tempValue,
      icon: details.icon,
      fullTime: timeVal
    });
  }

  // Populate HTML horizontal scrollable list
  hourlyData.forEach(item => {
    const card = document.createElement('div');
    card.className = 'hourly-item';
    card.innerHTML = `
      <span class="hourly-time">${item.hourLabel}</span>
      <div class="hourly-icon">${item.icon}</div>
      <span class="hourly-temp">${formatTemp(item.temp)}°</span>
    `;
    listContainer.appendChild(card);
  });

  // DRAW INTERACTIVE SVG LINE CHART
  // Sub-select 8 points spanning 24 hours (every 3 hours)
  const chartPointsCount = 8;
  const chartPoints = [];
  
  for (let i = 0; i < chartPointsCount; i++) {
    const idx = i * 3;
    if (idx < hourlyData.length) {
      chartPoints.push(hourlyData[idx]);
    }
  }
  
  drawSvgChart(chartPoints);
}

function drawSvgChart(dataPoints) {
  const svg = document.getElementById('temp-trend-chart');
  svg.innerHTML = ''; // Clear SVG contents

  if (dataPoints.length === 0) return;

  const width = 800;
  const height = 120;
  const paddingX = 48;
  const paddingY = 24;
  
  // Calculate temp ranges to fit scale
  const temps = dataPoints.map(p => formatTemp(p.temp));
  const minTemp = Math.min(...temps);
  const maxTemp = Math.max(...temps);
  const tempRange = (maxTemp - minTemp) || 1;

  // Generate coordinate points (X, Y)
  const pts = dataPoints.map((item, i) => {
    const x = paddingX + (i * (width - (paddingX * 2)) / (dataPoints.length - 1));
    const normalizedY = (formatTemp(item.temp) - minTemp) / tempRange;
    // Y coords start at 0 at the top, so we invert it
    const y = height - paddingY - (normalizedY * (height - (paddingY * 2)));
    return { x, y, item, tempFormatted: formatTemp(item.temp) };
  });

  // 1. Inject Gradient Defs for Area fill
  svg.innerHTML = `
    <defs>
      <linearGradient id="chart-gradient" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="var(--accent-blue)" stop-opacity="0.35"/>
        <stop offset="100%" stop-color="var(--accent-blue)" stop-opacity="0.0"/>
      </linearGradient>
    </defs>
  `;

  // 2. Draw vertical dashed guidelines
  pts.forEach(p => {
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line.setAttribute('x1', p.x);
    line.setAttribute('y1', paddingY / 2);
    line.setAttribute('x2', p.x);
    line.setAttribute('y2', height - paddingY);
    line.setAttribute('class', 'chart-grid');
    svg.appendChild(line);
  });

  // 3. Construct Path string
  let pathStr = '';
  pts.forEach((p, i) => {
    if (i === 0) {
      pathStr += `M ${p.x} ${p.y}`;
    } else {
      // Smooth bezier curves instead of sharp angles
      const prev = pts[i - 1];
      const cpX1 = prev.x + (p.x - prev.x) / 2;
      const cpY1 = prev.y;
      const cpX2 = prev.x + (p.x - prev.x) / 2;
      const cpY2 = p.y;
      pathStr += ` C ${cpX1} ${cpY1}, ${cpX2} ${cpY2}, ${p.x} ${p.y}`;
    }
  });

  // Draw Area Fill path
  const areaPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  const fillD = `${pathStr} L ${pts[pts.length - 1].x} ${height} L ${pts[0].x} ${height} Z`;
  areaPath.setAttribute('d', fillD);
  areaPath.setAttribute('class', 'chart-area');
  svg.appendChild(areaPath);

  // Draw Line path
  const linePath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  linePath.setAttribute('d', pathStr);
  linePath.setAttribute('class', 'chart-line');
  svg.appendChild(linePath);

  // 4. Draw interactive circles and values text
  pts.forEach(p => {
    // Circle Node
    const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    circle.setAttribute('cx', p.x);
    circle.setAttribute('cy', p.y);
    circle.setAttribute('r', '4');
    circle.setAttribute('class', 'chart-point');
    svg.appendChild(circle);

    // Value Labels text
    const txt = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    txt.setAttribute('x', p.x);
    txt.setAttribute('y', p.y - 12);
    txt.setAttribute('class', 'chart-val-text');
    txt.textContent = `${p.tempFormatted}°`;
    svg.appendChild(txt);
    
    // Hour indicators at chart bottom
    const labelTxt = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    labelTxt.setAttribute('x', p.x);
    labelTxt.setAttribute('y', height - 4);
    labelTxt.setAttribute('class', 'chart-val-text');
    labelTxt.setAttribute('style', 'fill: var(--text-muted); font-size: 10px; font-weight: normal;');
    labelTxt.textContent = p.item.hourLabel;
    svg.appendChild(labelTxt);
  });
}

// --- Weekly 7-Day Forecast Renderer ---
function renderWeeklyForecast() {
  const daily = state.weatherData.daily;
  const listContainer = document.getElementById('weekly-list');
  listContainer.innerHTML = '';

  const weekCount = daily.time.length;
  
  // Find global min/max for the whole week for relative progress bar scaling
  const globalMin = Math.min(...daily.temperature_2m_min);
  const globalMax = Math.max(...daily.temperature_2m_max);
  const globalRange = (globalMax - globalMin) || 1;

  for (let i = 0; i < weekCount; i++) {
    const dateVal = new Date(daily.time[i] + 'T00:00:00');
    let dayName = dateVal.toLocaleDateString('en-US', { weekday: 'short' });
    const dateFormatted = dateVal.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    
    if (i === 0) dayName = 'Today';

    const maxT = daily.temperature_2m_max[i];
    const minT = daily.temperature_2m_min[i];
    const details = getWeatherDetails(daily.weather_code[i], true); // Always show day icons in weekly forecast
    
    // Calculate positioning percentages for the temperature bar
    const leftPct = ((minT - globalMin) / globalRange) * 100;
    const widthPct = ((maxT - minT) / globalRange) * 100;

    const row = document.createElement('div');
    row.className = 'weekly-item';
    row.innerHTML = `
      <div class="weekly-day-info">
        <span class="weekly-day">${dayName}</span>
        <span class="weekly-date">${dateFormatted}</span>
      </div>
      <div class="weekly-icon">${details.icon}</div>
      <span class="weekly-desc">${details.desc}</span>
      <div class="temp-bar-container">
        <span class="temp-bar-val">${formatTemp(minT)}°</span>
        <div class="temp-bar-track">
          <div class="temp-bar-fill" style="left: ${leftPct}%; width: ${widthPct}%;"></div>
        </div>
        <span class="temp-bar-val">${formatTemp(maxT)}°</span>
      </div>
    `;

    listContainer.appendChild(row);
  }
}

// --- Saved / Favorite Locations Logic ---
function renderFavorites() {
  const bar = document.getElementById('favorites-bar');
  bar.innerHTML = '';

  if (state.favorites.length === 0) {
    bar.classList.add('hidden');
    return;
  }

  state.favorites.forEach(loc => {
    const pill = document.createElement('div');
    pill.className = 'fav-pill';
    pill.innerHTML = `
      <span>${loc.name}</span>
      <span class="remove-fav" title="Remove">&times;</span>
    `;

    // Click on city name to load it
    pill.addEventListener('click', (e) => {
      if (e.target.classList.contains('remove-fav')) return; // ignore delete click
      state.currentLocation = loc;
      fetchWeatherForCurrentLocation();
    });

    // Click on x to remove from favorites
    pill.querySelector('.remove-fav').addEventListener('click', (e) => {
      e.stopPropagation();
      state.favorites = state.favorites.filter(f => 
        !(Math.abs(f.latitude - loc.latitude) < 0.01 && Math.abs(f.longitude - loc.longitude) < 0.01)
      );
      localStorage.setItem('skyflow_favorites', JSON.stringify(state.favorites));
      updateDashboardUI();
    });

    bar.appendChild(pill);
  });

  bar.classList.remove('hidden');
}

function toggleFavorite() {
  const isFav = state.favorites.some(f => 
    Math.abs(f.latitude - state.currentLocation.latitude) < 0.01 && 
    Math.abs(f.longitude - state.currentLocation.longitude) < 0.01
  );

  if (isFav) {
    // Remove
    state.favorites = state.favorites.filter(f => 
      !(Math.abs(f.latitude - state.currentLocation.latitude) < 0.01 && 
        Math.abs(f.longitude - state.currentLocation.longitude) < 0.01)
    );
  } else {
    // Add
    state.favorites.push(state.currentLocation);
  }

  localStorage.setItem('skyflow_favorites', JSON.stringify(state.favorites));
  updateDashboardUI();
}
