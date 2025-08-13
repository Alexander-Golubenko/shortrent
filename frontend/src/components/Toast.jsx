import React from 'react';
import toast, { Toaster } from 'react-hot-toast';

/**
 * Toast notification system using react-hot-toast
 * Provides consistent styling and easy-to-use methods
 */

// Default styling for all toasts
const defaultToastOptions = {
  duration: 4000,
  position: 'top-right',
  style: {
    borderRadius: '8px',
    background: '#fff',
    color: '#374151',
    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
  },
};

/**
 * Toast utility functions with consistent styling
 */
export const showToast = {
  /**
   * Success toast - green theme
   */
  success: (message, options = {}) => {
    return toast.success(message, {
      ...defaultToastOptions,
      ...options,
      style: {
        ...defaultToastOptions.style,
        border: '1px solid #10B981',
        ...options.style,
      },
      iconTheme: {
        primary: '#10B981',
        secondary: '#fff',
      },
    });
  },

  /**
   * Error toast - red theme
   */
  error: (message, options = {}) => {
    return toast.error(message, {
      ...defaultToastOptions,
      duration: 6000, // Longer for errors
      ...options,
      style: {
        ...defaultToastOptions.style,
        border: '1px solid #EF4444',
        ...options.style,
      },
      iconTheme: {
        primary: '#EF4444',
        secondary: '#fff',
      },
    });
  },

  /**
   * Info toast - blue theme
   */
  info: (message, options = {}) => {
    return toast(message, {
      ...defaultToastOptions,
      ...options,
      style: {
        ...defaultToastOptions.style,
        border: '1px solid #3B82F6',
        ...options.style,
      },
      icon: 'ℹ️',
    });
  },

  /**
   * Warning toast - amber theme
   */
  warning: (message, options = {}) => {
    return toast(message, {
      ...defaultToastOptions,
      ...options,
      style: {
        ...defaultToastOptions.style,
        border: '1px solid #F59E0B',
        ...options.style,
      },
      icon: '⚠️',
    });
  },

  /**
   * Loading toast - can be dismissed when operation completes
   */
  loading: (message, options = {}) => {
    return toast.loading(message, {
      ...defaultToastOptions,
      ...options,
      style: {
        ...defaultToastOptions.style,
        border: '1px solid #6B7280',
        ...options.style,
      },
    });
  },

  /**
   * Promise-based toast for async operations
   */
  promise: (promise, messages) => {
    return toast.promise(promise, {
      loading: messages.loading || 'Loading...',
      success: messages.success || 'Success!',
      error: messages.error || 'Something went wrong',
    }, {
      ...defaultToastOptions,
      style: {
        ...defaultToastOptions.style,
      },
    });
  },

  /**
   * Dismiss specific toast by ID
   */
  dismiss: (toastId) => {
    toast.dismiss(toastId);
  },

  /**
   * Dismiss all toasts
   */
  dismissAll: () => {
    toast.dismiss();
  },
};

/**
 * ToastContainer component to be added to App.jsx
 * This handles the rendering of all toasts
 */
export function ToastContainer() {
  return (
    <Toaster
      position="top-right"
      reverseOrder={false}
      gutter={8}
      containerClassName=""
      containerStyle={{}}
      toastOptions={defaultToastOptions}
    />
  );
}

/**
 * Custom toast component with action button
 */
export function ToastWithAction({ message, actionText, onAction, onDismiss }) {
  return (
    <div className="flex items-center justify-between w-full">
      <span className="flex-1">{message}</span>
      <div className="flex space-x-2 ml-4">
        {actionText && onAction && (
          <button
            onClick={onAction}
            className="text-blue-600 hover:text-blue-700 font-medium text-sm"
          >
            {actionText}
          </button>
        )}
        <button
          onClick={onDismiss}
          className="text-gray-400 hover:text-gray-600"
        >
          ✕
        </button>
      </div>
    </div>
  );
}

export default showToast;