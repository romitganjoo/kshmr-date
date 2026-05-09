# Kashmiri Dating App

A production-ready Tinder clone dating application built specifically for the Kashmiri Pandit community. This app supports up to 5000 users with full-featured dating capabilities including swiping, matching, and real-time chat.

## 🚀 Features

### Core Features
- **User Authentication**: Secure email/password authentication with JWT tokens
- **Profile Management**: Complete user profiles with photos, bio, occupation, education
- **Smart Discovery**: Location-based user discovery with customizable preferences
- **Swipe Mechanism**: Tinder-style swipe interface (like, pass, super like)
- **Matching System**: Automatic matching when both users like each other
- **Real-time Chat**: Instant messaging with Socket.io
- **Photo Upload**: Cloudinary integration for image storage
- **Push Notifications**: Real-time notifications for matches and messages

### Technical Features
- **Cross-platform**: iOS and Android support via React Native
- **TypeScript**: Full type safety across frontend and backend
- **Real-time Updates**: WebSocket-based real-time communication
- **Scalable Architecture**: PostgreSQL database with optimized queries
- **Production Ready**: Security best practices, error handling, and logging

## 📱 Tech Stack

### Frontend (React Native)
- **React Native** 0.73.2 - Cross-platform mobile framework
- **TypeScript** - Type safety
- **React Navigation** - Navigation system
- **Socket.io Client** - Real-time communication
- **Axios** - HTTP client
- **Formik & Yup** - Form handling and validation
- **React Native Deck Swiper** - Swipe cards UI
- **FastImage** - Optimized image loading
- **AsyncStorage** - Local data persistence

### Backend (Node.js)
- **Express.js** - Web framework
- **TypeScript** - Type safety
- **PostgreSQL** - Primary database
- **Socket.io** - Real-time communication
- **JWT** - Authentication
- **Bcrypt** - Password hashing
- **Cloudinary** - Image storage
- **Multer** - File upload handling

## 📦 Project Structure

```
kashmiri-dating-app/
├── src/                          # React Native app
│   ├── components/               # Reusable UI components
│   ├── screens/                  # App screens
│   ├── navigation/               # Navigation configuration
│   ├── services/                 # API and Socket services
│   ├── contexts/                 # React contexts
│   ├── hooks/                    # Custom hooks
│   ├── utils/                    # Utility functions
│   ├── constants/                # Constants and theme
│   └── types/                    # TypeScript types
├── backend/                      # Backend server
│   ├── src/
│   │   ├── controllers/          # Route controllers
│   │   ├── middleware/           # Express middleware
│   │   ├── routes/               # API routes
│   │   ├── socket/               # Socket.io handlers
│   │   ├── config/               # Configuration files
│   │   └── server.ts             # Server entry point
│   └── migrations/               # Database migrations
├── package.json
└── README.md
```

## 🛠️ Installation

### Prerequisites
- Node.js >= 18
- PostgreSQL >= 14
- React Native development environment setup
- Cloudinary account (for image uploads)

### 1. Clone the Repository
```bash
git clone <repository-url>
cd windsurf-project-3
```

### 2. Install Frontend Dependencies
```bash
npm install
```

### 3. Install Backend Dependencies
```bash
cd backend
npm install
```

### 4. Database Setup
```bash
# Create PostgreSQL database
createdb kashmiri_dating

# Run migrations
psql kashmiri_dating < migrations/001_initial_schema.sql
```

### 5. Environment Configuration

Create `backend/.env` file:
```env
NODE_ENV=development
PORT=3000

# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=kashmiri_dating
DB_USER=your_db_user
DB_PASSWORD=your_db_password

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-this
JWT_REFRESH_SECRET=your-super-secret-refresh-key-change-this
JWT_EXPIRES_IN=7d
JWT_REFRESH_EXPIRES_IN=30d

# Cloudinary
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret

# CORS
CORS_ORIGIN=http://localhost:3000,http://localhost:19000
```

### 6. iOS Setup (macOS only)
```bash
cd ios
pod install
cd ..
```

## 🚀 Running the App

### Start Backend Server
```bash
cd backend
npm run dev
```

### Start React Native Metro
```bash
npm start
```

### Run on iOS
```bash
npm run ios
```

### Run on Android
```bash
npm run android
```

## 📱 App Screens

1. **Login/Signup** - User authentication
2. **Home (Discover)** - Swipe through potential matches
3. **Matches** - View all your matches
4. **Chat** - Real-time messaging with matches
5. **Profile** - Manage your profile and photos

## 🔐 API Endpoints

### Authentication
- `POST /api/auth/signup` - Create new account
- `POST /api/auth/login` - Login
- `POST /api/auth/refresh` - Refresh access token
- `POST /api/auth/logout` - Logout

### User Management
- `GET /api/users/me` - Get current user profile
- `PUT /api/users/me` - Update profile
- `POST /api/users/photos` - Upload photo
- `DELETE /api/users/photos` - Delete photo

### Discovery & Matching
- `GET /api/discover` - Get users to swipe
- `POST /api/swipes` - Swipe on a user

### Matches & Messaging
- `GET /api/matches` - Get all matches
- `GET /api/matches/:matchId/messages` - Get messages
- `POST /api/matches/:matchId/messages` - Send message
- `PUT /api/matches/:matchId/read` - Mark messages as read
- `DELETE /api/matches/:matchId` - Unmatch

## 🔌 Socket Events

### Client → Server
- `join_match` - Join a match room
- `leave_match` - Leave a match room
- `send_message` - Send a message
- `mark_read` - Mark messages as read
- `typing` - Send typing indicator

### Server → Client
- `new_message` - Receive new message
- `new_match` - Receive new match notification
- `message_read` - Message read confirmation
- `typing` - Typing indicator

## 🗄️ Database Schema

### Users Table
- User authentication and profile data
- Photos stored as JSONB array
- Location and preferences

### Swipes Table
- User swipe actions (like, pass, superlike)
- Prevents duplicate swipes

### Matches Table
- Stores matched users
- Created when mutual likes occur

### Messages Table
- Chat messages between matched users
- Read/unread status

## 🔒 Security Features

- Password hashing with bcrypt
- JWT-based authentication
- Protected API routes with middleware
- CORS configuration
- Helmet.js security headers
- Input validation
- SQL injection prevention with parameterized queries

## 📈 Scalability

The app is designed to handle 5000 users with:
- Database indexing for fast queries
- Connection pooling
- Efficient query optimization
- Image optimization via Cloudinary
- Pagination for large datasets

## 🚢 Deployment

### Backend Deployment
1. Set up PostgreSQL database on your hosting provider
2. Configure environment variables
3. Build TypeScript: `npm run build`
4. Start server: `npm start`

### Mobile App Deployment
1. **iOS**: Build with Xcode and submit to App Store
2. **Android**: Build APK/AAB and submit to Google Play

## 🧪 Testing

```bash
# Run tests
npm test

# Backend tests
cd backend && npm test
```

## 📝 Development Notes

- All TypeScript errors will resolve after running `npm install`
- Update API_URL in `src/constants/config.ts` for production
- Configure Cloudinary for image uploads
- Set up push notifications for production
- Implement proper error tracking (Sentry, etc.)

## 🤝 Contributing

This is a production-ready application. For modifications:
1. Follow existing code structure
2. Maintain TypeScript types
3. Add tests for new features
4. Update documentation

## 📄 License

Proprietary - Kashmiri Pandit Community Dating App

## 👥 Support

For support and questions, contact the development team.

---

**Built with ❤️ for the Kashmiri Pandit Community**
