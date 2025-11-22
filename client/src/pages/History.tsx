import React, { useEffect, useState } from 'react';
import { api } from '../config/api';
import type { HistoryData } from '../types';

const History = () => {
    const [data, setData] = useState<HistoryData>({ videos: [], transcripts: [] });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const fetchHistory = async () => {
        setLoading(true);
        setError('');
        try {
            const response = await api.get('/history');
            setData(response.data);
        } catch (err: any) {
            setError('Failed to load history. Please try refreshing the page.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchHistory();
    }, []);

    if (loading) {
        return (
            <div className="page-container">
                <h2>History</h2>
                <div className="loading-skeleton">
                    <div className="skeleton-line"></div>
                    <div className="skeleton-line"></div>
                    <div className="skeleton-line"></div>
                </div>
            </div>
        );
    }

    if (error) return <div className="error-message">{error}</div>;

    return (
        <div className="page-container">
            <div className="history-header">
                <h2>History</h2>
                <button onClick={fetchHistory} className="refresh-button">🔄 Refresh</button>
            </div>

            <div className="history-columns">
                <div className="history-section">
                    <h3 className="section-title">Recent Downloads</h3>
                    {data.videos.length === 0 ? (
                        <div className="empty-state">
                            <p>📥 No downloads yet.</p>
                            <p className="text-secondary">Videos you download will appear here</p>
                        </div>
                    ) : (
                        <div className="history-cards">
                            {data.videos.map((video) => (
                                <div key={video.id} className="history-card">
                                    <div className="card-title" title={video.title}>{video.title || 'Unknown Title'}</div>
                                    <div className="card-meta">{new Date(video.downloaded_at).toLocaleString()}</div>
                                    <div className="card-action">
                                        <a href={`${import.meta.env.VITE_API_URL || 'http://localhost:3000'}/api/download/files/${video.id}`} target="_blank" rel="noopener noreferrer" className="download-link">
                                            Download Again →
                                        </a>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="history-section">
                    <h3 className="section-title">Recent Transcripts</h3>
                    {data.transcripts.length === 0 ? (
                        <div className="empty-state">
                            <p>📝 No transcripts yet.</p>
                            <p className="text-secondary">Transcripts you fetch will appear here</p>
                        </div>
                    ) : (
                        <div className="history-cards">
                            {data.transcripts.map((t) => (
                                <div key={t.id} className="history-card">
                                    <div className="card-title" title={t.url}>{t.url}</div>
                                    <div className="card-meta">
                                        {t.language} • {new Date(t.fetched_at).toLocaleString()}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default History;
