// components/ConfirmationModal.tsx
"use client";

import React, { useEffect, useState } from 'react';

interface ConfirmationModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
}

function ConfirmationModal({ isOpen, title, message, onConfirm, onCancel }: ConfirmationModalProps) {
  // Local state to manage the animation classes
  const [show, setShow] = useState(false);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isOpen) {
      // When modal should open, set show to true after a small delay to trigger transition
      timer = setTimeout(() => setShow(true), 10);
    } else {
      // When modal should close, set show to false
      setShow(false);
    }
    return () => clearTimeout(timer); // Cleanup timer
  }, [isOpen]);

  // Only render if it's open or if it's currently transitioning out
  if (!isOpen && !show) return null;

  return (
    <div
      className={`
        fixed inset-0 bg-gray-600 flex items-center justify-center z-50
        transition-opacity duration-200 ease-out
        ${show ? 'opacity-100 bg-opacity-75' : 'opacity-0 pointer-events-none'}
      `}
      // Clicking the backdrop cancels the modal
      onClick={onCancel}
    >
      <div
        className={`
          bg-white rounded-lg shadow-xl p-6 w-full max-w-sm mx-4
          transition-transform duration-200 ease-out
          ${show ? 'scale-100 opacity-100' : 'scale-95 opacity-0'}
        `}
        // Prevent closing when clicking inside the modal content
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="text-xl font-semibold text-gray-900 mb-4">{title}</h3>
        <p className="text-gray-700 mb-6">{message}</p>
        <div className="flex justify-end space-x-3">
          <button
            onClick={onCancel}
            className="cursor-pointer px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 transition duration-200"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="cursor-pointer px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition duration-200"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmationModal;