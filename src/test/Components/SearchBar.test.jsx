import userEvent from '@testing-library/user-event';
import { http, HttpResponse, delay } from 'msw';
import { setupServer } from 'msw/node'
import { CitySearchBar } from '../../Components/SearchBar';
import App from '../../App';
import { Provider } from 'react-redux';
import { store } from '../../app/store';
import { render as rtlRender } from '@testing-library/react';
import { render, screen } from '../test-utils';
import { fakeCurrentWeather, fakeForecast } from '../fakeData';

export const handlers = [
    http.get('https://api.openweathermap.org/data/2.5/weather', async () => {
        await delay(150);
        return HttpResponse.json(fakeCurrentWeather);
    }),
    http.get('https://api.openweathermap.org/data/2.5/forecast', () => HttpResponse.json(fakeForecast)),
    // only knows toronto. Any other city has no matches, same as the real api for an invalid city.
    http.get('https://api.openweathermap.org/geo/1.0/direct', ({ request }) => {
        const city = new URL(request.url).searchParams.get('q');
        return HttpResponse.json(city === 'toronto' ? [{ lat: 43.6532, lon: -79.3832 }] : []);
    })
  ]
  
  const server = setupServer(...handlers);
  
  // Enable API mocking before tests.
  beforeAll(() => server.listen())
  
  // Reset any runtime request handlers we may add during the tests.
  afterEach(() => server.resetHandlers())
  
  // Disable API mocking after the tests are done.
  afterAll(() => server.close())

describe("Search Bar Component Test Suite", () => {

    it('can render search bar with default redux', () => {
        render(<CitySearchBar />);

        expect(screen.getByPlaceholderText("Example: toronto")).toBeVisible();
    });

    it('should have error message with invalid city', async () => {
        render(<CitySearchBar />);

        const inputArea = screen.getByPlaceholderText("Example: toronto");

        await userEvent.type(inputArea, "test");

        await userEvent.type(inputArea, '{Enter}');

        expect(screen.getByText("Invalid city or zipcode country code combination. Please enter a valid input")).toBeVisible();
    });

    it('should show the current weather and forecast for a valid city', async () => {
        rtlRender(<Provider store={store}><App /></Provider>);

        await userEvent.type(screen.getByPlaceholderText("Example: toronto"), "toronto{Enter}");

        expect(await screen.findByText("Current Temperature: 23.85C")).toBeVisible();
        expect(screen.getByText("Precipitation: 2.2")).toBeVisible();
        expect(screen.getByText("Sun")).toBeVisible();
        expect(screen.getAllByAltText(/icon/)).toHaveLength(5);
    });
});
