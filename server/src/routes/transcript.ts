import express from 'express';
import { fetchTranscript } from '../helpers/transcriptHelper';
import { cleanupOldTranscripts } from '../helpers/cleanupHelper';
import db from '../db';
import fs from 'fs';
import path from 'path';

const router = express.Router();

router.post('/', async (req, res) => {
    const { url, language } = req.body;

    if (!url) {
        return res.status(400).json({ error: 'URL is required' });
    }

    try {
        // Clean up old transcripts before fetching new one
        await cleanupOldTranscripts();

        const data = await fetchTranscript(url, language);

        // Save to DB
        const TRANSCRIPTS_DIR = path.join(__dirname, '../../../transcripts');

        if (!fs.existsSync(TRANSCRIPTS_DIR)) {
            fs.mkdirSync(TRANSCRIPTS_DIR, { recursive: true });
        }

        const videoIdMatch = url.match(/(?:v=|\/)([0-9A-Za-z_-]{11})/);
        const videoId = videoIdMatch ? videoIdMatch[1] : 'unknown';
        const timestamp = Date.now();
        const filename = `${videoId}_${data.language}_${timestamp}.json`;
        const filePath = path.join(TRANSCRIPTS_DIR, filename);

        fs.writeFileSync(filePath, JSON.stringify(data.transcript, null, 2));

        const stmt = db.prepare('INSERT INTO transcripts (url, language, file_path) VALUES (?, ?, ?)');
        stmt.run(url, data.language, filePath);

        res.json({ status: 'success', data });
    } catch (error: any) {
        console.error('Transcript error:', error);
        res.status(500).json({ error: error.message });
    }
});

export default router;
