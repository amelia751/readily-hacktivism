#!/usr/bin/env node

/**
 * Speech Demo Voice Upload Automation Script
 * 
 * This script automates the process of uploading voice files for speechDemo
 * using readily-tts-admin.deno.dev endpoint (no JWT required).
 * 
 * Usage:
 *   npm run upload-speech-voices en
 * 
 * Examples:
 *   npm run upload-speech-voices en       # Process English
 *   npm run upload-speech-voices --help   # Show help
 */

const { Client, Databases, Storage, ID, Query } = require('node-appwrite');
const fs = require('fs').promises;
const path = require('path');

// Sample English data for demonstration
const ENGLISH_DATA = {
  code: 'en',
  label: 'English',
  sentences: [
    { text: 'My family enjoys watching movies together on Friday nights', difficulty: 'beginner', phonetic: 'maɪ ˈfæməli ɪnˈdʒɔɪz ˈwɑːtʃɪŋ ˈmuːviz təˈɡɛðər ɑːn ˈfraɪdeɪ naɪts' },
    { text: 'She usually shops for fresh vegetables and meat at the grocery store', difficulty: 'beginner', phonetic: 'ʃi ˈjuːʒuəli ʃɑːps fɔːr frɛʃ ˈvɛdʒtəbəlz ænd miːt æt ðə ˈɡroʊsəri stɔːr' },
    { text: 'The bright yellow sun shines warmly on the beautiful garden flowers', difficulty: 'intermediate', phonetic: 'ðə braɪt ˈjɛloʊ sʌn ʃaɪnz ˈwɔːrmli ɑːn ðə ˈbjuːtəfəl ˈɡɑːrdən ˈflaʊərz' },
    { text: 'Children love to play outside when the weather is nice and clear', difficulty: 'intermediate', phonetic: 'ˈtʃɪldrən lʌv tu pleɪ ˈaʊtsaɪd wɛn ðə ˈwɛðər ɪz naɪs ænd klɪr' },
    { text: 'Technology has revolutionized the way we communicate and share information', difficulty: 'intermediate', phonetic: 'tɛkˈnɑːlədʒi hæz ˌrɛvəˈluːʃəˌnaɪzd ðə weɪ wi kəˈmjuːnəˌkeɪt ænd ʃɛr ˌɪnfərˈmeɪʃən' },
    { text: 'Environmental conservation requires collective action and sustainable practices', difficulty: 'advanced', phonetic: 'ɪnˌvaɪrənˈmɛntəl ˌkɑːnsərˈveɪʃən rɪˈkwaɪərz kəˈlɛktɪv ˈækʃən ænd səˈsteɪnəbəl ˈpræktəsəz' },
    { text: 'Innovation and creativity drive economic growth and social progress', difficulty: 'advanced', phonetic: 'ˌɪnəˈveɪʃən ænd ˌkrieɪˈtɪvəti draɪv ˌiːkəˈnɑːmɪk ɡroʊθ ænd ˈsoʊʃəl ˈprɑːɡrəs' },
    { text: 'Globalization has created unprecedented opportunities for cultural exchange', difficulty: 'advanced', phonetic: 'ˌɡloʊbələˈzeɪʃən hæz kriˈeɪtəd ʌnˈprɛsəˌdɛntəd ˌɑːpərˈtuːnətiz fɔːr ˈkʌltʃərəl ɪksˈtʃeɪndʒ' },
    { text: 'Honesty and integrity form the foundation of trust in relationships', difficulty: 'intermediate', phonetic: 'ˈɑːnəsti ænd ɪnˈtɛɡrəti fɔːrm ðə faʊnˈdeɪʃən ʌv trʌst ɪn rɪˈleɪʃənˌʃɪps' },
    { text: 'Critical thinking skills enable us to analyze complex problems effectively', difficulty: 'advanced', phonetic: 'ˈkrɪtɪkəl ˈθɪŋkɪŋ skɪlz ɪˈneɪbəl ʌs tu ˈænəˌlaɪz ˈkɑːmplɛks ˈprɑːbləmz ɪˈfɛktɪvli' }
  ]
};

