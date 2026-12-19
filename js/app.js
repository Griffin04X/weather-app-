const weatherPage = document.querySelector(".weather-page");
const searchWrapper = document.querySelector(".search-wrapper");
const searchBox = document.querySelector(".search-box");
const searchInput = document.querySelector(".search-input");
const searchSuggestionsContainer = document.querySelector(".search-suggestions");
const searchOverlay = document.querySelector(".search-overlay");

const currentWeatherSection = document.querySelector(".current-weather");
const weatherContentElement = document.querySelector(".weather-content");
const weatherIconElement = document.querySelector(".weather-icon");
const temperatureElement = document.querySelector(".temperature");
const conditionElement = document.querySelector(".condition");
const temperatureMaxValue = document.querySelector(".temperature-item.maximum span");
const temperatureMinValue = document.querySelector(".temperature-item.minimum span");
const forecastListElement = document.querySelector(".forecast-list");

const FORECAST_ROW_COUNT = 6;
const OPEN_METEO_BASE_URL = "https://api.open-meteo.com/v1/forecast";

const DEFAULT_CURRENT_ICON = "/images/Sun cloud angled rain.png";
const FORECAST_ICONS = {
  clear: "/images/weather-forecast/e83bcbf037c8d12a6255507802fc305f3573589c.png",
  partlyCloudy: "/images/weather-forecast/0fcc6d581c9fe6e95898193c9f435de269bd9a97.png",
  cloudy: "/images/weather-forecast/516adad26a0e5ba7e18d83ce1687c5fd36ac7f44.png",
  fog: "/images/weather-forecast/6c2d9227953b17aefc826f9149152747dac84ebe.png",
  rain: "/images/weather-forecast/19ea3b4a1d0acf4dfd65de72c6b0f2a9c92cbd32.png",
  snow: "/images/weather-forecast/29e8b8ca20a98608ad7247e9bd06193fed3da2d9.png",
  thunderstorm: "/images/weather-forecast/19ea3b4a1d0acf4dfd65de72c6b0f2a9c92cbd32.png",
  unknown: "/images/weather-forecast/0fcc6d581c9fe6e95898193c9f435de269bd9a97.png"
};

