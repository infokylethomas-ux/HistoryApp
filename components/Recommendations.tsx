import React from 'react';

interface RecommendationsProps {
  topics: string[];
  onTopicClick: (topic: string) => void;
  isLoading: boolean;
}

export const Recommendations: React.FC<RecommendationsProps> = ({ topics, onTopicClick, isLoading }) => {
  if (isLoading) {
    return (
      <div className="my-6 p-4 bg-white rounded-lg shadow">
        <h2 className="text-xl font-bold text-slate-800 mb-3">Generating Recommendations...</h2>
        <div className="flex justify-center items-center py-4">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-slate-700"></div>
        </div>
      </div>
    );
  }

  if (topics.length === 0) {
    return null;
  }

  return (
    <div className="my-6 p-4 bg-white rounded-lg shadow animate-fade-in">
        <h2 className="text-xl font-bold text-slate-800 mb-3">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 inline-block mr-2 -mt-1 text-sky-500" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M5 2a1 1 0 011 1v1h1a1 1 0 010 2H6v1a1 1 0 01-2 0V6H3a1 1 0 010-2h1V3a1 1 0 011-1zm0 5a1 1 0 011 1v1h1a1 1 0 110 2H6v1a1 1 0 11-2 0v-1H3a1 1 0 110-2h1V8a1 1 0 011-1zm0 5a1 1 0 011 1v1h1a1 1 0 110 2H6v1a1 1 0 11-2 0v-1H3a1 1 0 110-2h1v-1a1 1 0 011-1zM9 2a1 1 0 011 1v1h1a1 1 0 110 2h-1v1a1 1 0 11-2 0V6H6a1 1 0 010-2h1V3a1 1 0 011-1zm0 5a1 1 0 011 1v1h1a1 1 0 110 2h-1v1a1 1 0 11-2 0v-1H6a1 1 0 110-2h1V8a1 1 0 011-1zm0 5a1 1 0 011 1v1h1a1 1 0 110 2h-1v1a1 1 0 11-2 0v-1H6a1 1 0 110-2h1v-1a1 1 0 011-1zM13 2a1 1 0 011 1v1h1a1 1 0 110 2h-1v1a1 1 0 11-2 0V6h-1a1 1 0 110-2h1V3a1 1 0 011-1zm0 5a1 1 0 011 1v1h1a1 1 0 110 2h-1v1a1 1 0 11-2 0v-1h-1a1 1 0 110-2h1V8a1 1 0 011-1zm0 5a1 1 0 011 1v1h1a1 1 0 110 2h-1v1a1 1 0 11-2 0v-1h-1a1 1 0 110-2h1v-1a1 1 0 011-1z" clipRule="evenodd" />
            </svg>
            Recommended For You
        </h2>
        <div className="flex flex-wrap gap-2">
            {topics.map((topic, index) => (
            <button
                key={index}
                onClick={() => onTopicClick(topic)}
                className="bg-sky-100 text-sky-800 text-sm font-semibold px-3 py-1 rounded-full hover:bg-sky-200 transition-colors"
            >
                {topic}
            </button>
            ))}
        </div>
    </div>
  );
};
