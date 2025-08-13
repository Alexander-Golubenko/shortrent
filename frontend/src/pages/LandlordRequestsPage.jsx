import React, { useEffect, useState } from 'react';
import api from '../api/api';

export default function LandlordRequestsPage() {
  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchBookings() {
      try {
        const res = await api.get('/bookings/landlord/');
        setBookings(res.data);
      } catch (err) {
        setError('Failed to load booking requests.');
      }
    }
    fetchBookings();
  }, []);

  const processBooking = async (id, decision) => {
    try {
      const res = await api.post(`/bookings/${id}/process/`, { decision });
      window.open('http://localhost:8025', '_blank');
      const detail = res.data.detail || (decision === 'accept' ? 'Booking accepted.' : 'Booking declined.');
      alert(detail);
      setBookings(bookings.map(b => {
        if (b.id === id) {
          return { ...b, status: decision === 'accept' ? 'waiting_confirmation' : 'declined' };
        }
        return b;
      }));
    } catch (err) {
      alert('Failed to process booking.');
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-4">Booking Requests</h1>
      {error && <div className="text-red-600">{error}</div>}
      {bookings.map(booking => (
        <div key={booking.id} className="border-b py-2">
          <p>Booking <strong>#{booking.id}</strong> for Listing <strong>ID {booking.listing}</strong></p>
          <p>Tenant: {booking.tenant.first_name} {booking.tenant.last_name} (User #{booking.tenant.id})</p>
          <p>Dates: {booking.check_in} to {booking.check_out}</p>
          <p>Status: <span className="font-medium">{booking.status === 'pending' ? 'Pending' : booking.status}</span></p>
          {booking.status === 'pending' && (
            <div className="space-x-4">
              <button onClick={() => processBooking(booking.id, 'accept')} className="text-green-600 hover:underline">Accept</button>
              <button onClick={() => processBooking(booking.id, 'reject')} className="text-red-600 hover:underline">Reject</button>
            </div>
          )}
          {booking.status === 'waiting_confirmation' && (
            <p className="text-blue-600">Accepted – Awaiting tenant confirmation</p>
          )}
          {booking.status !== 'pending' && booking.status !== 'waiting_confirmation' && (
            <p className="text-gray-600 capitalize">{booking.status.replace('_', ' ')}</p>
          )}
        </div>
      ))}
      {bookings.length === 0 && !error && <div>No booking requests at the moment.</div>}
    </div>
  );
}
