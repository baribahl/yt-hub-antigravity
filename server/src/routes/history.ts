import express from 'express';
import db from '../db';

const router = express.Router();

router.get('/', (req, res) => {
    try {
        const videos = db.prepare('SELECT * FROM videos ORDER BY downloaded_at DESC LIMIT 20').all();
        const transcripts = db.prepare('SELECT * FROM transcripts ORDER BY fetched_at DESC LIMIT 20').all();

        res.json({
            videos,
            transcripts
        });
    } catch (error: any) {
        console.error('History error:', error);
        res.status(500).json({ error: error.message });
    }
});

export default router;
