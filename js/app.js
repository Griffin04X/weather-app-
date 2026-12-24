
const $ = (selector) => document.querySelector(selector);

const weatherPage = $(".weather-page");
const searchWrapper = $(".search-wrapper");
const searchBox = $(".search-box");
const searchInput = $(".search-input");
const backButton = $(".search-back-button");
const suggestionsElement = $(".search-suggestions");
const iconElement = $(".weather-icon");
const temperatureElement = $(".temperature");
const conditionElement = $(".condition");
const maxElement = $(".temperature-item.maximum span");
const minElement = $(".temperature-item.minimum span");
const forecastElement = $(".forecast-list");
const statusElement = $(".weather-status");
const dateElement = $(".page-date");

const API_URL = "https://api.open-meteo.com/v1/forecast";
const FORECAST_DAYS = 6;
const REFRESH_INTERVAL = 15 * 60 * 1000;
const REQUEST_TIMEOUT = 10 * 1000;
const CACHE_KEY = "weather-last-state-v2";
const CACHE_MAX_AGE = 3 * 60 * 60 * 1000;

const CITIES = [
  { name: "تهران، تهران", latitude: 35.69, longitude: 51.39 },
  { name: "شیراز، فارس", latitude: 29.59, longitude: 52.58 },
  { name: "شیروان، خراسان شمالی", latitude: 37.44, longitude: 57.93 },
  { name: "شیرگاه، مازندران", latitude: 36.30, longitude: 52.88 },
  { name: "شیرود، مازندران", latitude: 36.85, longitude: 50.79 }
];

const WEATHER = {
  0: ["Sun", "Moon stars", "آفتابی"],
  1: ["Sun", "Moon stars", "عمدتاً آفتابی"],
  2: ["Sun cloud", "Moon cloud", "نیمه‌ابری"],
  3: ["Cloud", "Moon cloud", "ابری"],
  45: ["Cloud", "Moon cloud", "مه‌آلود"],
  48: ["Cloud", "Moon cloud", "مه‌آلود"],
  51: ["Cloud little rain", "Moon cloud little rain", "نم‌نم باران"],
  53: ["Cloud mid rain(1)", "Moon cloud mid rain", "باران ملایم"],
  55: ["Cloud big rain", "Moon cloud big rain", "باران ملایم"],
  56: ["Cloud hailstone", "Moon cloud hailstone", "باران یخ‌زن"],
  57: ["Cloud hailstone", "Moon cloud hailstone", "باران یخ‌زن"],
  61: ["Cloud little rain", "Moon cloud little rain", "بارانی"],
  63: ["Cloud mid rain(1)", "Moon cloud mid rain", "بارانی"],
  65: ["Cloud big rain", "Moon cloud big rain", "باران شدید"],
  66: ["Cloud hailstone", "Moon cloud hailstone", "باران یخ‌زن"],
  67: ["Cloud hailstone", "Moon cloud hailstone", "باران یخ‌زن"],
  71: ["Cloud little snow", "Moon cloud little snow", "برفی"],
  73: ["Cloud mid snow", "Moon cloud mid snow", "برفی"],
  75: ["Big snow", "Moon cloud snow", "برف شدید"],
  77: ["Cloud snow", "Moon cloud snow", "دانه‌های برف"],
  80: ["Sun cloud little rain", "Moon cloud little rain", "رگبار باران"],
  81: ["Sun cloud mid rain", "Moon cloud mid rain", "رگبار باران"],
  82: ["Sun cloud big rain", "Moon cloud big rain", "رگبار شدید"],
  85: ["Sun cloud little snow", "Moon cloud little snow", "رگبار برف"],
  86: ["Sun cloud mid snow", "Moon cloud mid snow", "رگبار برف"],
  95: ["Cloud zap", "Moon cloud zap", "رعدوبرق"],
  96: ["Cloud angled rain zap", "Moon cloud zap", "رعدوبرق و تگرگ"],
  99: ["Cloud angled rain zap", "Moon cloud zap", "رعدوبرق و تگرگ"]
};

const UNKNOWN = ["Cloud", "Moon cloud", "نامشخص"];

