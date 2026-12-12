
/* ======================================
   WEATHER DASHBOARD - JAVASCRIPT
   Real-Time Weather API Integration
====================================== */

const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const errorMessage = document.getElementById("errorMessage");

// WEATHER CONDITIONS AND ICONS

function getWeatherInfo(code) {

    const conditions = {
        0: ["Clear Sky", "☀️"],
        1: ["Mainly Clear", "🌤️"],
        2: ["Partly Cloudy", "⛅"],
        3: ["Overcast", "☁️"],
        45: ["Foggy", "🌫️"],
        48: ["Rime Fog", "🌫️"],
        51: ["Light Drizzle", "🌦️"],
        53: ["Drizzle", "🌧️"],
        55: ["Heavy Drizzle", "🌧️"],
        56: ["Freezing Drizzle", "🌧️"],
        57: ["Heavy Freezing Drizzle", "🌧️"],
        61: ["Light Rain", "🌦️"],
        63: ["Moderate Rain", "🌧️"],
        65: ["Heavy Rain", "🌧️"],
        66: ["Freezing Rain", "🌧️"],
        67: ["Heavy Freezing Rain", "🌧️"],
        71: ["Light Snow", "🌨️"],
        73: ["Snow", "❄️"],
        75: ["Heavy Snow", "❄️"],
        77: ["Snow Grains", "❄️"],
        80: ["Rain Showers", "🌦️"],
        81: ["Moderate Showers", "🌧️"],
        82: ["Heavy Showers", "⛈️"],
        85: ["Snow Showers", "🌨️"],
        86: ["Heavy Snow Showers", "❄️"],
        95: ["Thunderstorm", "⛈️"],
        96: ["Thunderstorm with Hail", "⛈️"],
        99: ["Heavy Thunderstorm", "⛈️"]
    };

    return conditions[code] || ["Unknown Weather", "🌤️"];
}


// FORMAT LOCAL TIME RETURNED BY API

function formatTime(dateString) {

    if (!dateString) return "--:--";

    const timePart = dateString.split("T")[1];

    if (!timePart) return "--:--";

    const [hours, minutes] = timePart.split(":");

    const hour = Number(hours);
    const period = hour >= 12 ? "PM" : "AM";

    const formattedHour = hour % 12 || 12;

    return `${formattedHour}:${minutes} ${period}`;
}


// FORMAT DATE

function formatDay(dateString) {

    const date = new Date(dateString + "T12:00:00");

    return date.toLocaleDateString("en-US", {
        weekday: "short"
    });
}


// MAIN WEATHER FUNCTION

async function getWeather() {

    const city = cityInput.value.trim();

    if (!city) {
        errorMessage.textContent = "Please enter a city name.";
        return;
    }

    errorMessage.textContent = "";

    searchBtn.disabled = true;
    searchBtn.textContent = "Loading...";

    try {

        // STEP 1: FIND CITY COORDINATES

        const geoURL =
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

        const geoResponse = await fetch(geoURL);

        if (!geoResponse.ok) {
            throw new Error("City search failed. Please try again.");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("City not found. Please enter a valid city.");
        }

        const location = geoData.results[0];

        const latitude = location.latitude;
        const longitude = location.longitude;


        // STEP 2: GET WEATHER INFORMATION

        const weatherURL =
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&hourly=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset&forecast_days=7&timezone=auto`;

        const weatherResponse = await fetch(weatherURL);

        if (!weatherResponse.ok) {
            throw new Error("Weather data could not be loaded.");
        }

        const weatherData = await weatherResponse.json();

        const current = weatherData.current;
        const hourly = weatherData.hourly;
        const daily = weatherData.daily;


        // STEP 3: DISPLAY CURRENT WEATHER

        document.getElementById("cityName").textContent =
            `${location.name}, ${location.country}`;

        document.getElementById("temperature").textContent =
            Math.round(current.temperature_2m);

        document.getElementById("humidity").textContent =
            current.relative_humidity_2m + "%";

        document.getElementById("windSpeed").textContent =
            current.wind_speed_10m + " km/h";

        document.getElementById("feelsLike").textContent =
            Math.round(current.apparent_temperature) + "°C";

        const currentInfo =
            getWeatherInfo(current.weather_code);

        document.getElementById("weatherCondition").textContent =
            currentInfo[0];

        document.getElementById("weatherIcon").textContent =
            currentInfo[1];

        document.getElementById("lastUpdated").textContent =
            "Last updated: " + formatTime(current.time);


        // STEP 4: SUNRISE AND SUNSET

        document.getElementById("sunrise").textContent =
            formatTime(daily.sunrise[0]);

        document.getElementById("sunset").textContent =
            formatTime(daily.sunset[0]);


        // STEP 5: DISPLAY NEXT 24 HOURS

        const hourlyContainer =
            document.getElementById("hourlyContainer");

        hourlyContainer.innerHTML = "";

        const startIndex = hourly.time.findIndex(
            time => time >= current.time
        );

        if (startIndex === -1) {
            throw new Error("Hourly forecast is unavailable.");
        }

        const endIndex = Math.min(
            startIndex + 24,
            hourly.time.length
        );

        for (let i = startIndex; i < endIndex; i++) {

            const info =
                getWeatherInfo(hourly.weather_code[i]);

            const card = document.createElement("div");
            card.className = "hourly-card";

            const heading = document.createElement("h3");
            heading.textContent = formatTime(hourly.time[i]);

            const icon = document.createElement("div");
            icon.className = "hourly-icon";
            icon.textContent = info[1];

            const temperature = document.createElement("p");
            temperature.textContent =
                Math.round(hourly.temperature_2m[i]) + "°C";

            card.appendChild(heading);
            card.appendChild(icon);
            card.appendChild(temperature);

            hourlyContainer.appendChild(card);
        }


        // STEP 6: DISPLAY SEVEN DAY FORECAST

        const forecastContainer =
            document.getElementById("forecastContainer");

        forecastContainer.innerHTML = "";

        for (let i = 0; i < daily.time.length; i++) {

            const info =
                getWeatherInfo(daily.weather_code[i]);

            const card = document.createElement("div");
            card.className = "forecast-card";

            const heading = document.createElement("h3");
            heading.textContent = formatDay(daily.time[i]);

            const icon = document.createElement("div");
            icon.className = "forecast-icon";
            icon.textContent = info[1];

            const condition = document.createElement("p");
            condition.textContent = info[0];

            const high = document.createElement("p");
            high.textContent =
                "High: " +
                Math.round(daily.temperature_2m_max[i]) +
                "°C";

            const low = document.createElement("p");
            low.textContent =
                "Low: " +
                Math.round(daily.temperature_2m_min[i]) +
                "°C";

            card.appendChild(heading);
            card.appendChild(icon);
            card.appendChild(condition);
            card.appendChild(high);
            card.appendChild(low);

            forecastContainer.appendChild(card);
        }

        console.log("Weather dashboard updated successfully.");

    } catch (error) {

        errorMessage.textContent = error.message;

        console.error("Weather error:", error);

    } finally {

        searchBtn.disabled = false;
        searchBtn.textContent = "Search";

    }
}


// SEARCH BUTTON EVENT

searchBtn.addEventListener("click", getWeather);


// ENTER KEY EVENT

cityInput.addEventListener("keydown", function(event) {

    if (event.key === "Enter") {
        getWeather();
    }

});
