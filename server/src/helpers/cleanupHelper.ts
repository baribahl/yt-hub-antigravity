import fs from 'fs';
import path from 'path';
import db from '../db';
import { cleanupConfig } from '../config/cleanup';

interface CleanupResult {
    deletedCount: number;
    errors: string[];
}

/**
 * Clean up old video files based on retention policy
 */
export async function cleanupOldVideos(): Promise<CleanupResult> {
    const result: CleanupResult = { deletedCount: 0, errors: [] };

    try {
        // Calculate cutoff time
        const cutoffTime = new Date();
        cutoffTime.setHours(cutoffTime.getHours() - cleanupConfig.videoRetentionHours);
        const cutoffISO = cutoffTime.toISOString();

        // Get videos older than retention period
        const stmt = db.prepare(
            'SELECT id, file_path FROM videos WHERE downloaded_at < ? ORDER BY downloaded_at ASC'
        );
        const oldVideos = stmt.all(cutoffISO) as Array<{ id: number; file_path: string }>;

        // Delete files and database records
        for (const video of oldVideos) {
            try {
                if (video.file_path && fs.existsSync(video.file_path)) {
                    fs.unlinkSync(video.file_path);
                }

                const deleteStmt = db.prepare('DELETE FROM videos WHERE id = ?');
                deleteStmt.run(video.id);

                result.deletedCount++;
            } catch (err: any) {
                result.errors.push(`Failed to delete video ${video.id}: ${err.message}`);
            }
        }

        // Also enforce max count limit
        await cleanupVideosByCount();

    } catch (error: any) {
        result.errors.push(`Cleanup failed: ${error.message}`);
    }

    return result;
}

/**
 * Clean up old transcript files based on retention policy
 */
export async function cleanupOldTranscripts(): Promise<CleanupResult> {
    const result: CleanupResult = { deletedCount: 0, errors: [] };

    try {
        // Calculate cutoff time
        const cutoffTime = new Date();
        cutoffTime.setHours(cutoffTime.getHours() - cleanupConfig.transcriptRetentionHours);
        const cutoffISO = cutoffTime.toISOString();

        // Get transcripts older than retention period
        const stmt = db.prepare(
            'SELECT id, file_path FROM transcripts WHERE fetched_at < ? ORDER BY fetched_at ASC'
        );
        const oldTranscripts = stmt.all(cutoffISO) as Array<{ id: number; file_path: string }>;

        // Delete files and database records
        for (const transcript of oldTranscripts) {
            try {
                if (transcript.file_path && fs.existsSync(transcript.file_path)) {
                    fs.unlinkSync(transcript.file_path);
                }

                const deleteStmt = db.prepare('DELETE FROM transcripts WHERE id = ?');
                deleteStmt.run(transcript.id);

                result.deletedCount++;
            } catch (err: any) {
                result.errors.push(`Failed to delete transcript ${transcript.id}: ${err.message}`);
            }
        }

        // Also enforce max count limit
        await cleanupTranscriptsByCount();

    } catch (error: any) {
        result.errors.push(`Cleanup failed: ${error.message}`);
    }

    return result;
}

/**
 * Clean up videos if count exceeds maximum
 */
async function cleanupVideosByCount(): Promise<void> {
    const countStmt = db.prepare('SELECT COUNT(*) as count FROM videos');
    const { count } = countStmt.get() as { count: number };

    if (count > cleanupConfig.maxVideos) {
        const excessCount = count - cleanupConfig.maxVideos;

        // Get oldest videos to delete
        const stmt = db.prepare(
            'SELECT id, file_path FROM videos ORDER BY downloaded_at ASC LIMIT ?'
        );
        const videosToDelete = stmt.all(excessCount) as Array<{ id: number; file_path: string }>;

        for (const video of videosToDelete) {
            try {
                if (video.file_path && fs.existsSync(video.file_path)) {
                    fs.unlinkSync(video.file_path);
                }

                const deleteStmt = db.prepare('DELETE FROM videos WHERE id = ?');
                deleteStmt.run(video.id);
            } catch (err) {
                console.error(`Failed to delete video ${video.id}:`, err);
            }
        }
    }
}

/**
 * Clean up transcripts if count exceeds maximum
 */
async function cleanupTranscriptsByCount(): Promise<void> {
    const countStmt = db.prepare('SELECT COUNT(*) as count FROM transcripts');
    const { count } = countStmt.get() as { count: number };

    if (count > cleanupConfig.maxTranscripts) {
        const excessCount = count - cleanupConfig.maxTranscripts;

        // Get oldest transcripts to delete
        const stmt = db.prepare(
            'SELECT id, file_path FROM transcripts ORDER BY fetched_at ASC LIMIT ?'
        );
        const transcriptsToDelete = stmt.all(excessCount) as Array<{ id: number; file_path: string }>;

        for (const transcript of transcriptsToDelete) {
            try {
                if (transcript.file_path && fs.existsSync(transcript.file_path)) {
                    fs.unlinkSync(transcript.file_path);
                }

                const deleteStmt = db.prepare('DELETE FROM transcripts WHERE id = ?');
                deleteStmt.run(transcript.id);
            } catch (err) {
                console.error(`Failed to delete transcript ${transcript.id}:`, err);
            }
        }
    }
}

/**
 * Run full cleanup for both videos and transcripts
 */
export async function runFullCleanup(): Promise<{ videos: CleanupResult; transcripts: CleanupResult }> {
    console.log('Running scheduled cleanup...');

    const videos = await cleanupOldVideos();
    const transcripts = await cleanupOldTranscripts();

    console.log(`Cleanup complete: ${videos.deletedCount} videos, ${transcripts.deletedCount} transcripts deleted`);

    if (videos.errors.length > 0 || transcripts.errors.length > 0) {
        console.error('Cleanup errors:', { videos: videos.errors, transcripts: transcripts.errors });
    }

    return { videos, transcripts };
}
