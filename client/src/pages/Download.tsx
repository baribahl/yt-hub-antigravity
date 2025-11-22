import React, { useState } from 'react';
import { api, API_URL } from '../config/api';
import type { Status } from '../types';

const Download = () => {
    const [url, setUrl] = useState('');
    const [quality, setQuality] = useState('best');
    const [status, setStatus] = useState<Status>('idle');
    const [message, setMessage] = useState('');
    const [downloadId, setDownloadId] = useState<number | null>(null);
    const [videoTitle, setVideoTitle] = useState('');

    const handleDownload = async (e: React.FormEvent) => {
        e.preventDefault();
        setStatus('downloading');
        setMessage('Downloading video... This may take a while.');

        try {
            const response = await api.post('/download', {
                url,
                quality
            });

            if (response.data.status === 'success') {
                setStatus('done');
                setMessage('Download complete!');
                setDownloadId(response.data.data.id);
                setVideoTitle(response.data.data.title);
            }
        } catch (error: any) {
            setStatus('error');
            setMessage(error.response?.data?.error || 'An error occurred while downloading the video. Please check the URL and try again.');
        }
    };

    return (
        <div className="page-container">
            <h2>Download Video</h2>
            <form onSubmit={handleDownload}>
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
                    <label>Quality:</label>
                    <select value={quality} onChange={(e) => setQuality(e.target.value)}>
                        <option value="best">Best Quality</option>
                        <option value="worst">Low Quality (faster)</option>
                    </select>
                </div>

                <button type="submit" disabled={status === 'downloading'}>
                    {status === 'downloading' ? (
                        <>
                            <span className="spinner"></span> Downloading...
                        </>
                    ) : 'Start Download'}
                </button>
            </form>

            {message && (
                <div className={status === 'error' ? 'error-message' : 'success-message'}>
                    {message}
                </div>
            )}

            {status === 'done' && downloadId && (
                <div className="download-result">
                    <p className="download-title">Video ready: <strong>{videoTitle}</strong></p>
                    <a href={`${API_URL}/api/download/files/${downloadId}`} target="_blank" rel="noopener noreferrer">
                        <button>Save to Disk</button>
                    </a>
                </div>
            )}
        </div>
    );
};

export default Download;
