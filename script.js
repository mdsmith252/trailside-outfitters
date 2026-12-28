
// ==============================
// WEATHER API SETUP
// ==============================

const weatherForm = document.getElementById("weather-form");
const cityInput = document.getElementById("city-input");
const weatherButton = document.getElementById("weather-btn");
const weatherResult = document.getElementById("weather-result");


// Convert weather codes into readable descriptions

function getWeatherCondition(code) {

    if (code === 0) return "Clear skies";
    if (code === 1) return "Mainly clear";
    if (code === 2) return "Partly cloudy";
    if (code === 3) return "Overcast";

    if ([45, 48].includes(code)) {
        return "Foggy";
    }

    if ([51, 53, 55, 56, 57].includes(code)) {
        return "Drizzle";
    }

    if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) {
        return "Rain";
    }

    if ([71, 73, 75, 77, 85, 86].includes(code)) {
        return "Snow";
    }

    if ([95, 96, 99].includes(code)) {
        return "Thunderstorms";
    }

    return "Unknown conditions";
}


// Provide a packing tip based on weather conditions

function getPackingTip(temperature, code, windSpeed) {

    if ([95, 96, 99].includes(code)) {
        return "Thunderstorms reported. Postpone your outdoor adventure and check local alerts.";
    }

    if ([56, 57, 66, 67].includes(code)) {
        return "Freezing precipitation reported. Consider postponing your trip.";
    }

    if (windSpeed >= 40) {
        return "Strong winds reported. Check local advisories before heading outdoors.";
    }

    if (temperature <= 0) {
        return "Pack insulated clothing, gloves, and appropriate winter footwear.";
    }

    if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(code)) {
        return "Bring a waterproof jacket and suitable footwear.";
    }

    if (temperature >= 28) {
        return "Pack extra water, sunscreen, and lightweight clothing.";
    }

    if (temperature < 15) {
        return "Bring a warm jacket and dress in layers.";
    }

    return "Pack plenty of water, comfortable footwear, and your trail essentials.";
}

// ==============================
// FETCH LIVE WEATHER DATA
// ==============================

async function getTrailWeather(event) {

    event.preventDefault();

    const city = cityInput.value.trim();

    weatherResult.classList.remove("error");

    if (!city) {
        weatherResult.textContent = "Please enter a city name.";
        weatherResult.classList.add("error");
        return;
    }

    weatherButton.disabled = true;
    weatherButton.textContent = "Loading...";

    weatherResult.textContent = "Loading trail info...";

    try {

        // Step 1: Find the city's coordinates

        const locationURL =
            "https://geocoding-api.open-meteo.com/v1/search?name=" +
            encodeURIComponent(city) +
            "&count=1&language=en&format=json";

        const locationResponse = await fetch(locationURL);

        if (!locationResponse.ok) {
            throw new Error("Unable to search for the city.");
        }

        const locationData = await locationResponse.json();

        if (!locationData.results || locationData.results.length === 0) {
            throw new Error("City not found. Please check the spelling and try again.");
        }

        const location = locationData.results[0];

        const latitude = location.latitude;
        const longitude = location.longitude;


        // Step 2: Request current weather conditions

        const weatherURL =
            "https://api.open-meteo.com/v1/forecast?latitude=" +
            latitude +
            "&longitude=" +
            longitude +
            "&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m" +
            "&timezone=auto";

        const weatherResponse = await fetch(weatherURL);

        if (!weatherResponse.ok) {
            throw new Error("Unable to retrieve weather information.");
        }

        const weatherData = await weatherResponse.json();

        const current = weatherData.current;

        if (!current) {
            throw new Error("Weather information is currently unavailable.");
        }

        const temperature = current.temperature_2m;
        const humidity = current.relative_humidity_2m;
        const windSpeed = current.wind_speed_10m;
        const weatherCode = current.weather_code;

        const fahrenheit = Math.round((temperature * 9 / 5) + 32);

        const condition = getWeatherCondition(weatherCode);

        const packingTip = getPackingTip(
            temperature,
            weatherCode,
            windSpeed
        );


        // Step 3: Display the weather results

        weatherResult.innerHTML = `
            <h3 id="weather-location"></h3>

            <p class="weather-temperature">
                ${temperature}°C / ${fahrenheit}°F
            </p>

            <p>${condition}</p>

            <div class="weather-details">

                <div>
                    <strong>Humidity</strong>
                    <p>${humidity}%</p>
                </div>

                <div>
                    <strong>Wind Speed</strong>
                    <p>${windSpeed} km/h</p>
                </div>

            </div>

            <div class="weather-tip">
                <strong>Packing Tip:</strong>
                <p>${packingTip}</p>
            </div>
        `;

        const locationName = [
            location.name,
            location.admin1,
            location.country
        ].filter(Boolean).join(", ");

        document.getElementById("weather-location").textContent =
            locationName;

    } catch (error) {

        weatherResult.classList.add("error");

        weatherResult.textContent =
            error.message === "Failed to fetch"
                ? "Unable to connect to the weather service. Check your internet connection and try again."
                : error.message;

        console.error("Weather API error:", error);

    } finally {

        weatherButton.disabled = false;
        weatherButton.textContent = "Check Weather";

    }

}

weatherForm.addEventListener("submit", getTrailWeather);

// ==============================
// CONTACT FORM
// ==============================

const contactForm = document.getElementById("contact-form");
const formStatus = document.getElementById("form-status");

contactForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const customerName =
        document.getElementById("name").value.trim();

    formStatus.textContent =
        "Thank you, " + customerName +
        "! Your message has been submitted successfully (demo).";

    contactForm.reset();

});

// ==============================
// MOBILE NAVIGATION
// ==============================

const menuToggle = document.getElementById("menu-toggle");
const navLinks = document.getElementById("nav-links");

menuToggle.addEventListener("click", function() {

    navLinks.classList.toggle("open");

    const isOpen = navLinks.classList.contains("open");

    menuToggle.setAttribute("aria-expanded", isOpen);

});


// Close the mobile menu after selecting a link

const navigationItems =
    document.querySelectorAll(".nav-links a");

navigationItems.forEach(function(link) {

    link.addEventListener("click", function() {

        navLinks.classList.remove("open");

        menuToggle.setAttribute("aria-expanded", "false");

    });

});
