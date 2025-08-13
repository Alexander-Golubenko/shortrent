import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

function buildAvatarUrl(avatar) {
  if (!avatar) return null;
  if (typeof avatar === 'string' && (avatar.startsWith('http://') || avatar.startsWith('https://'))) {
    return avatar;
  }
  return `/media/${String(avatar).replace(/^\/+/, '')}`;
}

function getInitials(user) {
  const a = (user?.first_name || '').trim();
  const b = (user?.last_name || '').trim();
  const email = (user?.email || '').trim();
  if (a || b) return `${a.slice(0,1)}${b.slice(0,1)}`.toUpperCase();
  return (email.slice(0,1) || '?').toUpperCase();
}

function getDisplayName(user) {
  const a = (user?.first_name || '').trim();
  const b = (user?.last_name || '').trim();
  if (a || b) return `${a}${b ? ' ' + b : ''}`;
  return user?.email || 'User';
}

function getRoleDisplayName(role) {
  switch (role) {
    case 'tenant':
      return 'Tenant';
    case 'landlord':
      return 'Landlord';
    case 'admin':
      return 'Administrator';
    default:
      return role || 'User';
  }
}

function getRoleBadgeColor(role) {
  switch (role) {
    case 'admin':
      return 'bg-gradient-to-r from-yellow-100 to-amber-100 text-yellow-800 border-yellow-300';
    case 'landlord':
      return 'bg-gradient-to-r from-blue-100 to-indigo-100 text-blue-800 border-blue-300';
    case 'tenant':
      return 'bg-gradient-to-r from-green-100 to-emerald-100 text-green-800 border-green-300';
    default:
      return 'bg-gradient-to-r from-gray-100 to-slate-100 text-gray-800 border-gray-300';
  }
}