const citySuggestions = [
  {
    name: "تهران، تهران",
    latitude: 35.6892,
    longitude: 51.389
  },
  {
    name: "شیراز، فارس",
    latitude: 29.59,
    longitude: 52.58
  },
  {
    name: "شیروان، خراسان شمالی",
    latitude: 37.44,
    longitude: 60.83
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

const weather = {
  city: "تهران، تهران",
  temperature: null,
  condition: "",
  temperatureMaximum: null,
  temperatureMinimum: null,
  icon: DEFAULT_CURRENT_ICON,
  forecast: []
};

let activeRequestController = null;
let errorBannerElement = null;

function ensureErrorBanner() {
  if (errorBannerElement || !currentWeatherSection) {
    return errorBannerElement;
  }

  const banner = document.createElement("div");
  banner.className = "weather-error-banner";
  banner.setAttribute("role", "alert");
  banner.setAttribute("aria-live", "assertive");
  banner.style.display = "none";
  banner.style.marginTop = "12px";
  banner.style.padding = "10px 16px";
  banner.style.borderRadius = "12px";
  banner.style.background = "rgba(0, 0, 0, 0.28)";
  banner.style.color = "#FFFFFF";
  banner.style.fontSize = "15px";
  banner.style.textAlign = "center";

  currentWeatherSection.appendChild(banner);
  errorBannerElement = banner;
  return errorBannerElement;
}

function setLoadingState(isLoading) {
  if (weatherPage) {
    weatherPage.classList.toggle("is-loading", isLoading);
  }

  if (weatherContentElement) {
    weatherContentElement.setAttribute("aria-busy", String(isLoading));
  }
}

function resetWeatherDisplayOnError(conditionText) {
  if (temperatureElement) {
    temperatureElement.textContent = "—";
  }
  if (conditionElement) {
    conditionElement.textContent = conditionText;
  }
  if (temperatureMaxValue) {
    temperatureMaxValue.textContent = "—";
  }
  if (temperatureMinValue) {
    temperatureMinValue.textContent = "—";
  }
  if (forecastListElement) {
    forecastListElement.replaceChildren();
  }
}

function showErrorState(message) {
  const banner = ensureErrorBanner();
  setLoadingState(false);

  if (banner) {
    banner.textContent = message;
    banner.style.display = "block";
  }

  resetWeatherDisplayOnError("خطا در دریافت");
}

function clearErrorState() {
  const banner = ensureErrorBanner();
  if (banner) {
    banner.textContent = "";
    banner.style.display = "none";
  }
}

function toPersianDigits(value) {
  const persianDigits = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
  return String(value).replace(/\d/g, (digit) => persianDigits[Number(digit)]);
}

function formatDegree(value) {
  if (typeof value !== "number" || Number.isNaN(value)) {
    return "—";
  }
  return `${toPersianDigits(Math.round(value))}°`;
}


function getWmoWeatherMeta(code) {
  const numericCode = Number(code);

  if (numericCode === 0) {
    return {
      condition: "هوای صاف",
      currentIcon: FORECAST_ICONS.clear,
      forecastIcon: FORECAST_ICONS.clear
    };
  }

  if (numericCode === 1) {
    return {
      condition: "کمی ابری",
      currentIcon: FORECAST_ICONS.partlyCloudy,
      forecastIcon: FORECAST_ICONS.partlyCloudy
    };
  }

  if (numericCode === 2) {
    return {
      condition: "نیمه‌ابری",
      currentIcon: FORECAST_ICONS.partlyCloudy,
      forecastIcon: FORECAST_ICONS.partlyCloudy
    };
  }

  if (numericCode === 3) {
    return {
      condition: "ابری",
      currentIcon: FORECAST_ICONS.cloudy,
      forecastIcon: FORECAST_ICONS.cloudy
    };
  }

  if (numericCode === 45 || numericCode === 48) {
    return {
      condition: "مه‌آلود",
      currentIcon: FORECAST_ICONS.fog,
      forecastIcon: FORECAST_ICONS.fog
    };
  }

  if (
    numericCode === 51 ||
    numericCode === 53 ||
    numericCode === 55 ||
    numericCode === 56 ||
    numericCode === 57
  ) {
    return {
      condition: "باران نم‌نم",
      currentIcon: FORECAST_ICONS.rain,
      forecastIcon: FORECAST_ICONS.rain
    };
  }

  if (
    numericCode === 61 ||
    numericCode === 63 ||
    numericCode === 66 ||
    numericCode === 80 ||
    numericCode === 81
  ) {
    return {
      condition: numericCode === 80 || numericCode === 81 ? "رگبار" : "بارندگی",
      currentIcon: FORECAST_ICONS.rain,
      forecastIcon: FORECAST_ICONS.rain
    };
  }

  if (numericCode === 65 || numericCode === 67 || numericCode === 82) {
    return {
      condition: "باران شدید",
      currentIcon: FORECAST_ICONS.rain,
      forecastIcon: FORECAST_ICONS.rain
    };
  }

  if (
    numericCode === 71 ||
    numericCode === 73 ||
    numericCode === 75 ||
    numericCode === 77 ||
    numericCode === 85 ||
    numericCode === 86
  ) {
    return {
      condition: "برف",
      currentIcon: FORECAST_ICONS.snow,
      forecastIcon: FORECAST_ICONS.snow
    };
  }

  if (numericCode === 95 || numericCode === 96 || numericCode === 99) {
    return {
      condition: "رعدوبرق",
      currentIcon: FORECAST_ICONS.thunderstorm,
      forecastIcon: FORECAST_ICONS.thunderstorm
    };
  }

  return {
    condition: "نامشخص",
    currentIcon: FORECAST_ICONS.unknown,
    forecastIcon: FORECAST_ICONS.unknown
  };
}


function getPersianWeekdayFromIsoDate(isoDateStr) {
  if (typeof isoDateStr !== "string") {
    return "";
  }

  const parts = isoDateStr.split("-").map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) {
    return "";
  }

  const [year, month, day] = parts;
  const utcDate = new Date(Date.UTC(year, month - 1, day));

  return new Intl.DateTimeFormat("fa-IR", {
    weekday: "long",
    timeZone: "UTC"
  }).format(utcDate);
}

function findCityByName(cityName) {
  if (!cityName) {
    return null;
  }

  const normalized = cityName.trim();
  return citySuggestions.find((city) => city.name === normalized) || null;
}

function buildOpenMeteoUrl(latitude, longitude) {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: "temperature_2m,weather_code",
    daily: "weather_code,temperature_2m_min,temperature_2m_max",
    forecast_days: "7",
    timezone: "auto"
  });

  return `${OPEN_METEO_BASE_URL}?${params.toString()}`;
}

