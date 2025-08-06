# UptimeGuard

A comprehensive website uptime monitoring application with a beautiful landing page, built with Next.js, Firebase Authentication, PostgreSQL, and tRPC.

## ✨ Features

- 🎨 **Beautiful Landing Page** - Modern, responsive landing page with authentication
- 🔐 **Firebase Authentication** - Secure user authentication (Email/Password + Google OAuth)
- 📊 **Real-time Monitoring** - Monitor website uptime with customizable check intervals
- 📈 **Analytics Dashboard** - View uptime statistics, response times, and historical data
- 🔔 **Alert System** - Get notified when your sites go down with detailed error messages
- ⚡ **Fast Performance** - Built with Next.js 15 (Turbopack) and tRPC for optimal performance
- 🎨 **Modern UI** - Responsive design with Tailwind CSS and shadcn/ui components
- 📱 **Mobile-first** - Fully responsive design that works on all devices

## 🏠 Landing Page Features

- **Hero Section** - Compelling value proposition with call-to-action
- **Features Showcase** - Six key feature cards highlighting capabilities
- **Integrated Authentication** - Email/password and Google OAuth sign-in
- **Smooth Scrolling** - Navigation with scroll-to-section functionality
- **Modern Design** - Gradient backgrounds, icons, and professional styling

## 🛠 Tech Stack

- **Frontend**: Next.js 15, React 19, TypeScript, Tailwind CSS
- **UI Components**: shadcn/ui, Lucide React icons
- **Backend**: tRPC, Prisma ORM, PostgreSQL
- **Authentication**: Firebase Auth (Client + Admin SDK)
- **Database**: PostgreSQL with Prisma
- **Package Manager**: Bun (recommended) or npm
- **Deployment Ready**: Production-optimized configuration

## Getting Started

### Prerequisites

- Node.js 18+ or Bun
- PostgreSQL database
- Firebase project

### 1. Clone and Install Dependencies

\`\`\`bash
git clone <your-repo>
cd uptime
bun install
\`\`\`

### 2. Firebase Setup

1. Create a new Firebase project at [Firebase Console](https://console.firebase.google.com)
2. Enable Authentication with Email/Password
3. Create a service account and download the private key
4. Copy the Firebase config to your environment variables

### 3. Environment Configuration

Copy the \`.env.example\` file to \`.env\` and fill in your values:

\`\`\`bash
cp .env.example .env
\`\`\`

Fill in the required environment variables:

\`\`\`env
# Firebase Client Configuration
NEXT_PUBLIC_FIREBASE_API_KEY="your-api-key"
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN="your-project.firebaseapp.com"
NEXT_PUBLIC_FIREBASE_PROJECT_ID="your-project-id"
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET="your-project.appspot.com"
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID="123456789"
NEXT_PUBLIC_FIREBASE_APP_ID="1:123456789:web:abcdef"

# Firebase Admin (Server-side)
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\\n...\\n-----END PRIVATE KEY-----\\n"
FIREBASE_CLIENT_EMAIL="firebase-adminsdk-xyz@your-project.iam.gserviceaccount.com"
FIREBASE_PROJECT_ID="your-project-id"

# Database
DATABASE_URL="postgresql://postgres:password@localhost:5432/uptime"

# Monitoring Settings
DEFAULT_CHECK_INTERVAL="5"  # minutes
DEFAULT_TIMEOUT="30"        # seconds
MAX_RETRIES="3"
\`\`\`

### 4. Database Setup

\`\`\`bash
# Push the database schema
bun run db:push

# (Optional) Open Prisma Studio to view your database
bun run db:studio
\`\`\`

### 5. Run the Development Server

\`\`\`bash
bun run dev
\`\`\`

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Usage

1. **Sign Up/Sign In** - Create an account using email and password
2. **Add Sites** - Add websites you want to monitor with custom settings
3. **Monitor Status** - View real-time status and historical data
4. **Configure Alerts** - Set up email notifications for downtime
5. **Analyze Performance** - Review uptime statistics and response times

## API Routes

- \`POST /api/auth/sync-user\` - Sync Firebase user with database
- \`/api/trpc/[trpc]\` - tRPC API endpoints for all functionality

## Database Schema

The application uses the following main models:

- **User** - Firebase authenticated users
- **Site** - Monitored websites
- **Check** - Individual uptime check results
- **Alert** - Notification records
- **NotificationSettings** - User notification preferences

## Contributing

1. Fork the repository
2. Create your feature branch (\`git checkout -b feature/amazing-feature\`)
3. Commit your changes (\`git commit -m 'Add some amazing feature'\`)
4. Push to the branch (\`git push origin feature/amazing-feature\`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.
