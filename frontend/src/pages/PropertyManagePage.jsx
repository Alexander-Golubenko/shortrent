import React, { useEffect, useState } from 'react';
import api from '../api/api';
import { showToast } from '../components/Toast';
import LoadingSpinner from '../components/LoadingSpinner';

export default function PropertyManagePage() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [showCreateForm, setShowCreateForm] = useState(false);

  useEffect(() => {
    fetchProperties();
  }, []);

  /**
   * Fetch user's properties (addresses)
   */
  const fetchProperties = async () => {
    setLoading(true);
    try {
      const res = await api.get('/property-addresses/');
      // Backend now returns only user's addresses - no filtering needed
      const userProperties = Array.isArray(res.data) ? res.data : res.data.results || [];
      setProperties(userProperties);
      setError(''); // Clear any previous errors
    } catch (err) {
      console.error('API Error:', err);
      if (err.response?.status === 401) {
        setError('Please log in to view your properties.');
      } else if (err.response?.status === 403) {
        setError('You do not have permission to view properties.');
      } else {
        setError('Failed to load your properties.');
      }
    } finally {
      setLoading(false);
    }
  };

  /**
   * Start editing property
   */
  const startEditing = (property) => {
    setEditingId(property.id);
    setEditForm({
      house_number: property.house_number,
      apartment_number: property.apartment_number || '',
      in_apartment_building: property.in_apartment_building
    });
  };

  /**
   * Cancel editing
   */
  const cancelEditing = () => {
    setEditingId(null);
    setEditForm({});
  };

  /**
   * Handle edit form changes
   */
  const handleEditChange = (e) => {
    const { name, value, type, checked } = e.target;
    setEditForm(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  /**
   * Save property changes
   */
  const saveProperty = async (id) => {
    try {
      await api.patch(`/property-addresses/${id}/`, editForm);
      showToast.success('Property updated successfully');

      // Update local state
      setProperties(properties.map(p =>
        p.id === id ? { ...p, ...editForm } : p
      ));
      cancelEditing();
    } catch (err) {
      showToast.error('Failed to update property');
    }
  };

  /**
   * Delete property
   */
  const deleteProperty = async (id) => {
    if (!window.confirm('Are you sure you want to delete this property? This will also delete all associated listings.')) {
      return;
    }

    try {
      await api.delete(`/property-addresses/${id}/`);
      showToast.success('Property deleted successfully');
      setProperties(properties.filter(p => p.id !== id));
    } catch (err) {
      if (err.response?.data?.detail) {
        showToast.error(err.response.data.detail);
      } else {
        showToast.error('Failed to delete property');
      }
    }
  };

  /**
   * Format address for display
   * Note: API returns only IDs, not nested objects
   */
  const formatAddress = (property) => {
    // Since API returns only IDs, we need to show what we have
    let address = `Address ID: ${property.id}`;

    if (property.house_number) {
      address = `House ${property.house_number}`;
    }

    if (property.apartment_number) {
      address += ` / Apt ${property.apartment_number}`;
    }

    // TODO: We need to either modify backend to include nested objects
    // or make separate API calls to get street/city/region/country names
    return address;
  };

  if (loading) {
    return (
      <div className="flex justify-center py-8">
        <LoadingSpinner size="large" text="Loading your properties..." />
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold mb-2">My Property</h1>
          <p className="text-gray-600">Manage your real estate addresses</p>
        </div>
        <button
          onClick={() => setShowCreateForm(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
        >
          + Add New Property
        </button>
      </div>

      {/* Error message */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      {/* Properties list */}
      {properties.length === 0 && !error ? (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-8 text-center">
          <div className="text-gray-400 text-6xl mb-4">🏠</div>
          <h2 className="text-xl font-semibold text-gray-700 mb-2">No properties yet</h2>
          <p className="text-gray-600 mb-4">
            Add your first property to start creating listings
          </p>
          <button
            onClick={() => setShowCreateForm(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-6 rounded-lg transition-colors"
          >
            Add Your First Property
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {properties.map(property => (
            <div key={property.id} className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
              {editingId === property.id ? (
                /* Edit mode */
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        House Number
                      </label>
                      <input
                        type="text"
                        name="house_number"
                        value={editForm.house_number}
                        onChange={handleEditChange}
                        className="w-full border border-gray-300 rounded-md px-3 py-2"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Apartment Number
                      </label>
                      <input
                        type="text"
                        name="apartment_number"
                        value={editForm.apartment_number}
                        onChange={handleEditChange}
                        disabled={!editForm.in_apartment_building}
                        className="w-full border border-gray-300 rounded-md px-3 py-2 disabled:bg-gray-100"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="inline-flex items-center">
                      <input
                        type="checkbox"
                        name="in_apartment_building"
                        checked={editForm.in_apartment_building}
                        onChange={handleEditChange}
                        className="mr-2"
                      />
                      <span className="text-sm font-medium text-gray-700">
                        In apartment building
                      </span>
                    </label>
                  </div>
                  <div className="flex space-x-3">
                    <button
                      onClick={() => saveProperty(property.id)}
                      className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md transition-colors"
                    >
                      Save Changes
                    </button>
                    <button
                      onClick={cancelEditing}
                      className="bg-gray-300 hover:bg-gray-400 text-gray-700 px-4 py-2 rounded-md transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                /* View mode */
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-1">
                      {formatAddress(property)}
                    </h3>
                    <div className="text-sm text-gray-600 space-y-1">
                      <p>
                        <span className="font-medium">Country ID:</span> {property.country}
                      </p>
                      <p>
                        <span className="font-medium">City ID:</span> {property.city}
                      </p>
                      <p>
                        <span className="font-medium">Type:</span>{' '}
                        {property.in_apartment_building ? 'Apartment Building' : 'House'}
                      </p>
                      {property.zipcode && (
                        <p>
                          <span className="font-medium">ZIP ID:</span> {property.zipcode}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => startEditing(property)}
                      className="text-blue-600 hover:text-blue-700 font-medium px-3 py-1 rounded border border-blue-600 hover:border-blue-700 transition-colors"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => deleteProperty(property.id)}
                      className="text-red-600 hover:text-red-700 font-medium px-3 py-1 rounded border border-red-600 hover:border-red-700 transition-colors"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Create form modal - TODO: Create PropertyCreateModal component */}
      {showCreateForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h2 className="text-xl font-semibold mb-4">Add New Property</h2>
            <p className="text-gray-600 mb-4">
              This will redirect you to the property creation form.
            </p>
            <div className="flex space-x-3">
              <button
                onClick={() => {
                  setShowCreateForm(false);
                  window.location.href = '/create-listing';
                }}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md transition-colors"
              >
                Continue
              </button>
              <button
                onClick={() => setShowCreateForm(false)}
                className="bg-gray-300 hover:bg-gray-400 text-gray-700 px-4 py-2 rounded-md transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}