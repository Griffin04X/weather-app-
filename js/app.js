const weatherPage = document.querySelector(".weather-page");
const searchWrapper = document.querySelector(".search-wrapper");
const searchBox = document.querySelector(".search-box");
const searchInput = document.querySelector(".search-input");
const searchBackButton = document.querySelector(".search-back-button");
const searchSuggestionsContainer = document.querySelector(".search-suggestions");
const searchOverlay = document.querySelector(".search-overlay");

const weatherIconElement = document.querySelector(".weather-icon");
const temperatureElement = document.querySelector(".temperature");
const conditionElement = document.querySelector(".condition");

const temperatureMaxValue = document.querySelector(
  ".temperature-item.maximum span"
);

const temperatureMinValue = document.querySelector(
  ".temperature-item.minimum span"
);

const forecastListElement = document.querySelector(".forecast-list");
const pageDate = document.querySelector(".page-date");

const FORECAST_ROW_COUNT = 6;
const WEATHER_REFRESH_INTERVAL = 15 * 60 * 1000;

const OPEN_METEO_API_URL = "https://api.open-meteo.com/v1/forecast";

const WEATHER_ICON_BY_CODE = {
  0: { day: "Sun.svg", night: "Moon stars.svg" },
  1: { day: "Sun.svg", night: "Moon stars.svg" },
  2: { day: "Sun cloud.svg", night: "Moon cloud.svg" },
  3: { day: "Cloud.svg", night: "Moon cloud.svg" },
  45: { day: "Cloud.svg", night: "Moon cloud.svg" },
  48: { day: "Cloud.svg", night: "Moon cloud.svg" },
  51: { day: "Cloud little rain.svg", night: "Moon cloud little rain.svg" },
  53: { day: "Cloud mid rain(1).svg", night: "Moon cloud mid rain.svg" },
  55: { day: "Cloud big rain.svg", night: "Moon cloud big rain.svg" },
  56: { day: "Cloud hailstone.svg", night: "Moon cloud hailstone.svg" },
  57: { day: "Cloud hailstone.svg", night: "Moon cloud hailstone.svg" },
  61: { day: "Cloud little rain.svg", night: "Moon cloud little rain.svg" },
  63: { day: "Cloud mid rain(1).svg", night: "Moon cloud mid rain.svg" },
  65: { day: "Cloud big rain.svg", night: "Moon cloud big rain.svg" },
  66: { day: "Cloud hailstone.svg", night: "Moon cloud hailstone.svg" },
  67: { day: "Cloud hailstone.svg", night: "Moon cloud hailstone.svg" },
  71: { day: "Cloud little snow.svg", night: "Moon cloud little snow.svg" },
  73: { day: "Cloud mid snow.svg", night: "Moon cloud mid snow.svg" },
  75: { day: "Big snow.svg", night: "Moon cloud snow.svg" },
  77: { day: "Cloud snow.svg", night: "Moon cloud snow.svg" },
  80: { day: "Sun cloud little rain.svg", night: "Moon cloud little rain.svg" },
  81: { day: "Sun cloud mid rain.svg", night: "Moon cloud mid rain.svg" },
  82: { day: "Sun cloud big rain.svg", night: "Moon cloud big rain.svg" },
  85: { day: "Sun cloud little snow.svg", night: "Moon cloud little snow.svg" },
  86: { day: "Sun cloud mid snow.svg", night: "Moon cloud mid snow.svg" },
  95: { day: "Cloud zap.svg", night: "Moon cloud zap.svg" },
  96: { day: "Cloud angled rain zap.svg", night: "Moon cloud zap.svg" },
  99: { day: "Cloud angled rain zap.svg", night: "Moon cloud zap.svg" }
};

let weatherRefreshIntervalId = null;
let persianDateTimeoutId = null;
let weatherRequestId = 0;

// City coordinates

const citySuggestions = [
  {
    name: "تهران، تهران",
    latitude: 35.69,
    longitude: 51.39
  },
  {
    name: "شیراز، فارس",
    latitude: 29.59,
    longitude: 52.58
  },
  {
    name: "شیروان، خراسان شمالی",
    latitude: 37.44,
    longitude: 57.93
  },
  {
    name: "شیرگاه، مازندران",
    latitude: 36.64,
    longitude: 53.52
  },
  {
    name: "شیرود، مازندران",
    latitude: 36.45,
    longitude: 53.22
  }
];

