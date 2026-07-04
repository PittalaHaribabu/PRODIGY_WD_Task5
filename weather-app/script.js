/**
 * Atmosphere - Premium Weather Dashboard
 * Core JavaScript Logic & API Engine
 */

// Application State
const state = {
    units: localStorage.getItem('weather_units') || 'metric', // 'metric' or 'imperial'
    favorites: JSON.parse(localStorage.getItem('weather_favorites')) || [],
    currentLocation: {
        lat: 51.5074,
        lon: -0.1278,
        name: 'London',
        country: 'United Kingdom'
    },
    weatherData: null,
    searchDebounceTimer: null
};

// SVG Icon Inventory for Weather Conditions
const SVG_ICONS = {
    sunny: (isDay) => isDay 
        ? `<svg viewBox="0 0 64 64" width="64" height="64" xmlns="http://www.w3.org/2000/svg">
            <circle cx="32" cy="32" r="12" fill="#ffb300" class="anim-spin" stroke="#ff8f00" stroke-width="2"/>
            <g stroke="#ffb300" stroke-width="3" stroke-linecap="round" class="anim-spin">
                <line x1="32" y1="12" x2="32" y2="6" />
                <line x1="32" y1="52" x2="32" y2="58" />
                <line x1="12" y1="32" x2="6" y2="32" />
                <line x1="52" y1="32" x2="58" y2="32" />
                <line x1="17.86" y1="17.86" x2="13.62" y2="13.62" />
                <line x1="46.14" y1="46.14" x2="50.38" y2="50.38" />
                <line x1="17.86" y1="46.14" x2="13.62" y2="50.38" />
                <line x1="46.14" y1="17.86" x2="50.38" y2="13.62" />
            </g>
           </svg>`
        : `<svg viewBox="0 0 64 64" width="64" height="64" xmlns="http://www.w3.org/2000/svg">
            <path d="M42,38.5C36,38.5,31,33.5,31,27.5c0-4.6,2.9-8.6,7-10.2c-1.3-0.5-2.8-0.8-4.3-0.8c-6.6,0-12,5.4-12,12s5.4,12,12,12 c4.9,0,9.1-3,10.9-7.2C43.8,38.3,42.9,38.5,42,38.5z" fill="#eceff1" stroke="#cfd8dc" stroke-width="2"/>
            <circle cx="18" cy="18" r="1.5" fill="#fff" class="anim-float" style="animation-duration: 3s;"/>
            <circle cx="50" cy="20" r="1" fill="#fff" class="anim-float" style="animation-duration: 4s;"/>
            <circle cx="24" cy="42" r="1.2" fill="#fff" class="anim-float" style="animation-duration: 5s;"/>
           </svg>`,
           
    partlyCloudy: (isDay) => {
        const sunOrMoon = isDay 
            ? `<circle cx="40" cy="24" r="8" fill="#ffb300" class="anim-spin" stroke="#ff8f00" stroke-width="1.5"/>
               <g stroke="#ffb300" stroke-width="2" stroke-linecap="round" class="anim-spin">
                   <line x1="40" y1="10" x2="40" y2="6" /><line x1="40" y1="38" x2="40" y2="42" />
                   <line x1="26" y1="24" x2="22" y2="24" /><line x1="54" y1="24" x2="58" y2="24" />
               </g>`
            : `<path d="M43,28.5C39,28.5,35.7,25.2,35.7,21.2c0-3.1,1.9-5.7,4.7-6.8c-0.9-0.3-1.9-0.5-2.9-0.5c-4.4,0-8,3.6-8,8s3.6,8,8,8 c3.3,0,6.1-2,7.3-4.8C44.2,28.4,43.6,28.5,43,28.5z" fill="#eceff1" stroke="#cfd8dc"/>`;
            
        return `<svg viewBox="0 0 64 64" width="64" height="64" xmlns="http://www.w3.org/2000/svg">
            <g>${sunOrMoon}</g>
            <path d="M46,38c0-3.9-3.1-7-7-7c-0.8,0-1.6,0.1-2.4,0.4C34.7,28.1,30.6,26,26,26c-6.1,0-11,4.9-11,11c0,0.5,0,0.9,0.1,1.4 C11.5,39.5,9,42.9,9,47c0,5,4,9,9,9h27c5,0,9-4,9-9C54,42.4,50.6,38.9,46,38z" fill="#fcfcfc" stroke="#e0e0e0" stroke-width="2" class="anim-float"/>
           </svg>`;
    },
    
    cloudy: () => `<svg viewBox="0 0 64 64" width="64" height="64" xmlns="http://www.w3.org/2000/svg">
        <path d="M48,34c0-3.3-2.7-6-6-6c-0.7,0-1.4,0.1-2.1,0.3C38.3,25.5,34.8,23,31,23c-5.2,0-9.4,4.2-9.4,9.4c0,0.4,0,0.8,0.1,1.2 c-3.1,1-5.3,3.9-5.3,7.4c0,4.2,3.4,7.6,7.6,7.6h24c4.2,0,7.6-3.4,7.6-7.6C53.6,37.8,51.1,34.8,48,34z" fill="#eceff1" stroke="#b0bec5" stroke-width="2" class="anim-float" style="animation-duration: 6s;"/>
        <path d="M38,38c0-2.8-2.2-5-5-5c-0.6,0-1.2,0.1-1.7,0.3C29.9,30.9,27,28.8,23.8,28.8c-4.3,0-7.8,3.5-7.8,7.8c0,0.3,0,0.7,0.1,1 c-2.6,0.9-4.4,3.3-4.4,6.2c0,3.5,2.9,6.4,6.4,6.4h20c3.5,0,6.4-2.9,6.4-6.4C42.7,41.2,40.6,38.7,38,38z" fill="#cfd8dc" stroke="#90a4ae" stroke-width="2" class="anim-float" style="animation-duration: 4s;"/>
      </svg>`,
      
    rainy: () => `<svg viewBox="0 0 64 64" width="64" height="64" xmlns="http://www.w3.org/2000/svg">
        <path d="M46,32c0-3.9-3.1-7-7-7c-0.8,0-1.6,0.1-2.4,0.4C34.7,22.1,30.6,20,26,20c-6.1,0-11,4.9-11,11c0,0.5,0,0.9,0.1,1.4 C11.5,33.5,9,36.9,9,41c0,5,4,9,9,9h27c5,0,9-4,9-9C54,36.4,50.6,32.9,46,32z" fill="#90a4ae" stroke="#78909c" stroke-width="2" class="anim-float"/>
        <g stroke="#3a92d4" stroke-width="2.5" stroke-linecap="round" class="anim-bounce">
            <line x1="20" y1="52" x2="17" y2="58" />
            <line x1="28" y1="52" x2="25" y2="58" />
            <line x1="36" y1="52" x2="33" y2="58" />
            <line x1="44" y1="52" x2="41" y2="58" />
        </g>
      </svg>`,
      
    snowy: () => `<svg viewBox="0 0 64 64" width="64" height="64" xmlns="http://www.w3.org/2000/svg">
        <path d="M46,32c0-3.9-3.1-7-7-7c-0.8,0-1.6,0.1-2.4,0.4C34.7,22.1,30.6,20,26,20c-6.1,0-11,4.9-11,11c0,0.5,0,0.9,0.1,1.4 C11.5,33.5,9,36.9,9,41c0,5,4,9,9,9h27c5,0,9-4,9-9C54,36.4,50.6,32.9,46,32z" fill="#eceff1" stroke="#b0bec5" stroke-width="2" class="anim-float"/>
        <g fill="#90caf9" class="anim-sway">
            <circle cx="18" cy="53" r="2.5" />
            <circle cx="26" cy="56" r="2" />
            <circle cx="34" cy="53" r="2.5" />
            <circle cx="42" cy="56" r="2" />
        </g>
      </svg>`,
      
    stormy: () => `<svg viewBox="0 0 64 64" width="64" height="64" xmlns="http://www.w3.org/2000/svg">
        <path d="M46,32c0-3.9-3.1-7-7-7c-0.8,0-1.6,0.1-2.4,0.4C34.7,22.1,30.6,20,26,20c-6.1,0-11,4.9-11,11c0,0.5,0,0.9,0.1,1.4 C11.5,33.5,9,36.9,9,41c0,5,4,9,9,9h27c5,0,9-4,9-9C54,36.4,50.6,32.9,46,32z" fill="#37474f" stroke="#263238" stroke-width="2" class="anim-float"/>
        <polygon points="32,46 25,54 31,54 27,62 38,52 32,52" fill="#ffeb3b" stroke="#fbc02d" stroke-width="1"/>
      </svg>`,
      
    foggy: () => `<svg viewBox="0 0 64 64" width="64" height="64" xmlns="http://www.w3.org/2000/svg">
        <path d="M46,30c0-3.9-3.1-7-7-7c-0.8,0-1.6,0.1-2.4,0.4C34.7,20.1,30.6,18,26,18c-6.1,0-11,4.9-11,11c0,0.5,0,0.9,0.1,1.4 C11.5,31.5,9,34.9,9,39c0,5,4,9,9,9h27c5,0,9-4,9-9C54,34.4,50.6,30.9,46,30z" fill="#cfd8dc" stroke="#b0bec5" stroke-width="2" class="anim-float"/>
        <g stroke="#eceff1" stroke-width="3" stroke-linecap="round" class="anim-sway" style="animation-duration: 5s;">
            <line x1="16" y1="52" x2="48" y2="52" />
            <line x1="12" y1="57" x2="52" y2="57" stroke-width="2" />
        </g>
      </svg>`
};

