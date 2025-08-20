# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a React Native language learning app called "Readily" built with Expo 53. The app provides multiple language learning features including AI conversations, stories, roleplay scenarios, translations, and practice exercises.

## Development Commands

### Essential Commands
- `npm install` - Install dependencies
- `npm run start` or `npx expo start` - Start the development server
- `npm run android` - Run on Android emulator
- `npm run ios` - Run on iOS simulator  
- `npm run web` - Run on web browser
- `npm run lint` - Run ESLint for code quality checks
- `npm run upload-speech-voices` - Upload voice files for speech demo

### Build Commands
- `npx prebuild` - Generate native code for development builds
- `npx expo dev-client` - Start development client
- `eas build --platform ios --profile development` - Build iOS development client
- `eas build --platform android --profile development` - Build Android development client
- `eas build --platform ios --profile preview` - Build iOS preview/distribution
- `eas build --platform android --profile preview` - Build Android preview/distribution

### Build Profiles (EAS)
- **development**: Development builds with dev client enabled
- **preview**: Internal distribution builds for testing
- **production**: Production builds with auto-increment versioning

## Architecture Overview

### Core Technology Stack
- **Framework**: React Native with Expo 53
- **Navigation**: Expo Router (file-based routing)
- **UI Framework**: NativeWind (Tailwind CSS for React Native)
- **State Management**: Zustand stores + React Query for server state
- **Backend**: Appwrite (BaaS) + Supabase for additional data
- **Real-time**: LiveKit for voice/video calls
- **Audio**: Expo Audio + Speech Recognition + Text-to-Speech + Audio Studio
- **Internationalization**: i18next + react-i18next
- **Storage**: Appwrite Storage + Expo FileSystem for caching
- **Analytics**: PostHog for analytics and feature flags
- **Push Notifications**: OneSignal for push notifications
- **Subscriptions**: RevenueCat for in-app purchases and subscriptions

### File Structure
- `app/` - Main application screens using Expo Router
- `components/` - Reusable UI components
- `lib/` - Core utilities (Appwrite, Supabase, queries)
- `store/` - Zustand state management stores
- `hooks/` - Custom React hooks
- `utils/` - Utility functions
- `constants/` - App constants and configurations
- `lessons/` - Language lesson content
- `locales/` - Translation files for i18n

### Key App Structure
The app uses Expo Router with grouped routes:
- `(auth)/` - Authentication screens (sign-in, email OTP)
- `(tabs)/` - Main tab navigation (chat, practice, story, profile, read)
- `(features)/` - Feature-specific screens (roleplay, stories, ocr, aiTutor, translate, pinyin)
- `(onboarding)/` - User onboarding flow
- `(settings)/` - User settings and profile management
- `(upgrade)/` - Premium features (paywall, free trial)
- `(practice)/` - Learning exercises (drills, flashcards, vocabulary)
- `(chat)/` - AI conversation features
- `(read)/` - Reading comprehension features
- `(friends)/` - Social features

## Backend Architecture

### Appwrite Integration
- **User Database**: Stores user profiles, courses, tokens
- **Resource Database**: Stores dictionary, sentences, stories, roleplay scenarios
- **Storage**: Audio files, user avatars, story images
- **Authentication**: OAuth (Google, Facebook) + Email OTP
- **Real-time**: WebSocket subscriptions for live features

### Key Collections
- `course` - User language courses and progress
- `profile` - User profile data
- `dictionary` - Vocabulary entries with translations
- `sentence` - Sentence translations and audio
- `story_sentence` - Story-specific sentences
- `usage` - Usage examples for words
- `translate` - Translation history
- `central` - Central user data (roleplay scenarios)

### Database Patterns
- Use `lib/appwrite.ts` for all database operations
- JWT tokens are cached for API calls (`getValidJwt()`)
- Translation data stored as arrays with language prefixes
- Audio files stored with UUIDs in Appwrite Storage

## Development Patterns

### State Management
- **Global State**: Zustand stores in `store/` directory
- **Server State**: React Query with 5-minute stale time
- **Local State**: React hooks for component-level state

### Audio Handling
- Audio files cached locally in `FileSystem.cacheDirectory`
- TTS generated via Google Cloud TTS API
- Audio playback managed through Expo Audio

### Error Handling
- Appwrite realtime errors suppressed via `suppressAppwriteErrors()`
- Network status monitored via `useOnlineStatus` hook
- User session validation in `_layout.tsx`

### Language Support
- Multi-language support via i18next
- Language codes follow ISO standards (zh-CN, en, etc.)
- TTS voices configured in `constants/googleTTSChirpCodes.ts`

## Testing and Quality

### Code Quality
- ESLint configuration extends `eslint-config-expo`
- TypeScript with strict mode enabled
- Path aliases configured: `@/*` maps to project root

### Testing
- No formal test framework currently configured
- Manual testing via test screens in `app/(test)/` directory
- Test utilities available for component testing in development