function validateApiPayload(data) {
  if (!data || typeof data !== "object") {
    return false;
  }

  const current = data.current;
  const daily = data.daily;

  if (
    !current ||
    typeof current.temperature_2m !== "number" ||
    typeof current.weather_code !== "number"
  ) {
    return false;
  }

  if (
    !daily ||
    !Array.isArray(daily.time) ||
    !Array.isArray(daily.weather_code) ||
    !Array.isArray(daily.temperature_2m_min) ||
    !Array.isArray(daily.temperature_2m_max)
  ) {
    return false;
  }

  const minLength = Math.min(
    daily.time.length,
    daily.weather_code.length,
    daily.temperature_2m_min.length,
    daily.temperature_2m_max.length
  );

  return minLength >= 7;
}

function mapApiDataToWeatherState(cityName, data) {
  const currentMeta = getWmoWeatherMeta(data.current.weather_code);
  const daily = data.daily;

  const forecastItems = [];
  for (let i = 1; i <= FORECAST_ROW_COUNT; i += 1) {
    const dayMeta = getWmoWeatherMeta(daily.weather_code[i]);
    forecastItems.push({
      day: getPersianWeekdayFromIsoDate(daily.time[i]),
      min: daily.temperature_2m_min[i],
      max: daily.temperature_2m_max[i],
      icon: dayMeta.forecastIcon
    });
  }

  return {
    city: cityName,
    temperature: data.current.temperature_2m,
    condition: currentMeta.condition,
    temperatureMaximum: daily.temperature_2m_max[0],
    temperatureMinimum: daily.temperature_2m_min[0],
    icon: currentMeta.currentIcon,
    forecast: forecastItems
  };
}