/**
 * WMO Weather Code Interpreter
 * Maps code to weather conditions, body style classes, and custom SVG icons
 */
function interpretWMOCode(code, isDay) {
    if (code === 0) {
        return {
            label: 'Clear Sky',
            bodyClass: isDay ? 'weather-sunny' : 'weather-night',
            icon: SVG_ICONS.sunny(isDay)
        };
    } else if ([1, 2, 3].includes(code)) {
        const labels = { 1: 'Mainly Clear', 2: 'Partly Cloudy', 3: 'Overcast' };
        return {
            label: labels[code],
            bodyClass: 'weather-cloudy',
            icon: SVG_ICONS.partlyCloudy(isDay)
        };
    } else if ([45, 48].includes(code)) {
        return {
            label: 'Foggy',
            bodyClass: 'weather-cloudy',
            icon: SVG_ICONS.foggy()
        };
    } else if ([51, 53, 55, 56, 57, 80, 81, 82].includes(code)) {
        const labels = { 
            51: 'Light Drizzle', 53: 'Moderate Drizzle', 55: 'Dense Drizzle',
            56: 'Light Freezing Drizzle', 57: 'Dense Freezing Drizzle',
            80: 'Slight Rain Showers', 81: 'Moderate Rain Showers', 82: 'Violent Rain Showers'
        };
        return {
            label: labels[code] || 'Rainy',
            bodyClass: 'weather-rainy',
            icon: SVG_ICONS.rainy()
        };
    } else if ([61, 63, 65, 66, 67].includes(code)) {
        const labels = {
            61: 'Slight Rain', 63: 'Moderate Rain', 65: 'Heavy Rain',
            66: 'Light Freezing Rain', 67: 'Heavy Freezing Rain'
        };
        return {
            label: labels[code] || 'Rainy',
            bodyClass: 'weather-rainy',
            icon: SVG_ICONS.rainy()
        };
    } else if ([71, 73, 75, 77, 85, 86].includes(code)) {
        const labels = {
            71: 'Slight Snowfall', 73: 'Moderate Snowfall', 75: 'Heavy Snowfall',
            77: 'Snow Grains', 85: 'Slight Snow Showers', 86: 'Heavy Snow Showers'
        };
        return {
            label: labels[code] || 'Snowy',
            bodyClass: 'weather-snowy',
            icon: SVG_ICONS.snowy()
        };
    } else if ([95, 96, 99].includes(code)) {
        const labels = { 95: 'Thunderstorm', 96: 'Storm with Hail', 99: 'Severe Storm' };
        return {
            label: labels[code] || 'Thunderstorm',
            bodyClass: 'weather-stormy',
            icon: SVG_ICONS.stormy()
        };
    }
    
    return {
        label: 'Unknown',
        bodyClass: 'weather-cloudy',
        icon: SVG_ICONS.cloudy()
    };
}

