import React from 'react';
import { Video } from '../types';

interface VideoCardProps {
  video: Video;
  onPlay: (video: Video) => void;
  isBookmarked: boolean;
  onBookmark: (video: Video) => void;
}

export const VideoCard: React.FC<VideoCardProps> = ({ video, onPlay, isBookmarked, onBookmark }) => {
  const thumbnailUrl = `https://i.ytimg.com/vi/${video.videoId}/hqdefault.jpg`;
  
  const handleBookmarkClick = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent onPlay from firing
    onBookmark(video);
  };

  return (
    <div
      className="bg-white rounded-lg shadow-lg overflow-hidden transform hover:-translate-y-1 transition-transform duration-300 cursor-pointer group"
      onClick={() => onPlay(video)}
    >
      <div className="relative">
        <img src={thumbnailUrl} alt={video.title} className="w-full h-48 object-cover" />
        <button
            onClick={handleBookmarkClick}
            className={`absolute top-2 right-2 p-2 rounded-full transition-colors duration-200 ${
                isBookmarked 
                ? 'bg-amber-400 text-white' 
                : 'bg-black bg-opacity-40 text-white opacity-0 group-hover:opacity-100 hover:bg-opacity-60'
            }`}
            aria-label={isBookmarked ? 'Remove bookmark' : 'Add bookmark'}
        >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path d="M5 4a2 2 0 012-2h6a2 2 0 012 2v14l-5-3.13L5 18V4z" />
            </svg>
        </button>
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-md text-gray-800 truncate" title={video.title}>{video.title}</h3>
        <p className="text-sm text-gray-600 mt-1">{video.channel}</p>
      </div>
    </div>
  );
};