function createForecastRowElement() {
  const rowElement = document.createElement("div");
  rowElement.className = "forecast-row";

  const temperaturesContainer = document.createElement("div");
  temperaturesContainer.className = "forecast-temperatures";

  const minTempElement = document.createElement("span");
  minTempElement.className = "forecast-temperature forecast-minimum";

  const maxTempElement = document.createElement("span");
  maxTempElement.className = "forecast-temperature forecast-maximum";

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

    const minTempElement = rowElement.querySelector(".forecast-minimum");
    const maxTempElement = rowElement.querySelector(".forecast-maximum");
    const iconImg = rowElement.querySelector(".forecast-weather-icon img");
    const dayElement = rowElement.querySelector(".forecast-day");

    if (minTempElement) {
      minTempElement.textContent = `${formatDegree(dayItem.min)} حداقل`;
    }

    if (maxTempElement) {
      maxTempElement.textContent = `${formatDegree(dayItem.max)} حداکثر`;
    }

    if (iconImg) {
      iconImg.src = dayItem.icon;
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

function renderWeather() {
  if (searchInput) {
    searchInput.value = weather.city;
  }

  if (weatherIconElement && weather.icon) {
    weatherIconElement.src = weather.icon;
  }

  if (temperatureElement) {
    temperatureElement.textContent = formatDegree(weather.temperature);
  }

  if (conditionElement) {
    conditionElement.textContent = weather.condition;
  }

  if (temperatureMaxValue) {
    temperatureMaxValue.textContent = formatDegree(weather.temperatureMaximum);
  }

  if (temperatureMinValue) {
    temperatureMinValue.textContent = formatDegree(weather.temperatureMinimum);
  }

  renderForecastRows(weather.forecast);
}

async function fetchAndApplyCityWeather(cityItem) {
  if (
    !cityItem ||
    typeof cityItem.latitude !== "number" ||
    typeof cityItem.longitude !== "number"
  ) {
    showErrorState("مختصات جغرافیایی شهر انتخاب‌شده معتبر نیست.");
    return;
  }

  if (activeRequestController) {
    activeRequestController.abort();
  }

  const controller = new AbortController();
  activeRequestController = controller;

  weather.city = cityItem.name;
  if (searchInput) {
    searchInput.value = cityItem.name;
  }

  clearErrorState();
  setLoadingState(true);

  try {
    const url = buildOpenMeteoUrl(cityItem.latitude, cityItem.longitude);
    const response = await fetch(url, { signal: controller.signal });

    if (!response.ok) {
      throw new Error(`HTTP_${response.status}`);
    }

    const data = await response.json();

    if (controller.signal.aborted) {
      return;
    }

    if (!validateApiPayload(data)) {
      throw new Error("INVALID_PAYLOAD");
    }

    const mapped = mapApiDataToWeatherState(cityItem.name, data);
    weather.city = mapped.city;
    weather.temperature = mapped.temperature;
    weather.condition = mapped.condition;
    weather.temperatureMaximum = mapped.temperatureMaximum;
    weather.temperatureMinimum = mapped.temperatureMinimum;
    weather.icon = mapped.icon;
    weather.forecast = mapped.forecast;

    clearErrorState();
    renderWeather();
  } catch (error) {
    if (error && error.name === "AbortError") {
      return;
    }

    if (controller.signal.aborted) {
      return;
    }

    showErrorState(
      "دریافت اطلاعات آب‌وهوا با خطا مواجه شد. لطفاً اتصال اینترنت را بررسی کرده و دوباره تلاش کنید."
    );
  } finally {
    if (activeRequestController === controller) {
      activeRequestController = null;
      setLoadingState(false);
    }
  }
}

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

function createSuggestionItem(cityItem) {
  const itemElement = document.createElement("div");
  itemElement.className = "search-suggestion";

  const nameElement = document.createElement("span");
  nameElement.className = "search-suggestion-name";
  nameElement.textContent = cityItem.name;

  const iconSvg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  iconSvg.setAttribute("class", "search-suggestion-icon");
  iconSvg.setAttribute("viewBox", "0 0 24 24");
  iconSvg.setAttribute("fill", "none");
  iconSvg.setAttribute("aria-hidden", "true");

  const pinPath = document.createElementNS("http://www.w3.org/2000/svg", "path");
  pinPath.setAttribute("d", "M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z");

  const pinCircle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
  pinCircle.setAttribute("cx", "12");
  pinCircle.setAttribute("cy", "10");
  pinCircle.setAttribute("r", "2.5");

  iconSvg.appendChild(pinPath);
  iconSvg.appendChild(pinCircle);

  itemElement.appendChild(nameElement);
  itemElement.appendChild(iconSvg);

  itemElement.addEventListener("click", (event) => {
    event.stopPropagation();
    closeSearchDropdown();
    fetchAndApplyCityWeather(cityItem);
  });

  return itemElement;
}

function renderSuggestions() {
  if (!searchSuggestionsContainer) {
    return;
  }

  searchSuggestionsContainer.replaceChildren();

  for (const city of citySuggestions) {
    const suggestionEl = createSuggestionItem(city);
    searchSuggestionsContainer.appendChild(suggestionEl);
  }
}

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
}

if (searchOverlay) {
  searchOverlay.addEventListener("click", () => {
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

renderSuggestions();

const initialCity =
  findCityByName(searchInput && searchInput.value) || citySuggestions[0];

if (initialCity) {
  fetchAndApplyCityWeather(initialCity);
}