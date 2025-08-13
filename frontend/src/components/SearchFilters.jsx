import React, { useState, useEffect, useCallback } from 'react';
import api from '../api/api';
import LoadingSpinner from './LoadingSpinner';
import { showToast } from './Toast';

/**
 * SearchFilters component for listing search and filtering
 * Features:
 * - Dynamic filter options from API
 * - Separate price ranges for daily/monthly rentals
 * - Location and property type filtering
 * - Sorting options
 * - Real-time filter state management
 *
 * Props:
 * - onFiltersChange: (filters: object) => void - Callback when filters change
 * - initialFilters?: object - Initial filter values
 * - loading?: boolean - Loading state for parent component
 */
export default function SearchFilters({
  onFiltersChange,
  initialFilters = {},
  loading = false
}) {
  // Filter options from API
  const [filterOptions, setFilterOptions] = useState(null);
  const [optionsLoading, setOptionsLoading] = useState(true);
  const [optionsError, setOptionsError] = useState('');

  // Current filter state
  const [filters, setFilters] = useState({
    // Location filters
    city: '',
    region: '',

    // Daily price filters
    daily_price_min: '',
    daily_price_max: '',

    // Monthly price filters
    monthly_price_min: '',
    monthly_price_max: '',

    // Property filters
    rooms_min: '',
    rooms_max: '',
    property_type: [],

    // Sort options
    ordering: '-created_at',

    // Text search
    q: '',

    ...initialFilters
  });

  /**
   * Fetch filter options from API on component mount
   */
  useEffect(() => {
    fetchFilterOptions();
  }, []);

  /**
   * Notify parent component when filters change
   */
  useEffect(() => {
    if (onFiltersChange) {
      onFiltersChange(filters);
    }
  }, [filters, onFiltersChange]);

  /**
   * Fetch dynamic filter options from backend
   */
  const fetchFilterOptions = async () => {
    setOptionsLoading(true);
    setOptionsError('');

    try {
      const response = await api.get('/listings/filter-options/');
      setFilterOptions(response.data);
    } catch (error) {
      console.error('Failed to fetch filter options:', error);
      setOptionsError('Failed to load filter options');

      if (error.response?.status === 401) {
        showToast.error('Please log in to access filters');
      } else {
        showToast.error('Failed to load filter options');
      }
    } finally {
      setOptionsLoading(false);
    }
  };

  /**
   * Handle input changes with debouncing for better performance
   */
  const handleFilterChange = useCallback((key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  }, []);

  /**
   * Handle property type checkbox changes (multiple selection)
   */
  const handlePropertyTypeChange = (type, checked) => {
    setFilters(prev => ({
      ...prev,
      property_type: checked
        ? [...prev.property_type, type]
        : prev.property_type.filter(t => t !== type)
    }));
  };

  /**
   * Clear all filters
   */
  const clearFilters = () => {
    setFilters({
      city: '',
      region: '',
      daily_price_min: '',
      daily_price_max: '',
      monthly_price_min: '',
      monthly_price_max: '',
      rooms_min: '',
      rooms_max: '',
      property_type: [],
      ordering: '-created_at',
      q: ''
    });
  };

  /**
   * Check if any filters are active
   */
  const hasActiveFilters = () => {
    return filters.city ||
           filters.daily_price_min ||
           filters.daily_price_max ||
           filters.monthly_price_min ||
           filters.monthly_price_max ||
           filters.rooms_min ||
           filters.rooms_max ||
           filters.property_type.length > 0 ||
           filters.q;
  };

  if (optionsLoading) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-sm border">
        <LoadingSpinner size="medium" text="Loading filters..." />
      </div>
    );
  }

  if (optionsError) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-sm border">
        <div className="text-center">
          <div className="text-red-500 mb-3">⚠️</div>
          <p className="text-red-600 text-sm mb-3">{optionsError}</p>
          <button
            onClick={fetchFilterOptions}
            className="text-blue-600 hover:text-blue-700 text-sm font-medium"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!filterOptions) {
    return null;
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">Filters</h3>
        {hasActiveFilters() && (
          <button
            onClick={clearFilters}
            className="text-sm text-blue-600 hover:text-blue-700 font-medium"
          >
            Clear All
          </button>
        )}
      </div>

      {/* Text Search */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Search
        </label>
        <input
          type="text"
          value={filters.q}
          onChange={(e) => handleFilterChange('q', e.target.value)}
          placeholder="Search listings..."
          className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        />
      </div>

      {/* Location */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          📍 Location
        </label>
        <select
          value={filters.city}
          onChange={(e) => handleFilterChange('city', e.target.value)}
          className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="">All Cities</option>
          {filterOptions.cities?.map(city => (
            <option key={city.id} value={city.name}>
              {city.name}
            </option>
          ))}
        </select>
      </div>

      {/* Daily Prices */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          💰 Daily Rentals
        </label>
        <div className="space-y-3">
          <div className="text-xs text-gray-500">
            Range: ${filterOptions.price_ranges?.daily?.min || 0} - ${filterOptions.price_ranges?.daily?.max || 1000} per day
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <input
                type="number"
                value={filters.daily_price_min}
                onChange={(e) => handleFilterChange('daily_price_min', e.target.value)}
                placeholder="Min"
                min={filterOptions.price_ranges?.daily?.min || 0}
                max={filterOptions.price_ranges?.daily?.max || 1000}
                className="w-full border border-gray-300 rounded-md px-2 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
            <div>
              <input
                type="number"
                value={filters.daily_price_max}
                onChange={(e) => handleFilterChange('daily_price_max', e.target.value)}
                placeholder="Max"
                min={filterOptions.price_ranges?.daily?.min || 0}
                max={filterOptions.price_ranges?.daily?.max || 1000}
                className="w-full border border-gray-300 rounded-md px-2 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Monthly Prices */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          🏠 Monthly Rentals
        </label>
        <div className="space-y-3">
          <div className="text-xs text-gray-500">
            Range: ${filterOptions.price_ranges?.monthly?.min || 0} - ${filterOptions.price_ranges?.monthly?.max || 5000} per month
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <input
                type="number"
                value={filters.monthly_price_min}
                onChange={(e) => handleFilterChange('monthly_price_min', e.target.value)}
                placeholder="Min"
                min={filterOptions.price_ranges?.monthly?.min || 0}
                max={filterOptions.price_ranges?.monthly?.max || 5000}
                className="w-full border border-gray-300 rounded-md px-2 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
            <div>
              <input
                type="number"
                value={filters.monthly_price_max}
                onChange={(e) => handleFilterChange('monthly_price_max', e.target.value)}
                placeholder="Max"
                min={filterOptions.price_ranges?.monthly?.min || 0}
                max={filterOptions.price_ranges?.monthly?.max || 5000}
                className="w-full border border-gray-300 rounded-md px-2 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Rooms */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          🏘️ Number of Rooms
        </label>
        <div className="space-y-3">
          <div className="text-xs text-gray-500">
            Range: {filterOptions.rooms_range?.min || 1} - {filterOptions.rooms_range?.max || 10} rooms
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <input
                type="number"
                value={filters.rooms_min}
                onChange={(e) => handleFilterChange('rooms_min', e.target.value)}
                placeholder="Min rooms"
                min={filterOptions.rooms_range?.min || 1}
                max={filterOptions.rooms_range?.max || 10}
                className="w-full border border-gray-300 rounded-md px-2 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
            <div>
              <input
                type="number"
                value={filters.rooms_max}
                onChange={(e) => handleFilterChange('rooms_max', e.target.value)}
                placeholder="Max rooms"
                min={filterOptions.rooms_range?.min || 1}
                max={filterOptions.rooms_range?.max || 10}
                className="w-full border border-gray-300 rounded-md px-2 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Property Type */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          🏠 Property Type
        </label>
        <div className="space-y-2">
          {filterOptions.property_types?.map(type => (
            <label key={type.value} className="flex items-center">
              <input
                type="checkbox"
                checked={filters.property_type.includes(type.value)}
                onChange={(e) => handlePropertyTypeChange(type.value, e.target.checked)}
                className="mr-2 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm text-gray-700">{type.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Sort By */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          ⚡ Sort By
        </label>
        <select
          value={filters.ordering}
          onChange={(e) => handleFilterChange('ordering', e.target.value)}
          className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="-created_at">Latest First</option>
          <option value="created_at">Oldest First</option>
          <option value="-views_count">Most Popular</option>
          <option value="views_count">Least Popular</option>
          <option value="-average_rating">Highest Rated</option>
          <option value="average_rating">Lowest Rated</option>
        </select>
      </div>

      {/* Active Filters Count */}
      {hasActiveFilters() && (
        <div className="text-center pt-3 border-t border-gray-200">
          <span className="text-sm text-blue-600 font-medium">
            {Object.values(filters).filter(v =>
              v && (Array.isArray(v) ? v.length > 0 : v !== '-created_at')
            ).length} filters active
          </span>
        </div>
      )}

      {/* Loading overlay for parent */}
      {loading && (
        <div className="absolute inset-0 bg-white bg-opacity-75 flex items-center justify-center rounded-lg">
          <LoadingSpinner size="small" text="Filtering..." />
        </div>
      )}
    </div>
  );
}


// Component is ready for TypeScript conversion if needed
// Props interface for reference:
// interface SearchFiltersProps {
//   onFiltersChange: (filters: object) => void;
//   initialFilters?: object;
//   loading?: boolean;
// }