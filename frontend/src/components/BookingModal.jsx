import React, { useState, useEffect } from 'react';
import DatePicker from './DatePicker';
import LoadingSpinner from './LoadingSpinner';
import { showToast } from './Toast';
import api from '../api/api';

/**
 * BookingModal component for creating property bookings
 * Features:
 * - Date selection with availability checking
 * - Price calculation
 * - Form validation
 * - Integration with booking API
 */
export default function BookingModal({ 
  isOpen, 
  onClose, 
  listing, 
  onBookingSuccess 
}) {
  const [selectedDates, setSelectedDates] = useState(null);
  const [blockedDates, setBlockedDates] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [totalPrice, setTotalPrice] = useState(0);

  /**
   * Fetch blocked dates for this listing
   */
  useEffect(() => {
    if (isOpen && listing) {
      fetchBlockedDates();
    }
  }, [isOpen, listing]);

  /**
   * Calculate total price when dates change
   */
  useEffect(() => {
    if (selectedDates && listing) {
      calculateTotalPrice();
    }
  }, [selectedDates, listing]);

  /**
   * Fetch blocked dates from existing bookings
   */
  const fetchBlockedDates = async () => {
    setIsLoading(true);
    try {
      // TODO: Create API endpoint for blocked dates
      // For now, we'll use empty array - bookings will validate on submit
      setBlockedDates([]);
    } catch (error) {
      console.error('Failed to fetch blocked dates:', error);
      showToast.error('Failed to load availability');
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Calculate total price based on selected dates and listing price
   */
  const calculateTotalPrice = () => {
    if (!selectedDates || !listing) return;

    const { checkIn, checkOut } = selectedDates;
    const diffTime = checkOut.getTime() - checkIn.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    let price = 0;
    if (listing.price_type === 'daily') {
      price = diffDays * listing.price;
    } else if (listing.price_type === 'monthly') {
      // Assume monthly rate for stays longer than 28 days
      const months = Math.ceil(diffDays / 30);
      price = months * listing.price;
    }

    setTotalPrice(price);
  };

  /**
   * Handle date selection from DatePicker
   */
  const handleDateSelect = (dates) => {
    setSelectedDates(dates);
  };

  /**
   * Submit booking request
   */
  const handleSubmitBooking = async () => {
    if (!selectedDates || !listing) {
      showToast.error('Please select check-in and check-out dates');
      return;
    }

    setIsSubmitting(true);
    
    try {
      const bookingData = {
        listing: listing.id,
        check_in: selectedDates.checkIn.toISOString().split('T')[0],
        check_out: selectedDates.checkOut.toISOString().split('T')[0]
      };

      const response = await api.post('/bookings/', bookingData);
      window.open('http://localhost:8025', '_blank');
      showToast.success('Booking request sent successfully!');
      
      // Reset form
      setSelectedDates(null);
      setTotalPrice(0);
      
      // Notify parent and close modal
      if (onBookingSuccess) {
        onBookingSuccess(response.data);
      }
      onClose();

    } catch (error) {
      console.error('Booking failed:', error);
      
      let errorMessage = 'Failed to create booking';
      if (error.response?.data?.detail) {
        errorMessage = error.response.data.detail;
      } else if (error.response?.data) {
        // Handle validation errors
        const errors = error.response.data;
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
      setIsSubmitting(false);
    }
  };

  /**
   * Close modal and reset state
   */
  const handleClose = () => {
    setSelectedDates(null);
    setTotalPrice(0);
    onClose();
  };

  // Don't render if not open
  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black bg-opacity-50 z-40"
        onClick={handleClose}
      />
      
      {/* Modal */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div 
          className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="border-b px-6 py-4 flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-900">
              Book Your Stay
            </h2>
            <button
              onClick={handleClose}
              className="text-gray-400 hover:text-gray-600 text-2xl"
              type="button"
            >
              ×
            </button>
          </div>

          {/* Content */}
          <div className="p-6">
            {/* Listing info */}
            {listing && (
              <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                <h3 className="font-semibold text-lg mb-2">{listing.title}</h3>
                <div className="text-sm text-gray-600 space-y-1">
                  <p>
                    <span className="font-medium">Price:</span> 
                    ${listing.price} per {listing.price_type === 'daily' ? 'night' : 'month'}
                  </p>
                  <p>
                    <span className="font-medium">Property type:</span> 
                    {listing.property_type}
                  </p>
                  <p>
                    <span className="font-medium">Rooms:</span> 
                    {listing.rooms}
                  </p>
                  {listing.address && (
                    <p>
                      <span className="font-medium">Location:</span> 
                      {listing.address.city?.name}, {listing.address.region?.name}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Date selection */}
            <div className="mb-6">
              <h4 className="font-medium mb-3">Select your dates</h4>
              {isLoading ? (
                <div className="flex justify-center py-8">
                  <LoadingSpinner text="Loading availability..." />
                </div>
              ) : (
                <DatePicker
                  onDateSelect={handleDateSelect}
                  blockedDates={blockedDates}
                  minNights={1}
                />
              )}
            </div>

            {/* Price breakdown */}
            {selectedDates && totalPrice > 0 && (
              <div className="mb-6 p-4 bg-blue-50 rounded-lg">
                <h4 className="font-medium mb-3">Price breakdown</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>
                      ${listing.price} × {Math.ceil((selectedDates.checkOut - selectedDates.checkIn) / (1000 * 60 * 60 * 24))} nights
                    </span>
                    <span>${totalPrice}</span>
                  </div>
                  <div className="border-t pt-2 flex justify-between font-medium">
                    <span>Total</span>
                    <span>${totalPrice}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Booking terms */}
            <div className="mb-6 p-4 bg-yellow-50 rounded-lg">
              <h4 className="font-medium mb-2 text-yellow-800">Booking Terms</h4>
              <ul className="text-sm text-yellow-700 space-y-1">
                <li>• Your booking request will be sent to the property owner</li>
                <li>• You will receive a confirmation code via email if accepted</li>
                <li>• You have 24 hours to confirm with the code</li>
                <li>• Cancellation is allowed within 24 hours after acceptance</li>
              </ul>
            </div>
          </div>

          {/* Footer */}
          <div className="border-t px-6 py-4 flex justify-end space-x-3">
            <button
              onClick={handleClose}
              className="px-4 py-2 text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50"
              type="button"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmitBooking}
              disabled={!selectedDates || isSubmitting}
              className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
              type="button"
            >
              {isSubmitting && <LoadingSpinner.Inline />}
              <span>
                {isSubmitting ? 'Sending Request...' : 'Send Booking Request'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