/**
 * Initialize application elements and register event bindings
 */
document.addEventListener('DOMContentLoaded', () => {
    setupThemeParticles();
    bindEvents();
    loadFavorites();
    
    // Set placeholder dynamic background on startup based on user's current hour
    const hr = new Date().getHours();
    const isDay = hr >= 6 && hr <= 18;
    document.body.className = isDay ? 'weather-sunny' : 'weather-night';
    updateDynamicParticles(isDay ? 'weather-sunny' : 'weather-night');
});

/**
 * Event Listeners & Bindings
 */
function bindEvents() {
    const cityInput = document.getElementById('cityInput');
    const clearSearchBtn = document.getElementById('clearSearchBtn');
    const locateBtn = document.getElementById('locateBtn');
    const favoriteToggleBtn = document.getElementById('favoriteToggleBtn');
    const unitToggleBtn = document.getElementById('unitToggleBtn');
    const sidebarToggleBtn = document.getElementById('sidebarToggleBtn');
    const closeSidebarBtn = document.getElementById('closeSidebarBtn');
    const errorRetryBtn = document.getElementById('errorRetryBtn');

    // Welcome Screen elements
    const welcomeCityInput = document.getElementById('welcomeCityInput');
    const welcomeSearchBtn = document.getElementById('welcomeSearchBtn');

    // Welcome Search Click
    welcomeSearchBtn.addEventListener('click', () => {
        executeSearch(welcomeCityInput.value.trim(), true);
    });

    // Welcome Search Keyboard (Enter Key)
    welcomeCityInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            executeSearch(welcomeCityInput.value.trim(), true);
        }
    });

    // Top-Bar Search Keyboard (Enter Key)
    cityInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            executeSearch(cityInput.value.trim(), false);
        }
    });

    // Top-Bar Search Icon Click
    const topSearchIcon = document.querySelector('.search-icon');
    if (topSearchIcon) {
        topSearchIcon.style.cursor = 'pointer';
        topSearchIcon.title = 'Click to search';
        topSearchIcon.addEventListener('click', () => {
            executeSearch(cityInput.value.trim(), false);
        });
    }

    // Toggle clear search button on typing in top bar
    cityInput.addEventListener('input', (e) => {
        const value = e.target.value.trim();
        if (value.length > 0) {
            clearSearchBtn.classList.remove('hidden');
        } else {
            clearSearchBtn.classList.add('hidden');
        }
    });

    // Clear top-bar search box
    clearSearchBtn.addEventListener('click', () => {
        cityInput.value = '';
        clearSearchBtn.classList.add('hidden');
        cityInput.focus();
    });

    // Locate using GPS coordinates
    locateBtn.addEventListener('click', detectUserLocation);

    // Add/remove favorite toggle
    favoriteToggleBtn.addEventListener('click', toggleFavoriteState);

    // Metric/Imperial toggle
    unitToggleBtn.addEventListener('click', toggleUnitSystem);

    // Sidebar Favorite controls
    sidebarToggleBtn.addEventListener('click', openSidebar);
    closeSidebarBtn.addEventListener('click', closeSidebar);
    
    // Close sidebar on clicking main content
    document.querySelector('.main-content').addEventListener('click', (e) => {
        if (!e.target.closest('#sidebarToggleBtn')) {
            closeSidebar();
        }
    });

    // Retry fetching current location
    errorRetryBtn.addEventListener('click', () => {
        document.getElementById('errorOverlay').classList.add('hidden');
        detectUserLocation();
    });
}

/**
 * Execute Weather Search (Geocoding API to resolve coordinates -> Weather API)
 */