const weekdayFormatter = new Intl.DateTimeFormat("fa-IR", {
  weekday: "long",
  timeZone: "UTC"
});

const dateFormatter = new Intl.DateTimeFormat("fa-IR", {
  calendar: "persian",
  weekday: "long",
  year: "numeric",
  month: "long",
  day: "numeric"
});

const storage = {
  get(key) {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },

  set(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch {}
  }
};

const savedCity = storage.get("city");
let selectedCity = CITIES.find((city) => city.name === savedCity) || CITIES[0];
let weather = null;
let activeController = null;
let lastUpdated = 0;
let clockTimer;

function formatDegree(value) {
  if (!Number.isFinite(value)) return "--°";

  const digits = String(Math.round(value)).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]);

  return `\u200E${digits}°`;
}

function iconPath(code, isNight = false) {
  const icon = (WEATHER[code] || UNKNOWN)[isNight ? 1 : 0];
  return encodeURI(`images/weather-forecast/${icon}.svg`);
}

function isNightNow() {
  const hour = new Date().getHours();
  return hour >= 18 || hour < 6;
}

function render() {
  const isNight = isNightNow();
  weatherPage.classList.toggle("night", isNight);

  let condition = "در حال دریافت اطلاعات...";

  if (weather) {
    condition = (WEATHER[weather.code] || UNKNOWN)[2];

    if (isNight) condition = condition.replace("آفتابی", "صاف");

    iconElement.src = iconPath(weather.code, isNight);
  }

  iconElement.style.visibility = weather ? "" : "hidden";

  temperatureElement.textContent = formatDegree(weather?.temperature);
  conditionElement.textContent = condition;
  maxElement.textContent = formatDegree(weather?.max);
  minElement.textContent = formatDegree(weather?.min);

  forecastElement.innerHTML = (weather?.forecast || []).map(({ date, code, min, max }) => {
    const day = weekdayFormatter.format(new Date(`${date}T12:00:00Z`));
    const small = day.replace(/\u200C/g, "") === "پنجشنبه" ? " forecast-day-small" : "";

    return `<div class="forecast-row">
      <div class="forecast-temperatures">
        <span class="forecast-temperature forecast-minimum">${formatDegree(min)} حداقل</span>
        <span class="forecast-temperature forecast-maximum">${formatDegree(max)} حداکثر</span>
      </div>
      <div class="forecast-weather-icon"><img src="${iconPath(code)}" alt=""></div>
      <span class="forecast-day${small}">${day}</span>
    </div>`;
  }).join('<div class="forecast-divider"></div>');
}

async function loadWeather(city = selectedCity) {
  activeController?.abort();

  const controller = new AbortController();
  activeController = controller;

  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT);

  selectedCity = city;
  storage.set("city", city.name);

  if (!isSearchOpen()) searchInput.value = city.name;

  if (weather?.city !== city.name) {
    weather = null;
    render();
  }

  weatherPage.classList.toggle("is-loading", !weather);
  statusElement.textContent = "";

  try {
    const params = new URLSearchParams({
      latitude: city.latitude,
      longitude: city.longitude,
      current: "temperature_2m,weather_code",
      daily: "weather_code,temperature_2m_max,temperature_2m_min",
      timezone: "auto",
      forecast_days: FORECAST_DAYS + 1
    });

    const response = await fetch(`${API_URL}?${params}`, {
      cache: "no-store",
      signal: controller.signal
    });

    if (!response.ok) throw new Error(`API Error: ${response.status}`);

    const { current, daily } = await response.json();

    if (controller !== activeController) return;

    if (!Number.isFinite(current?.temperature_2m) || !(daily?.time?.length > FORECAST_DAYS)) {
      throw new Error("Invalid weather data");
    }

    weather = {
      city: city.name,
      temperature: current.temperature_2m,
      code: current.weather_code,
      max: daily.temperature_2m_max[0],
      min: daily.temperature_2m_min[0],
      forecast: daily.time.slice(1, FORECAST_DAYS + 1).map((date, i) => ({
        date,
        code: daily.weather_code[i + 1],
        min: daily.temperature_2m_min[i + 1],
        max: daily.temperature_2m_max[i + 1]
      }))
    };

    lastUpdated = Date.now();

    render();

    storage.set(CACHE_KEY, JSON.stringify({ savedAt: lastUpdated, weather }));

  } catch (error) {
    if (controller !== activeController) return;

    console.error("Failed to load weather:", error);

    if (!weather) conditionElement.textContent = "در دسترس نیست";

    statusElement.textContent = "دریافت اطلاعات آب‌وهوا ناموفق بود. اتصال اینترنت را بررسی کنید.";

  } finally {
    clearTimeout(timeout);

    if (controller === activeController) {
      weatherPage.classList.remove("is-loading");
    }
  }
}

