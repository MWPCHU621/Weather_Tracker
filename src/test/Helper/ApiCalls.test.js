import { buildForecast } from '../../Helper/ApiCalls';
import { fakeCurrentWeather, fakeForecast } from '../fakeData';

describe("buildForecast", () => {

    it("should use the current weather and add up the rain left today", () => {
        const { current, daily } = buildForecast(fakeCurrentWeather, fakeForecast);

        expect(current).toEqual({
            feels_like: 23.85,
            humidity: 38,
            wind_speed: 0.45,
            weather: fakeCurrentWeather.weather,
        });
        expect(daily[0].rain).toBe(2.2);
        expect(daily[0].temp).toEqual({ day: 24.32, min: 0, max: 24.81 });
    });

    it("should group forecasts by the days of the city", () => {
        const { daily } = buildForecast(fakeCurrentWeather, fakeForecast);
        const dates = daily.map(day => new Date(day.dt * 1000).toUTCString().slice(0, 7));

        expect(dates).toEqual(["Sat, 14", "Sun, 15", "Mon, 16", "Tue, 17", "Wed, 18", "Thu, 19"]);
        // forecasts 3 to 10 are Aug 15 2am to 11pm in Toronto, and 11am is the closest to noon.
        expect(daily[1].temp).toEqual({ day: 6, min: 3, max: 10 });
    });

    it("should leave out a last day that ends before noon", () => {
        const list = fakeForecast.list.slice(0, 37);
        const { daily } = buildForecast(fakeCurrentWeather, { ...fakeForecast, list });

        expect(daily).toHaveLength(5);
    });
});
