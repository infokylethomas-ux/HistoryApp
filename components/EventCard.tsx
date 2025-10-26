import React from 'react';
import { HistoricalEvent } from '../types';

interface EventCardProps {
  event: HistoricalEvent;
  isBookmarked: boolean;
  onBookmark: (event: HistoricalEvent) => void;
}

export const EventCard: React.FC<EventCardProps> = ({ event, isBookmarked, onBookmark }) => {
    const handleBookmarkClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        onBookmark(event);
    };

    return (
        <div className="bg-white rounded-lg shadow p-6 mb-4 border-l-4 border-slate-500 relative">
            <div className="flex justify-between items-start">
                <h3 className="text-xl font-bold text-slate-800 pr-10">{event.title}</h3>
                <span className="text-sm font-semibold text-slate-600 bg-slate-200 px-2 py-1 rounded flex-shrink-0">{event.date}</span>
            </div>
            <p className="text-gray-700 mt-2">{event.summary}</p>
            <button
                onClick={handleBookmarkClick}
                className={`absolute top-4 right-4 p-2 rounded-full transition-colors duration-200 ${
                    isBookmarked
                    ? 'bg-amber-400 text-white'
                    : 'bg-gray-200 text-gray-500 hover:bg-gray-300'
                }`}
                 aria-label={isBookmarked ? 'Remove bookmark' : 'Add bookmark'}
            >
                 <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M5 4a2 2 0 012-2h6a2 2 0 012 2v14l-5-3.13L5 18V4z" />
                </svg>
            </button>
        </div>
    );
};
