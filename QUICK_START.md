# Quick Start Guide - Local Development

## Current Status
✅ Frontend dependencies installed
✅ Backend dependencies installed
✅ Environment file created

## ⚠️ PostgreSQL Required

The app requires PostgreSQL to run. You have two options:

### Option 1: Install PostgreSQL (Recommended)

**Install via Homebrew:**
```bash
brew install postgresql@14
brew services start postgresql@14
```

**Create Database:**
```bash
createdb kashmiri_dating
psql kashmiri_dating < backend/migrations/001_initial_schema.sql
```

**Update backend/.env if needed:**
```
DB_USER=your_username
DB_PASSWORD=your_password
```

### Option 2: Use Docker (Easier)

```bash
docker run --name kashmiri-postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=kashmiri_dating \
  -p 5432:5432 \
  -d postgres:14

# Wait a few seconds, then run migrations
docker exec -i kashmiri-postgres psql -U postgres -d kashmiri_dating < backend/migrations/001_initial_schema.sql
```

## Running the App

### 1. Start Backend Server
```bash
cd backend
npm run dev
```

Backend will run on: http://localhost:3000

### 2. Start React Native (New Terminal)
```bash
npm start
```

### 3. Run on iOS or Android (New Terminal)
```bash
# For iOS (macOS only)
npm run ios

# For Android
npm run android
```

## Testing the API

Once backend is running, test it:
```bash
curl http://localhost:3000/health
```

Should return: `{"status":"ok","timestamp":"..."}`

## Troubleshooting

### "Database connection error"
- Make sure PostgreSQL is running
- Check credentials in `backend/.env`
- Verify database exists: `psql -l | grep kashmiri_dating`

### "Port 3000 already in use"
- Change PORT in `backend/.env`
- Update API_URL in `src/constants/config.ts`

### React Native errors
- Clear cache: `npm start -- --reset-cache`
- Reinstall pods (iOS): `cd ios && pod install`

## Next Steps

1. **Set up Cloudinary** (for image uploads):
   - Sign up at https://cloudinary.com
   - Update CLOUDINARY_* variables in `backend/.env`

2. **Test the app**:
   - Create an account
   - Upload photos
   - Try swiping
   - Test chat functionality

## Need Help?

Check the main README.md for full documentation.
