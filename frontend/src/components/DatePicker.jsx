import React, { useState, useEffect } from 'react';

/**
 * DatePicker component for selecting check-in and check-out dates
 * Features:
 * - Range selection (check-in to check-out)
 * - Disabled past dates and blocked dates
 * - Responsive calendar grid
 * - Integration ready for booking system
 */
export default function DatePicker({ 
  onDateSelect, 
  blockedDates = [], 
  minNights = 1,
  className = '' 
}) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDates, setSelectedDates] = useState({
    checkIn: null,
    checkOut: null
  });
  const [selectingCheckOut, setSelectingCheckOut] = useState(false);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  /**
   * Get calendar data for current month
   */
  const getCalendarData = () => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - firstDay.getDay());
    
    const days = [];
    const current = new Date(startDate);
    
    for (let i = 0; i < 42; i++) {
      days.push(new Date(current));
      current.setDate(current.getDate() + 1);
    }
    
    return { days, firstDay, lastDay };
  };

  /**
   * Check if date is blocked/unavailable
   */
  const isDateBlocked = (date) => {
    const dateStr = date.toISOString().split('T')[0];
    return blockedDates.includes(dateStr) || date < today;
  };

  /**
   * Check if date is in selected range
   */
  const isDateInRange = (date) => {
    if (!selectedDates.checkIn || !selectedDates.checkOut) return false;
    return date >= selectedDates.checkIn && date <= selectedDates.checkOut;
  };

  /**
   * Check if date is start or end of selection
   */
  const isDateSelected = (date) => {
    return (selectedDates.checkIn && date.getTime() === selectedDates.checkIn.getTime()) ||
           (selectedDates.checkOut && date.getTime() === selectedDates.checkOut.getTime());
  };

  /**
   * Handle date click
   */
  const handleDateClick = (date) => {
    if (isDateBlocked(date)) return;

    if (!selectingCheckOut) {
      // Selecting check-in
      setSelectedDates({
        checkIn: date,
        checkOut: null
      });
      setSelectingCheckOut(true);
    } else {
      // Selecting check-out
      if (date <= selectedDates.checkIn) {
        // If selected date is before check-in, restart selection
        setSelectedDates({
          checkIn: date,
          checkOut: null
        });
        return;
      }

      // Check minimum nights
      const diffTime = date.getTime() - selectedDates.checkIn.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays < minNights) {
        return; // Don't select if less than minimum nights
      }

      // Check if any blocked dates in range
      const hasBlockedInRange = blockedDates.some(blockedDate => {
        const blocked = new Date(blockedDate);
        return blocked > selectedDates.checkIn && blocked < date;
      });

      if (hasBlockedInRange) {
        return; // Don't select if blocked dates in range
      }

      const newSelection = {
        checkIn: selectedDates.checkIn,
        checkOut: date
      };
      
      setSelectedDates(newSelection);
      setSelectingCheckOut(false);
      
      // Notify parent component
      if (onDateSelect) {
        onDateSelect(newSelection);
      }
    }
  };

  /**
   * Navigate months
   */
  const navigateMonth = (direction) => {
    setCurrentMonth(prev => {
      const newMonth = new Date(prev);
      newMonth.setMonth(prev.getMonth() + direction);
      return newMonth;
    });
  };

  /**
   * Reset selection
   */
  const resetSelection = () => {
    setSelectedDates({ checkIn: null, checkOut: null });
    setSelectingCheckOut(false);
  };

  const { days, firstDay, lastDay } = getCalendarData();
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div className={`bg-white border rounded-lg p-4 shadow-sm ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={() => navigateMonth(-1)}
          className="p-2 hover:bg-gray-100 rounded"
          type="button"
        >
          ←
        </button>
        <h3 className="text-lg font-semibold">
          {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
        </h3>
        <button
          onClick={() => navigateMonth(1)}
          className="p-2 hover:bg-gray-100 rounded"
          type="button"
        >
          →
        </button>
      </div>

      {/* Selected dates display */}
      <div className="mb-4 p-3 bg-gray-50 rounded text-sm">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-gray-600 mb-1">Check-in</label>
            <div className="font-medium">
              {selectedDates.checkIn 
                ? selectedDates.checkIn.toLocaleDateString()
                : 'Select date'
              }
            </div>
          </div>
          <div>
            <label className="block text-gray-600 mb-1">Check-out</label>
            <div className="font-medium">
              {selectedDates.checkOut 
                ? selectedDates.checkOut.toLocaleDateString()
                : 'Select date'
              }
            </div>
          </div>
        </div>
        {selectedDates.checkIn && selectedDates.checkOut && (
          <div className="mt-2 text-blue-600">
            {Math.ceil((selectedDates.checkOut - selectedDates.checkIn) / (1000 * 60 * 60 * 24))} nights
          </div>
        )}
      </div>

      {/* Day headers */}
      <div className="grid grid-cols-7 gap-1 mb-2">
        {dayNames.map(day => (
          <div key={day} className="text-center text-sm font-medium text-gray-500 p-2">
            {day}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7 gap-1">
        {days.map((day, index) => {
          const isCurrentMonth = day.getMonth() === currentMonth.getMonth();
          const isBlocked = isDateBlocked(day);
          const isSelected = isDateSelected(day);
          const isInRange = isDateInRange(day);
          
          return (
            <button
              key={index}
              onClick={() => handleDateClick(day)}
              disabled={isBlocked || !isCurrentMonth}
              className={`
                h-10 w-full text-sm rounded transition-colors
                ${!isCurrentMonth 
                  ? 'text-gray-300 cursor-not-allowed' 
                  : isBlocked
                    ? 'text-gray-300 cursor-not-allowed bg-gray-100'
                    : isSelected
                      ? 'bg-blue-600 text-white font-medium'
                      : isInRange
                        ? 'bg-blue-100 text-blue-800'
                        : 'text-gray-700 hover:bg-blue-50'
                }
              `}
              type="button"
            >
              {day.getDate()}
            </button>
          );
        })}
      </div>

      {/* Footer actions */}
      <div className="flex justify-between items-center mt-4 pt-3 border-t">
        <button
          onClick={resetSelection}
          className="text-sm text-gray-600 hover:text-gray-800"
          type="button"
        >
          Clear dates
        </button>
        <div className="text-sm text-gray-600">
          {selectingCheckOut ? 'Select check-out date' : 'Select check-in date'}
        </div>
      </div>
    </div>
  );
}