async function executeSearch(query, isWelcomeSearch) {
    if (!query) {
        alert("Please enter a city name");
        return;
    }

    const welcomeLoading = document.getElementById('welcomeLoading');
    const topSpinner = document.getElementById('loadingSpinner');

    if (isWelcomeSearch && welcomeLoading) {
        welcomeLoading.classList.remove('hidden');
    } else if (topSpinner) {
        topSpinner.classList.remove('hidden');
    }

    const geocodeUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=1&language=en&format=json`;

    try {
        const response = await fetch(geocodeUrl);
        if (!response.ok) throw new Error('Geocoding API failed');
        
        const data = await response.json();
        
        if (!data.results || data.results.length === 0) {
            alert(`No results found for "${query}". Please check spelling.`);
            return;
        }

        const city = data.results[0];
        
        // Hide welcome screen and show dashboard
        document.getElementById('welcomeScreen').classList.add('hidden');
        document.querySelector('.app-container').classList.remove('hidden');

        // Reset the inputs
        document.getElementById('welcomeCityInput').value = '';
        document.getElementById('cityInput').value = '';
        document.getElementById('clearSearchBtn').classList.add('hidden');
        
        // Fetch weather
        await fetchWeatherForLocation(city.latitude, city.longitude, city.name, city.country || '');
        
    } catch (error) {
        console.error('Error executing city search:', error);
        alert('An error occurred while finding the city. Please check your internet connection.');
    } finally {
        if (welcomeLoading) welcomeLoading.classList.add('hidden');
        if (topSpinner) topSpinner.classList.add('hidden');
    }
}

/**
 * Fetch Weather Data from Open-Meteo API
 */
async function fetchWeatherForLocation(lat, lon, cityName, countryName) {
    showLoadingSkeletons();
    
    // Update local state
    state.currentLocation = { lat, lon, name: cityName, country: countryName };
    localStorage.setItem('weather_last_location', JSON.stringify(state.currentLocation));
    
    // Construct query parameters
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,rain,showers,snowfall,weather_code,pressure_msl,wind_speed_10m,wind_direction_10m,cloud_cover&hourly=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,precipitation_probability&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_sum&timezone=auto`;

    try {
        const response = await fetch(url);
        if (!response.ok) throw new Error('API Request Failed');
        
        state.weatherData = await response.json();
        hideErrorOverlay();
        updateUI();
        
    } catch (error) {
        console.error('Error fetching weather data:', error);
        showErrorOverlay('We encountered an error connecting to the weather network. Please check your internet connection and try again.');
    }
}


/**
 * Render Geocoding Autocomplete Suggestions
 */
function renderSuggestions(results) {
    const suggestionsList = document.getElementById('suggestionsList');
    suggestionsList.innerHTML = '';

    if (results.length === 0) {
        const li = document.createElement('li');
        li.textContent = 'No matching cities found';
        li.style.cursor = 'default';
        suggestionsList.appendChild(li);
        suggestionsList.classList.remove('hidden');
        return;
    }

    results.forEach((city, index) => {
        const li = document.createElement('li');
        li.setAttribute('data-index', index);
        li.setAttribute('data-lat', city.latitude);
        li.setAttribute('data-lon', city.longitude);
        li.setAttribute('data-name', city.name);
        li.setAttribute('data-country', city.country || '');
        
        const adminRegion = city.admin1 ? `${city.admin1}, ` : '';
        const regionText = `${adminRegion}${city.country || ''}`;

        li.innerHTML = `
            <span class="city-name">${escapeHTML(city.name)}</span>
            <span class="region-name">${escapeHTML(regionText)}</span>
        `;

        li.addEventListener('click', () => {
            fetchWeatherForLocation(
                city.latitude,
                city.longitude,
                city.name,
                city.country || ''
            );
            document.getElementById('cityInput').value = '';
            document.getElementById('clearSearchBtn').classList.add('hidden');
            hideSuggestions();
        });

        suggestionsList.appendChild(li);
    });

    suggestionsList.classList.remove('hidden');
}

function hideSuggestions() {
    const list = document.getElementById('suggestionsList');
    list.classList.add('hidden');
    list.innerHTML = '';
}

/**
 * Handle Suggestion Dropdown Arrow Keys & Enter Navigation
 */
function handleSearchKeyboardNavigation(e) {
    const suggestionsList = document.getElementById('suggestionsList');
    if (suggestionsList.classList.contains('hidden')) return;

    const items = suggestionsList.querySelectorAll('li');
    if (items.length === 0) return;

    let activeItem = suggestionsList.querySelector('li.keyboard-active');
    let activeIndex = activeItem ? parseInt(activeItem.getAttribute('data-index')) : -1;

    if (e.key === 'ArrowDown') {
        e.preventDefault();
        activeIndex = (activeIndex + 1) % items.length;
        updateKeyboardActiveItem(items, activeIndex);
    } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        activeIndex = (activeIndex - 1 + items.length) % items.length;
        updateKeyboardActiveItem(items, activeIndex);
    } else if (e.key === 'Enter') {
        e.preventDefault();
        if (activeIndex >= 0 && items[activeIndex]) {
            items[activeIndex].click();
        } else if (items[0] && items[0].style.cursor !== 'default') {
            items[0].click();
        }
    } else if (e.key === 'Escape') {
        hideSuggestions();
    }
}

function updateKeyboardActiveItem(items, index) {
    items.forEach(item => item.classList.remove('keyboard-active'));
    if (items[index]) {
        items[index].classList.add('keyboard-active');
        items[index].scrollIntoView({ block: 'nearest' });
    }
}

/**
 * Detect user location using HTML5 Geolocation API
 */
