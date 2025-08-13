import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/api';

export default function BookingConfirmationPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [code, setCode] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async e => {
    e.preventDefault();
    setMessage('');
    setError('');
    try {
      await api.post('/bookings/confirm/', { booking_id: parseInt(id), code });
      setMessage('Booking confirmed successfully!');
      setTimeout(() => navigate('/bookings'), 1000);
    } catch (err) {
      if (err.response && err.response.data && err.response.data.detail) {
        setError(err.response.data.detail);
      } else if (err.response && err.response.data) {
        const data = err.response.data;
        const detail = data.booking_id || data.code || data.detail;
        setError(detail || 'Confirmation failed.');
      } else {
        setError('Confirmation failed.');
      }
    }
  };

  return (
    <div className="max-w-sm mx-auto bg-white p-6 rounded shadow">
      <h1 className="text-2xl font-semibold mb-4 text-center">Confirm Booking</h1>
      {message && <div className="text-green-600 mb-3">{message}</div>}
      {error && <div className="text-red-600 mb-3">{error}</div>}
      <form onSubmit={handleSubmit} className="space-y-4 text-center">
        <p className="text-gray-700">Enter the confirmation code sent to your email for booking #{id}.</p>
        <input 
          type="text" 
          value={code} 
          onChange={e => setCode(e.target.value)} 
          required 
          maxLength="10"
          className="w-full border rounded p-2"
          placeholder="Confirmation Code"
        />
        <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700">Confirm Booking</button>
      </form>
    </div>
  );
}