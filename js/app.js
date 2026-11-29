<<<<<<< HEAD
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
weather.temperature = "25°";
weather.condition = "افتابی";
weather.temperatureMaximum = "25°";
weather.temperatureMinimum = "22°";

renderWeather();
=======
>>>>>>> parent of 212012e (added-the-js-to-code-htmlUpdated)
