import { WeatherConditionInfo } from './types';

export function convertTemp(celsius: number, unit: 'C' | 'F'): number {
  if (unit === 'F') {
    return Math.round((celsius * 9) / 5 + 32);
  }
  return Math.round(celsius);
}

export function convertSpeed(kmh: number, unit: 'kmh' | 'mph'): number {
  if (unit === 'mph') {
    return Math.round(kmh * 0.621371);
  }
  return Math.round(kmh);
}

export function getWeatherCondition(code: number, isDay: number = 1): WeatherConditionInfo {
  const isNight = isDay === 0;

  switch (code) {
    case 0:
      return {
        label: 'Clear Sky',
        iconName: isNight ? 'Moon' : 'Sun',
        bgGradient: isNight
          ? 'from-slate-950 via-slate-900 to-slate-850 text-white'
          : 'from-amber-100 via-orange-50 to-sky-100 text-slate-850',
        description: isNight ? 'Calm, starry night.' : 'Bright and sunny. Perfect day to step outside!',
      };
    case 1:
    case 2:
      return {
        label: 'Partly Cloudy',
        iconName: isNight ? 'CloudMoon' : 'CloudSun',
        bgGradient: isNight
          ? 'from-slate-950 via-slate-900 to-indigo-950 text-white'
          : 'from-sky-100 via-sky-50 to-blue-100 text-slate-850',
        description: 'A mix of sun and clouds.',
      };
    case 3:
      return {
        label: 'Overcast',
        iconName: 'Cloud',
        bgGradient: isNight
          ? 'from-zinc-900 via-slate-950 to-zinc-950 text-white'
          : 'from-slate-200 via-zinc-150 to-slate-300 text-slate-800',
        description: 'Cloudy, gray skies.',
      };
    case 45:
    case 48:
      return {
        label: 'Foggy',
        iconName: 'CloudFog',
        bgGradient: isNight
          ? 'from-zinc-900 via-zinc-950 to-slate-950 text-white'
          : 'from-zinc-100 via-slate-200 to-zinc-200 text-slate-700',
        description: 'Reduced visibility. Drive safely and take caution.',
      };
    case 51:
    case 53:
    case 55:
      return {
        label: 'Drizzle',
        iconName: 'CloudDrizzle',
        bgGradient: 'from-sky-100 via-blue-100 to-slate-200 text-slate-800',
        description: 'Light, steady drizzle. A compact umbrella might be handy.',
      };
    case 56:
    case 57:
      return {
        label: 'Freezing Drizzle',
        iconName: 'CloudSnow',
        bgGradient: 'from-blue-50 via-indigo-100 to-zinc-200 text-slate-800',
        description: 'Chilly freezing drizzle. Road surfaces might be slick.',
      };
    case 61:
    case 63:
    case 65:
      return {
        label: 'Rainy',
        iconName: 'CloudRain',
        bgGradient: isNight
          ? 'from-slate-950 via-blue-950 to-slate-900 text-white'
          : 'from-blue-100 via-indigo-100 to-slate-300 text-slate-800',
        description: 'Wet weather. Essential to carry an umbrella or rain jacket.',
      };
    case 66:
    case 67:
      return {
        label: 'Freezing Rain',
        iconName: 'CloudSnow',
        bgGradient: 'from-blue-150 via-slate-200 to-zinc-300 text-slate-800',
        description: 'Freezing rain. Dangerous outdoor conditions with potential ice sheets.',
      };
    case 71:
    case 73:
    case 75:
      return {
        label: 'Snowing',
        iconName: 'Snowflake',
        bgGradient: isNight
          ? 'from-slate-950 via-blue-950 to-slate-950 text-white'
          : 'from-slate-50 via-blue-50 to-sky-100 text-slate-800',
        description: 'Beautiful snowfall! Wrap up warm and watch your step.',
      };
    case 77:
      return {
        label: 'Snow Grains',
        iconName: 'Snowflake',
        bgGradient: 'from-slate-100 via-zinc-100 to-zinc-200 text-slate-800',
        description: 'Soft frozen snow grains.',
      };
    case 80:
    case 81:
    case 82:
      return {
        label: 'Rain Showers',
        iconName: 'CloudRainWind',
        bgGradient: 'from-blue-200 via-indigo-200 to-slate-400 text-slate-800',
        description: 'Sudden rain showers. Expect wet conditions.',
      };
    case 85:
    case 86:
      return {
        label: 'Snow Showers',
        iconName: 'CloudSnow',
        bgGradient: 'from-slate-50 via-sky-100 to-indigo-150 text-slate-800',
        description: 'Intermittent snow showers.',
      };
    case 95:
    case 96:
    case 99:
      return {
        label: 'Thunderstorm',
        iconName: 'CloudLightning',
        bgGradient: 'from-slate-950 via-indigo-950 to-slate-900 text-white',
        description: 'Lightning and heavy rain. Best to stay safe indoors!',
      };
    default:
      return {
        label: 'Unknown Weather',
        iconName: 'Cloud',
        bgGradient: 'from-slate-100 via-slate-200 to-slate-300 text-slate-800',
        description: 'Weather parameters are shifting.',
      };
  }
}

