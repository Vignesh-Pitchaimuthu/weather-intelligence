import { useState } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { TrendingUp, CalendarDays, Clock } from 'lucide-react';
import { WeatherData, TempUnit } from '../types';
import { convertTemp } from '../utils';

interface WeatherChartProps {
  weatherData: WeatherData;
  tempUnit: TempUnit;
  selectedDayIndex: number;
}

export default function WeatherChart({ weatherData, tempUnit, selectedDayIndex }: WeatherChartProps) {
  const [chartMode, setChartMode] = useState<'daily' | 'hourly'>('daily');

  // Prepare Daily Data (7-Day Forecast)
  const dailyData = weatherData.daily.time.map((timeStr, idx) => {
    const date = new Date(timeStr);
    const dayLabel = date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    
    return {
      name: dayLabel,
      High: convertTemp(weatherData.daily.temperature_2m_max[idx], tempUnit),
      Low: convertTemp(weatherData.daily.temperature_2m_min[idx], tempUnit),
    };
  });

  // Prepare Hourly Data (24 Hours for the selected day)
  // Let's slice the 168-hour array (24 hours * 7 days) to get the 24 hours corresponding to the selectedDayIndex
  const startHourIdx = selectedDayIndex * 24;
  const endHourIdx = startHourIdx + 24;
  
  const hourlyData = weatherData.hourly.time
    .slice(startHourIdx, endHourIdx)
    .map((timeStr, idx) => {
      const date = new Date(timeStr);
      // Format as "HH:MM" (e.g., "08:00" or "8 AM")
      const hourLabel = date.toLocaleDateString('en-US', {
        hour: 'numeric',
        hour12: true,
      }).replace(':00', '');

      const absoluteIndex = startHourIdx + idx;
      return {
        time: hourLabel,
        Temperature: convertTemp(weatherData.hourly.temperature_2m[absoluteIndex], tempUnit),
      };
    });

  // Custom Tooltip component for Recharts
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div id="chart-tooltip" className="bg-slate-900/95 backdrop-blur-md text-white px-4 py-3 rounded-xl border border-slate-700/50 shadow-xl text-xs flex flex-col space-y-1.5">
          <p className="font-semibold text-slate-300 border-b border-slate-700/50 pb-1 mb-1">{label}</p>
          {payload.map((entry: any, i: number) => (
            <div key={i} className="flex items-center space-x-3 justify-between">
              <span className="flex items-center space-x-2">
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: entry.color }}
                />
                <span className="text-slate-400 font-medium">{entry.name}:</span>
              </span>
              <span className="font-mono font-semibold text-sm">
                {entry.value}°{tempUnit}
              </span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  // Get selected day's date string for hourly subtitle
  const selectedDayDate = new Date(weatherData.daily.time[selectedDayIndex]).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  return (
    <div id="weather-chart-container" className="bg-white rounded-3xl border border-slate-250 p-6 shadow-sm flex flex-col space-y-5">
      {/* Header with Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-2.5">
          <div className="p-2 bg-sky-50 rounded-xl text-sky-600">
            <TrendingUp className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-bold text-slate-800 text-lg">Temperature Analysis</h3>
            <p className="text-slate-400 text-xs">
              {chartMode === 'daily'
                ? '7-Day maximum and minimum trends'
                : `Hourly trend for ${selectedDayDate}`}
            </p>
          </div>
        </div>

        {/* Toggle between Daily & Hourly */}
        <div className="flex items-center bg-slate-100 p-1 rounded-xl self-start sm:self-auto border border-slate-200">
          <button
            id="chart-mode-daily"
            onClick={() => setChartMode('daily')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              chartMode === 'daily'
                ? 'bg-white text-slate-800 shadow-sm'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <CalendarDays className="h-3.5 w-3.5" />
            <span>7-Day Trend</span>
          </button>
          <button
            id="chart-mode-hourly"
            onClick={() => setChartMode('hourly')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              chartMode === 'hourly'
                ? 'bg-white text-slate-800 shadow-sm'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <Clock className="h-3.5 w-3.5" />
            <span>Hourly ({selectedDayDate.split(',')[0]})</span>
          </button>
        </div>
      </div>

      {/* Chart Canvas */}
      <div className="w-full h-72 md:h-80 relative" id="chart-viewport">
        <ResponsiveContainer width="100%" height="100%">
          {chartMode === 'daily' ? (
            <AreaChart data={dailyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorHigh" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f97316" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorLow" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis
                dataKey="name"
                stroke="#94a3b8"
                fontSize={10}
                tickLine={false}
                axisLine={false}
                dy={10}
              />
              <YAxis
                stroke="#94a3b8"
                fontSize={10}
                tickLine={false}
                axisLine={false}
                dx={-5}
                domain={['auto', 'auto']}
                tickFormatter={(val) => `${val}°`}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend
                verticalAlign="top"
                height={36}
                iconType="circle"
                iconSize={8}
                wrapperStyle={{ fontSize: 11, fontWeight: 500, color: '#475569' }}
              />
              <Area
                type="monotone"
                dataKey="High"
                name="Day High"
                stroke="#f97316"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#colorHigh)"
              />
              <Area
                type="monotone"
                dataKey="Low"
                name="Night Low"
                stroke="#3b82f6"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#colorLow)"
              />
            </AreaChart>
          ) : (
            <AreaChart data={hourlyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorTemp" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis
                dataKey="time"
                stroke="#94a3b8"
                fontSize={9}
                tickLine={false}
                axisLine={false}
                dy={10}
              />
              <YAxis
                stroke="#94a3b8"
                fontSize={10}
                tickLine={false}
                axisLine={false}
                dx={-5}
                domain={['auto', 'auto']}
                tickFormatter={(val) => `${val}°`}
              />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey="Temperature"
                name="Temperature"
                stroke="#0ea5e9"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#colorTemp)"
              />
            </AreaChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
}
