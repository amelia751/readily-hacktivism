# Readily - AI-Powered Language Learning App

<div align="center">
  <img src="./assets/images/logo.png" alt="Readily Logo" width="120" height="120">
  
  **Learn languages naturally through immersive AI conversations, interactive stories, and personalized practice**
  
  [![Expo](https://img.shields.io/badge/Expo-53.0.18-blue.svg)](https://expo.dev/)
  [![React Native](https://img.shields.io/badge/React%20Native-0.79.5-green.svg)](https://reactnative.dev/)
  [![TypeScript](https://img.shields.io/badge/TypeScript-5.8.3-blue.svg)](https://www.typescriptlang.org/)

</div>

## 🌟 Features

### 📚 **Interactive Learning**
- **Mini Stories**: Read AI-generated stories with tap-to-translate functionality
- **Smart Reading**: Explore books with built-in vocabulary support and progress tracking
- **Roleplay Scenarios**: Practice real-world conversations with AI in various contexts

### 🗣️ **Speech & Conversation**
- **AI Chat**: Real-time conversations with translation support
- **Speech Recognition**: Pronunciation training with instant feedback
- **Voice Coaching**: Personalized pronunciation improvement (Coming Soon)

### 🎯 **Personalized Practice**
- **Adaptive Drills**: Fill-in-blank, matching, sentence building, and listening exercises
- **Spaced Repetition**: Smart flashcard system for vocabulary retention
- **Progress Analytics**: Detailed tracking of learning milestones and improvements

### 🌐 **Multi-Language Support**
- **20+ Languages**: Including Chinese (Mandarin), Spanish, French, German, Japanese, Korean, and more
- **Cultural Context**: Learn not just language, but cultural nuances
- **Native Instruction**: Interface available in multiple languages

## 🚀 Quick Start

### Prerequisites

- **Node.js** (v18 or higher)
- **npm** or **yarn**
- **Expo CLI** (`npm install -g @expo/cli`)
- **iOS Simulator** (macOS) or **Android Studio** (for Android development)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/learnreadily/readily.git
   cd readily
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.local.example .env
   # Edit .env with your actual API keys and configuration
   ```

4. **Start the development server**
   ```bash
   npm start
   # or
   yarn start
   ```

5. **Run on your preferred platform**
   ```bash
   # iOS (requires macOS)
   npm run ios
   
   # Android
   npm run android
   
   # Web
   npm run web
   ```

## 🏗️ Architecture

### Technology Stack

- **Frontend**: React Native 0.79.5 with Expo 53
- **Navigation**: Expo Router (file-based routing)
- **State Management**: Zustand + React Query
- **Styling**: NativeWind (Tailwind CSS for React Native)
- **Backend**: Appwrite (Database, Authentication, Storage)
- **Real-time**: LiveKit (Voice/Video communication)
- **AI Services**: ElevenLabs (Text-to-Speech, Voice synthesis)
- **Analytics**: PostHog
- **Subscriptions**: RevenueCat
- **Push Notifications**: OneSignal

### Project Structure

```
readily/
├── app/                    # Expo Router pages
│   ├── (auth)/            # Authentication flows
│   ├── (onboarding)/      # User setup
│   ├── (tabs)/            # Main navigation
│   ├── (features)/        # Learning modules
│   └── (settings)/        # User preferences
├── components/            # Reusable UI components
├── constants/             # App constants and configuration
├── hooks/                 # Custom React hooks
├── lib/                   # External service integrations
├── store/                 # Zustand state stores
├── utils/                 # Utility functions
├── assets/                # Images, fonts, and static files
└── locales/               # Internationalization files
```

## 🔧 Configuration

### Environment Setup

1. **Copy the example environment file**:
   ```bash
   cp .env.local.example .env
   ```

2. **Configure required services**:

   **Appwrite Backend**:
   - Set up an Appwrite instance
   - Create databases and collections as specified in the environment file
   - Configure authentication providers

   **Firebase (Authentication)**:
   - Create a Firebase project
   - Enable Authentication with desired providers
   - Add your configuration to the environment file

   **ElevenLabs (AI Voice)**:
   - Sign up for ElevenLabs API
   - Create an AI agent for conversation
   - Add API key and agent ID

   **RevenueCat (Subscriptions)**:
   - Set up RevenueCat project
   - Configure App Store Connect and Google Play Console
   - Add API keys for both platforms

### Development vs Production

The app supports multiple environments through environment variables:

- **Development**: Use the uncommented variables in `.env`
- **Production**: Use the commented production variables

Switch between environments by commenting/uncommenting the appropriate sections in your `.env` file.

## 📱 Features in Detail

### Authentication & Onboarding
- Multi-provider OAuth (Google, Apple, Facebook)
- Age verification and COPPA compliance
- Personalized profile creation
- Language and proficiency level selection

### Learning Modules

#### Mini Stories
- AI-generated stories based on user prompts
- Interactive vocabulary with tap-to-translate
- Audio narration with synchronized highlighting
- Community story sharing

#### Smart Reading
- Curated book library by difficulty level
- Instant word definitions and pronunciation
- Automatic vocabulary extraction
- Reading progress and comprehension tracking

#### Roleplay Practice
- Real-world conversation scenarios
- AI-powered natural dialogue
- Speech recognition and pronunciation feedback
- Performance analytics and improvement suggestions

#### Practice Drills
- Multiple exercise types (fill-blank, matching, listening)
- Adaptive difficulty based on performance
- Mistake tracking and targeted remediation
- Spaced repetition for optimal retention

### Social Features
- Real-time chat with translation support
- Friend system and language exchange matching
- Community features and content sharing
- Progress sharing and achievements

## 🧪 Testing

### Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

### Test Structure

- **Unit Tests**: Component and utility function testing
- **Integration Tests**: Feature flow and API integration testing
- **E2E Tests**: Complete user journey testing
- **Accessibility Tests**: Screen reader and keyboard navigation testing

## 📦 Building & Deployment

### Development Build

```bash
# Create development build
npx expo run:ios --device
npx expo run:android --device
```

### Production Build

```bash
# Build for iOS
eas build --platform ios --profile production

# Build for Android
eas build --platform android --profile production
```

### App Store Deployment

The project includes comprehensive App Store Connect configuration in `APPSTORE_PRICING_GUIDE.md` with:
- Two-tier pricing strategy (Premium/Economy)
- Country-specific pricing optimization
- Subscription management setup

## 🔐 Security & Privacy

### Data Protection
- End-to-end encryption for sensitive data
- GDPR and CCPA compliance
- Secure token storage and rotation
- Biometric authentication support

### Privacy Features
- Granular permission requests
- Data export and deletion capabilities
- Transparent privacy policy integration
- Parental controls for underage users

## 🌍 Internationalization

### Supported Languages

**Learning Languages**: Chinese (Mandarin), Spanish, French, German, Italian, Japanese, Korean, Portuguese, Russian, Arabic, Hindi, and more.

**Interface Languages**: English, Spanish, French, German, Chinese (Simplified/Traditional), Japanese, Korean, and more.

### Adding New Languages

1. Add language constants to `constants/learnLanguages.ts`
2. Create locale files in `locales/[language-code].json`
3. Update language selection components
4. Add language-specific grammar rules if needed

### Development Workflow

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Make your changes
4. Add tests for new functionality
5. Ensure all tests pass (`npm test`)
6. Commit your changes (`git commit -m 'Add amazing feature'`)
7. Push to the branch (`git push origin feature/amazing-feature`)
8. Open a Pull Request

### Code Style

- Use TypeScript for all new code
- Follow the existing code style (ESLint + Prettier)
- Write comprehensive tests for new features
- Update documentation for API changes

## 📄 License

This project is proprietary software. All rights reserved.

### Common Issues

**Build Errors**:
- Ensure all environment variables are set correctly
- Clear Expo cache: `npx expo start --clear`
- Reinstall dependencies: `rm -rf node_modules && npm install`

**Authentication Issues**:
- Verify Firebase configuration
- Check OAuth provider setup
- Ensure proper URL schemes in `app.json`

**Performance Issues**:
- Enable Hermes engine for Android
- Optimize images and assets
- Use React DevTools Profiler for debugging

## 🙏 Acknowledgments

- **Expo Team** for the amazing development platform
- **Appwrite** for the comprehensive backend solution
- **ElevenLabs** for cutting-edge AI voice technology
- **LiveKit** for real-time communication infrastructure
- **Open Source Community** for the incredible libraries and tools

## 📊 Analytics & Monitoring

The app includes comprehensive analytics and monitoring:

- **User Behavior**: PostHog for detailed user journey tracking
- **Performance**: Real-time performance monitoring and crash reporting
- **Learning Analytics**: Detailed progress tracking and learning effectiveness metrics
- **A/B Testing**: Feature flag system for controlled rollouts

## 🔄 Continuous Integration

The project uses GitHub Actions for:
- Automated testing on pull requests
- Code quality checks (ESLint, TypeScript, tests)
- Automated builds for staging and production
- Security scanning and dependency updates

---

<div align="center">
  <p><strong>Made with ❤️ for language learners worldwide</strong></p>
  <p>
    <a href="https://readily.app">Website</a> •
    <a href="https://docs.readily.app">Documentation</a> •
    <a href="https://github.com/readily/readily/issues">Report Bug</a> •
    <a href="https://github.com/readily/readily/discussions">Request Feature</a>
  </p>
</div>