import React, { useEffect, useState } from 'react';
import api from '../api/api';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

export default function MyBookingsPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchBookings() {
      try {
        // Always use tenant endpoint - show bookings where current user is the tenant
        // This means: bookings that the current user made (regardless of their role)
        const res = await api.get('/bookings/tenant/');
        setBookings(res.data);
      } catch (err) {
        setError('Failed to load bookings.');
      }
    }
    if (user) {
      fetchBookings();
    }
  }, [user]);

  const cancelBooking = async id => {
    if (!window.confirm('Cancel this booking?')) return;
    try {
      const res = await api.post(`/bookings/${id}/cancel/`);
      window.open('http://localhost:8025', '_blank'); //
      setBookings(bookings.map(b => b.id === id ? { ...b, status: 'cancelled_by_user' } : b));
      alert(res.data.detail || 'Booking cancelled.');
    } catch (err) {
      if (err.response && err.response.data && err.response.data.detail) {
        alert(err.response.data.detail);
      } else {
        alert('Could not cancel booking.');
      }
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-4">My Bookings</h1>
      <p className="text-gray-600 mb-4">
        Bookings that you have made as a tenant
      </p>

      {error && <div className="text-red-600">{error}</div>}

      {bookings.map(booking => (
        <div key={booking.id} className="border-b py-2">
          <p>Booking <strong>#{booking.id}</strong> – Listing ID: <strong>{booking.listing}</strong></p>
          <p>Dates: {booking.check_in} to {booking.check_out}</p>
          <p>Status: <span className="font-medium">{statusLabel(booking.status)}</span></p>

          {/* Actions for current user as tenant */}
          {booking.status === 'pending' && (
            <button onClick={() => cancelBooking(booking.id)} className="text-red-600 hover:underline">Cancel</button>
          )}
          {booking.status === 'waiting_confirmation' && (
            <>
              <button onClick={() => navigate(`/booking-confirmation/${booking.id}`)} className="text-blue-600 hover:underline mr-4">Enter Code</button>
              <button onClick={() => cancelBooking(booking.id)} className="text-red-600 hover:underline">Cancel</button>
            </>
          )}
          {booking.status === 'accepted' && (
            <button onClick={() => cancelBooking(booking.id)} className="text-red-600 hover:underline">Cancel</button>
          )}
        </div>
      ))}

      {bookings.length === 0 && !error && (
        <div className="text-gray-500 text-center py-8">
          <p>You haven't made any bookings yet.</p>
          <p className="mt-2">
            <a href="/" className="text-blue-600 hover:underline">Browse listings</a> to make your first booking!
          </p>
        </div>
      )}
    </div>
  );
}

function statusLabel(status) {
  switch(status) {
    case 'pending':
      return 'Pending (awaiting landlord)';
    case 'waiting_confirmation':
      return 'Accepted - Waiting Confirmation';
    case 'accepted':
      return 'Confirmed';
    case 'declined':
      return 'Declined by Landlord';
    case 'cancelled_by_user':
      return 'Canceled';
    default:
      return status;
  }
}
