# YouTube Hub Deployment Guide

## Server Requirements

- **OS**: Ubuntu 20.04+ (or any Linux distribution)
- **Node.js**: v18+ (LTS recommended)
- **Python**: 3.8+
- **ffmpeg**: Required for video processing
- **Storage**: Minimum 5GB free (adjust based on retention settings)
- **RAM**: Minimum 2GB

## Pre-Deployment Setup

### 1. Install System Dependencies

```bash
# Update system packages
sudo apt update && sudo apt upgrade -y

# Install Node.js (via NodeSource)
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install Python and pip
sudo apt install -y python3 python3-pip python3-venv

# Install ffmpeg
sudo apt install -y ffmpeg

# Verify installations
node --version
python3 --version
ffmpeg -version
```

### 2. Clone Repository

```bash
cd /var/www
sudo git clone <your-repo-url> yt-hub
cd yt-hub
sudo chown -R $USER:$USER /var/www/yt-hub
```

### 3. Set Up Python Virtual Environment

```bash
# Create virtual environment
python3 -m venv venv

# Activate virtual environment
source venv/bin/activate

# Install Python dependencies
pip install -r requirements.txt

# Verify yt-dlp installation
./venv/bin/yt-dlp --version

# Deactivate venv (will be activated programmatically)
deactivate
```

### 4. Set Up Server (Backend)

```bash
cd server

# Install Node.js dependencies (production only)
npm install --production

# Create .env file
cp .env.example .env
nano .env
```

**Edit `.env` with production values:**

```env
NODE_ENV=production
PORT=3000

# File Retention (in hours)
VIDEO_RETENTION_HOURS=24          # Keep videos for 1 day
TRANSCRIPT_RETENTION_HOURS=168    # Keep transcripts for 7 days

# File Count Limits
MAX_VIDEOS=20                      # Maximum 20 videos at once
MAX_TRANSCRIPTS=100                # Maximum 100 transcripts

# These will be adjusted based on your VPS storage capacity
```

### 5. Build Client (Frontend)

```bash
cd ../client

# Install dependencies
npm install

# Create production .env
echo "VITE_API_URL=https://yt.barib.art" > .env

# Build for production
npm run build
```

The build output will be in `client/dist/`.

### 6. Configure Nginx

```bash
sudo nano /etc/nginx/sites-available/yt-hub
```

**Nginx Configuration:**

```nginx
server {
    listen 80;
    server_name yt.barib.art;

    # Redirect HTTP to HTTPS (after SSL setup)
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name yt.barib.art;

    # SSL certificates (set up with certbot)
    ssl_certificate /etc/letsencrypt/live/yt.barib.art/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yt.barib.art/privkey.pem;

    # Client (React app)
    root /var/www/yt-hub/client/dist;
    index index.html;

    # API proxy
    location /api {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        
        # Increase timeouts for large video downloads
        proxy_connect_timeout 300;
        proxy_send_timeout 300;
        proxy_read_timeout 300;
    }

    # Serve static files
    location / {
        try_files $uri $uri/ /index.html;
    }

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
}
```

**Enable site and SSL:**

```bash
# Enable site
sudo ln -s /etc/nginx/sites-available/yt-hub /etc/nginx/sites-enabled/

# Test configuration
sudo nginx -t

# Install Certbot for SSL
sudo apt install certbot python3-certbot-nginx

# Get SSL certificate
sudo certbot --nginx -d yt.barib.art

# Reload Nginx
sudo systemctl reload nginx
```

### 7. Set Up PM2 for Process Management

```bash
# Install PM2 globally
sudo npm install -g pm2

# Build server TypeScript
cd /var/www/yt-hub/server
npx tsc

# Start server with PM2
pm2 start dist/index.js --name "yt-hub-server"

# Save PM2 process list
pm2 save

# Set up PM2 to start on boot
pm2 startup
# Follow the command it outputs

# Monitor logs
pm2 logs yt-hub-server
```

