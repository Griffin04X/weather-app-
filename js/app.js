const weatherPage = document.querySelector(".weather-page");
const searchWrapper = document.querySelector(".search-wrapper");
const searchBox = document.querySelector(".search-box");
const searchInput = document.querySelector(".search-input");
const searchSuggestionsContainer = document.querySelector(".search-suggestions");
const searchOverlay = document.querySelector(".search-overlay");

const weatherIconElement = document.querySelector(".weather-icon");
const temperatureElement = document.querySelector(".temperature");
const conditionElement = document.querySelector(".condition");
const temperatureMaxValue = document.querySelector(".temperature-item.maximum span");
const temperatureMinValue = document.querySelector(".temperature-item.minimum span");
const forecastListElement = document.querySelector(".forecast-list");

const FORECAST_ROW_COUNT = 6;

const NIGHT_ICON_MAP = {
  "/images/weather-forecast/Sun cloud angled rain.png":
    "/images/night-icons/Moon cloud angled rain.png"
};

const NIGHT_CONDITION_ICON_MAP = {
  "باران ملایم": "/images/night-icons/Moon cloud little rain.png",
  "آفتابی": "/images/night-icons/Moon stars.png",
  "ابری": "/images/night-icons/Moon cloud.png",
  "نیمه‌ابری": "/images/night-icons/Moon cloud.png"
};

const NIGHT_FORECAST_ICON_MAP = {
  "/images/weather-forecast/0fcc6d581c9fe6e95898193c9f435de269bd9a97.png":
    "/images/night-icons/Moon cloud little rain.png",
  "/images/weather-forecast/19ea3b4a1d0acf4dfd65de72c6b0f2a9c92cbd32.png":
    "/images/night-icons/Moon cloud mid rain.png",
  "/images/weather-forecast/29e8b8ca20a98608ad7247e9bd06193fed3da2d9.png":
    "/images/night-icons/Moon cloud snow.png",
  "/images/weather-forecast/516adad26a0e5ba7e18d83ce1687c5fd36ac7f44.png":
    "/images/night-icons/Moon cloud.png",
  "/images/weather-forecast/6c2d9227953b17aefc826f9149152747dac84ebe.png":
    "/images/night-icons/Moon stars.png",
  "/images/weather-forecast/e83bcbf037c8d12a6255507802fc305f3573589c.png":
    "/images/night-icons/Moon.png"
};

let themeIntervalId = null;

const citySuggestions = [
  {
    name: "تهران، تهران",
    condition: "باران ملایم",
    latitude: 35.69,
    longitude: 51.39
  },
  {
    name: "شیراز، فارس",
    condition: "آفتابی",
    latitude: 29.59,
    longitude: 52.58
  },
  {
    name: "شیروان، خراسان شمالی",
    condition: "ابری",
    latitude: 37.44,
    longitude: 60.83
  },
  {
    name: "شیرگاه، مازندران",
    condition: "باران ملایم",
    latitude: 36.64,
    longitude: 53.52
  },
  {
    name: "شیرود، مازندران",
    condition: "نیمه‌ابری",
    latitude: 36.45,
    longitude: 53.22
  }
];

