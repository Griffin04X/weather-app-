const weatherPage = document.querySelector(".weather-page");
const searchWrapper = document.querySelector(".search-wrapper");
const searchBox = document.querySelector(".search-box");
const searchInput = document.querySelector(".search-input");
const searchSuggestionsContainer = document.querySelector(".search-suggestions");
const searchOverlay = document.querySelector(".search-overlay");

const temperatureElement = document.querySelector(".temperature");
const conditionElement = document.querySelector(".condition");
const temperatureMaxValue = document.querySelector(".temperature-item.maximum span");
const temperatureMinValue = document.querySelector(".temperature-item.minimum span");

const forecastMinElements = document.querySelectorAll(".forecast-minimum");
const forecastMaxElements = document.querySelectorAll(".forecast-maximum");

const citySuggestions = [
  { name: "شیراز، فارس", condition: "آفتابی" },
  { name: "شیروان، خراسان شمالی", condition: "ابری" },
  { name: "شیرگاه، مازندران", condition: "باران ملایم" },
  { name: "شیرود، مازندران", condition: "نیمه‌ابری" }
];

const weather = {
  city: searchInput ? searchInput.value : "تهران، تهران",
  temperature: 14,
  condition: "باران ملایم",
  temperatureMaximum: 21,
  temperatureMinimum: 17,
  forecast: []
};

function toPersianDigits(value) {
  const persianDigits = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
  return String(value).replace(/\d/g, (digit) => persianDigits[Number(digit)]);
}

function formatDegree(value) {
  return `${toPersianDigits(value)}°`;
}

function getRandomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function generateRandomWeather(cityName, conditionText) {
  const minTemp = getRandomInt(4, 18);
  const maxTemp = getRandomInt(minTemp + 3, minTemp + 10);
  const currentTemp = getRandomInt(minTemp, maxTemp);

  const dailyForecast = [];

  for (let i = 0; i < forecastMinElements.length; i += 1) {
    const dayMin = getRandomInt(3, 17);
    const dayMax = getRandomInt(dayMin + 3, dayMin + 9);
    dailyForecast.push({
      min: dayMin,
      max: dayMax
    });
  }

  weather.city = cityName;
  weather.condition = conditionText;
  weather.temperatureMinimum = minTemp;
  weather.temperatureMaximum = maxTemp;
  weather.temperature = currentTemp;
  weather.forecast = dailyForecast;
}

function renderWeather() {
  if (searchInput) {
    searchInput.value = weather.city;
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

  for (let i = 0; i < weather.forecast.length; i += 1) {
    if (forecastMinElements[i]) {
      forecastMinElements[i].textContent = `${formatDegree(weather.forecast[i].min)} حداقل`;
    }

    if (forecastMaxElements[i]) {
      forecastMaxElements[i].textContent = `${formatDegree(weather.forecast[i].max)} حداکثر`;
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
    generateRandomWeather(cityItem.name, cityItem.condition);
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