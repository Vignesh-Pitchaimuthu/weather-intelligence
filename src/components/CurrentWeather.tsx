import {
  Sun,
  Moon,
  CloudSun,
  CloudMoon,
  Cloud,
  CloudFog,
  CloudDrizzle,
  CloudRain,
  CloudSnow,
  Snowflake,
  CloudRainWind,
  CloudLightning,
  Droplets,
  Wind,
  Thermometer,
  Gauge,
  Calendar,
  Compass,
} from 'lucide-react';
import { City, WeatherData, TempUnit, SpeedUnit } from '../types';
import { getWeatherCondition, convertTemp, convertSpeed } from '../utils';

// Unified Weather Icon Renderer to guarantee type safety and prevent bundler compilation crashes
export function WeatherIcon({ name, className = 'h-6 w-6' }: { name: string; className?: string }) {
  switch (name) {
    case 'Sun':
      return <Sun className={`${className} text-amber-500`} />;
    case 'Moon':
      return <Moon className={`${className} text-indigo-300`} />;
    case 'CloudSun':
      return <CloudSun className={`${className} text-sky-400`} />;
    case 'CloudMoon':
      return <CloudMoon className={`${className} text-indigo-200`} />;
    case 'Cloud':
      return <Cloud className={`${className} text-slate-400`} />;
    case 'CloudFog':
      return <CloudFog className={`${className} text-slate-300`} />;
    case 'CloudDrizzle':
      return <CloudDrizzle className={`${className} text-sky-400`} />;
    case 'CloudRain':
      return <CloudRain className={`${className} text-blue-500`} />;
    case 'CloudSnow':
      return <CloudSnow className={`${className} text-blue-300`} />;
    case 'Snowflake':
      return <Snowflake className={`${className} text-sky-300`} />;
    case 'CloudRainWind':
      return <CloudRainWind className={`${className} text-sky-500`} />;
    case 'CloudLightning':
      return <CloudLightning className={`${className} text-purple-500`} />;
    default:
      return <Cloud className={`${className} text-slate-400`} />;
  }
}

interface CurrentWeatherProps {
  city: City;
  weatherData: WeatherData;
  tempUnit: TempUnit;
  speedUnit: SpeedUnit;
}

