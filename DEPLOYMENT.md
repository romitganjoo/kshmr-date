# Deployment Guide

## Prerequisites

### Required Accounts
1. **Cloudinary** - Image storage (free tier available)
2. **PostgreSQL Database** - Production database (AWS RDS, DigitalOcean, etc.)
3. **Backend Hosting** - Node.js hosting (Heroku, AWS, DigitalOcean, Railway)
4. **Apple Developer Account** - iOS deployment ($99/year)
5. **Google Play Console** - Android deployment ($25 one-time)

## Backend Deployment

### Option 1: Railway (Recommended for Quick Setup)

1. **Create Railway Account**: https://railway.app

2. **Deploy Backend**:
```bash
cd backend
railway login
railway init
railway add postgresql
```

3. **Set Environment Variables** in Railway dashboard:
```
NODE_ENV=production
PORT=3000
DB_HOST=<railway-postgres-host>
DB_PORT=5432
DB_NAME=railway
DB_USER=<railway-user>
DB_PASSWORD=<railway-password>
JWT_SECRET=<generate-strong-secret>
JWT_REFRESH_SECRET=<generate-strong-secret>
CLOUDINARY_CLOUD_NAME=<your-cloudinary-name>
CLOUDINARY_API_KEY=<your-api-key>
CLOUDINARY_API_SECRET=<your-api-secret>
CORS_ORIGIN=*
```

4. **Deploy**:
```bash
railway up
```

### Option 2: AWS EC2 + RDS

1. **Set up RDS PostgreSQL**:
   - Create PostgreSQL instance
   - Note connection details
   - Run migration: `psql -h <host> -U <user> -d <db> < migrations/001_initial_schema.sql`

2. **Set up EC2 Instance**:
   - Launch Ubuntu instance
   - Install Node.js 18+
   - Clone repository
   - Install dependencies
   - Set up PM2 for process management

3. **Configure Nginx** (reverse proxy):
```nginx
server {
    listen 80;
    server_name api.yourdomain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

4. **Set up SSL** with Let's Encrypt:
```bash
sudo certbot --nginx -d api.yourdomain.com
```

### Option 3: Heroku

1. **Create Heroku App**:
```bash
cd backend
heroku create kashmiri-dating-api
heroku addons:create heroku-postgresql:mini
```

2. **Set Config Vars**:
```bash
heroku config:set NODE_ENV=production
heroku config:set JWT_SECRET=<secret>
heroku config:set CLOUDINARY_CLOUD_NAME=<name>
# ... set all other variables
```

3. **Deploy**:
```bash
git subtree push --prefix backend heroku main
```

## Database Migration

Run on production database:
```bash
psql $DATABASE_URL < migrations/001_initial_schema.sql
```

## Mobile App Deployment

### iOS Deployment

1. **Configure App**:
   - Update `ios/KashmiriDating/Info.plist`
   - Set bundle identifier
   - Configure app icons and splash screen

2. **Update API URL**:
```typescript
// src/constants/config.ts
export const API_URL = 'https://your-api-domain.com/api';
export const SOCKET_URL = 'https://your-api-domain.com';
```

3. **Build for Release**:
```bash
cd ios
pod install
cd ..
```

4. **Open in Xcode**:
   - Open `ios/KashmiriDating.xcworkspace`
   - Select "Any iOS Device"
   - Product → Archive
   - Distribute App → App Store Connect

5. **Submit to App Store**:
   - Upload via Xcode
   - Complete App Store Connect listing
   - Submit for review

### Android Deployment

1. **Generate Signing Key**:
```bash
cd android/app
keytool -genkeypair -v -storetype PKCS12 -keystore kashmiri-dating.keystore -alias kashmiri-dating -keyalg RSA -keysize 2048 -validity 10000
```

2. **Configure Gradle**:
```gradle
// android/app/build.gradle
android {
    ...
    signingConfigs {
        release {
            storeFile file('kashmiri-dating.keystore')
            storePassword 'your-password'
            keyAlias 'kashmiri-dating'
            keyPassword 'your-password'
        }
    }
    buildTypes {
        release {
            signingConfig signingConfigs.release
            minifyEnabled true
            proguardFiles getDefaultProguardFile('proguard-android.txt'), 'proguard-rules.pro'
        }
    }
}
```

3. **Build Release APK**:
```bash
cd android
./gradlew assembleRelease
```

4. **Build App Bundle** (recommended):
```bash
./gradlew bundleRelease
```

5. **Upload to Google Play**:
   - Go to Google Play Console
   - Create new app
   - Upload AAB file
   - Complete store listing
   - Submit for review

## Post-Deployment Checklist

### Backend
- [ ] Database migrations run successfully
- [ ] Environment variables set correctly
- [ ] SSL certificate configured
- [ ] CORS configured for mobile app
- [ ] Health check endpoint working (`/health`)
- [ ] Socket.io connections working
- [ ] Image uploads to Cloudinary working
- [ ] Error logging configured (Sentry, etc.)

### Mobile App
- [ ] API URL updated to production
- [ ] App icons configured
- [ ] Splash screen configured
- [ ] Push notifications configured
- [ ] App permissions configured
- [ ] Privacy policy added
- [ ] Terms of service added
- [ ] Analytics configured (optional)

## Monitoring & Maintenance

### Backend Monitoring
```bash
# Check server status
curl https://your-api.com/health

# Monitor logs (Railway)
railway logs

# Monitor logs (PM2)
pm2 logs

# Monitor database
psql $DATABASE_URL -c "SELECT COUNT(*) FROM users;"
```

### Performance Optimization
1. Enable database query caching
2. Add Redis for session management (optional)
3. Configure CDN for static assets
4. Enable gzip compression (already configured)
5. Monitor API response times

### Backup Strategy
1. **Database Backups**:
   - Daily automated backups
   - Weekly full backups
   - Test restore procedures

2. **Image Backups**:
   - Cloudinary handles this automatically
   - Keep backup of upload logs

### Security Updates
1. Regularly update dependencies:
```bash
npm audit
npm update
```

2. Monitor security advisories
3. Rotate JWT secrets periodically
4. Review access logs

## Scaling for Growth

### Database Scaling (Beyond 5000 users)
1. Add read replicas
2. Implement connection pooling (already configured)
3. Add database indexes for slow queries
4. Consider partitioning large tables

### Backend Scaling
1. Horizontal scaling with load balancer
2. Implement Redis for caching
3. Use CDN for static assets
4. Optimize Socket.io with Redis adapter

### Cost Optimization
- **Free Tier Options**:
  - Railway: $5/month
  - Cloudinary: Free tier (25GB storage, 25GB bandwidth)
  - PostgreSQL: Railway included or DigitalOcean $15/month

- **Estimated Monthly Cost** (5000 users):
  - Backend hosting: $15-25
  - Database: $15-25
  - Image storage: $0-20
  - **Total: $30-70/month**

## Troubleshooting

### Common Issues

1. **Socket.io not connecting**:
   - Check CORS configuration
   - Verify WebSocket support on hosting
   - Check firewall rules

2. **Image upload failing**:
   - Verify Cloudinary credentials
   - Check file size limits
   - Verify network connectivity

3. **Database connection errors**:
   - Check connection pool settings
   - Verify database credentials
   - Check SSL requirements

4. **App crashes on startup**:
   - Check API URL configuration
   - Verify all dependencies installed
   - Check native module linking

## Support

For deployment issues:
1. Check logs first
2. Review environment variables
3. Test API endpoints individually
4. Contact hosting provider support

---

**Deployment Checklist Complete! 🚀**
