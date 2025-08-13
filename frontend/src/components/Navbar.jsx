import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

function classNames(...xs) {
  return xs.filter(Boolean).join(' ');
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

function buildAvatarUrl(avatar) {
  if (!avatar) return null;
  if (typeof avatar === 'string' && (avatar.startsWith('http://') || avatar.startsWith('https://'))) {
    return avatar;
  }
  return `/media/${String(avatar).replace(/^\/+/, '')}`;
}

export default function Navbar() {
  const { user, logout } = useAuth();

  const avatarSrc = buildAvatarUrl(user?.avatar);
  const initials = getInitials(user);
  const displayName = getDisplayName(user);

  return (
    <nav className="bg-gray-800 text-white px-4 py-3 flex items-center justify-between">
      {/* Левая часть: бренд */}
      <div className="flex items-center gap-3">
        <Link to="/" className="text-xl font-bold">ShortRent</Link>

        {/* Schield */}
        {user?.role && (
          <span
            className={classNames(
              'text-xs rounded-full px-2 py-0.5',
              user.role === 'admin' ? 'bg-yellow-500/20 text-yellow-300' :
              user.role === 'landlord' ? 'bg-blue-500/20 text-blue-300' :
              'bg-green-500/20 text-green-300'
            )}
            title={`Role: ${user.role}`}
          >
            {user.role}
          </span>
        )}
      </div>

      {/* navigation + profile */}
      <div className="flex items-center gap-4">
        <Link to="/" className="hover:underline">Listings</Link>

        {/* Guest */}
        {!user && (
          <>
            <Link to="/login" className="hover:underline">Login</Link>
            <Link to="/register" className="hover:underline">Register</Link>
          </>
        )}

        {/* Tenant */}
        {user && user.role === 'tenant' && (
          <>
            <Link to="/bookings" className="hover:underline">My Bookings</Link>
            <button onClick={logout} className="hover:underline">Logout</button>
          </>
        )}

        {/* Landlord */}
        {user && user.role === 'landlord' && (
          <>
            <Link to="/my-property" className="hover:underline">My Property</Link>
            <Link to="/my-listings" className="hover:underline">My Listings</Link>
            <Link to="/bookings" className="hover:underline">My Bookings</Link>
            <Link to="/requests" className="hover:underline">Requests</Link>
            <button onClick={logout} className="hover:underline">Logout</button>
          </>
        )}

        {/* Admin */}
        {user && user.role === 'admin' && (
          <>
            <span className="font-semibold text-yellow-300">Admin</span>
            <button onClick={logout} className="hover:underline">Logout</button>
          </>
        )}

        {/* Profile badge */}
        {user && (
          <Link to="/profile" className="flex items-center gap-2 group">
            {/* Avatar */}
            {avatarSrc ? (
              <img
                src={avatarSrc}
                alt="avatar"
                className="w-8 h-8 rounded-full object-cover ring-2 ring-white/10 group-hover:ring-white/30 transition"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center ring-2 ring-white/10 group-hover:ring-white/30 transition">
                <span className="text-sm font-semibold text-gray-200">{initials}</span>
              </div>
            )}
            {/* Name */}
            <span className="hidden sm:block text-sm text-gray-200 group-hover:text-white transition">
              {displayName}
            </span>
          </Link>
        )}
      </div>
    </nav>
  );
}





