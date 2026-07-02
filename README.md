# SkyFlow — Weather Forecast Dashboard

SkyFlow is a premium, high-fidelity weather forecast web application built with vanilla HTML5, CSS3, and modern JavaScript. It uses the Open-Meteo Weather and Geocoding APIs to deliver real-time conditions, 24-hour trends, and weekly forecasts with no third-party JavaScript dependencies.

### 🔗 **Live Demo Link**: [https://pratik-shekhar45.github.io/skyflow/](https://pratik-shekhar45.github.io/skyflow/)

*Note: If accessing the page for the first time, make sure GitHub Pages is enabled under repository settings (Settings > Pages > Branch: main > Save).*


## Features

- **Glassmorphic UI**: Translucent, frosted glass cards using modern CSS properties like `backdrop-filter`.
- **Dynamic Animated Backgrounds**: Ambient theme shifts (Clear, Cloudy, Rain, Snow, Storm) with custom canvas/DOM particle emitters.
- **Micro-animated SVGs**: Smooth, custom animated SVG icons for all core weather conditions.
- **Interactive SVG Line Chart**: Lightweight, native SVG-rendered 24-hour temperature trend.
- **Fuzzy Autocomplete Search**: Debounced city name lookup with administrative area and country mapping.
- **Auto-Location Detection**: GPS coordinates detection via browser Geolocation API.
- **Unit Customization**: Instantly toggle between Celsius (°C) and Fahrenheit (°F).
- **Bookmarks/Favorites**: Save frequently visited locations locally via `localStorage`.

## Technologies

- **Frontend**: HTML5, CSS3 (Custom variables, Keyframes), Vanilla JavaScript (ES6+)
- **APIs**: [Open-Meteo Weather API](https://open-meteo.com/), [Open-Meteo Geocoding API](https://open-meteo.com/en/docs/geocoding-api)
- **Icons**: [Lucide Icons](https://lucide.dev/) (loaded via CDN)
- **Fonts**: Outfit (via Google Fonts)

## Setup & Running

Simply clone the repository and open `index.html` in any modern web browser:

```bash
git clone <repository-url>
cd weather
# Open index.html in your browser
```

No build step, compilers, or server installation required!
