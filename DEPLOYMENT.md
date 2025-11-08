# Deployment Guide

This guide covers deploying the Secure Chat Platform to production.

## Prerequisites

- Node.js v14 or higher
- npm or yarn
- Domain name (for HTTPS)
- SSL certificate
- Linux server (Ubuntu 20.04 LTS recommended)

## Option 1: Traditional Server Deployment

### 1. Server Setup

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install PM2 for process management
sudo npm install -g pm2

# Create application user
sudo useradd -m -s /bin/bash chatapp
```

### 2. Application Setup

```bash
# Clone repository
cd /home/chatapp
sudo -u chatapp git clone <your-repo-url> secure-chat-platform
cd secure-chat-platform

# Install dependencies
sudo -u chatapp npm install --production

# Create environment file
sudo -u chatapp cp .env.example .env
sudo -u chatapp nano .env
```

Configure `.env`:
```env
PORT=3000
NODE_ENV=production
JWT_SECRET=<generate-strong-random-secret>
ENCRYPTION_KEY=<generate-strong-random-key>
ALLOWED_ORIGINS=https://yourdomain.com
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

Generate secure secrets:
```bash
# Generate JWT_SECRET
openssl rand -base64 32

# Generate ENCRYPTION_KEY
openssl rand -base64 32
```

### 3. SSL Certificate (Let's Encrypt)

```bash
# Install Certbot
sudo apt install certbot

# Get certificate
sudo certbot certonly --standalone -d yourdomain.com
```

### 4. Nginx Reverse Proxy

```bash
# Install Nginx
sudo apt install nginx

# Create Nginx configuration
sudo nano /etc/nginx/sites-available/secure-chat
```

Configuration:
```nginx
upstream chat_backend {
    server 127.0.0.1:3000;
}

server {
    listen 80;
    server_name yourdomain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name yourdomain.com;

    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;
    
    # SSL Configuration
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers on;
    
    # Security Headers
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;

    location / {
        proxy_pass http://chat_backend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Enable configuration:
```bash
sudo ln -s /etc/nginx/sites-available/secure-chat /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

### 5. Start Application with PM2

```bash
cd /home/chatapp/secure-chat-platform
sudo -u chatapp pm2 start server/index.js --name secure-chat
sudo -u chatapp pm2 save
sudo -u chatapp pm2 startup
```

### 6. Firewall Configuration

```bash
# Configure UFW
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
```

### 7. Monitoring

```bash
# View logs
pm2 logs secure-chat

# Monitor status
pm2 monit

# View process info
pm2 info secure-chat
```

## Option 2: Docker Deployment

### 1. Create Dockerfile

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --production

COPY . .

EXPOSE 3000

USER node

CMD ["node", "server/index.js"]
```

### 2. Create docker-compose.yml

```yaml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - PORT=3000
      - JWT_SECRET=${JWT_SECRET}
      - ENCRYPTION_KEY=${ENCRYPTION_KEY}
      - ALLOWED_ORIGINS=${ALLOWED_ORIGINS}
    restart: unless-stopped
    networks:
      - chat-network

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./ssl:/etc/nginx/ssl
    depends_on:
      - app
    restart: unless-stopped
    networks:
      - chat-network

networks:
  chat-network:
    driver: bridge
```

### 3. Deploy with Docker

```bash
# Build and start
docker-compose up -d

# View logs
docker-compose logs -f

# Stop
docker-compose down
```

## Option 3: Tor Hidden Service

For anonymous access via Tor network:

### 1. Install Tor

```bash
sudo apt install tor
```

### 2. Configure Tor Hidden Service

Edit `/etc/tor/torrc`:
```
HiddenServiceDir /var/lib/tor/hidden_service/
HiddenServicePort 80 127.0.0.1:3000
```

### 3. Start Tor

```bash
sudo systemctl restart tor
sudo systemctl enable tor
```

### 4. Get Onion Address

```bash
sudo cat /var/lib/tor/hidden_service/hostname
```

### 5. Update Application Configuration

```bash
# Update .env
TOR_ENABLED=true
```

## Security Hardening

### 1. Fail2ban Setup

```bash
# Install Fail2ban
sudo apt install fail2ban

# Configure
sudo nano /etc/fail2ban/jail.local
```

Configuration:
```ini
[DEFAULT]
bantime = 3600
findtime = 600
maxretry = 5

[sshd]
enabled = true

[nginx-limit-req]
enabled = true
```

### 2. Automatic Security Updates

```bash
# Install unattended-upgrades
sudo apt install unattended-upgrades

# Enable
sudo dpkg-reconfigure -plow unattended-upgrades
```

### 3. Log Rotation

Create `/etc/logrotate.d/secure-chat`:
```
/home/chatapp/.pm2/logs/*.log {
    daily
    rotate 14
    compress
    delaycompress
    notifempty
    create 0640 chatapp chatapp
    sharedscripts
}
```

## Monitoring & Maintenance

### 1. Health Checks

```bash
# Check application status
curl https://yourdomain.com/health
```

### 2. Log Monitoring

```bash
# PM2 logs
pm2 logs secure-chat

# Nginx logs
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log
```

### 3. Regular Updates

```bash
# Update application
cd /home/chatapp/secure-chat-platform
sudo -u chatapp git pull
sudo -u chatapp npm install --production
pm2 restart secure-chat

# Update dependencies
sudo -u chatapp npm audit fix
```

### 4. Backup

```bash
# Backup configuration
tar -czf backup-$(date +%Y%m%d).tar.gz /home/chatapp/secure-chat-platform/.env

# Automated backup script
#!/bin/bash
BACKUP_DIR="/backups"
DATE=$(date +%Y%m%d-%H%M%S)
tar -czf $BACKUP_DIR/secure-chat-$DATE.tar.gz /home/chatapp/secure-chat-platform/.env
find $BACKUP_DIR -type f -mtime +30 -delete
```

## Scaling

### Horizontal Scaling with Nginx

```nginx
upstream chat_backend {
    least_conn;
    server 127.0.0.1:3000;
    server 127.0.0.1:3001;
    server 127.0.0.1:3002;
}
```

### Session Affinity for WebSockets

```nginx
upstream chat_backend {
    ip_hash;
    server 127.0.0.1:3000;
    server 127.0.0.1:3001;
}
```

## Troubleshooting

### Application Won't Start

```bash
# Check logs
pm2 logs secure-chat --lines 100

# Check port usage
sudo lsof -i :3000

# Check Node.js version
node --version
```

### WebSocket Connection Failed

```bash
# Check Nginx configuration
sudo nginx -t

# Verify WebSocket proxy settings
curl -i -N -H "Connection: Upgrade" -H "Upgrade: websocket" https://yourdomain.com/socket.io/
```

### High Memory Usage

```bash
# Monitor with PM2
pm2 monit

# Restart application
pm2 restart secure-chat
```

## Performance Optimization

### 1. Enable Compression

In Nginx:
```nginx
gzip on;
gzip_vary on;
gzip_min_length 1024;
gzip_types text/plain text/css text/xml text/javascript application/javascript application/json;
```

### 2. Caching

```nginx
location ~* \.(jpg|jpeg|png|gif|ico|css|js)$ {
    expires 30d;
    add_header Cache-Control "public, immutable";
}
```

### 3. Node.js Optimization

```bash
# Set NODE_ENV
export NODE_ENV=production

# Increase max memory
pm2 start server/index.js --name secure-chat --node-args="--max-old-space-size=2048"
```

## Support

For deployment issues:
- Check logs first
- Review SECURITY.md
- Open GitHub issue
- Contact support

---

**Remember**: Always test in a staging environment before deploying to production!