## Environment Variables Reference

| Variable | Default | Description |
|----------|---------|-------------|
| `NODE_ENV` | `development` | Set to `production` for deployment |
| `PORT` | `3000` | Server port (keep as 3000 for nginx proxy) |
| `VIDEO_RETENTION_HOURS` | `24` | How long to keep video files (in hours) |
| `TRANSCRIPT_RETENTION_HOURS` | `168` | How long to keep transcript files (7 days) |
| `MAX_VIDEOS` | `20` | Maximum number of videos to store |
| `MAX_TRANSCRIPTS` | `100` | Maximum number of transcripts to store |

## Storage Management

Files are automatically cleaned up based on:
1. **Time-based retention**: Files older than retention period are deleted
2. **Count limits**: If count exceeds max, oldest files are deleted
3. **Automatic cleanup**: Runs before each new download/transcript and every hour

**Adjust limits based on your VPS storage:**

```bash
# Check available storage
df -h

# Typical storage per file:
# - Video: 10-500MB (depends on quality and length)
# - Transcript: 1-100KB (very small)

# Example calculation for 5GB storage:
# 20 videos × 200MB average = 4GB
# 100 transcripts × 50KB average = 5MB
# Total: ~4GB (leaves 1GB buffer)
```

## Monitoring

### Check Logs

```bash
# PM2 logs
pm2 logs yt-hub-server

# Nginx logs
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log
```

### Health Check

```bash
# Check if API is running
curl https://yt.barib.art/api/health

# Expected response:
# {"status":"ok","message":"YouTube Hub Backend is running","storage":{...}}
```

### Monitor Storage

```bash
# Check file counts
ls -la /var/www/yt-hub/downloads/
ls -la /var/www/yt-hub/transcripts/

# Check directory sizes
du -sh /var/www/yt-hub/downloads/
du -sh /var/www/yt-hub/transcripts/
```

## Troubleshooting

### Issue: yt-dlp fails to download videos

**Solution:**
```bash
# Update yt-dlp
source /var/www/yt-hub/venv/bin/activate
pip install --upgrade yt-dlp
deactivate

# Restart server
pm2 restart yt-hub-server
```

### Issue: Python script not found

**Solution:**
```bash
# Verify venv path in code matches actual path
ls -la /var/www/yt-hub/venv/bin/python

# Check permissions
chmod +x /var/www/yt-hub/venv/bin/python
```

### Issue: CORS errors

**Solution:**
- Ensure `VITE_API_URL` in client `.env` matches production domain
- Rebuild client: `cd client && npm run build`
- Clear browser cache

### Issue: Storage full

**Solution:**
```bash
# Manual cleanup
cd /var/www/yt-hub
pm2 restart yt-hub-server  # This triggers cleanup

# Or reduce retention settings in .env
nano server/.env
# Lower VIDEO_RETENTION_HOURS and MAX_VIDEOS
pm2 restart yt-hub-server
```

## Security Checklist

- [ ] SSL/TLS configured with Let's Encrypt
- [ ] Firewall configured (only ports 80, 443, 22 open)
- [ ] Server running as non-root user
- [ ] `.env` file not committed to git
- [ ] Regular security updates: `sudo apt update && sudo apt upgrade`
- [ ] PM2 configured for auto-restart
- [ ] Nginx security headers enabled

## Deployment Domain

**Production URL:** https://yt.barib.art

**VPS:** Ubuntu server

## Post-Deployment

1. Test all features:
   - Download normal video
   - Download YouTube Shorts
   - Download live recording  
   - Fetch transcripts
   - Check History page

2. Monitor for 24 hours:
   - Check logs for errors
   - Verify cleanup is working
   - Confirm storage usage is stable

3. Set up monitoring (optional):
   - UptimeRobot for uptime monitoring
   - Log aggregation tool
   - Disk usage alerts
