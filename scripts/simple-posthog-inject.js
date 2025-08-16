#!/usr/bin/env node

/**
 * Simple PostHog Event Injection Script
 * 
 * This script sends realistic user journey events to PostHog for testing.
 */

const { PostHog } = require('posthog-node');
require('dotenv').config();

const posthog = new PostHog(process.env.EXPO_PUBLIC_POSTHOG_API_KEY, {
  host: 'https://us.i.posthog.com',
});

// Realistic user data
const users = [
  {
    id: 'sim_user_001',
    username: 'language_learner_alex',
    native_language: 'en',
    learn_language: 'zh-CN',
    level: 'Beginner'
  },
  {
    id: 'sim_user_002', 
    username: 'mandarin_student_sam',
    native_language: 'en',
    learn_language: 'zh-CN',
    level: 'Intermediate'
  }
];

const storyIds = [
  'story_coffee_shop',
  'story_ordering_food',
  'story_daily_routine',
  'story_transportation'
];

function getRandomElement(array) {
  return array[Math.floor(Math.random() * array.length)];
}

function getRandomNumber(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

async function simulateUserJourney(user) {
  console.log(`🚀 Simulating journey for ${user.username}`);
  
  const baseProperties = {
    device_brand: 'Apple',
    device_model: 'iPhone 15',
    device_os: 'ios',
    app_version: '1.0.0',
    user_locale: 'en-US',
    install_date: '2024-08-15',
    session_count: getRandomNumber(5, 20)
  };
  
  // 1. App opened
  posthog.capture({
    distinctId: user.id,
    event: 'app_opened',
    properties: {
      session_number: 1,
      is_first_session: false,
      ...baseProperties
    }
  });
  
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // 2. Screen viewed - practice
  posthog.capture({
    distinctId: user.id,
    event: 'screen_viewed',
    properties: {
      screen_name: 'practice',
      user_id: user.id,
      learning_language: user.learn_language,
      ...baseProperties
    }
  });
  
  await new Promise(resolve => setTimeout(resolve, 500));
  
  // 3. Feature clicked - mini stories
  posthog.capture({
    distinctId: user.id,
    event: 'feature_clicked',
    properties: {
      feature_name: 'mini_stories',
      feature_category: 'learning_tools',
      is_beta: false,
      ...baseProperties
    }
  });
  
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // 4. Mini story started
  const storyId = getRandomElement(storyIds);
  posthog.capture({
    distinctId: user.id,
    event: 'mini_story_started',
    properties: {
      story_id: storyId,
      ...baseProperties
    }
  });
  
  await new Promise(resolve => setTimeout(resolve, 2000));
  
  // 5. Word clicked in story
  posthog.capture({
    distinctId: user.id,
    event: 'mini_story_word_clicked',
    properties: {
      word: '你好',
      translation: 'hello',
      story_id: storyId,
      ...baseProperties
    }
  });
  
  await new Promise(resolve => setTimeout(resolve, 1500));
  
  // 6. Story completed
  posthog.capture({
    distinctId: user.id,
    event: 'mini_story_completed',
    properties: {
      story_id: storyId,
      duration: getRandomNumber(180, 420),
      ...baseProperties
    }
  });
  
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // 7. Roleplay started
  posthog.capture({
    distinctId: user.id,
    event: 'roleplay_started',
    properties: {
      scenario_type: 'restaurant_ordering',
      ...baseProperties
    }
  });
  
  await new Promise(resolve => setTimeout(resolve, 2000));
  
  // 8. Roleplay message sent
  posthog.capture({
    distinctId: user.id,
    event: 'roleplay_message_sent',
    properties: {
      scenario_id: 'restaurant_ordering_' + Date.now(),
      message_type: 'user_message',
      ...baseProperties
    }
  });
  
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // 9. Flashcard session
  posthog.capture({
    distinctId: user.id,
    event: 'flashcard_session_started',
    properties: baseProperties
  });
  
  await new Promise(resolve => setTimeout(resolve, 3000));
  
  posthog.capture({
    distinctId: user.id,
    event: 'flashcard_session_completed',
    properties: {
      cards_reviewed: getRandomNumber(5, 15),
      correct_rate: 0.75,
      duration: getRandomNumber(180, 300),
      ...baseProperties
    }
  });
  
  await new Promise(resolve => setTimeout(resolve, 500));
  
  // 10. Translation usage
  posthog.capture({
    distinctId: user.id,
    event: 'translation_used',
    properties: {
      text_length: getRandomNumber(10, 50),
      source: 'text',
      ...baseProperties
    }
  });
  
  await new Promise(resolve => setTimeout(resolve, 500));
  
  // 11. Vocabulary learned
  posthog.capture({
    distinctId: user.id,
    event: 'vocabulary_learned',
    properties: {
      word_count: getRandomNumber(3, 8),
      session_type: 'flashcard',
      ...baseProperties
    }
  });
  
  console.log(`✅ Completed simulation for ${user.username}`);
}

async function runSimulation() {
  console.log('🎯 Starting PostHog event simulation...\n');
  
  if (!process.env.EXPO_PUBLIC_POSTHOG_API_KEY) {
    console.error('❌ EXPO_PUBLIC_POSTHOG_API_KEY not found');
    process.exit(1);
  }
  
  console.log(`🔑 Using PostHog API Key: ${process.env.EXPO_PUBLIC_POSTHOG_API_KEY.substring(0, 8)}...\n`);
  
  try {
    for (const user of users) {
      await simulateUserJourney(user);
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
    
    // Ensure all events are sent
    await posthog.shutdown();
    
    console.log('\n🎉 All events sent successfully!');
    console.log('📊 Check your PostHog dashboard in 1-2 minutes.');
    
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

runSimulation();