### Available Scripts
- `scripts/generate-locales.js` - Generate translation files for new languages
- `scripts/reset-project.js` - Reset project to clean state
- `scripts/test-i18n.js` - Test internationalization setup
- `scripts/upload-speech-demo-voices.js` - Upload voice files for speech demo using readily-tts-admin endpoint
- `scripts/run-voice-upload.js` - Helper script for voice upload process
- `scripts/update-speech-demo-file-ids.js` - Update speech demo file IDs in database

### Device Permissions
The app requires several device permissions for full functionality:
- **Camera**: For OCR text recognition and user avatars
- **Microphone**: For speech recognition and voice conversations
- **Photo Library**: For uploading profile pictures
- **Speech Recognition**: For pronunciation practice
- **Bluetooth**: For audio device connectivity during calls
- **Network Access**: For real-time features and API calls

### Environment Variables
Key environment variables (set in `.env` or Expo config):
- `EXPO_PUBLIC_APPWRITE_ENDPOINT`
- `EXPO_PUBLIC_APPWRITE_PROJECT_ID`
- `EXPO_PUBLIC_SUPABASE_URL`
- `EXPO_PUBLIC_SUPABASE_ANON_KEY`
- `EXPO_PUBLIC_BUILD_PROFILE` - Set by EAS build profiles (development/preview/production)

## Key Features

### Core Learning Features (Production Ready)
- **Mini Stories**: Interactive stories with vocabulary learning
- **Smart Read**: Reading comprehension with books and articles
- **Roleplay**: AI-powered conversation scenarios
- **Translate**: Text translation with pronunciation
- **Chat With Anyone**: Real-time messaging with language partners
- **Custom Drills**: Personalized practice exercises
- **Flashcards**: Spaced repetition vocabulary review
- **Vocabulary Collections**: User's saved words and phrases

### Coming Soon Features
- **Speak**: Conversation practice mode
- **Voice Coach**: Pronunciation improvement tool

### Technical Features
- **Real-time Messaging**: Chat system with translation support
- **Offline Caching**: Audio and data caching for offline use
- **Multi-language**: Support for multiple learning languages
- **User Profiles**: Avatar, progress tracking, course management
- **Premium Features**: RevenueCat integration for subscriptions

## Task Management Workflow

### Task Management
This project uses Claude Code's built-in TodoWrite tool for task management:

1. **Use TodoWrite Tool** - Create and manage tasks using the TodoWrite tool for complex features
2. **Track Progress** - Mark tasks as in_progress, pending, or completed
3. **Break Down Complex Tasks** - Split large features into specific, actionable items
4. **Only One In Progress** - Limit yourself to one task in_progress at any time

Note: A TODO.md file may not exist - task management is handled through Claude Code's TodoWrite tool.

## Common Development Tasks

### Adding New Features
1. Create screens in appropriate `app/` subdirectory
2. Add components to `components/` directory
3. Create database functions in `lib/appwrite.ts`
4. Add state management in `store/` if needed
5. Update constants for new configurations

### Working with Audio
- Use `utils/storyAudio.ts` for TTS generation
- Cache audio files using `FileSystem.cacheDirectory`
- Audio IDs stored as UUIDs in Appwrite Storage

### Database Operations
- All database operations go through `lib/appwrite.ts`
- Use `Query` helpers for filtering and sorting
- Handle authentication with `getCurrentUser()`
- Cache JWT tokens using `getValidJwt()`

### Adding Translations
- Add new language keys to `locales/[lang].json`
- Use `useTranslation()` hook in components
- Update language constants in `constants/`

## Important Development Notes

### Task Management with TodoWrite
- Always use the TodoWrite tool for planning and tracking complex tasks
- Mark todos as completed immediately when finished
- Only have one task `in_progress` at any time
- Create specific, actionable todo items rather than vague descriptions

### Error Handling Patterns
- Use `suppressAppwriteErrors()` for expected realtime connection issues
- Handle network offline states with `useOnlineStatus` hook
- Validate user sessions in layout files before rendering protected screens
- Audio errors should be caught and handled gracefully with fallback UI

### Performance Considerations
- Audio files are cached locally to avoid repeated network requests
- React Query uses 5-minute stale time for server data caching
- Use `FileSystem.cacheDirectory` for temporary file storage
- Audio UUIDs in Appwrite Storage should be unique per audio file

### Security and Best Practices
- JWT tokens are cached and refreshed automatically via `getValidJwt()`
- Never commit API keys or tokens to the repository
- Environment variables should use `EXPO_PUBLIC_` prefix for client-side access
- User authentication is handled through Appwrite's OAuth providers

### Development Troubleshooting
- If Expo dev-client fails to load, run `npx prebuild --clean`
- For audio issues, check device permissions and Audio.setAudioModeAsync configuration
- LiveKit connection issues may require checking network firewall settings
- Missing translations will fall back to English keys automatically

### Code Organization Principles
- All database operations must go through `lib/appwrite.ts`
- State management follows the pattern: Zustand for global, React Query for server, hooks for local
- UI components should be styled with NativeWind classes
- Audio utilities are centralized in `utils/storyAudio.ts`
- Language constants and TTS configuration are in `constants/` directory