// Weather data received from API

let savedCity = null;

try {
  savedCity = localStorage.getItem("city");
} catch (error) {
  console.warn("Could not read the saved city from local storage:", error);
}

const initialCityName =
  citySuggestions.some((city) => city.name === savedCity)
    ? savedCity
    : "تهران، تهران";

const weather = {
  city: initialCityName,

  temperature: null,
  condition: "در حال دریافت اطلاعات...",

  temperatureMaximum: null,
  temperatureMinimum: null,

  weatherCode: null,

  isDay: null,
  timezone: "Asia/Tehran",

  forecast: []
};

// Persian digits

function toPersianDigits(value) {
  const persianDigits = [
    "۰", "۱", "۲", "۳", "۴",
    "۵", "۶", "۷", "۸", "۹"
  ];

  return String(value).replace(/\d/g, (digit) => {
    return persianDigits[Number(digit)];
  });
}

function formatDegree(value) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) {
    return "--°";
  }

  return `${toPersianDigits(Math.round(value))}°`;
}

// WMO weather code to Persian condition

function getWeatherCondition(code, isDay = true) {
  switch (code) {
    case 0:
      return isDay ? "آفتابی" : "صاف";

    case 1:
      return isDay ? "عمدتاً آفتابی" : "عمدتاً صاف";

    case 2:
      return "نیمه‌ابری";

    case 3:
      return "ابری";

    case 45:
    case 48:
      return "مه‌آلود";

    case 51:
      return "نم‌نم باران";

    case 53:
    case 55:
      return "باران ملایم";

    case 56:
    case 57:
      return "باران یخ‌زن";

    case 61:
    case 63:
      return "بارانی";

    case 65:
      return "باران شدید";

    case 66:
    case 67:
      return "باران یخ‌زن";

    case 71:
    case 73:
      return "برفی";

    case 75:
      return "برف شدید";

    case 77:
      return "دانه‌های برف";

    case 80:
    case 81:
      return "رگبار باران";

    case 82:
      return "رگبار شدید";

    case 85:
    case 86:
      return "رگبار برف";

    case 95:
      return "رعدوبرق";

    case 96:
    case 99:
      return "رعدوبرق و تگرگ";

    default:
      return "نامشخص";
  }
}

// WMO weather code to the matching day or night SVG

function getWeatherIcon(code, isNight = false) {
  const icon = WEATHER_ICON_BY_CODE[code] || WEATHER_ICON_BY_CODE[3];
  const fileName = isNight ? icon.night : icon.day;

  return `images/weather-forecast/${fileName}`;
}

function isNightTime(date = new Date()) {
  const hour = date.getHours();
  return hour >= 18 || hour < 6;
}

// Open-Meteo API request