const staticWeatherData = {
  "تهران، تهران": {
    temperature: 14,
    condition: "باران ملایم",
    temperatureMaximum: 21,
    temperatureMinimum: 17,
    icon: "/images/weather-forecast/Sun cloud angled rain.png",
    forecast: [
      { day: "چهارشنبه", min: 11, max: 18, icon: "/images/weather-forecast/0fcc6d581c9fe6e95898193c9f435de269bd9a97.png" },
      { day: "پنج‌شنبه", min: 10, max: 15, icon: "/images/weather-forecast/19ea3b4a1d0acf4dfd65de72c6b0f2a9c92cbd32.png" },
      { day: "جمعه", min: 7, max: 12, icon: "/images/weather-forecast/29e8b8ca20a98608ad7247e9bd06193fed3da2d9.png" },
      { day: "شنبه", min: 5, max: 9, icon: "/images/weather-forecast/516adad26a0e5ba7e18d83ce1687c5fd36ac7f44.png" },
      { day: "یک‌شنبه", min: 11, max: 14, icon: "/images/weather-forecast/6c2d9227953b17aefc826f9149152747dac84ebe.png" },
      { day: "دوشنبه", min: 17, max: 24, icon: "/images/weather-forecast/e83bcbf037c8d12a6255507802fc305f3573589c.png" }
    ]
  },

  "شیراز، فارس": {
    temperature: 26,
    condition: "آفتابی",
    temperatureMaximum: 31,
    temperatureMinimum: 18,
    icon: "/images/weather-forecast/Sun cloud angled rain.png",
    forecast: [
      { day: "چهارشنبه", min: 17, max: 30, icon: "/images/weather-forecast/0fcc6d581c9fe6e95898193c9f435de269bd9a97.png" },
      { day: "پنج‌شنبه", min: 18, max: 32, icon: "/images/weather-forecast/19ea3b4a1d0acf4dfd65de72c6b0f2a9c92cbd32.png" },
      { day: "جمعه", min: 16, max: 29, icon: "/images/weather-forecast/29e8b8ca20a98608ad7247e9bd06193fed3da2d9.png" },
      { day: "شنبه", min: 15, max: 28, icon: "/images/weather-forecast/516adad26a0e5ba7e18d83ce1687c5fd36ac7f44.png" },
      { day: "یک‌شنبه", min: 16, max: 30, icon: "/images/weather-forecast/6c2d9227953b17aefc826f9149152747dac84ebe.png" },
      { day: "دوشنبه", min: 18, max: 31, icon: "/images/weather-forecast/e83bcbf037c8d12a6255507802fc305f3573589c.png" }
    ]
  },

  "شیروان، خراسان شمالی": {
    temperature: 16,
    condition: "ابری",
    temperatureMaximum: 20,
    temperatureMinimum: 11,
    icon: "/images/weather-forecast/Sun cloud angled rain.png",
    forecast: [
      { day: "چهارشنبه", min: 10, max: 19, icon: "/images/weather-forecast/0fcc6d581c9fe6e95898193c9f435de269bd9a97.png" },
      { day: "پنج‌شنبه", min: 9, max: 18, icon: "/images/weather-forecast/19ea3b4a1d0acf4dfd65de72c6b0f2a9c92cbd32.png" },
      { day: "جمعه", min: 8, max: 16, icon: "/images/weather-forecast/29e8b8ca20a98608ad7247e9bd06193fed3da2d9.png" },
      { day: "شنبه", min: 9, max: 17, icon: "/images/weather-forecast/516adad26a0e5ba7e18d83ce1687c5fd36ac7f44.png" },
      { day: "یک‌شنبه", min: 11, max: 20, icon: "/images/weather-forecast/6c2d9227953b17aefc826f9149152747dac84ebe.png" },
      { day: "دوشنبه", min: 12, max: 21, icon: "/images/weather-forecast/e83bcbf037c8d12a6255507802fc305f3573589c.png" }
    ]
  },

  "شیرگاه، مازندران": {
    temperature: 18,
    condition: "باران ملایم",
    temperatureMaximum: 22,
    temperatureMinimum: 15,
    icon: "/images/weather-forecast/Sun cloud angled rain.png",
    forecast: [
      { day: "چهارشنبه", min: 15, max: 21, icon: "/images/weather-forecast/0fcc6d581c9fe6e95898193c9f435de269bd9a97.png" },
      { day: "پنج‌شنبه", min: 14, max: 20, icon: "/images/weather-forecast/19ea3b4a1d0acf4dfd65de72c6b0f2a9c92cbd32.png" },
      { day: "جمعه", min: 13, max: 19, icon: "/images/weather-forecast/29e8b8ca20a98608ad7247e9bd06193fed3da2d9.png" },
      { day: "شنبه", min: 14, max: 20, icon: "/images/weather-forecast/516adad26a0e5ba7e18d83ce1687c5fd36ac7f44.png" },
      { day: "یک‌شنبه", min: 15, max: 22, icon: "/images/weather-forecast/6c2d9227953b17aefc826f9149152747dac84ebe.png" },
      { day: "دوشنبه", min: 16, max: 23, icon: "/images/weather-forecast/e83bcbf037c8d12a6255507802fc305f3573589c.png" }
    ]
  },

  "شیرود، مازندران": {
    temperature: 20,
    condition: "نیمه‌ابری",
    temperatureMaximum: 24,
    temperatureMinimum: 16,
    icon: "/images/weather-forecast/Sun cloud angled rain.png",
    forecast: [
      { day: "چهارشنبه", min: 16, max: 23, icon: "/images/weather-forecast/0fcc6d581c9fe6e95898193c9f435de269bd9a97.png" },
      { day: "پنج‌شنبه", min: 15, max: 22, icon: "/images/weather-forecast/19ea3b4a1d0acf4dfd65de72c6b0f2a9c92cbd32.png" },
      { day: "جمعه", min: 15, max: 21, icon: "/images/weather-forecast/29e8b8ca20a98608ad7247e9bd06193fed3da2d9.png" },
      { day: "شنبه", min: 14, max: 21, icon: "/images/weather-forecast/516adad26a0e5ba7e18d83ce1687c5fd36ac7f44.png" },
      { day: "یک‌شنبه", min: 16, max: 23, icon: "/images/weather-forecast/6c2d9227953b17aefc826f9149152747dac84ebe.png" },
      { day: "دوشنبه", min: 17, max: 24, icon: "/images/weather-forecast/e83bcbf037c8d12a6255507802fc305f3573589c.png" }
    ]
  }
};