const ENGLISH_VOICES = {
  languageCode: "en-US",
  voices: [
    { name: "Charon", gender: "Male", voice: "en-US-Chirp3-HD-Charon" },
    { name: "Puck", gender: "Male", voice: "en-US-Chirp3-HD-Puck" },
    { name: "Fenrir", gender: "Male", voice: "en-US-Chirp3-HD-Fenrir" },
    { name: "Aoede", gender: "Female", voice: "en-US-Chirp3-HD-Aoede" },
    { name: "Kore", gender: "Female", voice: "en-US-Chirp3-HD-Kore" },
    { name: "Leda", gender: "Female", voice: "en-US-Chirp3-HD-Leda" },
    { name: "Zephyr", gender: "Female", voice: "en-US-Chirp3-HD-Zephyr" },
  ]
};

// Configuration from environment variables
const CONFIG = {
  TTS_API_URL: 'https://readily-tts-admin.deno.dev',
  APPWRITE_ENDPOINT: process.env.EXPO_PUBLIC_APPWRITE_ENDPOINT,
  APPWRITE_PROJECT_ID: process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID,
  APPWRITE_RESOURCE_DATABASE_ID: process.env.EXPO_PUBLIC_APPWRITE_RESOURCE_DATABASE_ID,
  APPWRITE_SPEECH_DEMO_COLLECTION_ID: process.env.EXPO_PUBLIC_APPWRITE_SPEECH_DEMO_COLLECTION_ID,
  APPWRITE_SPEECH_ASSESS_BUCKET_ID: process.env.EXPO_PUBLIC_APPWRITE_SPEECH_ASSESS_BUCKET_ID,
  DELAY_BETWEEN_REQUESTS: 1000,
  MAX_RETRIES: 3,
};

// Global clients
let client, databases, storage;

/**
 * Initialize Appwrite clients
 */
function initializeClients() {
  if (!CONFIG.APPWRITE_ENDPOINT || !CONFIG.APPWRITE_PROJECT_ID) {
    throw new Error('Missing required environment variables. Please set EXPO_PUBLIC_APPWRITE_ENDPOINT and EXPO_PUBLIC_APPWRITE_PROJECT_ID');
  }

  client = new Client()
    .setEndpoint(CONFIG.APPWRITE_ENDPOINT)
    .setProject(CONFIG.APPWRITE_PROJECT_ID);

  databases = new Databases(client);
  storage = new Storage(client);
  
  console.log('✅ Appwrite clients initialized');
}

/**
 * Validate environment configuration
 */
function validateConfig() {
  const required = [
    'APPWRITE_ENDPOINT',
    'APPWRITE_PROJECT_ID', 
    'APPWRITE_RESOURCE_DATABASE_ID',
    'APPWRITE_SPEECH_DEMO_COLLECTION_ID',
    'APPWRITE_SPEECH_ASSESS_BUCKET_ID'
  ];

  const missing = required.filter(key => !CONFIG[key]);
  
  if (missing.length > 0) {
    console.error('❌ Missing required environment variables:');
    missing.forEach(key => console.error(`   - EXPO_PUBLIC_${key}`));
    process.exit(1);
  }
  
  console.log('✅ Configuration validated');
}

/**
 * Get a random voice for English
 */
function getRandomVoice() {
  const randomIndex = Math.floor(Math.random() * ENGLISH_VOICES.voices.length);
  const selectedVoice = ENGLISH_VOICES.voices[randomIndex];
  
  return {
    voiceName: selectedVoice.voice,
    voiceLabel: selectedVoice.name,
    voiceGender: selectedVoice.gender
  };
}

/**
 * Generate TTS audio using readily-tts-admin.deno.dev
 */
