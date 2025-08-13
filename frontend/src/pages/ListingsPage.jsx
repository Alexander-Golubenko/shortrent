import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/api';
import { useAuth } from '../auth/AuthContext';
import Pagination from '../components/Pagination';
import SearchFilters from '../components/SearchFilters';
import LoadingSpinner from '../components/LoadingSpinner';

function toApiRelative(url) {
  if (!url) return '/listings/';
  if (url.startsWith('/')) {
    return url.startsWith('/api/') ? url.slice(4) : url;
  }
  try {
    const u = new URL(url);
    const p = u.pathname + u.search;
    return p.startsWith('/api/') ? p.slice(4) : p;
  } catch {
    return '/listings/';
  }
}

export default function ListingsPage() {
  const { user } = useAuth();
  const [listings, setListings] = useState([]);
  const [nextCursor, setNextCursor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filtersLoading, setFiltersLoading] = useState(false);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({});
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  const DESCRIPTION_LIMIT = 80;

  /**
   * Build query parameters from filters object
   */
  const buildQueryParams = useCallback((filterParams) => {
    const params = {};

    // Add all non-empty filter parameters
    Object.entries(filterParams).forEach(([key, value]) => {
      if (value !== null && value !== undefined && value !== '') {
        if (Array.isArray(value)) {
          // Handle property_type array - send each type separately
          if (value.length > 0) {
            if (key === 'property_type') {
              // For multiple property types, we might need to adjust backend to handle arrays
              // For now, let's send the first one or implement OR logic
              params[key] = value[0]; // TODO: Backend might need array support
            } else {
              params[key] = value.join(',');
            }
          }
        } else {
          params[key] = value;
        }
      }
    });

    return params;
  }, []);

  /**
   * Fetch listings with current filters
   */
  const fetchListings = useCallback(async (endpoint = '/listings/', { append = false } = {}) => {
    if (append) {
      setFiltersLoading(true);
    } else {
      setLoading(true);
    }

    setError('');

    try {
      const params = buildQueryParams(filters);
      const res = await api.get(endpoint, { params });
      const data = res.data;

      setListings(prev => (append ? [...prev, ...data.results] : data.results));
      setNextCursor(data.next || null);
    } catch (err) {
      console.error('Failed to load listings:', err);
      setError('Failed to load listings.');
    } finally {
      setLoading(false);
      setFiltersLoading(false);
    }
  }, [filters, buildQueryParams]);

  /**
   * Initial load
   */
  useEffect(() => {
    fetchListings('/listings/');
  }, []);

  /**
   * Reload when filters change
   */
  useEffect(() => {
    if (Object.keys(filters).length > 0) {
      setListings([]);
      setNextCursor(null);
      fetchListings('/listings/');
    }
  }, [filters, fetchListings]);

  /**
   * Handle filter changes from SearchFilters component
   */
  const handleFiltersChange = useCallback((newFilters) => {
    setFilters(newFilters);
  }, []);

  /**
   * Handle load more with current filters
   */
  const handleLoadMore = () => {
    if (!nextCursor || filtersLoading) return;
    const endpoint = toApiRelative(nextCursor);
    fetchListings(endpoint, { append: true });
  };

  /**
   * Toggle mobile filters visibility
   */
  const toggleMobileFilters = () => {
    setShowMobileFilters(!showMobileFilters);
  };

  return (
    <div className="space-y-6">
      {/* Navigation Buttons */}
      <div className="flex flex-wrap gap-4">
        {!user && (
          <>
            <Link to="/login?redirect=/bookings" className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700">
              My Bookings
            </Link>
            <Link to="/login?redirect=/my-listings" className="bg-purple-600 text-white px-4 py-2 rounded hover:bg-purple-700">
              My Listings
            </Link>
          </>
        )}
        {user && user.role === 'tenant' && (
          <>
            <Link to="/bookings" className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700">
              My Bookings
            </Link>
          </>
        )}
        {user && user.role === 'landlord' && (
          <>
            <Link to="/my-property" className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
              List Your Property
            </Link>
            <Link to="/my-listings" className="bg-purple-600 text-white px-4 py-2 rounded hover:bg-purple-700">
              My Listings
            </Link>
            <Link to="/bookings" className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700">
              My Bookings
            </Link>
            <Link to="/requests" className="bg-yellow-600 text-white px-4 py-2 rounded hover:bg-yellow-700">
              Requests
            </Link>
          </>
        )}
        {user && user.role === 'admin' && (
          <>
            <Link to="/create-listing" className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
              List Your Property
            </Link>
            <Link to="/my-listings" className="bg-purple-600 text-white px-4 py-2 rounded hover:bg-purple-700">
              My Listings
            </Link>
            <Link to="/bookings" className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700">
              My Bookings
            </Link>
            <Link to="/requests" className="bg-yellow-600 text-white px-4 py-2 rounded hover:bg-yellow-700">
              Requests
            </Link>
          </>
        )}

        {/* Mobile Filter Toggle */}
        <button
          onClick={toggleMobileFilters}
          className="lg:hidden bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-700 flex items-center space-x-2"
        >
          <span>🔍</span>
          <span>Filters</span>
        </button>
      </div>

      {/* Main Content Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Filters Sidebar - Desktop */}
        <div className="hidden lg:block lg:col-span-1">
          <div className="sticky top-4">
            <SearchFilters
              onFiltersChange={handleFiltersChange}
              loading={filtersLoading}
              initialFilters={filters}
            />
          </div>
        </div>

        {/* Mobile Filters - Collapsible */}
        {showMobileFilters && (
          <div className="lg:hidden col-span-1 mb-6">
            <SearchFilters
              onFiltersChange={handleFiltersChange}
              loading={filtersLoading}
              initialFilters={filters}
            />
            <button
              onClick={toggleMobileFilters}
              className="mt-4 w-full bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-700"
            >
              Hide Filters
            </button>
          </div>
        )}

        {/* Results Area */}
        <div className="lg:col-span-3">
          {/* Results Header */}
          <div className="flex justify-between items-center mb-4">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">
                Property Listings
              </h2>
              {!loading && (
                <p className="text-sm text-gray-600">
                  {listings.length} listing{listings.length !== 1 ? 's' : ''} found
                </p>
              )}
            </div>

            {/* Active Filters Indicator */}
            {Object.values(filters).some(v =>
              v && (Array.isArray(v) ? v.length > 0 : v !== '' && v !== '-created_at')
            ) && (
              <div className="text-sm text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
                Filters applied
              </div>
            )}
          </div>

          {/* Error State */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded mb-4">
              {error}
            </div>
          )}

          {/* Loading State */}
          {loading && (
            <div className="flex justify-center py-12">
              <LoadingSpinner size="large" text="Loading listings..." />
            </div>
          )}

          {/* Empty State */}
          {!loading && listings.length === 0 && !error && (
            <div className="text-center py-12">
              <div className="text-gray-400 text-6xl mb-4">🏠</div>
              <h3 className="text-lg font-semibold text-gray-700 mb-2">No listings found</h3>
              <p className="text-gray-600 mb-4">
                Try adjusting your filters or search criteria
              </p>
              <button
                onClick={() => setFilters({})}
                className="text-blue-600 hover:text-blue-700 font-medium"
              >
                Clear all filters
              </button>
            </div>
          )}

          {/* Listings Grid */}
          {!loading && listings.length > 0 && (
            <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
              {listings.map(listing => {
                const normalizedImages = Array.isArray(listing.images)
                  ? listing.images
                  : listing.images
                    ? [listing.images]
                    : [];

                return (
                  <Link
                    to={`/listings/${listing.id}/preview`}
                    key={listing.id}
                    className="block bg-white border border-gray-200 rounded-lg overflow-hidden hover:shadow-lg transition-shadow duration-200"
                  >
                    {/* Listing Image */}
                    {normalizedImages.length > 0 ? (
                      <img
                        src={normalizedImages[0].image}
                        alt={listing.title}
                        className="h-48 w-full object-cover"
                      />
                    ) : (
                      <div className="h-48 w-full bg-gray-300 flex items-center justify-center">
                        <span className="text-gray-500">No Image</span>
                      </div>
                    )}

                    {/* Listing Content */}
                    <div className="p-4">
                      <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2">
                        {listing.title}
                      </h3>

                      <p className="text-gray-700 text-sm mb-3 line-clamp-2">
                        {user
                          ? listing.description
                          : listing.description.length > DESCRIPTION_LIMIT
                            ? listing.description.slice(0, DESCRIPTION_LIMIT) + '...'
                            : listing.description}
                      </p>

                      {/* Price for authenticated users */}
                      {user && (
                        <p className="text-green-700 font-semibold mb-2">
                          ${listing.price} / {listing.price_type === 'daily' ? 'day' : 'month'}
                        </p>
                      )}

                      {/* Location */}
                      <p className="text-sm text-gray-600 mb-2">
                        {user && listing.address
                          ? `${listing.address.city?.name}, ${listing.address.region?.name}, ${listing.address.country?.name}`
                          : listing.address?.city?.name || 'Location not specified'}
                      </p>

                      {/* Rating */}
                      {listing.average_rating > 0 && (
                        <div className="flex items-center text-yellow-500 text-sm">
                          <span className="mr-1">⭐</span>
                          <span>{listing.average_rating.toFixed(1)}</span>
                          <span className="text-gray-500 ml-1">
                            ({listing.reviews_count} review{listing.reviews_count !== 1 ? 's' : ''})
                          </span>
                        </div>
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>
          )}

          {/* Loading More Indicator */}
          {filtersLoading && !loading && (
            <div className="flex justify-center py-6">
              <LoadingSpinner size="medium" text="Loading more..." />
            </div>
          )}

          {/* Load More Button */}
          {nextCursor && !filtersLoading && !loading && (
            <div className="mt-8">
              <Pagination
                next={nextCursor}
                prev={null}
                onNext={handleLoadMore}
                onPrev={null}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}