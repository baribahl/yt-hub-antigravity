import { spawn } from 'child_process';
import path from 'path';
import fs from 'fs';

const DOWNLOADS_DIR = path.join(__dirname, '../../../downloads');

if (!fs.existsSync(DOWNLOADS_DIR)) {
    fs.mkdirSync(DOWNLOADS_DIR, { recursive: true });
}

interface DownloadOptions {
    url: string;
    quality?: string; // 'best', 'worst', etc.
}

export const downloadVideo = (options: DownloadOptions): Promise<{ title: string; filePath: string }> => {
    return new Promise((resolve, reject) => {
        const { url, quality = 'best' } = options;

        // Output template: title.extension
        const outputTemplate = path.join(DOWNLOADS_DIR, '%(title)s.%(ext)s');

        const args = [
            url,
            '-f', quality === 'best' ? 'bestvideo+bestaudio/best' : 'worst',
            '-o', outputTemplate,
            '--no-playlist',
            '--print', 'filename',
            '--print', 'title'
        ];

        // Use venv yt-dlp if available, otherwise fallback to system yt-dlp
        const ytDlpPath = path.join(__dirname, '../../../venv/Scripts/yt-dlp.exe');
        const command = fs.existsSync(ytDlpPath) ? ytDlpPath : 'yt-dlp';

        const ytDlp = spawn(command, args);

        let stdoutData = '';
        let stderrData = '';

        ytDlp.stdout.on('data', (data) => {
            stdoutData += data.toString();
        });

        ytDlp.stderr.on('data', (data) => {
            stderrData += data.toString();
        });

        ytDlp.on('close', (code) => {
            if (code !== 0) {
                reject(new Error(`yt-dlp exited with code ${code}: ${stderrData}`));
                return;
            }

            // Parse stdout. Expecting filename then title.
            // Split by newline and filter empty lines.
            const lines = stdoutData.trim().split('\n').map(l => l.trim()).filter(l => l.length > 0);

            if (lines.length >= 2) {
                // The last two lines should be what we want if there was extra noise
                const title = lines[lines.length - 1];
                const filePath = lines[lines.length - 2];
                resolve({ title, filePath });
            } else {
                reject(new Error(`Could not parse yt-dlp output. Stdout: ${stdoutData}`));
            }
        });

        ytDlp.on('error', (err) => {
            reject(err);
        });
    });
};
