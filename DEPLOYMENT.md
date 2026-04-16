# Library Management System - Deployment Guide

## Production Deployment

### Prerequisites
- Ubuntu/Debian server or compatible Linux OS
- Node.js v14+ installed
- MongoDB instance (cloud or self-hosted)
- Nginx or Apache for reverse proxy
- PM2 for process management
- SSL certificate (Let's Encrypt or other)

## Backend Deployment (AWS/DigitalOcean/Linode)

### 1. Server Setup

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_16.x | sudo -E bash -
sudo apt install -y nodejs

# Install PM2 globally
sudo npm install -g pm2

# Install MongoDB (if self-hosted)
sudo apt install -y mongodb
sudo systemctl start mongodb
sudo systemctl enable mongodb
```

### 2. Clone and Configure

```bash
# Clone repository
git clone <your-repo-url>
cd lebery/server

# Install dependencies
npm install

# Create production .env
nano .env
```

**Production .env:**
```
PORT=5000
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/library_management
JWT_SECRET=your_very_secure_random_key_here
JWT_EXPIRE=7d
NODE_ENV=production
FINE_PER_DAY=10
MAX_ISSUE_DAYS=14
```

### 3. Start with PM2

```bash
# Start application
pm2 start server.js --name "library-backend"

# Configure auto-start
pm2 startup
pm2 save

# Monitor
pm2 monit
```

### 4. Nginx Configuration

```bash
sudo nano /etc/nginx/sites-available/library
```

**Config:**
```nginx
server {
    listen 80;
    server_name your_domain.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
# Enable site
sudo ln -s /etc/nginx/sites-available/library /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

### 5. SSL with Let's Encrypt

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot certbot --nginx -d your_domain.com
```

## Frontend Deployment (Vercel/Netlify/AWS S3+CloudFront)

### Option 1: Vercel (Recommended for React)

```bash
# Install Vercel CLI
npm i -g vercel

# Build and deploy
cd client
vercel
```

### Option 2: Netlify

```bash
# Build production
npm run build

# Deploy using Netlify CLI
npm install -g netlify-cli
netlify deploy --prod --dir=build
```

### Option 3: AWS S3 + CloudFront

```bash
# Build
npm run build

# Configure AWS CLI
aws configure

# Upload to S3
aws s3 sync build/ s3://your-bucket-name --delete

# Invalidate CloudFront cache
aws cloudfront create-invalidation --distribution-id YOUR_DIST_ID --paths "/*"
```

### Environment Variables for Production

Create `vercel.json` in client folder:
```json
{
  "env": {
    "REACT_APP_API_URL": "@api_url"
  }
}
```

## Database Backups

### MongoDB Atlas (Recommended)
- Automatic daily backups included
- Configure in MongoDB Atlas dashboard

### Manual Backup

```bash
# Backup
mongodump --uri "mongodb+srv://username:password@cluster.mongodb.net/library_management" --out ~/backup

# Restore
mongorestore --uri "mongodb+srv://username:password@cluster.mongodb.net/library_management" ~/backup
```

## Monitoring

### Application Monitoring

```bash
# Check logs
pm2 logs library-backend

# Monitor CPU/Memory
pm2 monit
```

### Uptime Monitoring

Services like:
- UptimeRobot
- Pingdom
- StatusPage

## Security Checklist

- [ ] Change default JWT_SECRET to strong random string
- [ ] Enable HTTPS/SSL
- [ ] Configure CORS properly (only allow frontend domain)
- [ ] Set secure MongoDB credentials
- [ ] Enable rate limiting on API endpoints
- [ ] Use environment variables for all secrets
- [ ] Disable unnecessary endpoints in production
- [ ] Implement request logging
- [ ] Set up error tracking (Sentry)
- [ ] Regular security updates

## Performance Optimization

1. **Database Optimization**
   ```javascript
   // Add indexes in MongoDB
   db.books.createIndex({ title: "text", author: "text" })
   db.issuedbooks.createIndex({ student: 1, status: 1 })
   ```

2. **API Caching**
   - Implement Redis for caching frequently accessed data
   - Cache popular books, categories, etc.

3. **Frontend Optimization**
   - Code splitting with React.lazy()
   - Image optimization
   - Bundle analysis

4. **CDN**
   - Use CloudFlare for static assets
   - Reduce latency globally

## Scaling

### Horizontal Scaling
1. Multiple Node.js instances behind load balancer
2. Use PM2 cluster mode
3. Database read replicas

### Vertical Scaling
- Increase server resources (RAM, CPU)
- Optimize database queries

## CI/CD Pipeline

### GitHub Actions Example

```yaml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      
      - name: Install Node.js
        uses: actions/setup-node@v2
        with:
          node-version: '16'
      
      - name: Install dependencies
        run: npm install
        
      - name: Run tests
        run: npm test
        
      - name: Deploy
        run: npm run deploy
```

## Troubleshooting

### 502 Bad Gateway
- Check if PM2 process is running: `pm2 status`
- Check logs: `pm2 logs`
- Restart: `pm2 restart library-backend`

### High CPU Usage
- Check slow queries
- Optimize database indexes
- Implement caching

### Database Connection Issues
- Verify connection string
- Check firewall rules
- Verify credentials

---

For production, always follow security best practices and regular maintenance schedules.
