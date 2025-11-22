import { spawn } from 'child_process';
import path from 'path';
import fs from 'fs';

const SCRIPT_PATH = path.join(__dirname, '../../../scripts/fetch_transcript.py');

export const fetchTranscript = (url: string, language?: string): Promise<any> => {
    return new Promise((resolve, reject) => {
        // Use venv python if available, otherwise fallback to system python
        const pythonPath = path.join(__dirname, '../../../venv/Scripts/python.exe');
        const command = fs.existsSync(pythonPath) ? pythonPath : 'python';

        const args = [SCRIPT_PATH, url];
        if (language) {
            args.push(language);
        }

        const pythonProcess = spawn(command, args);

        let stdoutData = '';
        let stderrData = '';

        pythonProcess.stdout.on('data', (data) => {
            stdoutData += data.toString();
        });

        pythonProcess.stderr.on('data', (data) => {
            stderrData += data.toString();
        });

        pythonProcess.on('close', (code) => {
            if (code !== 0) {
                reject(new Error(`Python script exited with code ${code}: ${stderrData}`));
                return;
            }

            try {
                // Attempt to find JSON in the output. It should be the last line or the whole thing.
                // Sometimes python might print other things.
                const jsonString = stdoutData.trim();
                const result = JSON.parse(jsonString);

                if (result.error) {
                    reject(new Error(result.error));
                } else {
                    resolve(result);
                }
            } catch (e) {
                reject(new Error(`Failed to parse Python script output. Stdout: ${stdoutData}`));
            }
        });

        pythonProcess.on('error', (err) => {
            reject(err);
        });
    });
};
