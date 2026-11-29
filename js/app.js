const temperatureElement = document.querySelector(".temperature");

const conditionElement = document.querySelector(".condition");

const temperatureMaxValue = document.querySelector(".temperature-item.maximum span");

const temperatureMinValue = document.querySelector(".temperature-item.minimum span");

const weather = {
  temperature: "14°",
  condition: "باران ملایم",
  temperatureMaximum: "21°",
  temperatureMinimum: "17°"
};

function renderWeather() {

temperatureElement.textContent = weather.temperature

conditionElement.textContent = weather.condition

temperatureMaxValue.textContent = weather.temperatureMaximum;

temperatureMinValue.textContent = weather.temperatureMinimum

}
weather.temperature = "26°";
weather.condition = "آفتابی";
weather.temperatureMaximum = "28°";
weather.temperatureMinimum = "23°";

renderWeather();