async function generateTTSAudio(text, voiceName, isSlowSpeed = false) {
  const requestBody = {
    text,
    langCode: ENGLISH_VOICES.languageCode,
    voiceName: voiceName,
    speakingRate: isSlowSpeed ? 0.6 : 1.0,
  };

  console.log(`🎵 Generating ${isSlowSpeed ? 'turtle' : 'normal'} audio...`);

  let lastError;
  for (let attempt = 1; attempt <= CONFIG.MAX_RETRIES; attempt++) {
    try {
      const response = await fetch(CONFIG.TTS_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody)
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(`TTS API Error: ${response.status} - ${errorData.error || 'Unknown error'}`);
      }

      const data = await response.json();
      
      if (!data.audioContent) {
        throw new Error('No audio content received');
      }

      return Buffer.from(data.audioContent, 'base64');
    } catch (error) {
      lastError = error;
      console.warn(`⚠️ Attempt ${attempt}/${CONFIG.MAX_RETRIES} failed:`, error.message);
      
      if (attempt < CONFIG.MAX_RETRIES) {
        await sleep(CONFIG.DELAY_BETWEEN_REQUESTS * attempt);
      }
    }
  }
  
  throw lastError;
}

/**
 * Upload audio buffer to Appwrite storage with predictable file ID
 */
async function uploadAudioToStorage(audioBuffer, filename, languageCode, sentenceIndex, isSlowSpeed) {
  // Create predictable file ID based on content pattern
  const speedSuffix = isSlowSpeed ? 'turtle' : 'normal';
  const fileId = `${languageCode}_${sentenceIndex}_${speedSuffix}`;
  
  try {
    // Try using buffer directly with node-appwrite
    const file = new File([audioBuffer], filename, { type: 'audio/mpeg' });
    
    const result = await storage.createFile(
      CONFIG.APPWRITE_SPEECH_ASSESS_BUCKET_ID,
      fileId,
      file
    );
    
    console.log(`✅ Uploaded audio: ${filename} (${fileId})`);
    return fileId;
  } catch (error) {
    console.error('❌ Upload failed with File API, trying fallback method:', error.message);
    
    // Fallback: Create temp file and use URI approach like React Native
    try {
      const tempDir = path.join(__dirname, 'temp');
      await fs.mkdir(tempDir, { recursive: true });
      
      const tempFilePath = path.join(tempDir, `${fileId}.mp3`);
      await fs.writeFile(tempFilePath, audioBuffer);
      
      // Try the React Native style object that might work in node context
      const fileObject = {
        name: filename,
        type: 'audio/mpeg',
        size: audioBuffer.length,
        uri: tempFilePath
      };
      
      const result = await storage.createFile(
        CONFIG.APPWRITE_SPEECH_ASSESS_BUCKET_ID,
        fileId,
        fileObject
      );
      
      // Clean up temp file
      await fs.unlink(tempFilePath).catch(() => {});
      
      console.log(`✅ Uploaded audio (fallback): ${filename} (${fileId})`);
      return fileId;
    } catch (fallbackError) {
      console.error('❌ Fallback upload also failed:', fallbackError);
      throw fallbackError;
    }
  }
}

/**
 * Check if documents exist for English
 */
async function checkEnglishExists() {
  try {
    const response = await databases.listDocuments(
      CONFIG.APPWRITE_RESOURCE_DATABASE_ID,
      CONFIG.APPWRITE_SPEECH_DEMO_COLLECTION_ID,
      [
        Query.equal('language_code', 'en'),
        Query.limit(1)
      ]
    );
    
    return response.documents.length > 0;
  } catch (error) {
    console.error('❌ Failed to check if English data exists:', error);
    return false;
  }
}

/**
 * Populate English data in collection
 */