export interface Recommendation {
  title: string;
  type: 'success' | 'warning' | 'info' | 'danger';
  advice: string[];
}

export function generateRecommendations(
  tempCelsius: number,
  humidity: number,
  windKmh: number,
  weatherCode: number,
  precipProbMax: number,
  uvIndexMax: number,
  isDay: boolean = true
): Recommendation {
  const advice: string[] = [];
  let title = 'Perfect Day for Outings';
  let type: 'success' | 'warning' | 'info' | 'danger' = 'success';

  // Base categorization of weather type
  const isRainy = [51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82].includes(weatherCode);
  const isSnowy = [71, 73, 75, 77, 85, 86].includes(weatherCode);
  const isStormy = [95, 96, 99].includes(weatherCode);
  const isFoggy = [45, 48].includes(weatherCode);

  // Severe Alert priority
  if (isStormy) {
    title = 'Severe Storm Watch';
    type = 'danger';
    advice.push('Stay indoors! Lightning, gusty winds, and torrential rain are expected.');
    advice.push('Unplug sensitive electronics and avoid standing near glass windows.');
  } else if (isSnowy) {
    title = 'Winter Wonderland';
    type = 'info';
    advice.push('Heavy winter snowfall. Wear a thick insulated coat, gloves, and boots.');
    if (tempCelsius < 0) {
      advice.push('Freezing temperatures! Watch out for black ice on stairs, sidewalks, and driveways.');
    }
  } else if (isRainy) {
    title = 'Rain Gear Required';
    type = 'warning';
    advice.push('Precipitation alert. Definitely pack an umbrella or wear a waterproof hooded jacket.');
    advice.push('Outdoor paths might be slippery, so walk or drive carefully.');
  } else if (tempCelsius >= 32) {
    title = 'Intense Heat Alert';
    type = 'warning';
    advice.push('Stay hydrated! Drink plenty of water throughout the day, even if not thirsty.');
    advice.push('Avoid prolonged exposure under the midday sun. Stay in air-conditioned spaces.');
    if (uvIndexMax >= 6) {
      advice.push(`Extreme UV levels (${uvIndexMax}). Apply high-SPF sunscreen, wear sunglasses, and a wide-brimmed hat.`);
    }
  } else if (tempCelsius <= 8) {
    title = 'Chilly Weather Guide';
    type = 'info';
    advice.push('Freezing or chilly conditions. Layers are your best friend — woolens, beanies, and scarves.');
    advice.push('Keep warm drinks like coffee, cocoa, or soup on hand to warm up.');
  } else {
    // Pleasant weather!
    title = 'Wonderful Outdoor Weather';
    type = 'success';
    advice.push('Excellent air and temperate climate. Highly recommend going for a jog, a walk in the park, or a hike!');
    advice.push('A lightweight sweater or light shirt is perfect for this climate.');
  }

  // Adding context-specific tidbits if not already added
  if (humidity > 80 && !isRainy && !isStormy) {
    advice.push('High humidity can make it feel warmer and cause perspiration. Opt for light, breathable cotton clothing.');
  }
  if (windKmh > 30) {
    advice.push(`Strong winds at ${Math.round(windKmh)} km/h. Secure loose outdoor items and be prepared for wind chill.`);
  }
  if (precipProbMax >= 40 && !isRainy && !isStormy) {
    advice.push(`Keep an eye on the sky! There is a ${precipProbMax}% chance of rain later today.`);
  }
  if (uvIndexMax >= 6 && tempCelsius < 32) {
    advice.push(`High UV index (${uvIndexMax}) despite mild temperatures. Protect your skin during peak daylight hours.`);
  }
  if (!isDay && weatherCode <= 1) {
    advice.push('Beautiful clear skies tonight! This is an ideal night for stargazing or a quiet evening walk.');
  }

  // Fallback advice in case list is empty (unlikely)
  if (advice.length === 0) {
    advice.push('Check the 7-day forecast below to stay fully updated on changing hourly patterns.');
  }

  return { title, type, advice };
}

// Map country codes to emoji flags
export function getCountryFlag(countryCode?: string): string {
  if (!countryCode) return '📍';
  const codePoints = countryCode
    .toUpperCase()
    .split('')
    .map((char) =>  127397 + char.charCodeAt(0));
  try {
    return String.fromCodePoint(...codePoints);
  } catch {
    return '📍';
  }
}

// Map of standard cities for the quick buttons
export const DEFAULT_CITIES = [
  { name: 'Tokyo', latitude: 35.6895, longitude: 139.69171, country: 'Japan', country_code: 'JP', timezone: 'Asia/Tokyo' },
  { name: 'New York', latitude: 40.71278, longitude: -74.00597, country: 'United States', country_code: 'US', timezone: 'America/New_York' },
  { name: 'London', latitude: 51.50853, longitude: -0.12574, country: 'United Kingdom', country_code: 'GB', timezone: 'Europe/London' },
  { name: 'Paris', latitude: 48.85341, longitude: 2.3488, country: 'France', country_code: 'FR', timezone: 'Europe/Paris' },
  { name: 'Sydney', latitude: -33.86785, longitude: 151.20732, country: 'Australia', country_code: 'AU', timezone: 'Australia/Sydney' },
];
