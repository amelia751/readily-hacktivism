#!/usr/bin/env node

/**
 * PostHog Event Injection Script
 * 
 * This script simulates realistic user journeys by injecting events
 * that mimic actual user behavior in the Readily language learning app.
 * 
 * Usage: node scripts/inject-posthog-events.js
 */

const { PostHog } = require('posthog-node');
require('dotenv').config();

const posthog = new PostHog(process.env.EXPO_PUBLIC_POSTHOG_API_KEY, {
  host: 'https://us.i.posthog.com',
});

// Realistic user profiles for simulation
const userProfiles = [
  {
    id: 'sim_user_001',
    username: 'language_learner_alex',
    native_language: 'en',
    learn_language: 'zh-CN',
    level: 'Beginner',
    level_index: 0,
    avatar_selected: 'avatar_1',
    device_type: 'Phone',
    device_os: 'ios',
    user_locale: 'en-US'
  },
  {
    id: 'sim_user_002', 
    username: 'mandarin_student_sam',
    native_language: 'en',
    learn_language: 'zh-CN',
    level: 'Intermediate',
    level_index: 2,
    avatar_selected: 'avatar_3',
    device_type: 'Phone',
    device_os: 'android',
    user_locale: 'en-GB'
  },
  {
    id: 'sim_user_003',
    username: 'chinese_explorer_jamie',
    native_language: 'es',
    learn_language: 'zh-CN', 
    level: 'Advanced',
    level_index: 4,
    avatar_selected: 'avatar_2',
    device_type: 'Tablet',
    device_os: 'ios',
    user_locale: 'es-ES'
  }
];

// Realistic story IDs and roleplay scenarios from the app
const storyIds = [
  'story_coffee_shop',
  'story_ordering_food',
  'story_daily_routine',
  'story_transportation',
  'story_shopping',
  'story_weather_talk',
  'story_family_dinner',
  'story_work_meeting'
];

const roleplayScenarios = [
  'restaurant_ordering',
  'shopping_mall',
  'taxi_ride',
  'hotel_checkin',
  'job_interview',
  'making_friends',
  'asking_directions',
  'phone_conversation'
];

const vocabularyWords = [
  { word: '你好', translation: 'hello' },
  { word: '谢谢', translation: 'thank you' },
  { word: '再见', translation: 'goodbye' },
  { word: '水', translation: 'water' },
  { word: '饭', translation: 'rice/food' },
  { word: '朋友', translation: 'friend' },
  { word: '学习', translation: 'study' },
  { word: '工作', translation: 'work' }
];

// Helper function to get random element from array
function getRandomElement(array) {
  return array[Math.floor(Math.random() * array.length)];
}

