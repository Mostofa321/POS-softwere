import React from 'react';

const LoaderOverlay: React.FC = () => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
      <div className="flex flex-col items-center">
        {/* Spinner */}
        <div className="w-14 h-14 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
        {/* Text */}
        <p className="mt-3 text-white font-semibold text-lg">Loading...</p>
      </div>
    </div>
  );
};

export default LoaderOverlay;
