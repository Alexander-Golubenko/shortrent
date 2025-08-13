import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import RequireRole from '../auth/RequireRole';
import ListingsPage from '../pages/ListingsPage';
import ListingPublicPage from '../pages/ListingPublicPage';
import ListingPreviewPage from '../pages/ListingPreviewPage';
import LoginPage from '../pages/LoginPage';
import RegisterPage from '../pages/RegisterPage';
import VerifyEmailPage from '../pages/VerifyEmailPage';
import CreateListingPage from '../pages/CreateListingPage';
import MyListingsPage from '../pages/MyListingsPage';
import MyBookingsPage from '../pages/MyBookingsPage';
import BookingConfirmationPage from '../pages/BookingConfirmationPage';
import LandlordRequestsPage from '../pages/LandlordRequestsPage';
import PropertyManagePage from '../pages/PropertyManagePage';
import ProfilePage from '../pages/ProfilePage';
import NotFoundPage from '../pages/NotFoundPage';

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<ListingsPage />} />
      {/* Публичная preview страница */}
      <Route path="/listings/:id/preview" element={<ListingPreviewPage />} />
      {/* Приватная полная страница */}
      <Route path="/listings/:id" element={<RequireRole roles={['tenant','landlord','admin']}><ListingPublicPage /></RequireRole>} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/verify-email" element={<VerifyEmailPage />} />
      <Route path="/profile" element={<RequireRole roles={['tenant','landlord','admin']}><ProfilePage /></RequireRole>} />
      <Route path="/my-property" element={<RequireRole roles={['landlord']}><PropertyManagePage /></RequireRole>} />
      <Route path="/create-listing" element={<RequireRole roles={['tenant','landlord']}><CreateListingPage /></RequireRole>} />
      <Route path="/my-listings" element={<RequireRole roles={['landlord']}><MyListingsPage /></RequireRole>} />
      <Route path="/bookings" element={<RequireRole roles={['tenant','landlord']}><MyBookingsPage /></RequireRole>} />
      <Route path="/booking-confirmation/:id" element={<RequireRole roles={['tenant','landlord']}><BookingConfirmationPage /></RequireRole>} />
      <Route path="/requests" element={<RequireRole roles={['landlord']}><LandlordRequestsPage /></RequireRole>} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}



