import { Umbrella, Wind, Sun } from 'lucide-react';
import { WeatherData, TempUnit, SpeedUnit } from '../types';
import { getWeatherCondition, convertTemp, convertSpeed } from '../utils';
import { WeatherIcon } from './CurrentWeather';

interface ForecastGridProps {
  weatherData: WeatherData;
  tempUnit: TempUnit;
  speedUnit: SpeedUnit;
  selectedDayIndex: number;
  onSelectDayIndex: (idx: number) => void;
}

export default function ForecastGrid({
  weatherData,
  tempUnit,
  speedUnit,
  selectedDayIndex,
  onSelectDayIndex,
}: ForecastGridProps) {
  const daily = weatherData.daily;

  // Find global min and max temperatures in the 7-day set to draw proportioned horizontal temperature progress bars
  const highs = daily.temperature_2m_max;
  const lows = daily.temperature_2m_min;
  const globalMax = Math.max(...highs);
  const globalMin = Math.min(...lows);
  const globalDiff = globalMax - globalMin || 1;

  return (
    <div id="forecast-section" className="flex flex-col space-y-4">
      {/* Label and Subtext */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-extrabold text-slate-800 text-lg">7-Day Forecast</h3>
          <p className="text-slate-400 text-xs">
            Select any day to view detailed planning insights and its 24-hour temperature trend.
          </p>
        </div>
        <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider bg-slate-100 px-2.5 py-1 rounded-lg">
          7 Days Outlook
        </div>
      </div>

      {/* Grid structure for the cards */}
      <div
        id="forecast-grid-viewport"
        className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-4"
      >
        {daily.time.map((timeStr, idx) => {
          const date = new Date(timeStr);
          const isToday = idx === 0;
          const isSelected = selectedDayIndex === idx;

          // Day Formatting
          const dayName = isToday
            ? 'Today'
            : date.toLocaleDateString('en-US', { weekday: 'short' });
          const dateLabel = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

          const code = daily.weather_code[idx];
          const condition = getWeatherCondition(code, 1); // treat as day for general forecast cards
          
          const maxTemp = convertTemp(daily.temperature_2m_max[idx], tempUnit);
          const minTemp = convertTemp(daily.temperature_2m_min[idx], tempUnit);

          const precipProb = daily.precipitation_probability_max[idx];
          const windSpeed = convertSpeed(daily.wind_speed_10m_max[idx], speedUnit);
          const windUnitLabel = speedUnit === 'kmh' ? 'km/h' : 'mph';

          // Calculate temperature range offsets for progress bar visualization
          const leftPercent = ((daily.temperature_2m_min[idx] - globalMin) / globalDiff) * 100;
          const widthPercent =
            ((daily.temperature_2m_max[idx] - daily.temperature_2m_min[idx]) / globalDiff) * 100;

          return (
            <button
              key={timeStr}
              id={`forecast-card-${idx}`}
              onClick={() => onSelectDayIndex(idx)}
              className={`text-left rounded-2xl p-4 flex flex-col justify-between transition-all duration-300 border relative group cursor-pointer ${
                isSelected
                  ? 'bg-gradient-to-b from-sky-50 to-white border-sky-400 shadow-lg shadow-sky-500/5 ring-1 ring-sky-400/20'
                  : 'bg-white hover:bg-slate-50 border-slate-200 shadow-sm active:scale-98'
              }`}
            >
              {/* Card Header */}
              <div className="flex flex-col space-y-0.5 mb-3">
                <span
                  className={`text-xs font-bold leading-tight ${
                    isSelected ? 'text-sky-600' : isToday ? 'text-slate-800' : 'text-slate-500'
                  }`}
                >
                  {dayName}
                </span>
                <span className="text-[10px] font-medium text-slate-400">{dateLabel}</span>
              </div>

              {/* Icon & Temp Display */}
              <div className="flex flex-col items-center space-y-2 py-2">
                <div className="group-hover:scale-110 transition-transform duration-300">
                  <WeatherIcon name={condition.iconName} className="h-10 w-10" />
                </div>
                <div className="text-center">
                  <span className="text-xs text-slate-400 font-semibold block leading-none">
                    {condition.label}
                  </span>
                </div>
              </div>

              {/* Temperature high-low segment */}
              <div className="flex items-center justify-between mt-3 text-xs font-semibold">
                <span className="text-slate-400 font-mono">{minTemp}°</span>
                <span className="text-slate-700 font-mono font-bold">{maxTemp}°</span>
              </div>

              {/* Sleek horizontal thermometer range indicator */}
              <div className="w-full bg-slate-100 h-1.5 rounded-full my-2.5 relative overflow-hidden">
                <div
                  className="bg-gradient-to-r from-blue-400 to-amber-500 h-1.5 rounded-full absolute"
                  style={{
                    left: `${Math.max(0, Math.min(leftPercent, 90))}%`,
                    width: `${Math.max(10, Math.min(widthPercent, 100))}%`,
                  }}
                />
              </div>

              {/* Rain Probability / Wind details */}
              <div className="flex flex-col space-y-1 mt-1 pt-2 border-t border-slate-100 text-[10px] font-bold text-slate-400">
                <div className="flex items-center justify-between">
                  <span className="flex items-center space-x-1">
                    <Umbrella className="h-3 w-3 text-sky-400" />
                    <span>Rain</span>
                  </span>
                  <span className="font-mono text-slate-500">{precipProb}%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center space-x-1">
                    <Wind className="h-3 w-3 text-slate-400" />
                    <span>Wind</span>
                  </span>
                  <span className="font-mono text-slate-500">
                    {windSpeed}
                    <span className="text-[8px] ml-0.5">{windUnitLabel}</span>
                  </span>
                </div>
              </div>

              {/* Selector marker dot */}
              {isSelected && (
                <div className="absolute top-3 right-3 w-2 h-2 rounded-full bg-sky-500 animate-pulse" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
