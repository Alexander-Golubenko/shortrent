import React from 'react';

export default function Pagination({ next, prev, onNext, onPrev }) {
  return (
    <div className="flex justify-center items-center space-x-4 mt-6">
      {prev && (
        <button
          className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300"
          onClick={onPrev}
        >
          Previous
        </button>
      )}
      {next && (
        <button
          className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300"
          onClick={onNext}
        >
          Next
        </button>
      )}
    </div>
  );
}