async function populateEnglishData() {
  console.log('📝 Populating English data...');
  
  let createdCount = 0;
  let errorCount = 0;
  
  for (let i = 0; i < ENGLISH_DATA.sentences.length; i++) {
    const sentence = ENGLISH_DATA.sentences[i];
    const documentId = `en_${i}`;
    
    try {
      await databases.createDocument(
        CONFIG.APPWRITE_RESOURCE_DATABASE_ID,
        CONFIG.APPWRITE_SPEECH_DEMO_COLLECTION_ID,
        documentId,
        {
          language_code: 'en',
          sentence_index: i,
          sentence_text: sentence.text,
          difficulty: sentence.difficulty,
          phonetic_guide: sentence.phonetic || null,
          demo_audio_id: null,
          demo_turtle_audio_id: null,
          voice_name: null,
          voice_label: null,
          voice_gender: null
        }
      );
      
      createdCount++;
      console.log(`  ✅ Created ${documentId}`);
    } catch (error) {
      errorCount++;
      console.error(`  ❌ Failed to create ${documentId}:`, error.message);
    }
  }
  
  console.log(`📊 Population complete: ${createdCount} created, ${errorCount} errors`);
  return { createdCount, errorCount };
}

/**
 * Process audio for a single sentence
 */
async function processAudioForSentence(sentence, isSlowSpeed) {
  const speedLabel = isSlowSpeed ? 'turtle' : 'normal';
  
  console.log(`🎵 Processing ${speedLabel} audio for sentence ${sentence.sentence_index + 1}: "${sentence.sentence_text.substring(0, 40)}..."`);
  
  try {
    // Get or assign voice
    let voiceName = sentence.voice_name;
    let voiceLabel = sentence.voice_label; 
    let voiceGender = sentence.voice_gender;
    
    if (!voiceName) {
      const voiceInfo = getRandomVoice();
      voiceName = voiceInfo.voiceName;
      voiceLabel = voiceInfo.voiceLabel;
      voiceGender = voiceInfo.voiceGender;
      
      // Update document with voice info
      try {
        await databases.updateDocument(
          CONFIG.APPWRITE_RESOURCE_DATABASE_ID,
          CONFIG.APPWRITE_SPEECH_DEMO_COLLECTION_ID,
          sentence.$id,
          {
            voice_name: voiceName,
            voice_label: voiceLabel,
            voice_gender: voiceGender
          }
        );
        console.log(`  ✅ Updated voice info: ${voiceLabel} (${voiceGender})`);
      } catch (voiceUpdateError) {
        console.warn(`  ⚠️ Failed to update voice info:`, voiceUpdateError.message);
      }
    }
    
    // Generate TTS audio
    const audioBuffer = await generateTTSAudio(
      sentence.sentence_text,
      voiceName,
      isSlowSpeed
    );
    
    // Upload to storage with predictable file ID
    const filename = `en_${sentence.sentence_index}_${speedLabel}.mp3`;
    const fileId = await uploadAudioToStorage(audioBuffer, filename, sentence.language_code, sentence.sentence_index, isSlowSpeed);
    
    // Update document with audio file ID
    const updateData = isSlowSpeed 
      ? { demo_turtle_audio_id: fileId }
      : { demo_audio_id: fileId };
    
    await databases.updateDocument(
      CONFIG.APPWRITE_RESOURCE_DATABASE_ID,
      CONFIG.APPWRITE_SPEECH_DEMO_COLLECTION_ID,
      sentence.$id,
      updateData
    );
    
    console.log(`  ✅ ${speedLabel} audio processed and uploaded`);
    
    // Rate limiting
    await sleep(CONFIG.DELAY_BETWEEN_REQUESTS);
    
  } catch (error) {
    console.error(`  ❌ Failed to process ${speedLabel} audio:`, error.message);
    throw error;
  }
}

/**
 * Process all audio for English
 */
