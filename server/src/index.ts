import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';

import apiRoutes from './routes';
import { runFullCleanup } from './helpers/cleanupHelper';
import { cleanupConfig } from './config/cleanup';
import db from './db';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.use('/api', apiRoutes);

// Serve static files from the React app (Production only)
// app.use(express.static(path.join(__dirname, '../../client/dist')));

app.get('/api/health', (req, res) => {
    try {
        // Get file counts
        const videoCount = (db.prepare('SELECT COUNT(*) as count FROM videos').get() as any).count;
        const transcriptCount = (db.prepare('SELECT COUNT(*) as count FROM transcripts').get() as any).count;

        // Get directory sizes (optional)
        const downloadsDir = path.join(__dirname, '../../downloads');
        const transcriptsDir = path.join(__dirname, '../../transcripts');

        res.json({
            status: 'ok',
            message: 'YouTube Hub Backend is running',
            storage: {
                videos: {
                    count: videoCount,
                    limit: cleanupConfig.maxVideos,
                    retentionHours: cleanupConfig.videoRetentionHours
                },
                transcripts: {
                    count: transcriptCount,
                    limit: cleanupConfig.maxTranscripts,
                    retentionHours: cleanupConfig.transcriptRetentionHours
                }
            },
            pythonVenv: fs.existsSync(path.join(__dirname, '../../venv/Scripts/python.exe')) ? 'available' : 'missing'
        });
    } catch (error) {
        res.status(500).json({ status: 'error', message: 'Health check failed' });
    }
});

// Catch-all handler to serve React's index.html
// app.get('*', (req, res) => {
//     res.sendFile(path.join(__dirname, '../../client/dist/index.html'));
// });

// Start scheduled cleanup (every hour by default)
const cleanupIntervalMs = 60 * 60 * 1000; // 1 hour
setInterval(async () => {
    try {
        await runFullCleanup();
    } catch (error) {
        console.error('Scheduled cleanup failed:', error);
    }
}, cleanupIntervalMs);

console.log(`Scheduled cleanup will run every ${cleanupIntervalMs / 1000 / 60} minutes`);

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
