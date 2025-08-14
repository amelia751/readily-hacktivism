#!/usr/bin/env node

/**
 * Update Speech Demo File IDs to Predictable Format
 * 
 * This script updates existing speechDemo entries to use predictable file IDs
 * instead of random UUIDs for better consistency and management.
 */

const { Client, Databases, Storage, ID, Query } = require('node-appwrite');
const fs = require('fs').promises;
const path = require('path');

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
    throw new Error('Missing required environment variables');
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
 * Get existing file from storage
 */
async function getStorageFile(fileId) {
  try {
    const response = await storage.getFile(CONFIG.APPWRITE_SPEECH_ASSESS_BUCKET_ID, fileId);
    return response;
  } catch (error) {
    console.error(`❌ Failed to get file ${fileId}:`, error.message);
    return null;
  }
}

/**
 * Copy file to new predictable file ID
 */
async function copyFileWithNewId(oldFileId, newFileId, filename) {
  try {
    // Get the old file
    const fileResponse = await storage.getFileView(CONFIG.APPWRITE_SPEECH_ASSESS_BUCKET_ID, oldFileId);
    
    // Create new file with predictable ID
    const file = new File([fileResponse], filename, { type: 'audio/mpeg' });
    
    await storage.createFile(
      CONFIG.APPWRITE_SPEECH_ASSESS_BUCKET_ID,
      newFileId,
      file
    );
    
    console.log(`✅ Copied file: ${oldFileId} → ${newFileId}`);
    return true;
  } catch (error) {
    console.error(`❌ Failed to copy file ${oldFileId} → ${newFileId}:`, error.message);
    return false;
  }
}

/**
 * Update sentence with new file IDs
 */
