import React from 'react';

function Header({ title, showBack, onBack, showSearch }) {
  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-100">
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-3">
          {showBack && (
            <button 
              onClick={onBack}
              className="p-1 -ml-1 rounded-full hover:bg-gray-100"
            >
              <svg className="w-6 h-6 text-gray-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
          )}
          <h1 className="text-lg font-medium text-gray-900">{title}</h1>
        </div>
        
        {showSearch && (
          <button className="p-2 rounded-full hover:bg-gray-100">
            <svg className="w-5 h-5 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </button>
        )}
      </div>
      
      {/* Minutes delivery badge */}
      <div className="px-4 pb-3">
        <div className="flex items-center gap-2">
          <span className="bg-gray-900 text-white text-xs font-bold px-2 py-1 rounded">
            10
          </span>
          <span className="text-sm font-medium text-gray-700">Minutes delivery</span>
        </div>
      </div>
    </header>
  );
}

export default Header;

