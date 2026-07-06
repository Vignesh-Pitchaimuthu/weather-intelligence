import { useState, useEffect, useRef } from 'react';
import { Search, MapPin, Loader2, X } from 'lucide-react';
import { City, TempUnit, SpeedUnit } from '../types';
import { DEFAULT_CITIES, getCountryFlag } from '../utils';

interface CitySearchProps {
  onSelectCity: (city: City) => void;
  selectedCity: City | null;
  tempUnit: TempUnit;
  speedUnit: SpeedUnit;
  onToggleTempUnit: (unit: TempUnit) => void;
  onToggleSpeedUnit: (unit: SpeedUnit) => void;
}

export default function CitySearch({
  onSelectCity,
  selectedCity,
  tempUnit,
  speedUnit,
  onToggleTempUnit,
  onToggleSpeedUnit,
}: CitySearchProps) {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<City[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close suggestions dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Fetch suggestions with a small debounce
  useEffect(() => {
    if (query.trim().length < 2) {
      setSuggestions([]);
      return;
    }

    const delayDebounce = setTimeout(async () => {
      setIsLoading(true);
      try {
        const res = await fetch(
          `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
            query
          )}&count=6&language=en&format=json`
        );
        const data = await res.json();
        if (data.results && data.results.length > 0) {
          const cities: City[] = data.results.map((item: any) => ({
            id: item.id,
            name: item.name,
            latitude: item.latitude,
            longitude: item.longitude,
            country: item.country || '',
            country_code: item.country_code || '',
            admin1: item.admin1 || '',
            timezone: item.timezone || 'UTC',
            elevation: item.elevation,
          }));
          setSuggestions(cities);
          setIsOpen(true);
        } else {
          setSuggestions([]);
        }
      } catch (err) {
        console.error('Error fetching cities:', err);
      } finally {
        setIsLoading(false);
      }
    }, 450);

    return () => clearTimeout(delayDebounce);
  }, [query]);

  const handleSelect = (city: City) => {
    onSelectCity(city);
    setQuery('');
    setSuggestions([]);
    setIsOpen(false);
  };

  const handleClear = () => {
    setQuery('');
    setSuggestions([]);
    setIsOpen(false);
  };

  return (
    <div id="city-search-container" className="w-full flex flex-col space-y-4">
      {/* Search Bar + Unit Toggles Row */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Search Input */}
        <div ref={dropdownRef} className="relative flex-1 max-w-xl">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
            <input
              id="city-search-input"
              type="text"
              className="w-full pl-11 pr-10 py-3 rounded-2xl bg-white border border-slate-200 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500 shadow-sm transition-all"
              placeholder="Search for a city (e.g. Kyoto, Vancouver...)"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setIsOpen(true);
              }}
              onFocus={() => setIsOpen(true)}
            />
            {isLoading ? (
              <Loader2 className="absolute right-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-sky-500 animate-spin" />
            ) : query ? (
              <button
                id="clear-search-btn"
                onClick={handleClear}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full text-slate-400 hover:bg-slate-100 transition-colors"
                aria-label="Clear search"
              >
                <X className="h-4 w-4" />
              </button>
            ) : null}
          </div>

          {/* Autocomplete Suggestions Dropdown */}
          {isOpen && suggestions.length > 0 && (
            <div
              id="search-suggestions-dropdown"
              className="absolute z-50 left-0 right-0 mt-2 bg-white rounded-2xl border border-slate-150 shadow-xl overflow-hidden divide-y divide-slate-100 max-h-72 overflow-y-auto animate-in fade-in duration-200"
            >
              {suggestions.map((city) => (
                <button
                  key={`${city.id}-${city.name}`}
                  id={`suggestion-item-${city.id}`}
                  onClick={() => handleSelect(city)}
                  className="w-full px-4 py-3 text-left hover:bg-sky-50/60 active:bg-sky-50 flex items-center justify-between transition-colors duration-150 group"
                >
                  <div className="flex items-center space-x-3">
                    <MapPin className="h-4.5 w-4.5 text-slate-400 group-hover:text-sky-500 transition-colors" />
                    <div>
                      <span className="font-medium text-slate-800 text-sm md:text-base">
                        {city.name}
                      </span>
                      {city.admin1 && (
                        <span className="text-slate-400 text-xs md:text-sm ml-1.5">
                          • {city.admin1}
                        </span>
                      )}
                      <span className="text-slate-400 text-xs md:text-sm ml-1.5">
                        {city.country}
                      </span>
                    </div>
                  </div>
                  <span className="text-xl filter drop-shadow-sm leading-none" role="img" aria-label={city.country}>
                    {getCountryFlag(city.country_code)}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Toggle Switches */}
        <div id="unit-toggles-container" className="flex items-center space-x-4">
          {/* Temp Toggle */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 shadow-inner">
            <button
              id="temp-celsius-btn"
              onClick={() => onToggleTempUnit('C')}
              className={`px-3 py-1.5 rounded-lg text-xs md:text-sm font-semibold transition-all ${
                tempUnit === 'C'
                  ? 'bg-white text-slate-800 shadow-sm'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              °C
            </button>
            <button
              id="temp-fahrenheit-btn"
              onClick={() => onToggleTempUnit('F')}
              className={`px-3 py-1.5 rounded-lg text-xs md:text-sm font-semibold transition-all ${
                tempUnit === 'F'
                  ? 'bg-white text-slate-800 shadow-sm'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              °F
            </button>
          </div>

          {/* Speed Toggle */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 shadow-inner">
            <button
              id="speed-kmh-btn"
              onClick={() => onToggleSpeedUnit('kmh')}
              className={`px-3 py-1.5 rounded-lg text-xs md:text-sm font-semibold transition-all ${
                speedUnit === 'kmh'
                  ? 'bg-white text-slate-800 shadow-sm'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              km/h
            </button>
            <button
              id="speed-mph-btn"
              onClick={() => onToggleSpeedUnit('mph')}
              className={`px-3 py-1.5 rounded-lg text-xs md:text-sm font-semibold transition-all ${
                speedUnit === 'mph'
                  ? 'bg-white text-slate-800 shadow-sm'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              mph
            </button>
          </div>
        </div>
      </div>

      {/* Quick Access City Chips */}
      <div id="quick-cities-container" className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider mr-1">
          Popular Cities:
        </span>
        {DEFAULT_CITIES.map((city) => {
          const isSelected = selectedCity?.name === city.name;
          return (
            <button
              key={city.name}
              id={`quick-city-btn-${city.name.toLowerCase().replace(' ', '-')}`}
              onClick={() => onSelectCity(city as City)}
              className={`px-4 py-1.5 rounded-full text-xs md:text-sm font-medium transition-all duration-200 cursor-pointer ${
                isSelected
                  ? 'bg-sky-500 text-white shadow-md shadow-sky-500/20 ring-2 ring-sky-500/10'
                  : 'bg-white hover:bg-slate-50 border border-slate-200 text-slate-600 shadow-sm active:scale-95'
              }`}
            >
              <span className="mr-1">{getCountryFlag(city.country_code)}</span>
              {city.name}
            </button>
          );
        })}
      </div>
    </div>
  );
}