export default function CurrentWeather({
  city,
  weatherData,
  tempUnit,
  speedUnit,
}: CurrentWeatherProps) {
  const current = weatherData.current;
  const condition = getWeatherCondition(current.weather_code, current.is_day);

  // Conversion of main temperatures
  const currentTemp = convertTemp(current.temperature_2m, tempUnit);
  const feelsLike = convertTemp(current.apparent_temperature, tempUnit);
  const tempMax = convertTemp(weatherData.daily.temperature_2m_max[0], tempUnit);
  const tempMin = convertTemp(weatherData.daily.temperature_2m_min[0], tempUnit);

  // Conversion of wind speed
  const windSpeedStr = `${convertSpeed(current.wind_speed_10m, speedUnit)} ${
    speedUnit === 'kmh' ? 'km/h' : 'mph'
  }`;

  // Formatting date/time relative to location
  const localDate = new Date();
  const timeString = localDate.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
  
  const dateString = localDate.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  return (
    <div id="current-weather-section" className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Hero Current Weather Card (Left / 7 cols) */}
      <div
        id="weather-hero-card"
        className={`lg:col-span-7 rounded-3xl bg-gradient-to-br ${condition.bgGradient} p-6 md:p-8 shadow-md border border-white/20 flex flex-col justify-between relative overflow-hidden group transition-all duration-300 min-h-[340px]`}
      >
        {/* Soft floating background orb effect */}
        <div className="absolute -right-12 -top-12 w-64 h-64 bg-white/10 rounded-full blur-3xl group-hover:scale-110 transition-transform duration-700" />

        {/* Top Info row */}
        <div className="relative z-10 flex items-start justify-between">
          <div className="flex flex-col space-y-1">
            <span className="flex items-center space-x-1.5 text-xs font-mono tracking-wider uppercase opacity-80">
              <Compass className="h-3.5 w-3.5 animate-spin" style={{ animationDuration: '8s' }} />
              <span>
                {city.latitude.toFixed(2)}°N, {city.longitude.toFixed(2)}°E
              </span>
            </span>
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight flex items-center space-x-2">
              <span>{city.name}</span>
              <span className="text-2xl filter drop-shadow-sm ml-1 select-none">
                {city.country_code ? (
                  <span className="inline-block scale-110">{city.country_code}</span>
                ) : (
                  '📍'
                )}
              </span>
            </h2>
            <p className="text-xs md:text-sm font-medium opacity-90">
              {city.admin1 ? `${city.admin1}, ` : ''}
              {city.country}
            </p>
          </div>

          <div className="text-right flex flex-col space-y-0.5">
            <span className="text-sm font-semibold tracking-wide flex items-center justify-end space-x-1">
              <Calendar className="h-3.5 w-3.5 opacity-80" />
              <span>Today</span>
            </span>
            <span className="text-xs font-medium opacity-80">{dateString}</span>
            <span className="text-[11px] font-mono opacity-70">Local time: {timeString}</span>
          </div>
        </div>

        {/* Middle Temperature Display */}
        <div className="relative z-10 flex items-center justify-between py-6 md:py-8">
          <div className="flex flex-col">
            <div className="flex items-baseline">
              <span className="text-6xl md:text-8xl font-light tracking-tighter select-none">
                {currentTemp}
              </span>
              <span className="text-3xl md:text-4xl font-semibold select-none">
                °{tempUnit}
              </span>
            </div>
            <div className="flex items-center space-x-2.5 mt-1 text-xs md:text-sm font-semibold">
              <span className="flex items-center space-x-1 bg-white/10 px-2.5 py-1 rounded-lg border border-white/5">
                <span>H:</span>
                <span className="font-mono">{tempMax}°</span>
              </span>
              <span className="flex items-center space-x-1 bg-white/10 px-2.5 py-1 rounded-lg border border-white/5">
                <span>L:</span>
                <span className="font-mono">{tempMin}°</span>
              </span>
            </div>
          </div>

          {/* Large dynamic weather icon */}
          <div className="flex flex-col items-center space-y-2">
            <div className="drop-shadow-2xl scale-125 md:scale-150 transition-transform duration-500 group-hover:scale-135 md:group-hover:scale-160">
              <WeatherIcon name={condition.iconName} className="h-16 w-16 md:h-20 md:w-20" />
            </div>
          </div>
        </div>

        {/* Bottom Condition Text */}
        <div className="relative z-10 border-t border-white/10 pt-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-col">
            <span className="text-lg font-bold tracking-tight">{condition.label}</span>
            <p className="text-xs opacity-90 max-w-md">{condition.description}</p>
          </div>
          <div className="bg-white/10 backdrop-blur-sm px-4 py-2 rounded-2xl border border-white/10 flex items-center space-x-2.5 shrink-0 self-start md:self-center">
            <Thermometer className="h-4.5 w-4.5 opacity-80 text-orange-400" />
            <div className="text-xs">
              <span className="opacity-80 block text-[10px] uppercase font-bold tracking-wider leading-none">
                Feels Like
              </span>
              <span className="font-mono font-bold text-sm leading-tight">
                {feelsLike}°{tempUnit}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Weather Metrics Grid (Right / 5 cols) */}
      <div id="weather-metrics-grid" className="lg:col-span-5 grid grid-cols-2 gap-4">
        {/* Humidity Card */}
        <div
          id="metric-humidity-card"
          className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Humidity
            </span>
            <div className="p-2.5 bg-blue-50 text-blue-500 rounded-2xl group-hover:scale-105 transition-transform">
              <Droplets className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-3xl font-extrabold text-slate-800 font-mono select-none">
              {current.relative_humidity_2m}
            </span>
            <span className="text-lg font-bold text-slate-400 ml-0.5 select-none">%</span>
            <div className="w-full bg-slate-100 h-1.5 rounded-full mt-3.5 overflow-hidden">
              <div
                className="bg-blue-500 h-1.5 rounded-full transition-all duration-500"
                style={{ width: `${current.relative_humidity_2m}%` }}
              />
            </div>
            <p className="text-[11px] text-slate-400 mt-2">
              The dew point is healthy and comfortable.
            </p>
          </div>
        </div>

        {/* Wind Speed Card */}
        <div
          id="metric-wind-card"
          className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Wind
            </span>
            <div className="p-2.5 bg-sky-50 text-sky-500 rounded-2xl group-hover:scale-105 transition-transform">
              <Wind className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4">
            <div className="flex items-baseline">
              <span className="text-2xl md:text-3xl font-extrabold text-slate-800 font-mono select-none">
                {convertSpeed(current.wind_speed_10m, speedUnit)}
              </span>
              <span className="text-xs font-bold text-slate-400 ml-1 select-none">
                {speedUnit === 'kmh' ? 'km/h' : 'mph'}
              </span>
            </div>
            {/* Wind status descriptor */}
            <div className="flex items-center space-x-1.5 mt-4">
              <span className="w-2 h-2 rounded-full bg-sky-400" />
              <span className="text-xs font-bold text-slate-600">
                {current.wind_speed_10m < 15
                  ? 'Gentle Breeze'
                  : current.wind_speed_10m < 30
                  ? 'Moderate Wind'
                  : 'Strong Gale'}
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mt-2.5">
              Today's maximum: {convertSpeed(weatherData.daily.wind_speed_10m_max[0], speedUnit)}{' '}
              {speedUnit === 'kmh' ? 'km/h' : 'mph'}
            </p>
          </div>
        </div>

        {/* UV Index Card */}
        <div
          id="metric-uv-card"
          className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              UV Index
            </span>
            <div className="p-2.5 bg-orange-50 text-orange-500 rounded-2xl group-hover:scale-105 transition-transform">
              <Sun className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-3xl font-extrabold text-slate-800 font-mono select-none">
              {weatherData.daily.uv_index_max[0]}
            </span>
            <div className="flex items-center space-x-1.5 mt-3">
              <span
                className={`w-2.5 h-2.5 rounded-full ${
                  weatherData.daily.uv_index_max[0] < 3
                    ? 'bg-emerald-500'
                    : weatherData.daily.uv_index_max[0] < 6
                    ? 'bg-amber-400'
                    : 'bg-rose-500'
                }`}
              />
              <span className="text-xs font-bold text-slate-600">
                {weatherData.daily.uv_index_max[0] < 3
                  ? 'Low Exposure'
                  : weatherData.daily.uv_index_max[0] < 6
                  ? 'Moderate'
                  : 'Very High'}
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mt-2.5">
              Sun protection {weatherData.daily.uv_index_max[0] >= 3 ? 'is advised' : 'not crucial'}.
            </p>
          </div>
        </div>

        {/* Atmospheric Pressure Card */}
        <div
          id="metric-pressure-card"
          className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Pressure
            </span>
            <div className="p-2.5 bg-indigo-50 text-indigo-500 rounded-2xl group-hover:scale-105 transition-transform">
              <Gauge className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-2xl md:text-3xl font-extrabold text-slate-800 font-mono select-none">
              {current.pressure_msl}
            </span>
            <span className="text-xs font-bold text-slate-400 ml-1 select-none">hPa</span>
            <div className="flex items-center space-x-1.5 mt-4">
              <span className="w-2 h-2 rounded-full bg-indigo-400" />
              <span className="text-xs font-bold text-slate-600">
                {current.pressure_msl > 1013 ? 'High Pressure' : 'Low Pressure'}
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mt-2.5">
              Ideal stable sea level atmospheric density.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