async function processEnglishAudio() {
  console.log('🎯 Processing audio for English...');
  
  // Fetch English sentences
  const response = await databases.listDocuments(
    CONFIG.APPWRITE_RESOURCE_DATABASE_ID,
    CONFIG.APPWRITE_SPEECH_DEMO_COLLECTION_ID,
    [
      Query.equal('language_code', 'en'),
      Query.orderAsc('sentence_index')
    ]
  );
  
  const sentences = response.documents;
  console.log(`📋 Found ${sentences.length} English sentences`);
  
  let processedCount = 0;
  let errorCount = 0;
  
  for (const sentence of sentences) {
    try {
      // Process normal speed audio if not exists
      if (!sentence.demo_audio_id) {
        await processAudioForSentence(sentence, false);
        processedCount++;
      }
      
      // Process turtle speed audio if not exists  
      if (!sentence.demo_turtle_audio_id) {
        await processAudioForSentence(sentence, true);
        processedCount++;
      }
      
      if (sentence.demo_audio_id && sentence.demo_turtle_audio_id) {
        console.log(`  ✅ Sentence ${sentence.sentence_index + 1} already has both audio files`);
      }
      
    } catch (error) {
      errorCount++;
      console.error(`  ❌ Failed to process sentence ${sentence.sentence_index + 1}:`, error.message);
    }
  }
  
  console.log(`🎉 Audio processing complete: ${processedCount} files processed, ${errorCount} errors`);
}

/**
 * Main processing function for English
 */
async function processEnglish() {
  console.log('\n🚀 Processing English language...');
  
  // Check if English data already exists
  const exists = await checkEnglishExists();
  
  if (!exists) {
    console.log('📝 English data not found in database, populating...');
    await populateEnglishData();
  } else {
    console.log('✅ English data already exists in database');
  }
  
  // Process audio for English
  await processEnglishAudio();
  
  console.log('✅ Completed processing for English');
}

/**
 * Utility function for delays
 */
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Display usage information
 */
function showUsage() {
  console.log(`
Speech Demo Voice Upload Automation Script

Usage:
  npm run upload-speech-voices en       # Process English
  npm run upload-speech-voices --help   # Show help

Features:
- Populates speechDemo collection with English sentences
- Generates TTS audio using readily-tts-admin.deno.dev
- Uploads audio files to Appwrite storage
- Updates database with audio IDs and voice information
- Supports both normal and turtle (slow) speed audio

Environment variables required:
  EXPO_PUBLIC_APPWRITE_ENDPOINT
  EXPO_PUBLIC_APPWRITE_PROJECT_ID
  EXPO_PUBLIC_APPWRITE_RESOURCE_DATABASE_ID
  EXPO_PUBLIC_APPWRITE_SPEECH_DEMO_COLLECTION_ID
  EXPO_PUBLIC_APPWRITE_SPEECH_ASSESS_BUCKET_ID
`);
}

/**
 * Main execution function
 */
async function main() {
  try {
    const args = process.argv.slice(2);
    
    if (args.includes('--help') || args.includes('-h')) {
      showUsage();
      return;
    }
    
    console.log('🎙️  Speech Demo Voice Upload Automation');
    console.log('=====================================\n');
    
    // Validate configuration
    validateConfig();
    
    // Initialize clients
    initializeClients();
    
    if (args.length === 1 && args[0] === 'en') {
      await processEnglish();
    } else {
      console.error('❌ Invalid arguments. Currently only "en" is supported. Use --help for usage information.');
      process.exit(1);
    }
    
    console.log('\n🎉 Script completed successfully!');
    
  } catch (error) {
    console.error('❌ Script failed:', error.message);
    process.exit(1);
  }
}

// Handle uncaught errors
process.on('unhandledRejection', (error) => {
  console.error('❌ Unhandled promise rejection:', error);
  process.exit(1);
});

process.on('uncaughtException', (error) => {
  console.error('❌ Uncaught exception:', error);
  process.exit(1);
});

// Run the script
if (require.main === module) {
  main();
}

module.exports = {
  processEnglish,
  generateTTSAudio,
  uploadAudioToStorage
};