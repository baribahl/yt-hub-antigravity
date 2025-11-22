import express from 'express';
import { downloadVideo } from '../helpers/downloadHelper';
import { cleanupOldVideos } from '../helpers/cleanupHelper';
import db from '../db';

const router = express.Router();

router.post('/', async (req, res) => {
    const { url, quality } = req.body;

    if (!url) {
        return res.status(400).json({ error: 'URL is required' });
    }

    try {
        // Clean up old videos before starting new download
        await cleanupOldVideos();

        const { title, filePath } = await downloadVideo({ url, quality });

        // Save to DB
        const stmt = db.prepare('INSERT INTO videos (url, title, file_path, quality) VALUES (?, ?, ?, ?)');
        const info = stmt.run(url, title, filePath, quality || 'best');

        res.json({
            status: 'success',
            message: 'Download complete',
            data: {
                id: info.lastInsertRowid,
                title,
                filePath
            }
        });

    } catch (error: any) {
        console.error('Download error:', error);
        res.status(500).json({ error: error.message });
    }
});

// Serve downloaded files
router.get('/files/:id', (req, res) => {
    const { id } = req.params;
    const stmt = db.prepare('SELECT file_path, title FROM videos WHERE id = ?');
    const video = stmt.get(id) as any;

    if (!video || !video.file_path) {
        return res.status(404).json({ error: 'File not found' });
    }

    res.download(video.file_path, `${video.title}.mp4`);
});

export default router;
