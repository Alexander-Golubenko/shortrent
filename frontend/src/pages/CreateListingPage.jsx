import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/api';
import { useAuth } from '../auth/AuthContext';
import { showToast } from '../components/Toast';
import LoadingSpinner from '../components/LoadingSpinner';

export default function CreateListingPage() {
  const navigate = useNavigate();
  const { user, setUser } = useAuth();

  const [userAddresses, setUserAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [listingData, setListingData] = useState({
    address: '',
    title: '',
    description: '',
    price: '',
    price_type: 'daily',
    rooms: '1',
    property_type: 'apartment'
  });

  useEffect(() => {
    fetchUserAddresses();
  }, []);

  /**
   * Fetch user's property addresses
   */
  const fetchUserAddresses = async () => {
    setLoading(true);
    try {
      const res = await api.get('/property-addresses/');
      const addresses = Array.isArray(res.data) ? res.data : res.data.results || [];
      setUserAddresses(addresses);
    } catch (err) {
      console.error('Failed to load addresses:', err);
      showToast.error('Failed to load your properties');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Format address for display in select
   */
  const formatAddressOption = (address) => {
    let display = `House ${address.house_number}`;
    if (address.apartment_number) {
      display += ` / Apt ${address.apartment_number}`;
    }
    display += ` (ID: ${address.id})`;
    return display;
  };

  /**
   * Handle form input changes
   */
  const handleChange = (e) => {
    setListingData({ ...listingData, [e.target.name]: e.target.value });
  };

  /**
   * Submit listing creation
   */
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!listingData.address) {
      showToast.error('Please select a property address');
      return;
    }

    setSubmitting(true);

    try {
      // Reload profile in case of role upgrade (tenant -> landlord)
      try {
        const prof = await api.get('/profile/');
        setUser(prof.data);
      } catch (_) {}

      const response = await api.post('/listings/', {
        address: parseInt(listingData.address),
        title: listingData.title,
        description: listingData.description,
        price: parseFloat(listingData.price),
        price_type: listingData.price_type,
        rooms: parseInt(listingData.rooms),
        property_type: listingData.property_type,
        amenities: null,
        is_active: true
      });

      showToast.success('Listing created successfully!');

      // Force reload of My Listings page data by navigating with state
      navigate('/my-listings', {
        state: { refresh: true, timestamp: Date.now() }
      });

    } catch (err) {
      console.error('Failed to create listing:', err);

      let errorMessage = 'Failed to create listing';
      if (err.response?.data?.detail) {
        errorMessage = err.response.data.detail;
      } else if (err.response?.data) {
        const errors = err.response.data;
        const errorMessages = [];
        for (const [field, messages] of Object.entries(errors)) {
          if (Array.isArray(messages)) {
            errorMessages.push(...messages);
          } else if (typeof messages === 'string') {
            errorMessages.push(messages);
          }
        }
        if (errorMessages.length > 0) {
          errorMessage = errorMessages.join('. ');
        }
      }

      showToast.error(errorMessage);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-8">
        <LoadingSpinner size="large" text="Loading your properties..." />
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto">
      <h1 className="text-2xl font-semibold mb-4">Create New Listing</h1>

      {userAddresses.length === 0 ? (
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center mb-6">
          <div className="text-red-600 text-5xl mb-3">⚠️</div>
          <h2 className="text-lg font-semibold text-red-800 mb-2">No Properties Available</h2>
          <p className="text-red-700 mb-4">
            Unable to load your property addresses. Please try refreshing the page.
          </p>
          <button
            onClick={fetchUserAddresses}
            className="bg-red-600 hover:bg-red-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
          >
            Refresh
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Property Selection */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h3 className="font-medium text-blue-900 mb-3">Select Your Property</h3>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Property Address
              </label>
              <select
                name="address"
                value={listingData.address}
                onChange={handleChange}
                required
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select a property...</option>
                {userAddresses.map(address => (
                  <option key={address.id} value={address.id}>
                    {formatAddressOption(address)}
                  </option>
                ))}
              </select>
              <p className="text-xs text-gray-500 mt-1">
                Only your registered properties are shown
              </p>
            </div>
          </div>

          {/* Listing Details */}
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
            <h3 className="font-medium text-gray-900 mb-3">Listing Details</h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Listing Title
                </label>
                <input
                  type="text"
                  name="title"
                  value={listingData.title}
                  onChange={handleChange}
                  required
                  placeholder="e.g., Cozy apartment in city center"
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  name="description"
                  value={listingData.description}
                  onChange={handleChange}
                  required
                  rows="3"
                  placeholder="Describe your property..."
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Price
                  </label>
                  <input
                    type="number"
                    name="price"
                    value={listingData.price}
                    onChange={handleChange}
                    required
                    min="0"
                    step="0.01"
                    placeholder="0.00"
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Price Type
                  </label>
                  <select
                    name="price_type"
                    value={listingData.price_type}
                    onChange={handleChange}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="daily">Per Day</option>
                    <option value="monthly">Per Month</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Number of Rooms
                  </label>
                  <input
                    type="number"
                    name="rooms"
                    value={listingData.rooms}
                    onChange={handleChange}
                    required
                    min="1"
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Property Type
                  </label>
                  <select
                    name="property_type"
                    value={listingData.property_type}
                    onChange={handleChange}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="apartment">Apartment</option>
                    <option value="house">House</option>
                    <option value="room">Room</option>
                    <option value="studio">Studio</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex space-x-3">
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
            >
              {submitting && <LoadingSpinner.Inline />}
              <span>{submitting ? 'Creating...' : 'Create Listing'}</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/my-listings')}
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  );
}