const initialCityName = searchInput && staticWeatherData[searchInput.value]
  ? searchInput.value
  : "تهران، تهران";

const weather = {
  city: initialCityName,
  temperature: staticWeatherData[initialCityName].temperature,
  condition: staticWeatherData[initialCityName].condition,
  temperatureMaximum: staticWeatherData[initialCityName].temperatureMaximum,
  temperatureMinimum: staticWeatherData[initialCityName].temperatureMinimum,
  icon: staticWeatherData[initialCityName].icon,
  forecast: staticWeatherData[initialCityName].forecast.slice(0, FORECAST_ROW_COUNT)
};

function isNightTime(date = new Date()) {
  const hour = date.getHours();
  return hour >= 18 || hour < 6;
}

function resolveWeatherIcon(dayIcon, isNight = isNightTime(), condition = weather.condition) {
  if (!dayIcon || !isNight) {
    return dayIcon;
  }

  if (condition && NIGHT_CONDITION_ICON_MAP[condition]) {
    return NIGHT_CONDITION_ICON_MAP[condition];
  }

  return NIGHT_ICON_MAP[dayIcon] || dayIcon;
}

function resolveForecastIcon(dayIcon, isNight = isNightTime()) {
  if (!dayIcon || !isNight) {
    return dayIcon;
  }

  return NIGHT_FORECAST_ICON_MAP[dayIcon] || dayIcon;
}

function applyThemeBySystemTime() {
  const nightActive = isNightTime();

  if (weatherPage) {
    weatherPage.classList.toggle("night", nightActive);
  }

  if (weatherIconElement && weather.icon) {
    const resolvedSrc = resolveWeatherIcon(weather.icon, nightActive, weather.condition);
    weatherIconElement.src = encodeURI(resolvedSrc);
  }
}

function startThemeScheduler() {
  applyThemeBySystemTime();

  if (themeIntervalId !== null) {
    clearInterval(themeIntervalId);
  }

  themeIntervalId = window.setInterval(() => {
    renderWeather();
  }, 60 * 60 * 1000);
}

function toPersianDigits(value) {
  const persianDigits = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
  return String(value).replace(/\d/g, (digit) => persianDigits[Number(digit)]);
}

function formatDegree(value) {
  return `${toPersianDigits(value)}°`;
}

function selectCityWeather(cityName, fallbackCondition) {
  const cityData = staticWeatherData[cityName];

  if (cityData) {
    weather.city = cityName;
    weather.condition = cityData.condition;
    weather.temperatureMinimum = cityData.temperatureMinimum;
    weather.temperatureMaximum = cityData.temperatureMaximum;
    weather.temperature = cityData.temperature;
    weather.icon = cityData.icon;
    weather.forecast = cityData.forecast.slice(0, FORECAST_ROW_COUNT);
    return;
  }

  const defaultData = staticWeatherData[initialCityName];

  weather.city = cityName;
  weather.condition = fallbackCondition || defaultData.condition;
  weather.temperatureMinimum = defaultData.temperatureMinimum;
  weather.temperatureMaximum = defaultData.temperatureMaximum;
  weather.temperature = defaultData.temperature;
  weather.icon = defaultData.icon;
  weather.forecast = defaultData.forecast.slice(0, FORECAST_ROW_COUNT);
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

  const nightActive = isNightTime();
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
      const resolvedSrc = resolveForecastIcon(dayItem.icon, nightActive);
      iconImg.src = encodeURI(resolvedSrc);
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
  const nightActive = isNightTime();

  if (weatherPage) {
    weatherPage.classList.toggle("night", nightActive);
  }

  if (searchInput) {
    searchInput.value = weather.city;
  }

  if (weatherIconElement && weather.icon) {
    const resolvedSrc = resolveWeatherIcon(weather.icon, nightActive, weather.condition);
    weatherIconElement.src = encodeURI(resolvedSrc);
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
    selectCityWeather(cityItem.name, cityItem.condition);
    renderWeather();
    closeSearchDropdown();
  });

  return itemElement;
}

function renderSuggestions() {
  if (!searchSuggestionsContainer) {
    return;
  }

  searchSuggestionsContainer.innerHTML = "";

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
renderWeather();
startThemeScheduler();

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
  const value = (type) => parts.find((part) => part.type === type).value;

  return `${value("weekday")} ${value("day")} ${value("month")} ${value("year")}`;
}

const pageDate = document.querySelector(".page-date");
pageDate.textContent = getPersianDate();
