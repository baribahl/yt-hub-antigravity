# YouTube Hub (Antigravity)

A full-stack web application for downloading YouTube videos and fetching transcripts with automatic file cleanup and storage management.

## Features

- **Video Download**: Download YouTube videos in various qualities (normal videos, Shorts, live recordings)
- **Transcript Fetching**: Retrieve transcripts with multiple language support
- **History Tracking**: View download and transcript history with SQLite database
- **Automatic Cleanup**: Time-based and count-based retention policies
- **Storage Management**: Configurable limits for videos and transcripts
- **Modern UI**: React-based frontend with TypeScript
- **RESTful API**: Express backend with TypeScript

## Tech Stack

### Frontend
- React 19.2
- TypeScript
- Vite
- React Router DOM
- Axios

### Backend
- Node.js with Express
- TypeScript
- Better-SQLite3
- CORS support

### Python Scripts
- yt-dlp (video downloading)
- youtube-transcript-api (transcript fetching)

## Project Structure

```
yt-hub-antigravity/
├── client/                 # React frontend
│   ├── src/
│   │   ├── pages/          # Route components
│   │   ├── config/         # API configuration
│   │   └── types/          # TypeScript types
│   └── public/
├── server/                 # Express backend
│   ├── src/
│   │   ├── routes/         # API endpoints
│   │   ├── helpers/        # Business logic
│   │   └── config/         # Cleanup configuration
├── scripts/                # Python scripts
├── downloads/              # Downloaded videos (auto-managed)
├── transcripts/            # Fetched transcripts (auto-managed)
├── db/                     # SQLite database
└── deployment.md           # Deployment guide
```

## Prerequisites

- Node.js 18+ (LTS recommended)
- Python 3.8+
- ffmpeg (for video processing)
- npm or yarn

## Installation

### 1. Clone the repository

```bash
git clone https://github.com/baribahl/yt-hub-antigravity.git
cd yt-hub-antigravity
```

### 2. Set up Python environment

```bash
# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On Linux/Mac:
source venv/bin/activate

# Install Python dependencies
pip install -r requirements.txt
```

### 3. Set up Server (Backend)

```bash
cd server

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Edit .env with your settings (optional)
# nano .env

# Build TypeScript
npm run build
```

### 4. Set up Client (Frontend)

```bash
cd ../client

# Install dependencies
npm install

# Create .env file
echo "VITE_API_URL=http://localhost:3000" > .env
```

## Running the Application

### Development Mode

**Terminal 1 - Start the backend:**
```bash
cd server
npm run dev
```

**Terminal 2 - Start the frontend:**
```bash
cd client
npm run dev
```

The frontend will be available at `http://localhost:5173` (default Vite port).

### Production Mode

See `deployment.md` for full production deployment instructions.

## Configuration

### Server Environment Variables (server/.env)

```env
NODE_ENV=development
PORT=3000

# File Retention (in hours)
VIDEO_RETENTION_HOURS=24          # Keep videos for 1 day
TRANSCRIPT_RETENTION_HOURS=168    # Keep transcripts for 7 days

# File Count Limits
MAX_VIDEOS=20                      # Maximum 20 videos at once
MAX_TRANSCRIPTS=100                # Maximum 100 transcripts
```

### Client Environment Variables (client/.env)

```env
VITE_API_URL=http://localhost:3000
```

## API Endpoints

- `GET /api/health` - Health check
- `POST /api/download` - Download video (body: `{ url: string, quality?: string }`)
- `POST /api/transcript` - Fetch transcript (body: `{ url: string, language?: string }`)
- `GET /api/history` - Get all history
- `GET /api/history/downloads` - Get download history
- `GET /api/history/transcripts` - Get transcript history

## Storage Management

The application automatically manages storage through:

1. **Time-based Retention**: Files older than the configured retention period are deleted
2. **Count Limits**: If file count exceeds the maximum, oldest files are deleted first
3. **Automatic Cleanup**: Runs before each download/transcript and hourly

## Features in Detail

### Video Download
- Supports YouTube videos, Shorts, and live recordings
- Quality selection (best, 1080p, 720p, 480p, 360p)
- Automatic file cleanup based on retention policy
- Progress tracking and history

### Transcript Fetching
- Fetches available transcripts from YouTube
- Multiple language support
- JSON format storage
- Separate retention policy from videos

### History Tracking
- SQLite database for persistent storage
- Tracks downloads and transcripts separately
- Includes video metadata (title, channel, duration)
- Timestamp tracking

## Troubleshooting

### yt-dlp fails to download
```bash
# Update yt-dlp
pip install --upgrade yt-dlp
```

### Python script not found
- Verify the virtual environment path in helper files matches your setup
- Check that venv is activated

### Port already in use
- Change the `PORT` in `server/.env`
- Update `VITE_API_URL` in `client/.env` accordingly

## License

ISC

## Contributing

Contributions are welcome! Please open an issue or submit a pull request.

## Deployment

For production deployment instructions, see [deployment.md](./deployment.md).
