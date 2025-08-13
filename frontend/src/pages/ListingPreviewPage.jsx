import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import api from '../api/api';
import BookingModal from '../components/BookingModal';
import Gallery from '../components/Gallery'; // НОВЫЙ ИМПОРТ
import { showToast } from '../components/Toast';

export default function ListingPreviewPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [listing, setListing] = useState(null);
  const [error, setError] = useState('');

  // New state for BookingModal
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);

  // Ограничения для guest
  const DESCRIPTION_LIMIT = 80;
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

  /**
   * Handle successful booking creation
   */
  const handleBookingSuccess = (bookingData) => {
    showToast.success(
      `Booking request sent! Check your email for updates. Booking ID: #${bookingData.id}`
    );
  };

  /**
   * Check if current user can book this listing
   */
  const canUserBook = () => {
    if (!user || !listing) {
      return false;
    }
    return true;
  };

  if (error) return <div className="text-red-600">{error}</div>;
  if (!listing) return <div>Loading...</div>;

  // Guest — видит только первые REVIEWS_LIMIT отзывов
  const reviewsToShow = listing.reviews
    ? user
      ? listing.reviews
      : listing.reviews.slice(0, REVIEWS_LIMIT)
    : [];

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-2">{listing.title}</h1>

      {/* Описание: guest — обрезано, авторизованный — полностью */}
      <p className="text-gray-700 mb-4">
        {user
          ? listing.description
          : listing.description.length > DESCRIPTION_LIMIT
            ? listing.description.slice(0, DESCRIPTION_LIMIT) + '...'
            : listing.description}
      </p>

      {/* ЗАМЕНИЛИ: Галерея вместо простого grid */}
      {listing.images && listing.images.length > 0 && (
        <div className="mb-4">
          <Gallery images={listing.images} />
        </div>
      )}

      {/* Только для авторизованных — подробности */}
      {user && (
        <>
          <p className="mb-2"><strong>Location:</strong> {listing.address?.street?.name}, {listing.address?.house_number}{listing.address?.apartment_number ? '/' + listing.address.apartment_number : ''}, {listing.address?.city?.name}, {listing.address?.region?.name}, {listing.address?.country?.name}</p>
          <p className="mb-2"><strong>Price:</strong> {listing.price} per {listing.price_type === 'daily' ? 'day' : 'month'}</p>
          <p className="mb-2"><strong>Rooms:</strong> {listing.rooms}</p>
          <p className="mb-4"><strong>Type:</strong> {listing.property_type}</p>
          {listing.amenities && <p className="mb-4"><strong>Amenities:</strong> {Object.values(listing.amenities).join(', ')}</p>}
        </>
      )}

      {/* Для guest — только город */}
      {!user && (
        <p className="text-sm text-gray-600 mb-2">
          {listing.address?.city?.name}
        </p>
      )}

      {/* Рейтинг — видно всем */}
      {listing.average_rating > 0 && (
        <p className="text-yellow-500 mt-1 mb-2">
          Rating: {listing.average_rating.toFixed(1)} ({listing.reviews_count} reviews)
        </p>
      )}

      {/* NEW: Booking Section for Authenticated Users (except owner) */}
      {canUserBook() && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold text-blue-900 mb-2">
                Ready to book this property?
              </h2>
              <p className="text-blue-700 mb-4">
                Select your dates and send a booking request to the owner.
              </p>
              <div className="text-sm text-blue-600 space-y-1">
                <p>• <strong>${listing.price}</strong> per {listing.price_type === 'daily' ? 'night' : 'month'}</p>
                <p>• Instant booking request</p>
                <p>• 24-hour confirmation window</p>
              </div>
            </div>
            <div className="ml-6">
              <button
                onClick={() => setIsBookingModalOpen(true)}
                className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors shadow-md"
              >
                Book Now
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Show message for guests */}
      {!user && (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-6">
          <p className="text-gray-600 text-center">
            <strong>Want to book this property?</strong>
            <br />
            <a href="/login" className="text-blue-600 hover:underline">Sign in</a> or
            <a href="/register" className="text-blue-600 hover:underline ml-1">create an account</a> to get started.
          </p>
        </div>
      )}

      {/* Отзывы (guest — только N первых) */}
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

      {/* BookingModal */}
      <BookingModal
        isOpen={isBookingModalOpen}
        onClose={() => setIsBookingModalOpen(false)}
        listing={listing}
        onBookingSuccess={handleBookingSuccess}
      />
    </div>
  );
}