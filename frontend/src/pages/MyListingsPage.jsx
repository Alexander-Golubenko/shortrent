// frontend/src/pages/MyListingsPage.jsx

import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import api from '../api/api';

export default function MyListingsPage() {
  const location = useLocation();
  const [listings, setListings] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMyListings();
  }, []);

  // Force refresh when navigated from create page
  useEffect(() => {
    if (location.state?.refresh) {
      console.log('Force refreshing listings...');
      fetchMyListings();
    }
  }, [location.state]);

  async function fetchMyListings() {
    setLoading(true);
    try {
      console.log('Fetching my listings...');
      const res = await api.get('/listings/my/');
      const data = Array.isArray(res.data) ? res.data : res.data.results;
      console.log('Listings loaded:', data?.length || 0);
      setListings(data || []);
      setError('');
    } catch (err) {
      console.error('Failed to load listings:', err);
      setError('Failed to load your listings.');
    } finally {
      setLoading(false);
    }
  }

  const startEditing = listing => {
    setEditingId(listing.id);
    setEditForm({
      title: listing.title,
      description: listing.description,
      price: listing.price,
      price_type: listing.price_type,
      rooms: listing.rooms,
      property_type: listing.property_type,
      is_active: listing.is_active
    });
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditForm({});
  };

  const handleEditChange = e => {
    const { name, value, type, checked } = e.target;
    setEditForm({ ...editForm, [name]: type === 'checkbox' ? checked : value });
  };

  const saveEdit = async id => {
    try {
      // RED: use PATCH (partial) because server's update serializer expects address on full PUT
      await api.patch(`/listings/${id}/`, { // RED
        title: editForm.title,
        description: editForm.description,
        price: parseFloat(editForm.price),
        price_type: editForm.price_type,
        rooms: parseInt(editForm.rooms),
        property_type: editForm.property_type,
        is_active: editForm.is_active
      });
      setListings(listings.map(l => l.id === id ? { ...l, ...editForm } : l));
      cancelEditing();
    } catch (err) {
      alert('Failed to update listing.');
    }
  };

  const deleteListing = async id => {
    if (!window.confirm('Are you sure you want to delete this listing?')) return;
    try {
      await api.delete(`/listings/${id}/`);
      setListings(listings.filter(l => l.id !== id));
    } catch (err) {
      alert('Failed to delete listing.');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-8">
        <div className="text-gray-500">Loading your listings...</div>
      </div>
    );
  }

  if (error) {
    return <div className="text-red-600">{error}</div>;
  }

  return (
    <div>
      {/* Header with Create button */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold mb-2">My Listings</h1>
          <p className="text-gray-600">Manage your property listings</p>
        </div>
        <Link
          to="/create-listing"
          className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
        >
          + Create New Listing
        </Link>
      </div>

      {/* Empty state */}
      {listings.length === 0 && !error && (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-8 text-center">
          <div className="text-gray-400 text-6xl mb-4">📋</div>
          <h2 className="text-xl font-semibold text-gray-700 mb-2">No listings yet</h2>
          <p className="text-gray-600 mb-4">
            Create your first listing to start renting out your property
          </p>
          <Link
            to="/create-listing"
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-6 rounded-lg transition-colors"
          >
            Create Your First Listing
          </Link>
        </div>
      )}

      {/* Listings */}
      {listings.map(listing => (
        <div key={listing.id} className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm mb-4">
          {editingId === listing.id ? (
            <div className="space-y-4">
              <input name="title" value={editForm.title} onChange={handleEditChange} className="border rounded p-2 w-full text-lg font-semibold" />
              <textarea name="description" value={editForm.description} onChange={handleEditChange} className="border rounded p-2 w-full h-20" />
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Price</label>
                  <input name="price" type="number" value={editForm.price} onChange={handleEditChange} className="border rounded p-2 w-full" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Price Type</label>
                  <select name="price_type" value={editForm.price_type} onChange={handleEditChange} className="border rounded p-2 w-full">
                    <option value="daily">Per Day</option>
                    <option value="monthly">Per Month</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Rooms</label>
                  <input name="rooms" type="number" value={editForm.rooms} onChange={handleEditChange} className="border rounded p-2 w-full" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                  <select name="property_type" value={editForm.property_type} onChange={handleEditChange} className="border rounded p-2 w-full">
                    <option value="apartment">Apartment</option>
                    <option value="house">House</option>
                    <option value="room">Room</option>
                    <option value="studio">Studio</option>
                  </select>
                </div>
              </div>
              <label className="inline-flex items-center">
                <input type="checkbox" name="is_active" checked={editForm.is_active} onChange={handleEditChange} className="mr-2" />
                <span className="text-sm font-medium text-gray-700">Active</span>
              </label>
              <div className="flex space-x-3">
                <button onClick={() => saveEdit(listing.id)} className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700">Save</button>
                <button onClick={cancelEditing} className="bg-gray-300 px-4 py-2 rounded hover:bg-gray-400">Cancel</button>
              </div>
            </div>
          ) : (
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h2 className="font-semibold text-xl mb-2">{listing.title}</h2>
                <p className="text-gray-700 mb-3">{listing.description}</p>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600 mb-3">
                  <div>
                    <span className="font-medium">Price:</span> ${listing.price} ({listing.price_type})
                  </div>
                  <div>
                    <span className="font-medium">Rooms:</span> {listing.rooms}
                  </div>
                  <div>
                    <span className="font-medium">Type:</span> {listing.property_type}
                  </div>
                  <div>
                    <span className="font-medium">Status:</span>
                    <span className={`ml-1 ${listing.is_active ? 'text-green-600' : 'text-red-600'}`}>
                      {listing.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex space-x-2 ml-4">
                <button onClick={() => startEditing(listing)} className="text-blue-600 hover:text-blue-700 font-medium px-3 py-1 rounded border border-blue-600 hover:border-blue-700 transition-colors">
                  Edit
                </button>
                <button onClick={() => deleteListing(listing.id)} className="text-red-600 hover:text-red-700 font-medium px-3 py-1 rounded border border-red-600 hover:border-red-700 transition-colors">
                  Delete
                </button>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}