async function updateSentenceFileIds(sentence) {
  console.log(`🔄 Updating sentence ${sentence.sentence_index + 1}...`);
  
  let normalFileId = null;
  let turtleFileId = null;
  
  // Generate predictable file IDs (format: en_5_normal, en_5_turtle)
  const normalPredictableId = `${sentence.language_code}_${sentence.sentence_index}_normal`;
  const turtlePredictableId = `${sentence.language_code}_${sentence.sentence_index}_turtle`;
  
  // Handle normal speed audio
  if (sentence.demo_audio_id) {
    const filename = `${sentence.language_code}_${sentence.sentence_index}_normal.mp3`;
    
    // Check if we already have the predictable ID
    if (sentence.demo_audio_id === normalPredictableId) {
      console.log(`  ✅ Normal audio already has predictable ID: ${normalPredictableId}`);
      normalFileId = sentence.demo_audio_id;
    } else {
      console.log(`  🔄 Updating normal audio: ${sentence.demo_audio_id} → ${normalPredictableId}`);
      
      try {
        // Get the file content
        const fileUrl = `${CONFIG.APPWRITE_ENDPOINT}/storage/buckets/${CONFIG.APPWRITE_SPEECH_ASSESS_BUCKET_ID}/files/${sentence.demo_audio_id}/view?project=${CONFIG.APPWRITE_PROJECT_ID}`;
        const fileResponse = await fetch(fileUrl);
        const fileBuffer = await fileResponse.arrayBuffer();
        
        // Create new file with predictable ID
        const file = new File([fileBuffer], filename, { type: 'audio/mpeg' });
        
        await storage.createFile(
          CONFIG.APPWRITE_SPEECH_ASSESS_BUCKET_ID,
          normalPredictableId,
          file
        );
        
        normalFileId = normalPredictableId;
        console.log(`    ✅ Created normal audio with predictable ID: ${normalPredictableId}`);
        
        // Delete old file
        try {
          await storage.deleteFile(CONFIG.APPWRITE_SPEECH_ASSESS_BUCKET_ID, sentence.demo_audio_id);
          console.log(`    🗑️  Deleted old file: ${sentence.demo_audio_id}`);
        } catch (deleteError) {
          console.warn(`    ⚠️  Could not delete old file: ${sentence.demo_audio_id}`);
        }
        
      } catch (error) {
        console.error(`    ❌ Failed to update normal audio:`, error.message);
        normalFileId = sentence.demo_audio_id; // Keep existing ID on error
      }
    }
  }
  
  // Handle turtle speed audio
  if (sentence.demo_turtle_audio_id) {
    const filename = `${sentence.language_code}_${sentence.sentence_index}_turtle.mp3`;
    
    // Check if we already have the predictable ID
    if (sentence.demo_turtle_audio_id === turtlePredictableId) {
      console.log(`  ✅ Turtle audio already has predictable ID: ${turtlePredictableId}`);
      turtleFileId = sentence.demo_turtle_audio_id;
    } else {
      console.log(`  🔄 Updating turtle audio: ${sentence.demo_turtle_audio_id} → ${turtlePredictableId}`);
      
      try {
        // Get the file content
        const fileUrl = `${CONFIG.APPWRITE_ENDPOINT}/storage/buckets/${CONFIG.APPWRITE_SPEECH_ASSESS_BUCKET_ID}/files/${sentence.demo_turtle_audio_id}/view?project=${CONFIG.APPWRITE_PROJECT_ID}`;
        const fileResponse = await fetch(fileUrl);
        const fileBuffer = await fileResponse.arrayBuffer();
        
        // Create new file with predictable ID
        const file = new File([fileBuffer], filename, { type: 'audio/mpeg' });
        
        await storage.createFile(
          CONFIG.APPWRITE_SPEECH_ASSESS_BUCKET_ID,
          turtlePredictableId,
          file
        );
        
        turtleFileId = turtlePredictableId;
        console.log(`    ✅ Created turtle audio with predictable ID: ${turtlePredictableId}`);
        
        // Delete old file
        try {
          await storage.deleteFile(CONFIG.APPWRITE_SPEECH_ASSESS_BUCKET_ID, sentence.demo_turtle_audio_id);
          console.log(`    🗑️  Deleted old file: ${sentence.demo_turtle_audio_id}`);
        } catch (deleteError) {
          console.warn(`    ⚠️  Could not delete old file: ${sentence.demo_turtle_audio_id}`);
        }
        
      } catch (error) {
        console.error(`    ❌ Failed to update turtle audio:`, error.message);
        turtleFileId = sentence.demo_turtle_audio_id; // Keep existing ID on error
      }
    }
  }
  
  // Update database with new file IDs
  if (normalFileId !== sentence.demo_audio_id || turtleFileId !== sentence.demo_turtle_audio_id) {
    try {
      await databases.updateDocument(
        CONFIG.APPWRITE_RESOURCE_DATABASE_ID,
        CONFIG.APPWRITE_SPEECH_DEMO_COLLECTION_ID,
        sentence.$id,
        {
          demo_audio_id: normalFileId,
          demo_turtle_audio_id: turtleFileId
        }
      );
      console.log(`  ✅ Updated database record for sentence ${sentence.sentence_index + 1}`);
    } catch (updateError) {
      console.error(`  ❌ Failed to update database:`, updateError.message);
    }
  }
  
  // Add delay between operations
  await new Promise(resolve => setTimeout(resolve, CONFIG.DELAY_BETWEEN_REQUESTS));
}

/**
 * Process all English sentences for file ID updates
 */
async function updateAllEnglishFileIds() {
  console.log('🎯 Updating English sentence file IDs...');
  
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
  console.log(`📋 Found ${sentences.length} English sentences to update`);
  
  let updatedCount = 0;
  let errorCount = 0;
  
  for (const sentence of sentences) {
    try {
      await updateSentenceFileIds(sentence);
      updatedCount++;
    } catch (error) {
      errorCount++;
      console.error(`❌ Failed to update sentence ${sentence.sentence_index + 1}:`, error.message);
    }
  }
  
  console.log(`🎉 File ID update complete: ${updatedCount} sentences processed, ${errorCount} errors`);
}

/**
 * Main execution function
 */
async function main() {
  try {
    console.log('🔧 Speech Demo File ID Update Utility');
    console.log('====================================\n');
    
    // Validate configuration
    validateConfig();
    
    // Initialize clients
    initializeClients();
    
    // Update file IDs
    await updateAllEnglishFileIds();
    
    console.log('\n🎉 File ID update completed successfully!');
    console.log('\nNew file ID format:');
    console.log('  Normal: en_0_normal, en_1_normal, etc.');
    console.log('  Turtle: en_0_turtle, en_1_turtle, etc.');
    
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

// Run the script
if (require.main === module) {
  main();
}
