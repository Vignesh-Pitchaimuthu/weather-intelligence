import { Sparkles, Check, AlertTriangle, Info, Heart } from 'lucide-react';
import { generateRecommendations } from '../utils';
import { WeatherData } from '../types';

interface PlanningInsightsProps {
  weatherData: WeatherData;
  selectedDayIndex: number;
}

export default function PlanningInsights({ weatherData, selectedDayIndex }: PlanningInsightsProps) {
  // Extract parameters for the chosen day index (defaults to 0 for current/today)
  const isToday = selectedDayIndex === 0;

  // Fetch metrics depending on whether we look at today or a future forecasted day
  const temp = isToday
    ? weatherData.current.temperature_2m
    : (weatherData.daily.temperature_2m_max[selectedDayIndex] +
        weatherData.daily.temperature_2m_min[selectedDayIndex]) /
      2;

  const humidity = isToday
    ? weatherData.current.relative_humidity_2m
    : 55; // Standard default fallback for future days since daily forecast does not have humidity

  const wind = isToday
    ? weatherData.current.wind_speed_10m
    : weatherData.daily.wind_speed_10m_max[selectedDayIndex];

  const code = weatherData.daily.weather_code[selectedDayIndex];
  const precipProb = weatherData.daily.precipitation_probability_max[selectedDayIndex];
  const uvIndex = weatherData.daily.uv_index_max[selectedDayIndex];
  const isDay = isToday ? weatherData.current.is_day === 1 : true;

  const recommendation = generateRecommendations(temp, humidity, wind, code, precipProb, uvIndex, isDay);

  const themeClasses = {
    success: {
      bg: 'bg-emerald-50/60 border-emerald-100 text-emerald-800',
      tag: 'bg-emerald-100 text-emerald-700',
      icon: <Check className="h-5 w-5 text-emerald-600" />,
      dot: 'bg-emerald-500',
    },
    warning: {
      bg: 'bg-amber-50/60 border-amber-100 text-amber-800',
      tag: 'bg-amber-100 text-amber-700',
      icon: <AlertTriangle className="h-5 w-5 text-amber-600" />,
      dot: 'bg-amber-500',
    },
    danger: {
      bg: 'bg-rose-50/60 border-rose-100 text-rose-800',
      tag: 'bg-rose-100 text-rose-700',
      icon: <AlertTriangle className="h-5 w-5 text-rose-600 animate-pulse" />,
      dot: 'bg-rose-500',
    },
    info: {
      bg: 'bg-sky-50/60 border-sky-100 text-sky-800',
      tag: 'bg-sky-100 text-sky-700',
      icon: <Info className="h-5 w-5 text-sky-600" />,
      dot: 'bg-sky-500',
    },
  }[recommendation.type];

  return (
    <div
      id="planning-insights-card"
      className={`rounded-3xl border p-6 shadow-sm flex flex-col space-y-4 transition-all duration-300 ${themeClasses.bg}`}
    >
      {/* Title & Tag */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2.5">
          <div className="p-2 bg-white rounded-xl shadow-sm">{themeClasses.icon}</div>
          <div>
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block">
              Intelligence Advice {isToday ? '• Today' : '• Forecasted Day'}
            </span>
            <h3 className="font-extrabold text-slate-800 text-lg leading-tight">
              {recommendation.title}
            </h3>
          </div>
        </div>
        <div className="flex items-center space-x-1 bg-white/70 backdrop-blur-sm px-3 py-1 rounded-full border border-slate-100 text-slate-500 text-xs font-semibold">
          <Sparkles className="h-3 w-3 text-sky-500" />
          <span>Smart Plan</span>
        </div>
      </div>

      {/* Advice List */}
      <div className="flex flex-col space-y-3 pt-2">
        {recommendation.advice.map((tip, index) => (
          <div key={index} className="flex items-start space-x-3 text-slate-700" id={`insight-tip-${index}`}>
            <div className={`mt-2 w-1.5 h-1.5 rounded-full shrink-0 ${themeClasses.dot}`} />
            <p className="text-sm leading-relaxed">{tip}</p>
          </div>
        ))}
      </div>

      {/* Wellness Quote bottom note */}
      <div className="border-t border-slate-100/50 pt-3 flex items-center space-x-2 text-[11px] text-slate-400 font-medium">
        <Heart className="h-3 w-3 text-rose-400" />
        <span>Stay safe, comfortable, and thrive in any weather.</span>
      </div>
    </div>
  );
}