export default function ProfilePage() {
  const { user, logout } = useAuth();

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="bg-white/80 backdrop-blur-sm border border-white/20 rounded-2xl p-8 text-center shadow-xl max-w-md w-full">
          <div className="text-gray-400 text-6xl mb-4 animate-pulse">👤</div>
          <h2 className="text-xl font-semibold text-gray-700 mb-2">Not logged in</h2>
          <p className="text-gray-600 mb-6">Please log in to view your profile</p>
          <Link
            to="/login"
            className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold py-3 px-8 rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg"
          >
            Login
          </Link>
        </div>
      </div>
    );
  }

  const avatarSrc = buildAvatarUrl(user.avatar);
  const initials = getInitials(user);
  const displayName = getDisplayName(user);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Profile Header */}
        <div className="bg-white/80 backdrop-blur-sm border border-white/20 rounded-2xl shadow-xl p-8 mb-6 relative overflow-hidden">
          {/* Background decoration */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full -translate-y-16 translate-x-16 opacity-50"></div>
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-tr from-indigo-100 to-pink-100 rounded-full translate-y-12 -translate-x-12 opacity-50"></div>
          
          <div className="text-center relative">
            {/* Avatar with glow effect */}
            <div className="mb-6 relative">
              {avatarSrc ? (
                <div className="relative inline-block">
                  <img
                    src={avatarSrc}
                    alt="Profile"
                    className="w-40 h-40 rounded-full mx-auto object-cover border-4 border-white shadow-2xl"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 w-40 h-40 rounded-full mx-auto bg-gradient-to-r from-blue-400 to-purple-400 opacity-20 blur-xl"></div>
                </div>
              ) : (
                <div className="relative inline-block">
                  <div className="w-40 h-40 rounded-full mx-auto bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center border-4 border-white shadow-2xl">
                    <span className="text-5xl font-bold text-gray-600">{initials}</span>
                  </div>
                  <div className="absolute inset-0 w-40 h-40 rounded-full mx-auto bg-gradient-to-r from-blue-400 to-purple-400 opacity-20 blur-xl"></div>
                </div>
              )}
            </div>

            {/* User Info with enhanced styling */}
            <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent mb-3">
              {displayName}
            </h1>
            <p className="text-gray-600 mb-6 text-lg">{user.email}</p>

            {/* Enhanced Role Badge */}
            <div className="inline-flex items-center relative">
              <span className={`px-6 py-2 rounded-full text-sm font-semibold border-2 ${getRoleBadgeColor(user.role)} shadow-lg backdrop-blur-sm transform transition-all duration-300 hover:scale-110`}>
                <span className="mr-2">
                  {user.role === 'admin' ? '👑' : user.role === 'landlord' ? '🏠' : '👤'}
                </span>
                {getRoleDisplayName(user.role)}
              </span>
            </div>
          </div>
        </div>

        {/* Navigation Actions */}
        <div className="bg-white/80 backdrop-blur-sm border border-white/20 rounded-2xl shadow-xl p-8 relative overflow-hidden">
          {/* Background decoration */}
          <div className="absolute top-0 left-0 w-20 h-20 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-full -translate-y-10 -translate-x-10 opacity-40"></div>
          
          <h2 className="text-2xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent mb-6 relative">
            ⚡ Quick Actions
          </h2>
          
          <div className="grid gap-4 relative">
            {/* Tenant actions */}
            {(user.role === 'tenant' || user.role === 'landlord' || user.role === 'admin') && (
              <Link
                to="/bookings"
                className="group flex items-center p-6 border-2 border-green-200 rounded-2xl hover:border-green-300 bg-gradient-to-r from-green-50 to-emerald-50 hover:from-green-100 hover:to-emerald-100 transition-all duration-300 transform hover:scale-[1.02] hover:shadow-lg"
              >
                <div className="flex items-center justify-center w-16 h-16 bg-gradient-to-br from-green-400 to-emerald-500 rounded-2xl group-hover:from-green-500 group-hover:to-emerald-600 transition-all duration-300 shadow-lg">
                  <span className="text-3xl">📅</span>
                </div>
                <div className="ml-6">
                  <h3 className="font-bold text-gray-900 text-lg group-hover:text-green-800 transition-colors">My Bookings</h3>
                  <p className="text-sm text-gray-600 group-hover:text-green-700 transition-colors">View and manage your booking requests</p>
                </div>
                <div className="ml-auto text-green-400 group-hover:text-green-600 transition-colors">
                  <span className="text-2xl">→</span>
                </div>
              </Link>
            )}

            {/* Landlord actions */}
            {(user.role === 'landlord' || user.role === 'admin') && (
              <>
                <Link
                  to="/my-property"
                  className="group flex items-center p-6 border-2 border-blue-200 rounded-2xl hover:border-blue-300 bg-gradient-to-r from-blue-50 to-indigo-50 hover:from-blue-100 hover:to-indigo-100 transition-all duration-300 transform hover:scale-[1.02] hover:shadow-lg"
                >
                  <div className="flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-2xl group-hover:from-blue-500 group-hover:to-indigo-600 transition-all duration-300 shadow-lg">
                    <span className="text-3xl">🏠</span>
                  </div>
                  <div className="ml-6">
                    <h3 className="font-bold text-gray-900 text-lg group-hover:text-blue-800 transition-colors">My Property</h3>
                    <p className="text-sm text-gray-600 group-hover:text-blue-700 transition-colors">Manage your property addresses</p>
                  </div>
                  <div className="ml-auto text-blue-400 group-hover:text-blue-600 transition-colors">
                    <span className="text-2xl">→</span>
                  </div>
                </Link>

                <Link
                  to="/my-listings"
                  className="group flex items-center p-6 border-2 border-purple-200 rounded-2xl hover:border-purple-300 bg-gradient-to-r from-purple-50 to-pink-50 hover:from-purple-100 hover:to-pink-100 transition-all duration-300 transform hover:scale-[1.02] hover:shadow-lg"
                >
                  <div className="flex items-center justify-center w-16 h-16 bg-gradient-to-br from-purple-400 to-pink-500 rounded-2xl group-hover:from-purple-500 group-hover:to-pink-600 transition-all duration-300 shadow-lg">
                    <span className="text-3xl">📋</span>
                  </div>
                  <div className="ml-6">
                    <h3 className="font-bold text-gray-900 text-lg group-hover:text-purple-800 transition-colors">My Listings</h3>
                    <p className="text-sm text-gray-600 group-hover:text-purple-700 transition-colors">Manage your property listings</p>
                  </div>
                  <div className="ml-auto text-purple-400 group-hover:text-purple-600 transition-colors">
                    <span className="text-2xl">→</span>
                  </div>
                </Link>

                <Link
                  to="/requests"
                  className="group flex items-center p-6 border-2 border-yellow-200 rounded-2xl hover:border-yellow-300 bg-gradient-to-r from-yellow-50 to-orange-50 hover:from-yellow-100 hover:to-orange-100 transition-all duration-300 transform hover:scale-[1.02] hover:shadow-lg"
                >
                  <div className="flex items-center justify-center w-16 h-16 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-2xl group-hover:from-yellow-500 group-hover:to-orange-600 transition-all duration-300 shadow-lg">
                    <span className="text-3xl">📨</span>
                  </div>
                  <div className="ml-6">
                    <h3 className="font-bold text-gray-900 text-lg group-hover:text-yellow-800 transition-colors">Booking Requests</h3>
                    <p className="text-sm text-gray-600 group-hover:text-yellow-700 transition-colors">Review incoming booking requests</p>
                  </div>
                  <div className="ml-auto text-yellow-400 group-hover:text-yellow-600 transition-colors">
                    <span className="text-2xl">→</span>
                  </div>
                </Link>
              </>
            )}

            {/* Logout button */}
            <button
              onClick={logout}
              className="group flex items-center p-6 border-2 border-red-200 rounded-2xl hover:border-red-300 bg-gradient-to-r from-red-50 to-pink-50 hover:from-red-100 hover:to-pink-100 transition-all duration-300 transform hover:scale-[1.02] hover:shadow-lg w-full text-left"
            >
              <div className="flex items-center justify-center w-16 h-16 bg-gradient-to-br from-red-400 to-pink-500 rounded-2xl group-hover:from-red-500 group-hover:to-pink-600 transition-all duration-300 shadow-lg">
                <span className="text-3xl">🚪</span>
              </div>
              <div className="ml-6">
                <h3 className="font-bold text-gray-900 text-lg group-hover:text-red-800 transition-colors">Logout</h3>
                <p className="text-sm text-gray-600 group-hover:text-red-700 transition-colors">Sign out of your account</p>
              </div>
              <div className="ml-auto text-red-400 group-hover:text-red-600 transition-colors">
                <span className="text-2xl">→</span>
              </div>
            </button>
          </div>
        </div>

        {/* Enhanced Additional Info */}
        <div className="bg-white/60 backdrop-blur-sm border border-white/30 rounded-2xl p-6 shadow-lg relative overflow-hidden">
          {/* Background decoration */}
          <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-bl from-purple-100 to-pink-100 rounded-full -translate-y-8 translate-x-8 opacity-30"></div>
          
          <div className="text-center relative">
            <div className="inline-flex items-center space-x-6 text-sm text-gray-600">
              {user.phone_number && (
                <div className="flex items-center space-x-2 bg-white/50 rounded-full px-4 py-2 backdrop-blur-sm">
                  <span className="text-blue-500">📞</span>
                  <span className="font-medium">{user.phone_number}</span>
                </div>
              )}
              <div className="flex items-center space-x-2 bg-white/50 rounded-full px-4 py-2 backdrop-blur-sm">
                <span className="text-green-500">📅</span>
                <span className="font-medium">
                  Member since {new Date(user.date_joined || Date.now()).toLocaleDateString()}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Fun Stats Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
          <div className="bg-white/70 backdrop-blur-sm border border-white/30 rounded-2xl p-6 text-center shadow-lg transform transition-all duration-300 hover:scale-105">
            <div className="text-3xl mb-2">🎯</div>
            <h3 className="font-bold text-gray-800">Profile</h3>
            <p className="text-sm text-gray-600">Complete</p>
          </div>
          
          <div className="bg-white/70 backdrop-blur-sm border border-white/30 rounded-2xl p-6 text-center shadow-lg transform transition-all duration-300 hover:scale-105">
            <div className="text-3xl mb-2">⭐</div>
            <h3 className="font-bold text-gray-800">Status</h3>
            <p className="text-sm text-gray-600">Active</p>
          </div>
          
          <div className="bg-white/70 backdrop-blur-sm border border-white/30 rounded-2xl p-6 text-center shadow-lg transform transition-all duration-300 hover:scale-105">
            <div className="text-3xl mb-2">🚀</div>
            <h3 className="font-bold text-gray-800">Role</h3>
            <p className="text-sm text-gray-600">{getRoleDisplayName(user.role)}</p>
          </div>
        </div>
      </div>
    </div>
  );
}