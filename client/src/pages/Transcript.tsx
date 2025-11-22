import React, { useState } from 'react';
import { api } from '../config/api';
import type { TranscriptResponse, TranscriptItem, Status } from '../types';

const Transcript = () => {
    const [url, setUrl] = useState('');
    const [language, setLanguage] = useState('');
    const [status, setStatus] = useState<Status>('idle');
    const [message, setMessage] = useState('');
    const [data, setData] = useState<TranscriptResponse | null>(null);
    const [searchTerm, setSearchTerm] = useState('');

    const handleFetch = async (e: React.FormEvent) => {
        e.preventDefault();
        setStatus('loading');
        setMessage('Fetching transcript...');
        setData(null);

        try {
            const response = await api.post('/transcript', {
                url,
                language: language || undefined
            });

            if (response.data.status === 'success') {
                setStatus('done');
                setMessage('Transcript fetched successfully!');
                setData(response.data.data);
            }
        } catch (error: any) {
            setStatus('error');
            setMessage(error.response?.data?.error || 'An error occurred while fetching the transcript. Please check the URL and try again.');
        }
    };

    const downloadTranscript = () => {
        if (!data) return;

        const text = data.transcript.map(t => `[${formatTime(t.start)}] ${t.text}`).join('\n');
        const blob = new Blob([text], { type: 'text/plain' });
        const href = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = href;
        link.download = `transcript_${data.language}.txt`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(href);
    };

    const copyToClipboard = async () => {
        if (!data) return;

        const text = data.transcript.map(t => `[${formatTime(t.start)}] ${t.text}`).join('\n');
        try {
            await navigator.clipboard.writeText(text);
            setMessage('Copied to clipboard!');
            setTimeout(() => {
                if (status === 'done') setMessage('Transcript fetched successfully!');
            }, 2000);
        } catch (err) {
            setMessage('Failed to copy to clipboard');
        }
    };

    const formatTime = (seconds: number): string => {
        const date = new Date(0);
        date.setSeconds(seconds);
        return date.toISOString().substring(11, 19);
    };

    const filteredTranscript = data?.transcript.filter(item =>
        item.text.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="page-container">
            <h2>Fetch Transcript</h2>
            <form onSubmit={handleFetch}>
                <div className="form-group">
                    <label>YouTube URL:</label>
                    <input
                        type="text"
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                        placeholder="https://www.youtube.com/watch?v=... or https://youtu.be/..."
                        required
                    />
                </div>

                <div className="form-group">
                    <label>Language Code (optional, e.g., 'en', 'es'):</label>
                    <input
                        type="text"
                        value={language}
                        onChange={(e) => setLanguage(e.target.value)}
                        placeholder="en"
                    />
                </div>

                <button type="submit" disabled={status === 'loading'}>
                    {status === 'loading' ? (
                        <>
                            <span className="spinner"></span> Fetching...
                        </>
                    ) : 'Fetch Transcript'}
                </button>
            </form>

            {message && (
                <div className={status === 'error' ? 'error-message' : 'success-message'}>
                    {message}
                </div>
            )}

            {data && (
                <div className="transcript-result">
                    <div className="transcript-header">
                        <h3>Transcript ({data.language})</h3>
                        <div className="transcript-actions">
                            <button onClick={copyToClipboard}>📋 Copy</button>
                            <button onClick={downloadTranscript}>💾 Download .txt</button>
                        </div>
                    </div>

                    <div className="form-group">
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder="🔍 Search in transcript..."
                        />
                    </div>

                    <div className="transcript-container">
                        {(searchTerm ? filteredTranscript : data.transcript)?.map((item, index) => (
                            <div key={index} className="transcript-item">
                                <span className="transcript-time">{formatTime(item.start)}</span>
                                <span className="transcript-text">{item.text}</span>
                            </div>
                        ))}
                        {searchTerm && filteredTranscript?.length === 0 && (
                            <p className="text-secondary">No results found for "{searchTerm}"</p>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default Transcript;
