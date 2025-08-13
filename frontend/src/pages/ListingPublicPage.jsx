// frontend/src/pages/ListingPublicPage.jsx

import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import api from '../api/api';

export default function ListingPublicPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [listing, setListing] = useState(null);
  const [error, setError] = useState('');
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '', booking: '' });
  const [reviewError, setReviewError] = useState('');
  const [reviewSuccess, setReviewSuccess] = useState('');

  const DESCRIPTION_LIMIT = 120;
  const REVIEWS_LIMIT = 2;

  useEffect(() => {
    async function fetchListing() {
      try {
        const res = await api.get(`/listings/${id}/preview/`);
        setListing(res.data);
      } catch (err) {
        setError('Listing not found or inaccessible.');
      }
    }
    fetchListing();
  }, [id]);

  const handleReviewChange = e => {
    setReviewForm({ ...reviewForm, [e.target.name]: e.target.value });
  };

  const handleReviewSubmit = async e => {
    e.preventDefault();
    setReviewError('');
    setReviewSuccess('');
    try {
      await api.post('/reviews/', {
        listing: parseInt(id),
        booking: reviewForm.booking ? parseInt(reviewForm.booking) : null,
        rating: parseInt(reviewForm.rating),
        comment: reviewForm.comment
      });
      setReviewSuccess('Review submitted successfully.');
      const updatedListing = { ...listing };
      updatedListing.reviews_count = (updatedListing.reviews_count || 0) + 1;
      setListing(updatedListing);
      setReviewForm({ rating: 5, comment: '', booking: '' });
    } catch (err) {
      if (err.response && err.response.data) {
        const detail = err.response.data.detail;
        setReviewError(detail || 'Failed to submit review. Make sure you have a completed booking for this listing.');
      } else {
        setReviewError('Failed to submit review.');
      }
    }
  };

  if (error) {
    return <div className="text-red-600">{error}</div>;
  }
  if (!listing) {
    return <div>Loading listing...</div>;
  }

  // guest sees only first REVIEWS_LIMIT reviews
  const reviewsToShow = listing.reviews
    ? user
      ? listing.reviews
      : listing.reviews.slice(0, REVIEWS_LIMIT)
    : [];

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-2">{listing.title}</h1>
      <p className="text-gray-700 mb-4">
        {user
          ? listing.description
          : listing.description.length > DESCRIPTION_LIMIT
            ? listing.description.slice(0, DESCRIPTION_LIMIT) + '...'
            : listing.description}
      </p>
      {listing.images && listing.images.length > 0 && (
        <div className="grid grid-cols-2 gap-4 mb-4">
          {listing.images.map(img => (
            <img key={img.id} src={img.image} alt={listing.title} className="w-full h-48 object-cover rounded" />
          ))}
        </div>
      )}
      {user && (
        <>
          <p className="mb-2"><strong>Location:</strong> {listing.address?.street?.name}, {listing.address?.house_number}{listing.address?.apartment_number ? '/' + listing.address.apartment_number : ''}, {listing.address?.city?.name}, {listing.address?.region?.name}, {listing.address?.country?.name}</p>
          <p className="mb-2"><strong>Price:</strong> {listing.price} per {listing.price_type === 'daily' ? 'day' : 'month'}</p>
          <p className="mb-2"><strong>Rooms:</strong> {listing.rooms}</p>
          <p className="mb-4"><strong>Type:</strong> {listing.property_type}</p>
          {listing.amenities && <p className="mb-4"><strong>Amenities:</strong> {Object.values(listing.amenities).join(', ')}</p>}
        </>
      )}
      {listing.average_rating > 0 && (
        <p className="text-yellow-500 mt-1 mb-2">
          Rating: {listing.average_rating.toFixed(1)} ({listing.reviews_count} reviews)
        </p>
      )}
      {reviewsToShow.length > 0 && (
        <div className="mb-6">
          <h2 className="text-xl font-semibold mb-2">Recent Reviews</h2>
          {reviewsToShow.map((rev, idx) => (
            <div key={idx} className="mb-2 p-2 border-b">
              <p className="text-sm text-gray-800"><strong>{rev.tenant?.first_name || 'Tenant'}:</strong> {rev.comment}</p>
              <p className="text-sm text-yellow-600">Rating: {rev.rating}/5</p>
            </div>
          ))}
          {!user && listing.reviews && listing.reviews.length > REVIEWS_LIMIT && (
            <div className="text-gray-500 text-sm">Sign in to see all reviews.</div>
          )}
        </div>
      )}

      {/* Form for reviews - only for tenants */}
      {user && user.role === 'tenant' && (
        <div className="bg-gray-100 p-4 rounded">
          <h2 className="text-lg font-semibold mb-2">Leave a Review</h2>
          {reviewError && <div className="text-red-600 mb-2">{reviewError}</div>}
          {reviewSuccess && <div className="text-green-600 mb-2">{reviewSuccess}</div>}
          <form onSubmit={handleReviewSubmit} className="space-y-2">
            <div>
              <label className="block text-sm">Booking ID (for completed booking)</label>
              <input
                type="number"
                name="booking"
                value={reviewForm.booking}
                onChange={handleReviewChange}
                required
                className="border p-1 rounded w-32"
              />
            </div>
            <div>
              <label className="block text-sm">Rating</label>
              <select name="rating" value={reviewForm.rating} onChange={handleReviewChange} className="border p-1 rounded">
                {[5,4,3,2,1].map(n => <option key={n} value={n}>{n}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm">Comment</label>
              <textarea
                name="comment"
                value={reviewForm.comment}
                onChange={handleReviewChange}
                className="w-full border rounded p-1"
              />
            </div>
            <button type="submit" className="bg-blue-600 text-white px-4 py-1 rounded hover:bg-blue-700">Submit Review</button>
          </form>
        </div>
      )}
    </div>
  );
}