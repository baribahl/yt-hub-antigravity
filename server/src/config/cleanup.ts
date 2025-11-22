import dotenv from 'dotenv';

dotenv.config();

export const cleanupConfig = {
    // Retention periods in hours
    videoRetentionHours: parseInt(process.env.VIDEO_RETENTION_HOURS || '24', 10),
    transcriptRetentionHours: parseInt(process.env.TRANSCRIPT_RETENTION_HOURS || '168', 10), // 7 days

    // Maximum file counts
    maxVideos: parseInt(process.env.MAX_VIDEOS || '20', 10),
    maxTranscripts: parseInt(process.env.MAX_TRANSCRIPTS || '100', 10),

    // Cleanup schedule (cron expression)
    cleanupSchedule: process.env.CLEANUP_SCHEDULE || '0 * * * *', // Every hour
};
