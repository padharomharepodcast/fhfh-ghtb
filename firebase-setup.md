# Firebase Setup Instructions

## The Problem
You're getting a Firebase error because Firebase isn't properly configured. The error occurs when trying to post articles because Firebase authentication and database aren't initialized.

## Quick Fix (Development Mode)
I've updated your code to work without Firebase for development. Your app will now:
- Use mock data when Firebase isn't available
- Show warning messages in the console
- Allow you to test the UI without Firebase setup

## Proper Firebase Setup (Production)

### Step 1: Create Firebase Project
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Create a project"
3. Follow the setup wizard

### Step 2: Enable Authentication
1. In your Firebase project, go to "Authentication"
2. Click "Get started"
3. Go to "Sign-in method" tab
4. Enable "Email/Password" provider

### Step 3: Create Firestore Database
1. Go to "Firestore Database"
2. Click "Create database"
3. Choose "Start in test mode" (for development)
4. Select a location

### Step 4: Get Configuration
1. Go to Project Settings (gear icon)
2. Scroll down to "Your apps"
3. Click "Web" icon to add a web app
4. Register your app
5. Copy the config object

### Step 5: Create Environment File
Create a file called `.env.local` in your project root with:

```env
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
NEXT_PUBLIC_FIREBASE_APP_ID=your-app-id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project-id.appspot.com
NEXT_PUBLIC_FIREBASE_API_KEY=your-api-key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project-id.firebaseapp.com
```

Replace the values with your actual Firebase config.

### Step 6: Restart Development Server
```bash
npm run dev
```

## What I Fixed

1. **Firebase Configuration**: Added fallback values and error handling
2. **Database Functions**: Added checks for Firebase availability
3. **Authentication**: Added mock user for development
4. **Error Handling**: Better error messages and graceful degradation

## Testing Without Firebase
Your app now works in development mode without Firebase. You can:
- Post articles (they'll get mock IDs)
- Test the UI
- See warning messages in console

## Next Steps
1. Set up Firebase properly using the instructions above
2. Create the `.env.local` file with your Firebase config
3. Restart your development server
4. Test posting articles - they should now work properly!

The article posting should now work without the Firebase error!
