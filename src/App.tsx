import { useState, useEffect } from 'react';
import { CloudSun, RefreshCw, AlertCircle, Info, Umbrella, ShieldAlert } from 'lucide-react';
import { City, WeatherData, TempUnit, SpeedUnit } from './types';
import { DEFAULT_CITIES } from './utils';
import CitySearch from './components/CitySearch';
import CurrentWeather from './components/CurrentWeather';
import WeatherChart from './components/WeatherChart';
import PlanningInsights from './components/PlanningInsights';
import ForecastGrid from './components/ForecastGrid';

export default function App() {
  // Use first default city (Tokyo) as default starting state
  const [selectedCity, setSelectedCity] = useState<City>(DEFAULT_CITIES[0] as City);
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedDayIndex, setSelectedDayIndex] = useState<number>(0);

  // Unit Preferences
  const [tempUnit, setTempUnit] = useState<TempUnit>('C');
  const [speedUnit, setSpeedUnit] = useState<SpeedUnit>('kmh');

  // Load weather when selected city changes
  useEffect(() => {
    let active = true;

    async function fetchWeather() {
      setIsLoading(true);
      setError(null);
      // Reset selected day to today when switching cities
      setSelectedDayIndex(0);

      try {
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${selectedCity.latitude}&longitude=${selectedCity.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m,pressure_msl&hourly=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,uv_index_max,precipitation_probability_max,wind_speed_10m_max&timezone=${encodeURIComponent(selectedCity.timezone || 'auto')}`;
        
        const res = await fetch(url);
        if (!res.ok) {
          throw new Error('Failed to retrieve forecast data from the public Open-Meteo API.');
        }

        const data: WeatherData = await res.json();
        
        if (active) {
          setWeatherData(data);
        }
      } catch (err: any) {
        if (active) {
          setError(err?.message || 'An unexpected error occurred while communicating with the weather services.');
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    fetchWeather();

    return () => {
      active = false;
    };
  }, [selectedCity]);

  // Handler to trigger manually refreshing current weather
  const handleRefresh = () => {
    // Re-trigger the city select to force re-fetch
    setSelectedCity({ ...selectedCity });
  };

  return (
    <div id="app-root-viewport" className="min-h-screen bg-slate-50 text-slate-800 flex flex-col antialiased">
      {/* Top Main Header */}
      <header id="main-header" className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-gradient-to-br from-sky-400 to-blue-500 rounded-2xl text-white shadow-md shadow-sky-500/20">
              <CloudSun className="h-6 w-6 animate-pulse" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-extrabold tracking-tight text-slate-900 leading-tight">
                Weather Intelligence
              </h1>
              <p className="text-[10px] md:text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Smart Operations & Planning Assistant
              </p>
            </div>
          </div>

          {/* Refresh Action Trigger */}
          <button
            id="global-refresh-btn"
            onClick={handleRefresh}
            disabled={isLoading}
            className="p-2.5 rounded-xl border border-slate-200 text-slate-500 hover:text-slate-800 bg-white hover:bg-slate-50 active:scale-95 transition-all shadow-sm disabled:opacity-50 disabled:pointer-events-none flex items-center space-x-2"
            title="Refresh weather data"
          >
            <RefreshCw className={`h-4.5 w-4.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline text-xs font-bold uppercase tracking-wider text-slate-600">
              Sync Info
            </span>
          </button>
        </div>
      </header>

      {/* Main Body */}
      <main id="main-content-area" className="flex-1 max-w-7xl w-full mx-auto px-4 md:px-6 lg:px-8 py-6 flex flex-col space-y-6">
        {/* City Search and Unit Customizer */}
        <section id="search-controls-section" className="bg-white rounded-3xl border border-slate-200 p-5 md:p-6 shadow-sm">
          <CitySearch
            onSelectCity={setSelectedCity}
            selectedCity={selectedCity}
            tempUnit={tempUnit}
            speedUnit={speedUnit}
            onToggleTempUnit={setTempUnit}
            onToggleSpeedUnit={setSpeedUnit}
          />
        </section>

        {/* Loading State Wrapper */}
        {isLoading && (
          <div id="loading-spinner-wrapper" className="flex-1 flex flex-col items-center justify-center py-20 space-y-4">
            <div className="relative">
              <div className="w-16 h-16 rounded-full border-4 border-sky-100 border-t-sky-500 animate-spin" />
              <CloudSun className="absolute inset-0 m-auto h-6 w-6 text-sky-400 animate-bounce" />
            </div>
            <div className="text-center">
              <h3 className="font-extrabold text-slate-700 text-lg">Analyzing Atmosphere Patterns...</h3>
              <p className="text-slate-400 text-xs mt-1">Retrieving dynamic WMO weather parameters for {selectedCity.name}.</p>
            </div>
          </div>
        )}

        {/* Error Message Panel */}
        {!isLoading && error && (
          <div id="error-alert-wrapper" className="flex-1 flex flex-col items-center justify-center py-16 px-4">
            <div className="max-w-md w-full bg-rose-50 border border-rose-100 rounded-3xl p-6 shadow-sm flex flex-col items-center text-center space-y-4">
              <div className="p-3 bg-rose-100 rounded-2xl text-rose-600">
                <ShieldAlert className="h-8 w-8" />
              </div>
              <div>
                <h3 className="font-extrabold text-rose-900 text-lg">Atmosphere Sync Error</h3>
                <p className="text-rose-700 text-sm mt-1.5">{error}</p>
              </div>
              <button
                id="error-retry-btn"
                onClick={handleRefresh}
                className="px-5 py-2.5 rounded-xl bg-rose-600 text-white font-bold text-sm shadow-md shadow-rose-600/10 hover:bg-rose-700 transition-colors"
              >
                Retry Synced Fetch
              </button>
            </div>
          </div>
        )}

        {/* Loaded Forecast Presentation */}
        {!isLoading && !error && weatherData && (
          <div id="dashboard-content-grid" className="flex flex-col space-y-6 animate-in fade-in duration-300">
            {/* Current Conditions Block */}
            <section id="current-weather-wrapper">
              <CurrentWeather
                city={selectedCity}
                weatherData={weatherData}
                tempUnit={tempUnit}
                speedUnit={speedUnit}
              />
            </section>

            {/* Smart Planning Insight & Analysis chart Row */}
            <section id="insights-and-trends-wrapper" className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              {/* Recommendations Side panel (5 cols) */}
              <div className="lg:col-span-5 flex flex-col h-full justify-start">
                <PlanningInsights
                  weatherData={weatherData}
                  selectedDayIndex={selectedDayIndex}
                />
              </div>

              {/* Chart Side panel (7 cols) */}
              <div className="lg:col-span-7">
                <WeatherChart
                  weatherData={weatherData}
                  tempUnit={tempUnit}
                  selectedDayIndex={selectedDayIndex}
                />
              </div>
            </section>

            {/* 7-Day Forecast card deck */}
            <section id="forecast-deck-wrapper" className="bg-white rounded-3xl border border-slate-200 p-5 md:p-6 shadow-sm">
              <ForecastGrid
                weatherData={weatherData}
                tempUnit={tempUnit}
                speedUnit={speedUnit}
                selectedDayIndex={selectedDayIndex}
                onSelectDayIndex={setSelectedDayIndex}
              />
            </section>
          </div>
        )}
      </main>

      {/* Humble Footer with source credits */}
      <footer id="dashboard-footer" className="bg-white border-t border-slate-200 mt-auto py-5 text-center text-slate-400 text-[11px] font-semibold tracking-wide uppercase">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row md:items-center md:justify-between gap-2">
          <span>Weather Intelligence • Local Client Engine</span>
          <span className="flex items-center justify-center space-x-1.5 font-mono">
            <span>Data Powered by public</span>
            <a
              href="https://open-meteo.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sky-500 hover:underline hover:text-sky-600 transition-colors"
            >
              Open-Meteo API
            </a>
          </span>
        </div>
      </footer>
    </div>
  );
}
