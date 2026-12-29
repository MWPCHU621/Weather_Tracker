const API_KEY = 'c5bc463716cbbe021b14ac41ed34c9de';

//converts city name to lat long for use in api call
export function convertCityToCoord(cityName) {
    return fetch(`https://api.openweathermap.org/geo/1.0/direct?q=${cityName}&limit=1&appid=${API_KEY}`)
        .then(res => res.json())
}

//converts zip code to lat long for use in api call
export function convertZipcodeToCoord(zipcode, country) {
    return fetch(`https://api.openweathermap.org/geo/1.0/zip?zip=${zipcode},${country}&appid=${API_KEY}`)
        .then(res => res.json())
}

//fetches the current weather and the free 5 day / 3 hour forecast for the given coordinates
export function getCityForecast(lat, long) {
    const params = `lat=${lat}&lon=${long}&units=metric&appid=${API_KEY}`;

    return Promise.all([
        fetch(`https://api.openweathermap.org/data/2.5/weather?${params}`).then(res => res.json()),
        fetch(`https://api.openweathermap.org/data/2.5/forecast?${params}`).then(res => res.json()),
    ]).then(([current, forecast]) => buildForecast(current, forecast));
}

//combines the current weather and the 3 hour forecasts into one entry per day. The first day is today.
export function buildForecast(current, forecast) {
    const SECONDS_IN_DAY = 86400;
    const NOON = SECONDS_IN_DAY / 2;

    //shifts times by the city's timezone so the forecasts are grouped by the city's days instead of UTC days.
    const toLocal = (dt) => dt + forecast.city.timezone;
    const dayOf = (dt) => Math.floor(toLocal(dt) / SECONDS_IN_DAY);
    const hoursFromNoon = (entry) => Math.abs(toLocal(entry.dt) % SECONDS_IN_DAY - NOON) / 3600;

    const today = dayOf(current.dt);
    const days = new Map([[today, [current]]]);
    forecast.list.forEach((entry) => {
        const day = dayOf(entry.dt);
        days.set(day, [...(days.get(day) || []), entry]);
    });

    const daily = [];
    days.forEach((entries, day) => {
        //the weather around noon represents the day.
        const midday = entries.reduce((a, b) => hoursFromNoon(b) < hoursFromNoon(a) ? b : a);

        //the last day can end before noon, in which case there isn't enough data to show it.
        if(day !== today && hoursFromNoon(midday) > 1.5) return;

        const rain = entries.reduce((total, entry) => total + (entry.rain?.['3h'] || 0), 0);
        daily.push({
            dt: day * SECONDS_IN_DAY + NOON,
            temp: {
                day: midday.main.temp,
                min: Math.min(...entries.map(entry => entry.main.temp_min)),
                max: Math.max(...entries.map(entry => entry.main.temp_max)),
            },
            weather: midday.weather,
            rain: Number(rain.toFixed(2)),
        });
    });

    return {
        current: {
            feels_like: current.main.feels_like,
            humidity: current.main.humidity,
            wind_speed: current.wind.speed,
            weather: current.weather,
        },
        daily,
    };
}