function restoreCache() {
  try {
    const saved = JSON.parse(storage.get(CACHE_KEY));

    if (saved?.weather?.city === selectedCity.name && Date.now() - saved.savedAt < CACHE_MAX_AGE) {
      weather = saved.weather;
    }

  } catch {}

  render();
}

const normalize = (text) =>
  text.replace(/ي/g, "ی").replace(/ك/g, "ک").replace(/\u200C/g, "").trim();

function isSearchOpen() {
  return searchWrapper.classList.contains("is-open");
}

function openSearch() {
  searchWrapper.classList.add("is-open");
  weatherPage.classList.add("is-search-open");
}

function closeSearch() {
  if (!isSearchOpen()) return;

  searchWrapper.classList.remove("is-open");
  weatherPage.classList.remove("is-search-open");

  searchInput.value = selectedCity.name;
  searchInput.blur();

  renderSuggestions();
}

function renderSuggestions(query = "") {
  const matches = CITIES.filter((city) =>
    normalize(city.name).includes(normalize(query))
  );

  suggestionsElement.replaceChildren(...matches.map((city) => {
    const button = document.createElement("button");

    button.type = "button";
    button.className = "search-suggestion";

    button.innerHTML = `<span class="search-suggestion-name">${city.name}</span>
      <svg class="search-suggestion-icon" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>
      </svg>`;

    button.addEventListener("click", (event) => {
      event.stopPropagation();
      loadWeather(city);
      closeSearch();
    });

    return button;
  }));

  if (!matches.length) {
    suggestionsElement.innerHTML = '<p class="search-empty">شهری پیدا نشد</p>';
  }
}

searchBox.addEventListener("click", openSearch);

searchInput.addEventListener("focus", () => {
  openSearch();
  setTimeout(() => searchInput.select());
});

searchInput.addEventListener("input", () => {
  openSearch();
  renderSuggestions(searchInput.value);
});

searchInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    suggestionsElement.querySelector("button")?.click();
  }
});

backButton.addEventListener("click", closeSearch);

document.addEventListener("click", (event) => {
  if (!searchWrapper.contains(event.target)) closeSearch();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeSearch();
});

function updateDate() {
  const parts = Object.fromEntries(
    dateFormatter.formatToParts(new Date()).map(({ type, value }) => [type, value])
  );

  dateElement.textContent = `${parts.weekday} ${parts.day} ${parts.month} ${parts.year}`;
}

function updatePageClock() {
  clearTimeout(clockTimer);

  updateDate();

  if (weatherPage.classList.contains("night") !== isNightNow()) {
    render();
  }

  const now = new Date();
  const nextUpdate = new Date(now);

  nextUpdate.setHours(24, 0, 0, 0);

  [6, 18].forEach((hour) => {
    const boundary = new Date(now);
    boundary.setHours(hour, 0, 0, 0);

    if (boundary > now && boundary < nextUpdate) {
      nextUpdate.setTime(boundary.getTime());
    }
  });

  clockTimer = setTimeout(
    updatePageClock,
    nextUpdate.getTime() - now.getTime() + 50
  );
}

searchInput.value = selectedCity.name;
renderSuggestions();
restoreCache();
updatePageClock();
loadWeather();

setInterval(() => {
  if (!document.hidden) loadWeather();
}, REFRESH_INTERVAL);

document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    clearTimeout(clockTimer);
    return;
  }

  updatePageClock();

  if (Date.now() - lastUpdated >= REFRESH_INTERVAL) {
    loadWeather();
  }
});

window.addEventListener("online", () => loadWeather());