// Helper function to get random number in range
function getRandomNumber(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Add realistic device context to events
function addDeviceContext(user) {
  return {
    device_brand: user.device_os === 'ios' ? 'Apple' : 'Samsung',
    device_model: user.device_os === 'ios' ? 'iPhone 15' : 'Galaxy S24',
    device_os: user.device_os,
    device_os_version: user.device_os === 'ios' ? '17.5' : '14.0',
    device_type: user.device_type,
    app_version: '1.0.0',
    user_locale: user.user_locale,
    user_timezone: 'America/New_York',
    user_region: 'US',
    install_date: '2024-08-15',
    session_count: getRandomNumber(5, 50),
    days_since_install: getRandomNumber(1, 30)
  };
}

// Simulate complete user onboarding journey
async function simulateOnboardingJourney(user) {
  console.log(`🚀 Starting onboarding journey for ${user.username}`);
  
  const baseProperties = addDeviceContext(user);
  
  // App installation and first open
  posthog.capture({
    distinctId: user.id,
    event: 'app_installed',
    properties: baseProperties
  });
  
  await new Promise(resolve => setTimeout(resolve, 500));
  
  // App opened for first time
  posthog.capture({
    distinctId: user.id,
    event: 'app_opened',
    properties: {
      session_number: 1,
      is_first_session: true,
      ...baseProperties
    }
  });
  
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // Onboarding started
  posthog.capture({
    distinctId: user.id,
    event: 'onboarding_started',
    properties: baseProperties
  });
  
  await new Promise(resolve => setTimeout(resolve, 2000));
  
  // Profile creation started
  posthog.capture({
    distinctId: user.id,
    event: 'profile_creation_started',
    properties: baseProperties
  });
  
  await new Promise(resolve => setTimeout(resolve, 3000));
  
  // Profile created
  posthog.capture({
    distinctId: user.id,
    event: 'profile_created',
    properties: {
      username: user.username,
      avatar_selected: user.avatar_selected,
      has_avatar: true,
      username_set: true,
      ...baseProperties
    }
  });
  
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // Course selection started
  posthog.capture({
    distinctId: user.id,
    event: 'course_selection_started',
    properties: baseProperties
  });
  
  await new Promise(resolve => setTimeout(resolve, 2000));
  
  // Course selected
  posthog.capture({
    distinctId: user.id,
    event: 'course_selected',
    properties: {
      native_language: user.native_language,
      learn_language: user.learn_language,
      level: user.level,
      level_index: user.level_index,
      ...baseProperties
    }
  });
  
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // Onboarding completed
  posthog.capture({
    distinctId: user.id,
    event: 'onboarding_completed',
    properties: {
      completion_time: getRandomNumber(300, 600), // 5-10 minutes
      ...baseProperties
    }
  });
  
  console.log(`✅ Completed onboarding for ${user.username}`);
}

// Simulate realistic app usage session
async function simulateAppUsageSession(user, sessionNumber = 2) {
  console.log(`📱 Starting app session ${sessionNumber} for ${user.username}`);
  
  const baseProperties = addDeviceContext(user);
  baseProperties.session_count = sessionNumber;
  
  // App opened
  posthog.capture('app_opened', {
    distinct_id: user.id,
    session_number: sessionNumber,
    is_first_session: false,
    ...baseProperties
  });
  
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // Navigate to practice screen
  posthog.capture('screen_viewed', {
    distinct_id: user.id,
    screen_name: 'practice',
    user_id: user.id,
    learning_language: user.learn_language,
    ...baseProperties
  });
  
  await new Promise(resolve => setTimeout(resolve, 2000));
  
  // Try mini stories
  const storyId = getRandomElement(storyIds);
  posthog.capture('feature_clicked', {
    distinct_id: user.id,
    feature_name: 'mini_stories',
    feature_category: 'learning_tools',
    is_beta: false,
    ...baseProperties
  });
  
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // View mini stories screen
  posthog.capture('screen_viewed', {
    distinct_id: user.id,
    screen_name: 'mini_stories',
    user_id: user.id,
    learning_language: user.learn_language,
    ...baseProperties
  });
  
  await new Promise(resolve => setTimeout(resolve, 1500));
  
  // Start a mini story
  posthog.capture('mini_story_started', {
    distinct_id: user.id,
    story_id: storyId,
    ...baseProperties
  });
  
  posthog.capture('feature_clicked', {
    distinct_id: user.id,
    feature_name: 'mini_story_opened',
    feature_category: 'mini_stories',
    ...baseProperties
  });
  
  await new Promise(resolve => setTimeout(resolve, 3000));
  
  // Click on vocabulary words during story
  const word = getRandomElement(vocabularyWords);
  posthog.capture('mini_story_word_clicked', {
    distinct_id: user.id,
    word: word.word,
    translation: word.translation,
    story_id: storyId,
    ...baseProperties
  });
  
  await new Promise(resolve => setTimeout(resolve, 2000));
  
  // Save a phrase
  posthog.capture('phrase_saved', {
    distinct_id: user.id,
    source: 'story',
    language: user.learn_language,
    ...baseProperties
  });
  
  await new Promise(resolve => setTimeout(resolve, 4000));
  
  // Complete the mini story
  const storyDuration = getRandomNumber(180, 420); // 3-7 minutes
  posthog.capture('mini_story_completed', {
    distinct_id: user.id,
    story_id: storyId,
    duration: storyDuration,
    ...baseProperties
  });
  
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // Try roleplay feature
  posthog.capture('feature_clicked', {
    distinct_id: user.id,
    feature_name: 'roleplay',
    feature_category: 'conversation_practice',
    ...baseProperties
  });
  
  await new Promise(resolve => setTimeout(resolve, 1500));
  
  // Start roleplay scenario
  const scenario = getRandomElement(roleplayScenarios);
  posthog.capture('roleplay_started', {
    distinct_id: user.id,
    scenario_type: scenario,
    ...baseProperties
  });
  
  await new Promise(resolve => setTimeout(resolve, 2000));
  
  // Send messages in roleplay
  for (let i = 0; i < getRandomNumber(3, 8); i++) {
    posthog.capture('roleplay_message_sent', {
      distinct_id: user.id,
      scenario_id: `${scenario}_${Date.now()}`,
      message_type: i % 2 === 0 ? 'user_message' : 'ai_response',
      ...baseProperties
    });
    await new Promise(resolve => setTimeout(resolve, getRandomNumber(1000, 3000)));
  }
  
  // Try flashcards
  posthog.capture('feature_clicked', {
    distinct_id: user.id,
    feature_name: 'flashcards',
    feature_category: 'practice',
    ...baseProperties
  });
  
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  posthog.capture('flashcard_session_started', {
    distinct_id: user.id,
    ...baseProperties
  });
  
  await new Promise(resolve => setTimeout(resolve, getRandomNumber(3000, 8000)));
  
  // Complete flashcard session
  const cardsReviewed = getRandomNumber(5, 20);
  const correctRate = Math.random() * 0.4 + 0.6; // 60-100% correct rate
  const flashcardDuration = getRandomNumber(180, 600); // 3-10 minutes
  
  posthog.capture('flashcard_session_completed', {
    distinct_id: user.id,
    cards_reviewed: cardsReviewed,
    correct_rate: correctRate,
    duration: flashcardDuration,
    ...baseProperties
  });
  
  // Track vocabulary learned
  posthog.capture('vocabulary_learned', {
    distinct_id: user.id,
    word_count: getRandomNumber(3, 12),
    session_type: 'flashcard',
    ...baseProperties
  });
  
  console.log(`✅ Completed app session for ${user.username}`);
}

// Simulate translation feature usage
async function simulateTranslationUsage(user) {
  console.log(`🔤 Simulating translation usage for ${user.username}`);
  
  const baseProperties = addDeviceContext(user);
  
  // Use translation feature
  posthog.capture('translation_used', {
    distinct_id: user.id,
    text_length: getRandomNumber(10, 100),
    source: getRandomElement(['camera', 'text', 'voice']),
    ...baseProperties
  });
  
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // Play translation audio
  posthog.capture('translation_audio_played', {
    distinct_id: user.id,
    text: '这是一个测试句子',
    language: user.learn_language,
    ...baseProperties
  });
}

// Simulate social features
async function simulateSocialFeatures(user) {
  console.log(`👥 Simulating social features for ${user.username}`);
  
  const baseProperties = addDeviceContext(user);
  
  // Add a friend
  posthog.capture('friend_added', {
    distinct_id: user.id,
    connection_method: getRandomElement(['search', 'invite', 'qr']),
    ...baseProperties
  });
  
  await new Promise(resolve => setTimeout(resolve, 2000));
  
  // Send chat messages
  const roomId = `room_${Date.now()}`;
  for (let i = 0; i < getRandomNumber(2, 6); i++) {
    posthog.capture('chat_message_sent', {
      distinct_id: user.id,
      room_id: roomId,
      has_translation: Math.random() > 0.5,
      message_length: getRandomNumber(5, 80),
      ...baseProperties
    });
    await new Promise(resolve => setTimeout(resolve, getRandomNumber(1000, 4000)));
  }
}

// Simulate premium feature interactions
async function simulatePremiumInteractions(user) {
  console.log(`💎 Simulating premium interactions for ${user.username}`);
  
  const baseProperties = addDeviceContext(user);
  
  // Show paywall
  posthog.capture('paywall_shown', {
    distinct_id: user.id,
    feature: getRandomElement(['unlimited_stories', 'advanced_practice', 'voice_coach']),
    trigger: getRandomElement(['feature_limit_reached', 'premium_feature_click', 'daily_limit']),
    ...baseProperties
  });
  
  // Randomly start free trial (30% chance)
  if (Math.random() > 0.7) {
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    posthog.capture('free_trial_started', {
      distinct_id: user.id,
      plan: 'premium_monthly',
      ...baseProperties
    });
  }
}

// Main simulation function
async function runEventSimulation() {
  console.log('🎯 Starting PostHog event simulation for Readily app...\n');
  
  if (!process.env.EXPO_PUBLIC_POSTHOG_API_KEY) {
    console.error('❌ EXPO_PUBLIC_POSTHOG_API_KEY not found in environment variables');
    process.exit(1);
  }
  
  console.log(`🔑 Using PostHog API Key: ${process.env.EXPO_PUBLIC_POSTHOG_API_KEY.substring(0, 8)}...`);
  console.log(`🏠 PostHog Host: https://us.i.posthog.com\n`);
  
  try {
    // Simulate different user journeys
    for (const user of userProfiles) {
      console.log(`\n=== Simulating journey for ${user.username} ===`);
      
      // Complete onboarding journey
      await simulateOnboardingJourney(user);
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Simulate multiple app sessions over different days
      for (let session = 2; session <= getRandomNumber(3, 7); session++) {
        await simulateAppUsageSession(user, session);
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        // Occasionally use other features
        if (Math.random() > 0.6) {
          await simulateTranslationUsage(user);
          await new Promise(resolve => setTimeout(resolve, 1000));
        }
        
        if (Math.random() > 0.7) {
          await simulateSocialFeatures(user);
          await new Promise(resolve => setTimeout(resolve, 1000));
        }
        
        if (Math.random() > 0.8) {
          await simulatePremiumInteractions(user);
          await new Promise(resolve => setTimeout(resolve, 1000));
        }
      }
      
      console.log(`✨ Completed all simulations for ${user.username}\n`);
    }
    
    // Ensure all events are sent
    await posthog.shutdown();
    
    console.log('🎉 All PostHog events have been injected successfully!');
    console.log('📊 Check your PostHog dashboard in 1-2 minutes to see the events.');
    console.log('🔍 Look for events in the Activity tab and session recordings in the Recordings tab.');
    
  } catch (error) {
    console.error('❌ Error during event simulation:', error);
    process.exit(1);
  }
}

// Run the simulation
if (require.main === module) {
  runEventSimulation();
}

module.exports = {
  runEventSimulation,
  userProfiles,
  simulateOnboardingJourney,
  simulateAppUsageSession
};