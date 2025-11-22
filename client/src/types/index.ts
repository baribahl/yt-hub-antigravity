export interface TranscriptItem {
    text: string;
    start: number;
    duration: number;
}

export interface AvailableLanguage {
    code: string;
    name: string;
    is_generated: boolean;
}

export interface TranscriptResponse {
    transcript: TranscriptItem[];
    language: string;
    available_languages: AvailableLanguage[];
}

export interface Video {
    id: number;
    url: string;
    title: string;
    channel?: string;
    downloaded_at: string;
    file_path: string;
    quality: string;
}

export interface TranscriptRecord {
    id: number;
    url: string;
    title?: string;
    channel?: string;
    language: string;
    fetched_at: string;
    file_path: string;
}

export interface HistoryData {
    videos: Video[];
    transcripts: TranscriptRecord[];
}

export type Status = 'idle' | 'loading' | 'downloading' | 'done' | 'error';