function detectUserLocation() {
    const locateBtn = document.getElementById('locateBtn');
    const originalContent = locateBtn.innerHTML;
    
    locateBtn.disabled = true;
    locateBtn.innerHTML = `<div class="search-spinner" style="width:16px;height:16px;"></div><span class="btn-text">Detecting...</span>`;

    if (!navigator.geolocation) {
        showErrorOverlay('Geolocation is not supported by your browser.');
        resetLocateBtn();
        return;
    }

    navigator.geolocation.getCurrentPosition(
        async (position) => {
            const { latitude, longitude } = position.coords;
            
            // Query reverse geocoding API to get city name
            const reverseGeocodeUrl = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`;
            let cityName = 'My Location';
            let countryName = '';

            try {
                const response = await fetch(reverseGeocodeUrl);
                if (response.ok) {
                    const data = await response.json();
                    cityName = data.city || data.locality || data.principalSubdivision || 'Local Weather';
                    countryName = data.countryName || '';
                }
            } catch (e) {
                console.error('Error reverse geocoding:', e);
            }

            await fetchWeatherForLocation(latitude, longitude, cityName, countryName);
            resetLocateBtn();
        },
        (error) => {
            console.error('Geolocation error:', error);
            let errMsg = 'Location permission denied. Please search for your city manually.';
            if (error.code === error.POSITION_UNAVAILABLE) errMsg = 'Location info unavailable. Please search manually.';
            if (error.code === error.TIMEOUT) errMsg = 'Location request timed out. Please try again.';
            showErrorOverlay(errMsg);
            resetLocateBtn();
        },
        { enableHighAccuracy: true, timeout: 8000 }
    );

    function resetLocateBtn() {
        locateBtn.disabled = false;
        locateBtn.innerHTML = originalContent;
    }
}

/**
 * Update UI using State Weather Data
 */
function updateUI() {
    if (!state.weatherData) return;

    const data = state.weatherData;
    const current = data.current;
    const daily = data.daily;
    const hourly = data.hourly;
    const timezone = data.timezone;

    // 1. Interpret Weather WMO Code
    const weather = interpretWMOCode(current.weather_code, current.is_day);

    // Apply dynamic body class for background transitions
    document.body.className = weather.bodyClass;
    updateDynamicParticles(weather.bodyClass);

    // Check if thunderstorm is active to trigger lightning overlays
    if (weather.bodyClass === 'weather-stormy') {
        startLightningCycle();
    } else {
        stopLightningCycle();
    }

    // 2. Render Current Meta Card
    document.getElementById('cityName').textContent = state.currentLocation.name;
    document.getElementById('countryName').textContent = state.currentLocation.country;
    
    // Parse Local Time for searched city timezone
    try {
        const localFormatted = new Intl.DateTimeFormat('en-US', {
            weekday: 'long',
            hour: 'numeric',
            minute: '2-digit',
            hour12: true,
            timeZone: timezone
        }).format(new Date());
        document.getElementById('localTime').textContent = localFormatted;
    } catch (e) {
        document.getElementById('localTime').textContent = 'Local Time Unavailable';
    }

    // Temperatures
    const isMetric = state.units === 'metric';
    const tempVal = Math.round(current.temperature_2m);
    const minVal = Math.round(daily.temperature_2m_min[0]);
    const maxVal = Math.round(daily.temperature_2m_max[0]);

    document.getElementById('currentTemp').textContent = formatTemp(tempVal);
    document.getElementById('tempMin').textContent = formatTemp(minVal) + '°';
    document.getElementById('tempMax').textContent = formatTemp(maxVal) + '°';
    
    document.getElementById('weatherCondition').textContent = weather.label;
    
    // SVG Weather Icon
    const iconContainer = document.getElementById('weatherIconContainer');
    iconContainer.innerHTML = weather.icon;

    // 3. Render 6 Metrics Grid
    // Feels Like
    const feelsLikeVal = Math.round(current.apparent_temperature);
    document.getElementById('valFeelsLike').textContent = formatTemp(feelsLikeVal);
    const feelsLikeDiff = Math.abs(feelsLikeVal - tempVal);
    document.getElementById('subFeelsLike').textContent = feelsLikeDiff <= 2 
        ? 'Similar to actual temperature.' 
        : feelsLikeVal > tempVal ? 'Wind and sun make it feel warmer.' : 'Wind chill is making it feel colder.';

    // Humidity
    const humidity = current.relative_humidity_2m;
    document.getElementById('valHumidity').textContent = humidity;
    let dewPoint = Math.round(current.temperature_2m - ((100 - humidity)/5)); // Simple dewpoint estimation
    document.getElementById('subHumidity').textContent = `The dew point is ${formatTemp(dewPoint)}° right now.`;

    // Wind Speed & Cardinal Direction
    const windSpeedRaw = current.wind_speed_10m;
    const windSpeedVal = isMetric ? Math.round(windSpeedRaw) : Math.round(windSpeedRaw * 0.621371);
    const windUnit = isMetric ? 'km/h' : 'mph';
    document.getElementById('valWind').textContent = `${windSpeedVal} ${windUnit}`;
    
    const windDir = current.wind_direction_10m;
    const cardinalDir = getCardinalDirection(windDir);
    document.getElementById('subWind').innerHTML = `Direction: ${cardinalDir} (${windDir}°) <span style="display:inline-block; transform: rotate(${windDir}deg); margin-left: 2px; font-weight:bold;">↑</span>`;

    // UV Index
    const uvIndex = Math.round(daily.uv_index_max[0]);
    document.getElementById('valUV').textContent = uvIndex;
    let uvRisk = 'Low';
    if (uvIndex >= 3 && uvIndex <= 5) uvRisk = 'Moderate';
    else if (uvIndex >= 6 && uvIndex <= 7) uvRisk = 'High';
    else if (uvIndex >= 8 && uvIndex <= 10) uvRisk = 'Very High';
    else if (uvIndex >= 11) uvRisk = 'Extreme';
    document.getElementById('subUV').textContent = `${uvRisk} exposure risk.`;

    // Pressure
    const pressureRaw = current.pressure_msl;
    const pressureVal = isMetric ? Math.round(pressureRaw) : (pressureRaw * 0.02953).toFixed(2);
    const pressureUnit = isMetric ? 'hPa' : 'inHg';
    document.getElementById('valPressure').textContent = `${pressureVal} ${pressureUnit}`;
    document.getElementById('subPressure').textContent = pressureRaw > 1013 ? 'High pressure system.' : 'Low pressure system.';

    // Sunrise & Sunset Times
    const sunriseStr = daily.sunrise[0].split('T')[1];
    const sunsetStr = daily.sunset[0].split('T')[1];
    const sunriseLocal = formatTimeString(sunriseStr);
    const sunsetLocal = formatTimeString(sunsetStr);
    document.getElementById('valSunCycle').textContent = `${sunriseLocal} / ${sunsetLocal}`;
    
    // Calculate Day Length
    const riseTime = new Date(daily.sunrise[0]);
    const setTime = new Date(daily.sunset[0]);
    const diffMs = setTime - riseTime;
    const diffHrs = Math.floor(diffMs / 3600000);
    const diffMins = Math.round((diffMs % 3600000) / 60000);
    document.getElementById('subSunCycle').textContent = `Day length: ${diffHrs}h ${diffMins}m`;

    // 4. Render Hourly Timeline (Next 24 Hours)
    renderHourlyTimeline(data, isMetric);

    // 5. Render 7-Day Forecast
    renderDailyForecast(data, isMetric);

    // Update heart favorite icon state
    updateFavoriteIcon();

    // Remove skeleton class
    removeLoadingSkeletons();
}

/**
 * Render Hourly Forecast Slider List
 */
function renderHourlyTimeline(data, isMetric) {
    const hourlyTimeline = document.getElementById('hourlyTimeline');
    hourlyTimeline.innerHTML = '';

    const currentHourIndex = new Date().getHours();
    
    // Extract slice of 24 hours
    for (let i = currentHourIndex; i < currentHourIndex + 24; i++) {
        if (!data.hourly.time[i]) break;
        
        const dateRaw = new Date(data.hourly.time[i]);
        let hourLabel = dateRaw.toLocaleString('en-US', { hour: 'numeric', hour12: true });
        
        // Mark current hour
        if (i === currentHourIndex) {
            hourLabel = 'Now';
        }

        const hourlyTemp = Math.round(data.hourly.temperature_2m[i]);
        const hourlyWmo = data.hourly.weather_code[i];
        
        // Simple diurnal cycle approximation for icons
        const hr = dateRaw.getHours();
        const isHrDay = hr >= 6 && hr <= 18 ? 1 : 0;
        const hourlyInterpret = interpretWMOCode(hourlyWmo, isHrDay);

        const pop = data.hourly.precipitation_probability[i];

        const item = document.createElement('div');
        item.className = 'hourly-item';
        
        let popMarkup = '';
        if (pop > 0) {
            popMarkup = `<span class="pop">
                <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>
                ${pop}%
            </span>`;
        }

        item.innerHTML = `
            <span class="time">${hourLabel}</span>
            <span class="icon">${hourlyInterpret.icon}</span>
            <span class="temp">${formatTemp(hourlyTemp)}°</span>
            ${popMarkup}
        `;

        hourlyTimeline.appendChild(item);
    }
}

/**
 * Render 7-Day Forecast Grid Rows
 */
function renderDailyForecast(data, isMetric) {
    const list = document.getElementById('dailyForecastList');
    list.innerHTML = '';

    const daily = data.daily;
    const tempsMax = daily.temperature_2m_max;
    const tempsMin = daily.temperature_2m_min;
    
    // Find absolute min/max temperatures for weekly bounds to draw Apple-like range bars
    const globalMin = Math.min(...tempsMin);
    const globalMax = Math.max(...tempsMax);
    const globalSpan = globalMax - globalMin;

    for (let i = 0; i < 7; i++) {
        const dateRaw = new Date(daily.time[i]);
        let dayLabel = dateRaw.toLocaleDateString('en-US', { weekday: 'long' });
        
        if (i === 0) dayLabel = 'Today';

        const wmoCode = daily.weather_code[i];
        const interpret = interpretWMOCode(wmoCode, 1); // Assume daytime icon
        
        const minVal = Math.round(tempsMin[i]);
        const maxVal = Math.round(tempsMax[i]);
        
        // Calculate range bar positions
        const barLeft = globalSpan > 0 ? ((minVal - globalMin) / globalSpan) * 100 : 0;
        const barWidth = globalSpan > 0 ? ((maxVal - minVal) / globalSpan) * 100 : 100;

        const row = document.createElement('div');
        row.className = 'daily-row';
        row.innerHTML = `
            <span class="daily-day">${dayLabel}</span>
            <span class="daily-icon-box" title="${interpret.label}">${interpret.icon}</span>
            <div class="daily-temp-bar-container">
                <div class="daily-temp-bar">
                    <div class="daily-temp-fill" style="left: ${barLeft}%; width: ${barWidth}%;"></div>
                </div>
            </div>
            <div class="daily-temps">
                <span class="min-t">${formatTemp(minVal)}°</span>
                <span class="max-t">${formatTemp(maxVal)}°</span>
            </div>
        `;

        list.appendChild(row);
    }
}

/**
 * Favorites System - Toggle, Add, Remove, and Render favorites List
 */
function toggleFavoriteState() {
    const cur = state.currentLocation;
    const existsIndex = state.favorites.findIndex(
        f => f.name.toLowerCase() === cur.name.toLowerCase() && f.country.toLowerCase() === cur.country.toLowerCase()
    );

    if (existsIndex > -1) {
        // Remove from favorites
        state.favorites.splice(existsIndex, 1);
    } else {
        // Add to favorites
        state.favorites.push({
            name: cur.name,
            country: cur.country,
            lat: cur.lat,
            lon: cur.lon
        });
    }

    localStorage.setItem('weather_favorites', JSON.stringify(state.favorites));
    updateFavoriteIcon();
    renderFavoritesList();
}

function updateFavoriteIcon() {
    const cur = state.currentLocation;
    const heartIcon = document.getElementById('heartIcon');
    
    const isFav = state.favorites.some(
        f => f.name.toLowerCase() === cur.name.toLowerCase() && f.country.toLowerCase() === cur.country.toLowerCase()
    );

    if (isFav) {
        heartIcon.classList.add('filled');
    } else {
        heartIcon.classList.remove('filled');
    }
}

function loadFavorites() {
    renderFavoritesList();
}

async function renderFavoritesList() {
    const list = document.getElementById('favoritesList');
    list.innerHTML = '';

    if (state.favorites.length === 0) {
        list.innerHTML = `
            <div class="empty-favorites">
                <p>No saved locations yet.<br>Click the heart icon on a city page to save it here!</p>
            </div>
        `;
        return;
    }

    // Build favorite items
    for (const fav of state.favorites) {
        const item = document.createElement('div');
        item.className = 'favorite-item';
        
        item.innerHTML = `
            <div class="fav-details">
                <span class="fav-city">${escapeHTML(fav.name)}</span>
                <span class="fav-country">${escapeHTML(fav.country)}</span>
            </div>
            <div class="fav-right">
                <span class="fav-temp" id="fav-temp-${fav.lat}-${fav.lon}">--°</span>
                <button class="fav-delete-btn" aria-label="Remove favorite" data-lat="${fav.lat}" data-lon="${fav.lon}">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                </button>
            </div>
        `;

        // Click on item body loads city weather
        item.addEventListener('click', (e) => {
            if (e.target.closest('.fav-delete-btn')) return; // Avoid collision with delete button
            fetchWeatherForLocation(fav.lat, fav.lon, fav.name, fav.country);
            closeSidebar();
        });

        // Delete button listener
        const delBtn = item.querySelector('.fav-delete-btn');
        delBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            state.favorites = state.favorites.filter(
                f => !(f.lat === fav.lat && f.lon === fav.lon)
            );
            localStorage.setItem('weather_favorites', JSON.stringify(state.favorites));
            updateFavoriteIcon();
            renderFavoritesList();
        });

        list.appendChild(item);
        
        // Fetch temperatures in background for each saved favorite
        fetchFavoriteTemp(fav);
    }
}

/**
 * Background fetches current temperatures of favorite cities
 */
async function fetchFavoriteTemp(fav) {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${fav.lat}&longitude=${fav.lon}&current=temperature_2m&timezone=auto`;
    try {
        const res = await fetch(url);
        if (res.ok) {
            const data = await res.json();
            const tempVal = Math.round(data.current.temperature_2m);
            const tempEl = document.getElementById(`fav-temp-${fav.lat}-${fav.lon}`);
            if (tempEl) {
                tempEl.textContent = `${formatTemp(tempVal)}°`;
            }
        }
    } catch (e) {
        console.error('Error fetching favorite temperature background:', e);
    }
}

/**
 * Metric/Imperial Unit Conversions
 */
function toggleUnitSystem() {
    state.units = state.units === 'metric' ? 'imperial' : 'metric';
    localStorage.setItem('weather_units', state.units);
    
    // Toggle button UI text
    document.getElementById('unitText').textContent = state.units === 'metric' ? '°C' : '°F';
    
    // Update dashboard values in place
    updateUI();
    renderFavoritesList();
}

/**
 * Temperature converter helper
 */
function formatTemp(celsius) {
    if (state.units === 'metric') {
        return celsius;
    } else {
        return Math.round((celsius * 9) / 5 + 32);
    }
}

/**
 * Sidebar drawer actions
 */
function openSidebar() {
    document.getElementById('favoritesSidebar').classList.add('active');
}

function closeSidebar() {
    document.getElementById('favoritesSidebar').classList.remove('active');
}

/**
 * Particle Background Renderer
 * Instantiates structural CSS particles based on the weather state
 */
function setupThemeParticles() {
    const particlesContainer = document.getElementById('weatherParticles');
    particlesContainer.innerHTML = '';
}

function updateDynamicParticles(bodyClass) {
    const container = document.getElementById('weatherParticles');
    container.innerHTML = ''; // Wipe existing overlays

    if (bodyClass === 'weather-sunny') {
        // Subtle sun flare/heat dust particles
        spawnParticles(container, 15, 'star', {
            speedRange: [4, 8],
            sizeRange: [2, 4],
            opacityRange: [0.1, 0.4]
        });
    } else if (bodyClass === 'weather-night') {
        // Twinkling stars
        spawnParticles(container, 40, 'star', {
            speedRange: [2, 6],
            sizeRange: [1.5, 3.5],
            opacityRange: [0.2, 0.9]
        });
    } else if (bodyClass === 'weather-rainy' || bodyClass === 'weather-stormy') {
        // Heavy rain lines
        spawnParticles(container, 50, 'rain-drop', {
            speedRange: [0.8, 1.5],
            sizeRange: [1, 2]
        });
    } else if (bodyClass === 'weather-snowy') {
        // Falling snowflakes
        spawnParticles(container, 40, 'snowflake', {
            speedRange: [4, 9],
            sizeRange: [3, 7]
        });
    }
}

function spawnParticles(container, count, className, config) {
    for (let i = 0; i < count; i++) {
        const particle = document.createElement('div');
        particle.className = className;
        particle.style.left = `${Math.random() * 100}%`;
        particle.style.top = `${Math.random() * -20}%`;
        
        const delay = Math.random() * 8;
        const duration = config.speedRange[0] + Math.random() * (config.speedRange[1] - config.speedRange[0]);
        
        particle.style.animationDelay = `${delay}s`;
        
        if (className === 'star') {
            particle.style.top = `${Math.random() * 80}%`; // Distribute across vertical space
            particle.style.animationDuration = `${duration}s`;
            const size = config.sizeRange[0] + Math.random() * (config.sizeRange[1] - config.sizeRange[0]);
            particle.style.width = `${size}px`;
            particle.style.height = `${size}px`;
        } else if (className === 'rain-drop') {
            particle.style.animationDuration = `${duration}s`;
            const opacity = 0.3 + Math.random() * 0.5;
            particle.style.opacity = opacity;
        } else if (className === 'snowflake') {
            particle.style.animationDuration = `${duration}s`;
            const size = config.sizeRange[0] + Math.random() * (config.sizeRange[1] - config.sizeRange[0]);
            particle.style.width = `${size}px`;
            particle.style.height = `${size}px`;
            const opacity = 0.4 + Math.random() * 0.5;
            particle.style.opacity = opacity;
        }

        container.appendChild(particle);
    }
}

// Lightning Cycle Timer references
let lightningTimer = null;

function startLightningCycle() {
    stopLightningCycle();
    
    const flashEl = document.getElementById('lightningFlash');
    
    function triggerFlash() {
        flashEl.classList.add('flash-active');
        setTimeout(() => {
            flashEl.classList.remove('flash-active');
        }, 500);
        
        // Set next trigger random interval (between 6 and 15 seconds)
        const nextInterval = 6000 + Math.random() * 9000;
        lightningTimer = setTimeout(triggerFlash, nextInterval);
    }
    
    // First flash
    lightningTimer = setTimeout(triggerFlash, 4000);
}

function stopLightningCycle() {
    if (lightningTimer) {
        clearTimeout(lightningTimer);
        lightningTimer = null;
    }
    document.getElementById('lightningFlash').classList.remove('flash-active');
}

/**
 * Skeleton loaders togglers
 */
function showLoadingSkeletons() {
    const list = [
        document.getElementById('cityName'),
        document.getElementById('countryName'),
        document.getElementById('currentTemp'),
        document.getElementById('weatherCondition'),
        document.getElementById('valFeelsLike'),
        document.getElementById('valHumidity'),
        document.getElementById('valWind'),
        document.getElementById('valUV'),
        document.getElementById('valPressure'),
        document.getElementById('valSunCycle')
    ];
    list.forEach(el => {
        if (el) el.classList.add('skeleton');
    });
}

function removeLoadingSkeletons() {
    const list = [
        document.getElementById('cityName'),
        document.getElementById('countryName'),
        document.getElementById('currentTemp'),
        document.getElementById('weatherCondition'),
        document.getElementById('valFeelsLike'),
        document.getElementById('valHumidity'),
        document.getElementById('valWind'),
        document.getElementById('valUV'),
        document.getElementById('valPressure'),
        document.getElementById('valSunCycle')
    ];
    list.forEach(el => {
        if (el) el.classList.remove('skeleton');
    });
}

/**
 * Overlay handlers
 */
function showErrorOverlay(message) {
    document.getElementById('errorMessage').textContent = message;
    document.getElementById('errorOverlay').classList.remove('hidden');
}

function hideErrorOverlay() {
    document.getElementById('errorOverlay').classList.add('hidden');
}

/**
 * Cardinal Wind direction calculator
 */
function getCardinalDirection(angle) {
    const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
    const index = Math.round(angle / 22.5) % 16;
    return directions[index];
}

/**
 * Sunrise/Sunset parser from "HH:MM" (WMO returned local strings)
 */
function formatTimeString(isoTimeStr) {
    if (!isoTimeStr) return '--:--';
    const parts = isoTimeStr.split(':');
    let hours = parseInt(parts[0]);
    const minutes = parts[1];
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12; // conversion of 0 to 12
    return `${hours}:${minutes} ${ampm}`;
}

/**
 * String HTML escape helper
 */
function escapeHTML(str) {
    if (!str) return '';
    return str.replace(/[&<>'"]/g, 
        tag => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            "'": '&#39;',
            '"': '&quot;'
        }[tag] || tag)
    );
}