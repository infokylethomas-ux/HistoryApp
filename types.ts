export interface Video {
  videoId: string;
  title: string;
  channel: string;
}

export interface HistoricalEvent {
  title: string;
  date: string;
  summary: string;
}

export type SearchResult = Video | HistoricalEvent;