async function loadCityWeather(cityName) {
  const city = citySuggestions.find((item) => {
    return item.name === cityName;
  });

  if (!city) {
    console.error("City not found:", cityName);
    return;
  }

  const requestId = ++weatherRequestId;

  weather.city = city.name;

  try {
    localStorage.setItem("city", city.name);
  } catch (error) {
    console.warn("Could not save the selected city to local storage:", error);
  }

  if (searchInput) {
    searchInput.value = city.name;
  }

  if (weatherPage) {
    weatherPage.classList.add("is-loading");
  }

  try {
    const url = new URL(OPEN_METEO_API_URL);

    url.searchParams.set("latitude", city.latitude);
    url.searchParams.set("longitude", city.longitude);

    url.searchParams.set(
      "current",
      "temperature_2m,weather_code,is_day"
    );

    url.searchParams.set(
      "daily",
      "weather_code,temperature_2m_max,temperature_2m_min"
    );

    url.searchParams.set("timezone", "auto");
    url.searchParams.set("forecast_days", "7");
    url.searchParams.set("temperature_unit", "celsius");

    const response = await fetch(url.toString(), {
      cache: "no-store"
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.status}`);
    }

    const data = await response.json();

    if (
      !data.current ||
      !data.daily ||
      !Array.isArray(data.daily.time) ||
      !Array.isArray(data.daily.weather_code) ||
      !Array.isArray(data.daily.temperature_2m_max) ||
      !Array.isArray(data.daily.temperature_2m_min)
    ) {
      throw new Error("Invalid weather data received.");
    }

    // Ignore outdated requests

    if (requestId !== weatherRequestId) {
      return;
    }

    const current = data.current;
    const daily = data.daily;

    // Current weather information

    weather.temperature = current.temperature_2m;

    weather.weatherCode = current.weather_code;

    weather.isDay = current.is_day === 1;

    weather.condition = getWeatherCondition(
      current.weather_code,
      weather.isDay
    );

    weather.timezone = data.timezone || "Asia/Tehran";

    // Today's minimum and maximum temperatures

    weather.temperatureMaximum =
      daily.temperature_2m_max[0];

    weather.temperatureMinimum =
      daily.temperature_2m_min[0];

    // Daily forecast information

    weather.forecast = daily.time
      .slice(0, FORECAST_ROW_COUNT)
      .map((date, index) => {
        const weatherCode = daily.weather_code[index];

        return {
          date: date,

          min: daily.temperature_2m_min[index],

          max: daily.temperature_2m_max[index],

          weatherCode: weatherCode,

          day: getPersianWeekday(date, weather.timezone)
        };
      });

    renderWeather();

    saveWeatherCache();

    setApiStatus("");

  } catch (error) {
    if (requestId !== weatherRequestId) {
      return;
    }

    console.error("Failed to load weather:", error);

    setApiStatus(
      "دریافت اطلاعات آب‌وهوا ناموفق بود. اتصال اینترنت را بررسی کنید."
    );

  } finally {
    if (requestId === weatherRequestId && weatherPage) {
      weatherPage.classList.remove("is-loading");
    }
  }
}

// API status message (optional HTML element)

function setApiStatus(message) {
  const statusElement = document.querySelector(".weather-status");

  if (statusElement) {
    statusElement.textContent = message;
  }
}

// Persian weekday from API date

function getPersianWeekday(dateString, timezone) {
  const date = new Date(`${dateString}T12:00:00`);

  const formatter = new Intl.DateTimeFormat("fa-IR", {
    calendar: "persian",
    weekday: "long",
    timeZone: timezone
  });

  return formatter.format(date);
}

// Create forecast row

function createForecastRowElement() {
  const rowElement = document.createElement("div");
  rowElement.className = "forecast-row";

  const temperaturesContainer = document.createElement("div");
  temperaturesContainer.className = "forecast-temperatures";

  const minTempElement = document.createElement("span");
  minTempElement.className =
    "forecast-temperature forecast-minimum";

  const maxTempElement = document.createElement("span");
  maxTempElement.className =
    "forecast-temperature forecast-maximum";

  temperaturesContainer.appendChild(minTempElement);
  temperaturesContainer.appendChild(maxTempElement);

  const iconWrapper = document.createElement("div");
  iconWrapper.className = "forecast-weather-icon";

  const iconImg = document.createElement("img");
  iconImg.alt = "";

  iconWrapper.appendChild(iconImg);

  const dayElement = document.createElement("span");
  dayElement.className = "forecast-day";

  rowElement.appendChild(temperaturesContainer);
  rowElement.appendChild(iconWrapper);
  rowElement.appendChild(dayElement);

  return rowElement;
}

// Render forecast rows

function renderForecastRows(forecastItems) {
  if (!forecastListElement) {
    return;
  }

  forecastListElement.replaceChildren();

  const itemsToRender = Array.isArray(forecastItems)
    ? forecastItems.slice(0, FORECAST_ROW_COUNT)
    : [];

  for (let i = 0; i < itemsToRender.length; i += 1) {
    const dayItem = itemsToRender[i];

    const rowElement = createForecastRowElement();

    const minTempElement = rowElement.querySelector(
      ".forecast-minimum"
    );

    const maxTempElement = rowElement.querySelector(
      ".forecast-maximum"
    );

    const iconImg = rowElement.querySelector(
      ".forecast-weather-icon img"
    );

    const dayElement = rowElement.querySelector(
      ".forecast-day"
    );

    if (minTempElement) {
      minTempElement.textContent =
        `${formatDegree(dayItem.min)} حداقل`;
    }

    if (maxTempElement) {
      maxTempElement.textContent =
        `${formatDegree(dayItem.max)} حداکثر`;
    }

    if (iconImg) {
      iconImg.src = encodeURI(
        getWeatherIcon(dayItem.weatherCode)
      );
      iconImg.alt = dayItem.day || "";
    }

    if (dayElement) {
      dayElement.textContent = dayItem.day;

      if (dayItem.day === "پنج‌شنبه") {
        dayElement.classList.add("forecast-day-small");
      }
    }

    forecastListElement.appendChild(rowElement);

    if (i < itemsToRender.length - 1) {
      const dividerElement = document.createElement("div");
      dividerElement.className = "forecast-divider";

      forecastListElement.appendChild(dividerElement);
    }
  }
}

// Render current weather

function renderWeather() {
  const nightActive =
    weather.isDay === null
      ? isNightTime()
      : !weather.isDay;

  if (weatherPage) {
    weatherPage.classList.toggle("night", nightActive);
  }

  if (searchInput) {
    searchInput.value = weather.city;
  }

  if (weatherIconElement && weather.weatherCode !== null) {
    weatherIconElement.src = encodeURI(
      getWeatherIcon(weather.weatherCode, nightActive)
    );
  }

  if (temperatureElement) {
    temperatureElement.textContent = formatDegree(
      weather.temperature
    );
  }

  if (conditionElement) {
    conditionElement.textContent = weather.condition;
  }

  if (temperatureMaxValue) {
    temperatureMaxValue.textContent = formatDegree(
      weather.temperatureMaximum
    );
  }

  if (temperatureMinValue) {
    temperatureMinValue.textContent = formatDegree(
      weather.temperatureMinimum
    );
  }

  renderForecastRows(weather.forecast);
}

// Search dropdown

function openSearchDropdown() {
  if (searchWrapper) {
    searchWrapper.classList.add("is-open");
  }

  if (weatherPage) {
    weatherPage.classList.add("is-search-open");
  }
}

function closeSearchDropdown() {
  if (searchWrapper) {
    searchWrapper.classList.remove("is-open");
  }

  if (weatherPage) {
    weatherPage.classList.remove("is-search-open");
  }
}

// City selection

function createSuggestionItem(cityItem) {
  const itemElement = document.createElement("div");
  itemElement.className = "search-suggestion";

  const nameElement = document.createElement("span");
  nameElement.className = "search-suggestion-name";
  nameElement.textContent = cityItem.name;

  const iconSvg = document.createElementNS(
    "http://www.w3.org/2000/svg",
    "svg"
  );

  iconSvg.setAttribute("class", "search-suggestion-icon");
  iconSvg.setAttribute("viewBox", "0 0 24 24");
  iconSvg.setAttribute("fill", "none");
  iconSvg.setAttribute("aria-hidden", "true");

  const pinPath = document.createElementNS(
    "http://www.w3.org/2000/svg",
    "path"
  );

  pinPath.setAttribute(
    "d",
    "M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"
  );

  const pinCircle = document.createElementNS(
    "http://www.w3.org/2000/svg",
    "circle"
  );

  pinCircle.setAttribute("cx", "12");
  pinCircle.setAttribute("cy", "10");
  pinCircle.setAttribute("r", "2.5");

  iconSvg.appendChild(pinPath);
  iconSvg.appendChild(pinCircle);

  itemElement.appendChild(nameElement);
  itemElement.appendChild(iconSvg);

  itemElement.addEventListener("click", (event) => {
    event.stopPropagation();

    loadCityWeather(cityItem.name);

    closeSearchDropdown();
  });

  return itemElement;
}

function renderSuggestions(query = "") {
  if (!searchSuggestionsContainer) {
    return;
  }

  searchSuggestionsContainer.replaceChildren();

  const matchingCities = citySuggestions.filter((city) => {
    return city.name.includes(query.trim());
  });

  for (const city of matchingCities) {
    const suggestionElement = createSuggestionItem(city);

    searchSuggestionsContainer.appendChild(suggestionElement);
  }
}

// Search event listeners

if (searchBox) {
  searchBox.addEventListener("click", (event) => {
    event.stopPropagation();

    openSearchDropdown();
  });
}

if (searchInput) {
  searchInput.addEventListener("click", (event) => {
    event.stopPropagation();

    openSearchDropdown();
  });

  searchInput.addEventListener("input", () => {
    renderSuggestions(searchInput.value);
    openSearchDropdown();
  });
}

if (searchOverlay) {
  searchOverlay.addEventListener("click", () => {
    closeSearchDropdown();
  });
}

if (searchBackButton) {
  searchBackButton.addEventListener("click", (event) => {
    event.stopPropagation();
    closeSearchDropdown();
  });
}

document.addEventListener("click", (event) => {
  if (searchWrapper && !searchWrapper.contains(event.target)) {
    closeSearchDropdown();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeSearchDropdown();
  }
});

// Remember the last weather, so on page load the page already looks
// like the final result (day/night, data) while the loading overlay is shown

const WEATHER_CACHE_KEY = "weather-last-state";
const WEATHER_CACHE_MAX_AGE = 3 * 60 * 60 * 1000;

function saveWeatherCache() {
  try {
    localStorage.setItem(
      WEATHER_CACHE_KEY,
      JSON.stringify({
        savedAt: Date.now(),
        weather: weather
      })
    );
  } catch (error) {
    // Storage may be unavailable; the page still works without it
  }
}

function restoreWeatherCache() {
  let cached = null;

  try {
    const saved = JSON.parse(localStorage.getItem(WEATHER_CACHE_KEY));

    if (saved && saved.weather && Date.now() - saved.savedAt < WEATHER_CACHE_MAX_AGE) {
      cached = saved.weather;
    }
  } catch (error) {
    cached = null;
  }

  // Same city and complete data: show the full last result right away
  if (
    cached &&
    cached.city === initialCityName &&
    cached.temperature !== null &&
    Array.isArray(cached.forecast)
  ) {
    Object.assign(weather, cached);
    renderWeather();
    return;
  }

  // Otherwise at least start with the right day/night theme
  const nightNow =
    cached && typeof cached.isDay === "boolean"
      ? !cached.isDay
      : isNightTime();

  if (weatherPage) {
    weatherPage.classList.toggle("night", nightNow);
  }
}

// Refresh weather automatically

function startWeatherScheduler() {
  if (weatherRefreshIntervalId !== null) {
    clearInterval(weatherRefreshIntervalId);
  }

  weatherRefreshIntervalId = window.setInterval(() => {
    loadCityWeather(weather.city);
  }, WEATHER_REFRESH_INTERVAL);

  loadCityWeather(initialCityName);
}

// Persian date

function getPersianDate() {
  const date = new Date();

  const formatter = new Intl.DateTimeFormat("fa-IR", {
    calendar: "persian",
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric"
  });

  const parts = formatter.formatToParts(date);

  const value = (type) => {
    return parts.find((part) => part.type === type)?.value || "";
  };

  return `${value("weekday")} ${value("day")} ${value("month")} ${value("year")}`;
}

// Update Persian date at midnight

function startPersianDateScheduler() {
  if (!pageDate) {
    return;
  }

  function updatePersianDate() {
    pageDate.textContent = getPersianDate();
  }

  function scheduleNextUpdate() {
    if (persianDateTimeoutId !== null) {
      clearTimeout(persianDateTimeoutId);
    }

    const now = new Date();

    const nextMidnight = new Date(now);

    nextMidnight.setHours(24, 0, 0, 0);

    const timeUntilMidnight =
      nextMidnight.getTime() - now.getTime();

    persianDateTimeoutId = window.setTimeout(() => {
      updatePersianDate();

      scheduleNextUpdate();
    }, timeUntilMidnight);
  }

  updatePersianDate();

  scheduleNextUpdate();

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) {
      updatePersianDate();

      scheduleNextUpdate();
    }
  });
}



renderSuggestions();

startPersianDateScheduler();

restoreWeatherCache();

startWeatherScheduler();