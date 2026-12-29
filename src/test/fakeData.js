const HOUR = 3600;

// Aug 14 2021 6pm UTC, which is 2pm in Toronto.
const START = 1628964000;

export const fakeCurrentWeather = {
    dt: START,
    main: { temp: 24.32, feels_like: 23.85, temp_min: 23.1, temp_max: 24.81, humidity: 38 },
    wind: { speed: 0.45 },
    weather: [{ main: "Clouds", description: "few clouds" }],
};

// 40 forecasts, 3 hours apart. The temperature is the number of the forecast, and it only rains in the first two.
export const fakeForecast = {
    city: { timezone: -4 * HOUR },
    list: Array.from({ length: 40 }, (_, i) => ({
        dt: START + (i + 1) * 3 * HOUR,
        main: { temp: i, temp_min: i, temp_max: i },
        weather: [{ main: i < 8 ? "Rain" : "Clear" }],
        ...(i < 2 && { rain: { "3h": 1.1 } }),
    })),
};
