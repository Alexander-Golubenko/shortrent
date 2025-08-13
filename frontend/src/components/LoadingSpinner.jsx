import React from 'react';

/**
 * LoadingSpinner component for showing loading states
 * Provides different sizes and styling options
 */
export default function LoadingSpinner({ 
  size = 'medium', 
  color = 'blue', 
  text = '', 
  className = '' 
}) {
  const sizeClasses = {
    small: 'w-4 h-4',
    medium: 'w-8 h-8', 
    large: 'w-12 h-12'
  };

  const colorClasses = {
    blue: 'border-blue-600',
    gray: 'border-gray-600',
    green: 'border-green-600',
    white: 'border-white'
  };

  return (
    <div className={`flex flex-col items-center justify-center ${className}`}>
      <div 
        className={`
          ${sizeClasses[size]} 
          ${colorClasses[color]}
          border-2 border-t-transparent rounded-full animate-spin
        `}
        role="status"
        aria-label="Loading"
      />
      {text && (
        <p className="mt-2 text-sm text-gray-600 animate-pulse">
          {text}
        </p>
      )}
    </div>
  );
}

/**
 * LoadingSpinner.Overlay - Full screen loading overlay
 */
LoadingSpinner.Overlay = function LoadingOverlay({ 
  isVisible, 
  text = 'Loading...', 
  className = '' 
}) {
  if (!isVisible) return null;

  return (
    <div 
      className={`
        fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50
        ${className}
      `}
    >
      <div className="bg-white rounded-lg p-6 shadow-xl">
        <LoadingSpinner size="large" text={text} />
      </div>
    </div>
  );
};

/**
 * LoadingSpinner.Inline - Small inline spinner for buttons
 */
LoadingSpinner.Inline = function InlineSpinner({ className = '' }) {
  return (
    <LoadingSpinner 
      size="small" 
      color="white" 
      className={`inline-block ${className}`}
    />
  );
};