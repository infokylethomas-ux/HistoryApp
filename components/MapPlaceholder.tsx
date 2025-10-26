import React from 'react';

interface MapPlaceholderProps {
  onExplore: () => void;
  isLoading: boolean;
}

export const MapPlaceholder: React.FC<MapPlaceholderProps> = ({ onExplore, isLoading }) => {
  return (
    <div className="relative bg-slate-800 rounded-lg overflow-hidden shadow-xl aspect-square md:aspect-auto h-full">
      <img
        src="https://picsum.photos/seed/historymap/800/800"
        alt="Map of the world"
        className="w-full h-full object-cover opacity-30"
      />
      <div className="absolute inset-0 flex flex-col justify-center items-center p-6 text-center">
        <h2 className="text-2xl font-bold text-white mb-2">Explore Local History</h2>
        <p className="text-slate-300 mb-6 max-w-xs">
          Discover the historical events that happened right where you are.
        </p>
        <button
          onClick={onExplore}
          disabled={isLoading}
          className="bg-sky-500 text-white font-bold py-3 px-6 rounded-lg hover:bg-sky-600 transition-colors duration-300 disabled:bg-sky-800 disabled:cursor-not-allowed flex items-center"
        >
          {isLoading ? (
             <>
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Searching...
            </>
          ) : (
             <>
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              Use My Location
            </>
          )}
        </button>
      </div>
    </div>
  );
};
