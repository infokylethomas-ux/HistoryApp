import React, { useState, useEffect, useCallback } from 'react';
import { Header } from './components/Header';
import { SearchBar } from './components/SearchBar';
import { MapPlaceholder } from './components/MapPlaceholder';
import { LoadingSpinner } from './components/LoadingSpinner';
import { VideoCard } from './components/VideoCard';
import { EventCard } from './components/EventCard';
import { Recommendations } from './components/Recommendations';
import { findVideosForTopic, findHistoryForLocation, getRecommendations, UserActivity } from './services/geminiService';
import { SearchResult, Video, HistoricalEvent } from './types';

const App: React.FC = () => {
  const [searchResults, setSearchResults] = useState<SearchResult[] | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isGeoLoading, setIsGeoLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedVideoId, setSelectedVideoId] = useState<string | null>(null);
  const [searchType, setSearchType] = useState<'topic' | 'location' | null>(null);

  // New state for recommendations and user activity
  const [searchHistory, setSearchHistory] = useState<string[]>([]);
  const [viewingHistory, setViewingHistory] = useState<Video[]>([]);
  const [bookmarkedItems, setBookmarkedItems] = useState<SearchResult[]>([]);
  const [recommendations, setRecommendations] = useState<string[]>([]);
  const [isRecommendationsLoading, setIsRecommendationsLoading] = useState(false);

  // Helper to get a unique key for any search result item
  const getItemKey = (item: SearchResult): string => {
      if ('videoId' in item) {
          return item.videoId;
      }
      return `${item.title}-${item.date}`;
  };

  const handleTopicSearch = async (query: string) => {
    setIsLoading(true);
    setError(null);
    setSearchResults(null);
    setSearchType('topic');

    if (!searchHistory.includes(query)) {
        setSearchHistory(prev => [query, ...prev].slice(0, 10)); // Keep last 10 searches
    }

    try {
      const videos = await findVideosForTopic(query);
      setSearchResults(videos);
    } catch (err) {
      setError('Sorry, we couldn\'t find videos for that topic. Please try another search.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGeoExplore = () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser.');
      return;
    }
    
    setIsGeoLoading(true);
    setError(null);
    setSearchResults(null);
    setSearchType('location');

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          const events = await findHistoryForLocation({ lat: latitude, lon: longitude }, 50);
          setSearchResults(events);
        } catch (err) {
          setError('Could not retrieve historical data for your location. The past is a mystery here!');
        } finally {
          setIsGeoLoading(false);
        }
      },
      () => {
        setError('Unable to retrieve your location. Please enable location services in your browser.');
        setIsGeoLoading(false);
      }
    );
  };
  
  const handlePlayVideo = (video: Video) => {
    setSelectedVideoId(video.videoId);
    // Add to viewing history, avoiding duplicates
    if (!viewingHistory.some(v => v.videoId === video.videoId)) {
        setViewingHistory(prev => [video, ...prev].slice(0, 10)); // Keep last 10 viewed
    }
  };

  const handleBookmarkToggle = (item: SearchResult) => {
    const key = getItemKey(item);
    const existingIndex = bookmarkedItems.findIndex(b => getItemKey(b) === key);

    if (existingIndex > -1) {
        setBookmarkedItems(prev => prev.filter((_, index) => index !== existingIndex));
    } else {
        setBookmarkedItems(prev => [item, ...prev]);
    }
  };

  const fetchRecommendations = useCallback(async () => {
    setIsRecommendationsLoading(true);
    try {
        const activity: UserActivity = {
            searchHistory,
            viewedVideoTitles: viewingHistory.map(v => v.title),
            bookmarkedItemTitles: bookmarkedItems.map(b => b.title),
        };
        const recs = await getRecommendations(activity);
        setRecommendations(recs);
    } catch (err) {
        console.error("Failed to get recommendations", err);
    } finally {
        setIsRecommendationsLoading(false);
    }
  }, [searchHistory, viewingHistory, bookmarkedItems]);

  useEffect(() => {
    const totalActivity = searchHistory.length + viewingHistory.length + bookmarkedItems.length;
    if (totalActivity >= 3 && recommendations.length === 0 && !isRecommendationsLoading) {
        fetchRecommendations();
    }
  }, [searchHistory, viewingHistory, bookmarkedItems, recommendations.length, isRecommendationsLoading, fetchRecommendations]);

  const renderResults = () => {
    if (isLoading) return <LoadingSpinner />;
    if (error) return <div className="text-center text-red-600 bg-red-100 p-4 rounded-lg">{error}</div>;
    if (!searchResults) {
      return (
        <div className="text-center text-gray-500 py-16">
          <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-16 w-16 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6.253v11.494m-9-5.747h18" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M14.636 3.864L9.364 9.136a1 1 0 000 1.414l5.272 5.272" />
          </svg>
          <h2 className="mt-4 text-xl font-semibold">Start Your Journey</h2>
          <p>Search for a topic above or explore history near your location.</p>
        </div>
      );
    }

    const bookmarkedIds = new Set(bookmarkedItems.map(getItemKey));

    if (searchType === 'topic') {
      return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {(searchResults as Video[]).map((video) => (
            <VideoCard 
              key={video.videoId} 
              video={video} 
              onPlay={handlePlayVideo}
              isBookmarked={bookmarkedIds.has(video.videoId)}
              onBookmark={handleBookmarkToggle}
            />
          ))}
        </div>
      );
    }
    
    if (searchType === 'location') {
        return (
            <div>
                 <h2 className="text-3xl font-bold text-slate-800 mb-6 border-b-2 border-slate-300 pb-2">Local Historical Events</h2>
                {(searchResults as HistoricalEvent[]).map((event, index) => {
                    const key = getItemKey(event);
                    return (
                        <EventCard 
                          key={`${key}-${index}`}
                          event={event} 
                          isBookmarked={bookmarkedIds.has(key)}
                          onBookmark={handleBookmarkToggle}
                        />
                    );
                })}
            </div>
        );
    }

    return null;
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Header />
      <main className="flex-grow container mx-auto p-4 md:p-6">
        <SearchBar onSearch={handleTopicSearch} isLoading={isLoading} />
        
        <Recommendations 
          topics={recommendations}
          onTopicClick={handleTopicSearch}
          isLoading={isRecommendationsLoading}
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
          <div className="md:col-span-1 h-96 md:h-auto">
            <MapPlaceholder onExplore={handleGeoExplore} isLoading={isGeoLoading} />
          </div>
          <div className="md:col-span-2">
            {renderResults()}
          </div>
        </div>
      </main>

      {selectedVideoId && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-75 flex justify-center items-center z-50"
          onClick={() => setSelectedVideoId(null)}
        >
          <div className="relative w-full max-w-4xl h-auto" onClick={(e) => e.stopPropagation()}>
             <button 
                onClick={() => setSelectedVideoId(null)}
                className="absolute -top-10 right-0 text-white text-4xl font-bold hover:text-gray-300"
                aria-label="Close"
              >
                &times;
              </button>
            <div className="aspect-w-16 aspect-h-9 bg-black">
              <iframe
                src={`https://www.youtube.com/embed/${selectedVideoId}?autoplay=1`}
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="w-full h-full"
                title="YouTube video player"
              ></iframe>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
